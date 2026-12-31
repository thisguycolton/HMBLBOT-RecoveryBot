class ReadingsController < ApplicationController
  include KeepsRobotsOut
  include SpaPage
  keep_robots_out except: :show
  before_action :authenticate_user!, only: %i[ mine new create edit update destroy title_matches adoptable ]
  before_action :set_reading, only: %i[ show edit update destroy adoptable ]
  before_action :authorize_owner!, only: %i[ edit update destroy ]
  # A shared reading's link shows its title and card in Messages and the like; its card shows the opening lines and the full text stays for people
  before_action :answer_robots, only: :show
  after_action :tag_noindex, only: :show
  layout "reader", only: %i[new index show edit mine]
  READINGS_PER_PAGE = 24


  def index
    @readings = Reading.published.includes(:tags, :group).order(created_at: :desc)

    # Qualify columns: the tag filter below joins `tags`, which also has a `title`
    if params[:q].present?
      like = "%#{Reading.sanitize_sql_like(params[:q].strip)}%"
      @readings = @readings.where("readings.title ILIKE :q OR readings.source ILIKE :q", q: like)
    end

    if params[:tag].present?
      @selected_tag = Tag.find_by(slug: params[:tag]) || Tag.find_by(title: params[:tag])
  
      if @selected_tag
        @readings = @readings
          .joins(:tags)
          .where(tags: { id: @selected_tag.id })
          .distinct
      else
        @readings = @readings.none
      end
    end
  
    # Themes to browse: the ones with published readings, with how many each has (the
    # archive shows the most used first and the rest behind "Show more")
    counts = Tag.joins(:readings).merge(Reading.published).group("tags.id").distinct.count("readings.id")
    @tags_json = Tag.where(id: counts.keys).or(Tag.where(id: @selected_tag&.id)).order(:title).map do |tag|
      { id: tag.id, title: tag.title, slug: tag.slug, icon_name: tag.icon_name, count: counts[tag.id].to_i }
    end

    # A page of cards at a time, with their text loaded in bulk
    @total = @readings.count
    @pages = [(@total / READINGS_PER_PAGE.to_f).ceil, 1].max
    @page = params[:page].to_i.clamp(1, @pages)
    page = @readings.includes(:rich_text_content, :richer_text_richer_content)
                    .offset((@page - 1) * READINGS_PER_PAGE).limit(READINGS_PER_PAGE).to_a
    @share_counts = ReadingShare.counts_for(page, current_user)
    @readings_json = page.map { |reading| reading_card_json(reading) }
    @page_title = @selected_tag ? "#{@selected_tag.title} readings | RecoveryBot" : "Readings | RecoveryBot"
    @props = {
      readings: @readings_json, tags: @tags_json, notice: flash[:notice].presence, selectedTag: @selected_tag&.slug,
      page: @page, pages: @pages, total: @total, query: params[:q].to_s
    }
  end

  # GET /readings/mine
  # The signed-in user's own readings in every state: published, scheduled, and drafts
  def mine
    readings = Reading.where(user: current_user).includes(:tags).order(updated_at: :desc).to_a
    @share_counts = ReadingShare.counts_for(readings, current_user)
    # Shares waiting for them to approve, by reading
    waiting = ReadingShare.pending.where(reading_id: readings.map(&:id)).where.not(user_id: current_user.id).group(:reading_id).count
    @readings_json = readings.map do |reading|
      reading_card_json(reading).merge(
        shares_waiting: waiting[reading.id].to_i,
        status: reading_status(reading),
        published_at: reading.published_at&.iso8601,
        updated_at: reading.updated_at.iso8601,
        edit_path: edit_reading_path(reading),
        destroy_path: reading_path(reading)
      )
    end
    @page_title = "My readings | RecoveryBot"
    @props = { readings: @readings_json }
  end

  # GET /readings/title_matches?q=…
  # The new-reading form's title search: every reading the user may see whose title has the
  # words typed (in any group), newest meeting first, with when its meeting was held
  TITLE_MATCHES_LIMIT = 30
  def title_matches
    query = params[:q].to_s.squish
    return render(json: { matches: [], total: 0 }) if query.length < 2

    like = "%#{Reading.sanitize_sql_like(query)}%"
    scope = Reading.listable_for(current_user).where("readings.title ILIKE ?", like)
    scope = scope.where.not(id: params[:except]) if params[:except].present?
    total = scope.count
    readings = scope.includes(:group, :rich_text_topic)
                    .order(Arel.sql("readings.\"meetingDate\" DESC NULLS LAST, readings.created_at DESC"))
                    .limit(TITLE_MATCHES_LIMIT)

    render json: { total: total, matches: readings.map { |reading| title_match_json(reading) } }
  end

  # GET /readings/1/adoptable
  # What "Adopt" copies into the new-reading form: the words, source, topics and themes
  def adoptable
    return head(:not_found) unless @reading.visible_to?(current_user)

    # The older rich text, else the newer editor's (matching how the form loads an edit)
    content = @reading.content.to_plain_text.strip.present? ? @reading.content.body.to_s : @reading.richer_content&.body.to_s
    # A Grapevine reading whose words are held back from this person comes without them
    locked = !@reading.full_text_for?(current_user)
    render json: {
      id: @reading.id,
      title: @reading.title,
      source: @reading.source,
      source_url: @reading.source_url,
      text_locked: locked,
      content_html: locked ? "" : content.to_s,
      topic_html: @reading.topic&.body&.to_s,
      tag_ids: @reading.tag_ids,
    }
  end

  # GET /readings/1 or /readings/1.json
  def show
    # Drafts and future-scheduled readings are only visible to their owner and admins
    unless @reading.published? || current_user&.admin? || (current_user && @reading.user_id == current_user.id)
      alert = @reading.scheduled_for_later? ? "Reading is scheduled for later." : "Reading is not published yet."
      redirect_to readings_path, alert: alert
      return
    end

    ahoy.track "Viewed Reading", title: @reading.title
    @source = helpers.reading_source_json(@reading, current_user)
    @share = ShareMeta.safely { ShareMeta.reading(@reading) }
    @page_title = "#{@reading.title.presence || "Reading"} | RecoveryBot"
    @props = { reading: reading_show_json, currentUser: current_user ? { id: current_user.id } : {} }
  end

  # GET /readings/new
  def new
    @reading = Reading.new
    @page_title = "New reading | RecoveryBot"
    @props = reading_editor_props
  end

  # GET /readings/1/edit
  def edit
    @page_title = "Edit #{@reading.title.presence || "reading"} | RecoveryBot"
    @props = reading_editor_props
  end

  # POST /readings or /readings.json
