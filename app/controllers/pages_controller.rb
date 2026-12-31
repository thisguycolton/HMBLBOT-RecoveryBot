class PagesController < ApplicationController
  include SpaPage
  include KeepsRobotsOut
  keep_robots_out(only: :library)
  # The reader is for people too, but a highlight's share link (?hl=) shows link-preview
  # fetchers its quote and picture (ShareMeta.highlight)
  before_action :answer_robots, only: :reader
  after_action :tag_noindex, only: :reader
  before_action :set_page, only: %i[ edit update destroy ]
  # The home page and the Topicificator say nothing about anyone: search engines may list them
  allow_search_engines only: %i[home topicificator]
  layout "reader", only: %i[topicificator library home reader]

  # GET /pages or /pages.json
  #
  #
  def reader
    @book_slug = params[:book_slug]
    @chapter_slug = params[:chapter_slug]
    @share = shared_highlight_meta
    # A members-only book someone can't open (Book#locked_for?): the reader says how to get in
    # (MembersOnlyPage) in place of the chapter. HostDeck's ?screen=1 window lands here too.
    book = Book.find_by(slug: @book_slug)
    @page_title = book&.visible_to?(current_user) ? "#{book.title} | RecoveryBot" : "RecoveryBot"
    @props = { bookSlug: @book_slug, chapterSlug: @chapter_slug }
    return unless book&.visible_to?(current_user) && book.locked_for?(current_user)

    store_location_for(:user, request.fullpath) unless user_signed_in?
    @members_only = MembersOnly.json(book, current_user)
    @props[:membersOnly] = @members_only
    render :reader, status: :forbidden
  end
  def library; end # title: the layout's own "RecoveryBot"

    def home
      @page_title = "RecoveryBot | Meetings, readings and tools for recovery groups"
    end

  def index
    @pages = Page.all
  end

  def game

  end
  def topicificator

  end

  # GET /pages/1 or /pages/1.json
  def show
    @book = Book.find(params[:book_id])
    @page_number = params[:page_number]
    @page = @book.pages.where(page_number: @page_number.to_s)

    @prev_page_number = params[:page_number].to_i - 1
    @prev_page = @book.pages.where(page_number: @prev_page_number.to_s)

    if @page
      # Render the page content
    else
      # Handle when the page is not found (404 or other logic)
    end
  end

  # GET /pages/new
  def new
    @page = Page.new
  end

  # GET /pages/1/edit
  def edit
  end

  # POST /pages or /pages.json
  def create
    @page = Page.new(page_params)

    respond_to do |format|
      if @page.save
        format.html { redirect_to page_url(@page), notice: "Page was successfully created." }
        format.json { render :show, status: :created, location: @page }
      else
        format.html { render :new, status: :unprocessable_entity }
        format.json { render json: @page.errors, status: :unprocessable_entity }
      end
    end
  end

  # PATCH/PUT /pages/1 or /pages/1.json
  def update
    respond_to do |format|
      if @page.update(page_params)
        format.html { redirect_to page_url(@page), notice: "Page was successfully updated." }
        format.json { render :show, status: :ok, location: @page }
      else
        format.html { render :edit, status: :unprocessable_entity }
        format.json { render json: @page.errors, status: :unprocessable_entity }
      end
    end
  end

  # DELETE /pages/1 or /pages/1.json
  def destroy
    @page.destroy

    respond_to do |format|
      format.html { redirect_to pages_url, notice: "Page was successfully destroyed." }
      format.json { head :no_content }
    end
  end

  private

  def answer_robots
    return unless robot_request?

    share = link_preview_request? && shared_highlight_meta
    share ? link_preview(share) : turn_robots_away
  end

  # The link preview of the highlight a ?hl= link opens, when it's in this chapter
  def shared_highlight_meta
    return if params[:hl].blank?

    @shared_highlight_meta ||= ShareMeta.safely do
      highlight = UserHighlight.find_signed(params[:hl].to_s, purpose: :share)
      ShareMeta.highlight(highlight, look: params[:look], note: params[:note] != "0") if highlight && highlight.chapter.slug == params[:chapter_slug] && highlight.chapter.book.slug == params[:book_slug]
    end
  end

    # Use callbacks to share common setup or constraints between actions.
    def set_page
      @page = Page.find(params[:id])
    end

    # Only allow a list of trusted parameters through.
    def page_params
      params.require(:page).permit(:book_id, :content, :page_number)
    end
end
