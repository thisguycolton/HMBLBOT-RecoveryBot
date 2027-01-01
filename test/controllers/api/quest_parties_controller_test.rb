require "test_helper"

# ACID QUEST party play: phones join a journey by its code; the Guide's game sees them
class Api::QuestPartiesControllerTest < ActionDispatch::IntegrationTest
  setup do
    @journey = QuestSession.create!(quest_player: quest_players(:one), join_code: "PARTY1", status: "active")
  end

  def join(nickname: "Sam", look: { s: 2, h: 3, y: 1, o: 4, a: 2 }, token: nil, **extra)
    post "/api/quest_parties/PARTY1/join", params: { nickname:, look:, token:, **extra }, as: :json
    response.parsed_body
  end

  def guide(**params)
    post "/api/v1/quest_sessions/#{@journey.id}/party", params:, as: :json
    response.parsed_body
  end

  test "the join page opens by code" do
    get "/q/party1"
    assert_response :success
    assert_includes response.body, 'data-code="PARTY1"'
  end

  test "joining gives a token and a tidy look; the Guide sees the member" do
    body = join(look: { s: 99, h: -1, y: 1, o: 4, a: 2, evil: 1 })
    assert_response :success
    assert body["token"].present?
    assert_equal "Sam", body.dig("me", "nickname")
    member = QuestPartyMember.last
    assert_equal({ "s" => 5, "h" => 0, "y" => 1, "o" => 4, "a" => 2, "e" => 0, "w" => 0, "x" => 0, "l" => 0, "i" => 0, "t" => 0, "u" => 0 }, member.look)

    party = guide(open: true, names: false)
    assert_equal ["Sam"], party["members"].map { |m| m["nickname"] }
    assert_not party["members"].first.key?("token"), "the Guide never sees tokens"
  end

  test "joining again with the token changes the character, not a new member" do
    token = join["token"]
    join(token:, nickname: "Sammy")
    assert_equal 1, @journey.quest_party_members.count
    assert_equal "Sammy", @journey.quest_party_members.first.nickname
  end

  test "votes count for the fork on screen only" do
    token = join["token"]
    guide(fork: { id: "f1", words: %w[MORNING JUNIPER] })
    get "/api/quest_parties/PARTY1", params: { token: }
    assert_equal %w[MORNING JUNIPER], response.parsed_body.dig("fork", "words")

    post "/api/quest_parties/PARTY1/vote", params: { token:, fork_id: "f1", road: 1 }, as: :json
    assert_response :success
    assert_equal({ "1" => 1 }, guide["counts"])

    post "/api/quest_parties/PARTY1/vote", params: { token:, fork_id: "old", road: 0 }, as: :json
    assert_equal({ "1" => 1 }, guide["counts"], "a vote on a fork that's gone doesn't count")

    guide(fork: "")
    assert_equal({}, guide["counts"])
  end

  test "the Guide removes someone and closes joining" do
    token = join["token"]
    member = @journey.quest_party_members.first
    delete "/api/v1/quest_sessions/#{@journey.id}/party/#{member.id}"
    assert_response :success
    assert_empty guide["members"]
    join(token:)
    assert_response :forbidden

    guide(open: false)
    join(nickname: "Riley")
    assert_response :unprocessable_entity
  end

  test "nicknames are required and kept short" do
    join(nickname: "  ")
    assert_response :unprocessable_entity
    join(nickname: "A" * 40)
    assert_equal "A" * 12, QuestPartyMember.last.nickname, "trimmed to 12"
  end

  test "signed-in members can save their character to the account" do
    user = users(:one)
    sign_in user
    join(save: true)
    assert_equal({ "s" => 2, "h" => 3, "y" => 1, "o" => 4, "a" => 2, "e" => 0, "w" => 0, "x" => 0, "l" => 0, "i" => 0, "t" => 0, "u" => 0 }, user.reload.quest_look)
    get "/api/quest_look"
    assert_equal true, response.parsed_body["signed_in"]

    put "/api/quest_look", params: { look: { s: 1, h: 1, y: 2, o: 0, a: 0 } }, as: :json
    assert_equal 1, user.reload.quest_look["s"]
  end

  test "signed out, the account look can't be saved" do
    put "/api/quest_look", params: { look: { s: 1 } }, as: :json
    assert_response :unauthorized
  end

  test "a finished journey deletes its party and takes no one new" do
    join
    post "/api/v1/quest_sessions/#{@journey.id}/complete", as: :json
    assert_equal 0, @journey.quest_party_members.count
    join(nickname: "Late")
    assert_response :unprocessable_entity
  end

  test "an unknown code is not found" do
    get "/api/quest_parties/NOPE99"
    assert_response :not_found
  end
end
