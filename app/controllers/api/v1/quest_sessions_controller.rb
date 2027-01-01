class Api::V1::QuestSessionsController < ApplicationController
  before_action :set_quest_player, only: [:index, :create]
  before_action :set_quest_session, only: [:show, :update, :destroy, :journey, :complete, :log, :party, :remove_party_member]

  def index
    @quest_sessions = @quest_player.quest_sessions.order(updated_at: :desc)
    render json: @quest_sessions, each_serializer: QuestSessionSerializer
  end

  def show
    quest_session = QuestSession.find(params[:id])
    render json: quest_session, serializer: QuestSessionSerializer
  end

  def create
    @quest_session = @quest_player.quest_sessions.new
    @quest_session.join_code = generate_join_code
    @quest_session.topic_set_id = params[:topic_set_id].presence
    @quest_session.name = params[:name].presence

    # Get the game state from the request parameters
    game_state_params = params[:game_state] || {}

    # Set the game state
    @quest_session.game_state = {
      grid: game_state_params[:grid] || {},
      current_position: game_state_params[:current_position] || { x: 0, y: 0 },
      points: game_state_params[:points] || 5,
      inventory: game_state_params[:inventory] || {}
    }

    if @quest_session.save
      render json: @quest_session, serializer: QuestSessionSerializer, status: :created
    else
      render json: { errors: @quest_session.errors }, status: :unprocessable_entity
    end
  end

  # GET /api/v1/quest_sessions/:id/journey - the journey log summary and statistics
  def journey
    render json: JourneyStats.new(@quest_session).summary
  end

  # GET /api/v1/quest_sessions/:id/log - the summary plus the journey step by step
  def log
    stats = JourneyStats.new(@quest_session)
    render json: stats.summary.merge(timeline: stats.timeline)
  end

  # POST /api/v1/quest_sessions/:id/party { open, names, fork: { id, words } | "" } - the Guide's game,
  # every couple of seconds: says whether joining is open, the fork on screen and whether name tags
  # show (each only when sent), and gets the party back (Api::QuestPartiesController is the joiners' side)
  def party
    party = @quest_session.party.dup
    party["open"] = ActiveModel::Type::Boolean.new.cast(params[:open]) if params.key?(:open)
    party["names"] = ActiveModel::Type::Boolean.new.cast(params[:names]) if params.key?(:names)
    if params.key?(:fork)
      fork = params[:fork]
      party["fork"] = fork.respond_to?(:permit) && fork[:id].present? ? { "id" => fork[:id].to_s.first(40), "words" => Array(fork[:words]).first(4).map { |w| w.to_s.squish.first(24) } } : nil
    end
    party["seen_at"] = Time.current.iso8601
    @quest_session.update_column(:party, party)
    @quest_session.prune_party!

    fork = @quest_session.current_fork
    members = @quest_session.quest_party_members.here.order(:created_at).map { |m| m.as_party_json.merge(vote: fork && m.vote_at(fork["id"])) }
    render json: { open: @quest_session.party_open?, names: party["names"] == true, code: @quest_session.join_code, members: members, counts: @quest_session.vote_counts }
  end

  # DELETE /api/v1/quest_sessions/:id/party/:member_id - the Guide takes a character out
  def remove_party_member
    @quest_session.quest_party_members.find(params[:member_id]).update!(removed_at: Time.current)
    head :no_content
  end

  # POST /api/v1/quest_sessions/:id/complete - end the journey
  def complete
    @quest_session.update!(status: "completed", completed_at: @quest_session.completed_at || Time.current)
    @quest_session.prune_party! # nobody's nickname or look outlives the journey
    render json: JourneyStats.new(@quest_session).summary
  end

  def destroy
    if @quest_session.destroy
      render json: { message: 'Session deleted successfully' }, status: :ok
    else
      render json: { errors: @quest_session.errors }, status: :unprocessable_entity
    end
  end

  def update
    quest_session = QuestSession.find(params[:id])
    # game_state is a free-form JSON blob owned by the client-side game
    game_state = params.fetch(:game_state, {}).to_unsafe_h

    if quest_session.update(game_state: game_state)
      render json: quest_session, serializer: QuestSessionSerializer, status: :ok
    else
      render json: { errors: quest_session.errors }, status: :unprocessable_entity
    end
  end


private

def quest_session_params
  params.require(:quest_session).permit(
    :join_code,
    game_state: {}
  ).tap do |params|
    params[:game_state] = params[:game_state].to_h
  end
end

  def set_quest_player
    @quest_player = QuestPlayer.find(params[:quest_player_id])
  end

  def set_quest_session
    @quest_session = QuestSession.find(params[:id])
  end

  def generate_join_code
    chars = ('A'..'Z').to_a + ('0'..'9').to_a
    join_code = chars.sample(4).join

    while QuestSession.exists?(join_code: join_code)
      join_code = chars.sample(4).join
    end

    join_code
  end
end
