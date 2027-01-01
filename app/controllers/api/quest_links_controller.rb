# GET /api/quest_links/:code?status=...: the ACID QUEST window (/game/game?live=CODE), opened from
# HostDeck when the day's activity is ACID QUEST, asks for the commands the hosts sent (the last
# few, each with an id; the window runs the ones it hasn't yet) and says what it's showing, so the
# hosts can run the game from their deck in another window. Anyone holding the session's code
# can ask, as with the live Topicificator window; all it learns is the commands.
class Api::QuestLinksController < ApplicationController
  MAX_BUTTONS = 10

  def show
    hosting = HostingSession.find_by_code(params[:code])
    return render(json: { error: "That ACID QUEST link isn't right. Open the game again from HostDeck." }, status: :not_found) unless hosting

    response.headers["X-Robots-Tag"] = "noindex, nofollow"
    response.headers["Cache-Control"] = "no-store"
    activity = hosting.activity
    return render(json: { active: false }) unless activity&.dig("kind") == "acid_quest"

    hosting.quest_window!(status) if params[:status].present?
    render json: { active: true, commands: Array(activity["quest_commands"]) }
  end

  private

  # What the window is showing, kept to short plain text
  def status
    raw = JSON.parse(params[:status].to_s.first(4000))
    raw = {} unless raw.is_a?(Hash)
    text = ->(v, n) { v.to_s.squish.first(n).presence }
    {
      "screen" => text.call(raw["screen"], 20), "title" => text.call(raw["title"], 160), "minutes" => raw["minutes"].to_i.clamp(0, 999),
      # the journey's join code, so the hosts can paste the party invite in the chat
      "code" => raw["code"].to_s.upcase.gsub(/[^A-Z0-9]/, "").first(8).presence, "party" => raw["party"].to_i.clamp(0, 999),
      "buttons" => Array(raw["buttons"]).first(MAX_BUTTONS).map { |b| text.call(b, 60) || "…" },
    }.compact
  rescue JSON::ParserError
    {}
  end
end