def create
  @reading = Reading.new(reading_params)
  @reading.user = current_user
  # Only a reading the author could see can be the one it was adopted from
  @reading.adopted_from = nil unless @reading.adopted_from&.visible_to?(current_user)
  @reading.group_id = reading_group_id(@reading.group_id) || default_group_id
  remember_group(@reading.group_id)

  if @reading.save
    render json: { id: @reading.id }, status: :created
  else
    render json: { errors: @reading.errors.full_messages }, status: :unprocessable_entity
  end
end

def update
  @reading.assign_attributes(reading_params.except(:adopted_from_id))
  @reading.group_id = reading_group_id(@reading.group_id) if @reading.group_id_changed?
  remember_group(@reading.group_id) if @reading.group_id_changed?

  if @reading.save
    render json: { id: @reading.id }, status: :ok
  else
    render json: { errors: @reading.errors.full_messages }, status: :unprocessable_entity
  end
end

  # DELETE /readings/1 or /readings/1.json
  def destroy
    @reading.destroy

    respond_to do |format|
      format.html { redirect_to mine_readings_path, notice: "Reading was successfully deleted." }
      format.json { head :no_content }
    end
  end

  private

  # What the reading page draws (ReadingShow)
  def reading_show_json
    {
      id: @reading.id,
      title: @reading.title,
      published: @reading.published?,
      source: @reading.source,
      **@source,
      user_id: @reading.user_id,
      host: @reading.host,
      meetingName: @reading.meetingName,
      meetingUrl: @reading.meetingUrl,
      meetingDate: @reading.meetingDate,
      meetingTime: @reading.meetingTime&.strftime("%H:%M:%S"),
      content_html: (@reading.content&.body&.to_s unless @source[:text_locked]),
      richer_content_html: (@reading.richer_content&.body&.to_s unless @source[:text_locked]),
      topic_html: @reading.topic&.body&.to_s,
      tags: @reading.tags.order(:title).map { |tag| { id: tag.id, title: tag.title, slug: tag.slug } },
      group: helpers.reading_group_link(@reading, current_user),
      host_url: helpers.reading_host_url(@reading, current_user),
      polls: @reading.polls.map(&:token),
      adopted_from: (from = @reading.adopted_from) && from.visible_to?(current_user) ? {
        title: from.title, path: reading_path(from), meeting_name: from.meetingName, meeting_date: from.meetingDate&.iso8601
      } : nil,
      can_add_poll: Poll.attachable_to?(@reading, current_user)
    }
  end

  # What the new and edit forms draw (ReadingEditor)
  def reading_editor_props
    {
      reading: {
        id: @reading.id,
        title: @reading.title,
        source: @reading.source,
        source_url: @reading.source_url,
        host: @reading.host,
        meetingName: @reading.meetingName,
        meetingUrl: @reading.meetingUrl,
        meetingDate: @reading.meetingDate,
        meetingTime: @reading.meetingTime&.strftime("%H:%M:%S"),
        group_id: @reading.group_id,
        published_at: @reading.published_at&.iso8601,
        content: @reading.content&.body&.to_s,
        content_html: @reading.content&.body&.to_s,
        richer_content_html: @reading.richer_content&.body&.to_s,
        topic_html: @reading.topic&.body&.to_s,
        topic: @reading.topic&.body&.to_s,
        tag_ids: @reading.tags.pluck(:id)
      },
      currentUser: reading_editor_user_json,
      tags: Tag.order(:title).select(:id, :title, :slug).as_json
    }
  end

  def answer_robots
    return unless robot_request?

    share = link_preview_request? && !request.format.json? && ShareMeta.safely { ShareMeta.reading(@reading) }
    share ? link_preview(share) : turn_robots_away
  end

  # A reading can only be tagged to a group its author is in (admins: any group)
  def reading_group_id(id)
    return nil if id.blank?
    return id if current_user.suite_admin? && Group.exists?(id)

    current_user.groups.where(id: id).pick(:id)
  end

  # The group new readings default to: the last one used, else their only group
  def default_group_id
    active = current_user.user_active_group&.group_id
    return active if active && current_user.groups.exists?(id: active)

    ids = current_user.groups.limit(2).pluck(:id)
    ids.one? ? ids.first : nil
  end

  def remember_group(group_id)
    return unless group_id && current_user.groups.exists?(id: group_id)

    active = UserActiveGroup.find_or_initialize_by(user: current_user)
    active.update!(group_id: group_id)
  end

  helper_method def reading_editor_user_json
    groups = current_user.groups.includes(:meetings).order(:title)
    active_id = (@reading&.group_id if @reading&.persisted?) || default_group_id
    {
      id: current_user.id,
      name: current_user.name,
      groups: groups.map { |g| { id: g.id, title: g.title, meetingLink: g.meetings.map(&:conference_url).compact.first } },
      groups_open: Group.feature_open_to?(current_user),
      user_active_group: (g = groups.find { |x| x.id == active_id }) && {
        group: { id: g.id, title: g.title, meetingLink: g.meetings.map(&:conference_url).compact.first },
      },
    }
  end
    # Use callbacks to share common setup or constraints between actions.
    def set_reading
      @reading = Reading.find(params[:id])
    end

    # Only the reading's owner or an admin may change it
    def authorize_owner!
      return if current_user.admin? || @reading.user_id == current_user.id

      respond_to do |format|
        format.html { redirect_to reading_path(@reading), alert: "You can only change your own readings." }
        format.json { render json: { errors: ["You can only change your own readings."] }, status: :forbidden }
      end
    end

    def reading_status(reading)
      if reading.draft? then "draft"
      elsif reading.scheduled_for_later? then "scheduled"
      else "published"
      end
    end

    # One match in the title search: enough to tell readings with the same title apart
    def title_match_json(reading)
      group = reading.group&.page_visible_to?(current_user) ? reading.group : nil
      topics = reading.topic&.to_plain_text.to_s.lines.map { |line| line.sub(/\A\s*(?:[•*\-]|\d+[.)])\s*/, "").strip }.reject(&:blank?)
      {
        id: reading.id,
        title: reading.title,
        source: reading.source,
        meeting_name: reading.meetingName.presence || group&.title,
        group_title: group&.title,
        meeting_date: reading.meetingDate&.iso8601,
        meeting_time: reading.meetingTime&.strftime("%H:%M"),
        status: reading_status(reading),
        mine: reading.user_id == current_user.id,
        topics: topics.first(3),
        topic_count: topics.size,
        path: reading_path(reading),
      }
    end

    def reading_card_json(reading)
      text = reading.plain_text

      {
        id: reading.id,
        title: reading.title,
        source: reading.source,
        host: reading.host,
        meetingName: reading.meetingName,
        meetingUrl: reading.meetingUrl,
        meetingDate: reading.meetingDate,
        meetingTime: reading.meetingTime&.strftime("%H:%M:%S"),
        # A Grapevine reading outside its public window shows only its opening lines
        preview: reading.full_text_for?(current_user) ? text.truncate(500) : reading.excerpt,
        source_url: reading.source_url.presence,
        grapevine: reading.grapevine?,
        meeting_date_iso: reading.meetingDate&.iso8601,
        path: reading_path(reading),
        # Approved shares the viewer can see (ReadingShare.counts_for), when the page worked them out
        share_count: @share_counts&.fetch(reading.id, 0),
        tags: reading.tags.map { |tag|
          { id: tag.id, title: tag.title, slug: tag.slug, icon_name: tag.icon_name }
        }
      }
    end

    # Only allow a list of trusted parameters through.
    def reading_params
      params.require(:reading).permit(:title, :adopted_from_id, :content, :topic, :meetingTime, :meetingDate, :source, :meetingName, :meetingUrl, :source_url, :host, :hour, :minute, :meridiem, :group_id, :richer_content, :published_at, tag_ids: [])
    end
end
