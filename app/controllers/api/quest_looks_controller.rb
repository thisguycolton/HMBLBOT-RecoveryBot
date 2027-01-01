# A signed-in member's saved ACID QUEST character (users.quest_look), for the Guide's character
# creator and the join page. Signed out, the look lives in the browser only.
# GET /api/quest_look   PUT /api/quest_look { look }
class Api::QuestLooksController < ApplicationController
  def show
    render json: { signed_in: !!current_user, look: current_user&.quest_look }
  end

  def update
    return render(json: { error: "Sign in to save your character." }, status: :unauthorized) unless current_user

    current_user.update_column(:quest_look, QuestPartyMember.tidy_look(params[:look]))
    render json: { signed_in: true, look: current_user.quest_look }
  end
end
