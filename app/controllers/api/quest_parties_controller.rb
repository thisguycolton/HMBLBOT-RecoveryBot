# ACID QUEST party play, for people watching the Guide's screen share: /q/:code (the journey's join
# code) lets them make a pixel character and a nickname and join the party from their own phone,
# then tap a vote at forks. No account: the browser keeps the token it gets here. The Guide's game
# side is Api::V1::QuestSessionsController#party.
#
# GET  /api/quest_parties/:code?token=  what's up: joining open, the fork on screen, their character
# POST /api/quest_parties/:code/join    { token?, nickname, look, save } join, or change character
# POST /api/quest_parties/:code/vote    { token, fork_id, road }
# POST /api/quest_parties/:code/leave   { token }
class Api::QuestPartiesController < ApplicationController
  before_action :set_journey
  before_action :set_member, only: %i[vote leave]

  def show
    @journey.prune_party!
    member = @journey.quest_party_members.find_by(token: params[:token].to_s) if params[:token].present?
    member&.seen! unless member&.removed_at
    render json: state(member)
  end

  def join
    member = @journey.quest_party_members.find_by(token: params[:token].to_s) if params[:token].present?
    return render(json: { error: "The Guide took your character out of this journey." }, status: :forbidden) if member&.removed_at

    unless member
      return render(json: { error: "This journey is over." }, status: :unprocessable_entity) if @journey.status == "completed"
      return render(json: { error: "The Guide has closed joining for now." }, status: :unprocessable_entity) unless @journey.party_open?
      return render(json: { error: "The party is full." }, status: :unprocessable_entity) if @journey.quest_party_members.where(removed_at: nil).count >= QuestSession::PARTY_MAX

      member = @journey.quest_party_members.new(token: SecureRandom.urlsafe_base64(24))
    end
    member.assign_attributes(nickname: params[:nickname], look: QuestPartyMember.tidy_look(params[:look]), last_seen_at: Time.current)
    return render(json: { error: member.errors.full_messages.first }, status: :unprocessable_entity) unless member.save

    current_user.update_column(:quest_look, member.look) if current_user && ActiveModel::Type::Boolean.new.cast(params[:save])
    render json: state(member).merge(token: member.token)
  end

  def vote
    fork = @journey.current_fork
    road = params[:road].to_i
    if fork && fork["id"].to_s == params[:fork_id].to_s && road.between?(0, Array(fork["words"]).size - 1)
      @member.update_columns(vote: "#{fork["id"]}:#{road}", last_seen_at: Time.current)
    end
    render json: state(@member)
  end

  def leave
    @member.destroy
    render json: state(nil)
  end

  private

  def set_journey
    @journey = QuestSession.find_by(join_code: params[:code].to_s.upcase.gsub(/[^A-Z0-9]/, ""))
    render(json: { error: "There's no journey with that code. Check the code on the Guide's screen." }, status: :not_found) unless @journey
  end

  def set_member
    @member = @journey.quest_party_members.find_by(token: params[:token].to_s, removed_at: nil)
    render(json: { error: "Join the party first." }, status: :not_found) unless @member
  end

  def state(member)
    fork = @journey.current_fork
    {
      open: @journey.party_open?, over: @journey.status == "completed", guide_here: @journey.guide_here?,
      fork: fork && { id: fork["id"], words: Array(fork["words"]) },
      me: member && !member.removed_at ? member.as_party_json.merge(vote: fork && member.vote_at(fork["id"])) : nil,
      removed: !!member&.removed_at,
      signed_in: !!current_user, saved_look: current_user&.quest_look,
      party_size: @journey.quest_party_members.here.count,
    }
  end
end
