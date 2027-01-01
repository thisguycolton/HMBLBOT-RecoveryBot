require "test_helper"

# The single page app's groundwork (SpaPage): the navigation check the one-app router sends
# before it moves to a section in place, and the switch that says which sections it draws.
class SpaPageTest < ActionDispatch::IntegrationTest
  include Devise::Test::IntegrationHelpers

  self.fixture_table_names = []

  NAV = { "X-HB-Navigate" => "1", "Accept" => "application/json" }.freeze

  setup do
    Rails.application.reload_routes_unless_loaded
    @member = User.create!(email: "member@example.com", name: "Jo K.", password: "password123", confirmed: true, onboarded_at: 1.month.ago)
    @group = Group.create!(title: "Sunrise Serenity", time_zone: "America/Phoenix")
  end

  teardown { ENV.delete("GROUPS_FOR_EVERYONE") }

  test "a navigation check answers the page's title instead of the page" do
    sign_in @member
    get "/recovery/inventory", headers: NAV
    assert_response :success
    assert_equal "Recovery | RecoveryBot", response.parsed_body["title"]
    assert_equal "no-store", response.headers["Cache-Control"]
    assert_includes response.headers["Vary"], "X-HB-Navigate"
    assert_equal "noindex, nofollow", response.headers["X-Robots-Tag"]
  end

  test "the page itself is unchanged without the header" do
    sign_in @member
    get "/recovery"
    assert_response :success
    assert_select "title", text: "Recovery | RecoveryBot"
    assert_select "#recovery-root"
  end

  test "a group's title comes from its link preview, for the check and the page" do
    get "/groups/#{@group.slug}", headers: NAV
    assert_response :success
    assert_equal "Sunrise Serenity | RecoveryBot", response.parsed_body["title"]

    get "/groups/#{@group.slug}"
    assert_select "title", text: "Sunrise Serenity | RecoveryBot"
  end

  test "a redirect is answered as JSON, and its message waits for the page it lands on" do
    sign_in @member
    get "/groups/new", headers: NAV # Groups isn't open to this account
    assert_response :success
    assert_equal({ "redirect" => "http://www.example.com/" }, response.parsed_body)
    assert_equal "Groups isn't open yet.", flash[:alert]
  end

  test "the welcome wizard redirect works through the check too" do
    @member.update_column(:onboarded_at, nil)
    ENV["GROUPS_FOR_EVERYONE"] = "1"
    sign_in @member
    get "/people", headers: NAV
    assert_response :success
    assert_match %r{/welcome}, response.parsed_body["redirect"]
  end

  test "signed out, a members-only section says to load it for real" do
    get "/recovery", headers: NAV
    assert_response :unauthorized
  end

  test "the check marks the bell's notifications for that page read, like opening it" do
    sign_in @member
    note = @member.notifications.create!(kind: "test", title: "Your chips", url: "/recovery")
    get "/recovery", headers: NAV
    assert note.reload.read_at
  end

  test "a section that isn't built isn't drawn by the app, whatever the setting says" do
    assert_equal %w[groups recovery people home profile welcome events polls schedule_polls docs library site readings service_readings reader], SpaPage::BUILT
    refute SpaPage.serves?("topicificator", setting: "all")
  end

  test "the check hands over the page's props, as the page's view would" do
    get "/privacy", headers: NAV
    assert_response :success
    assert_equal "Privacy | RecoveryBot", response.parsed_body["title"]
    assert response.parsed_body["props"].key?("google")

    get "/contact?topic=app", headers: NAV
    assert_equal "Contact | RecoveryBot", response.parsed_body["title"]
    assert_equal "app", response.parsed_body.dig("props", "values", "topic")
  end

  test "the docs hand over whether this person edits them" do
    get "/docs", headers: NAV
    assert_response :success
    assert_equal({ "editor" => false }, response.parsed_body["props"])
  end

  test "the readings hand over what their pages draw" do
    reading = Reading.create!(title: "Acceptance", user: @member, published_at: 1.day.ago)
    get "/readings", headers: NAV
    assert_response :success
    assert_equal "Readings | RecoveryBot", response.parsed_body["title"]
    assert_equal [reading.id], response.parsed_body.dig("props", "readings").map { |r| r["id"] }

    get "/readings/#{reading.id}", headers: NAV
    assert_equal "Acceptance | RecoveryBot", response.parsed_body["title"]
    assert_equal "Acceptance", response.parsed_body.dig("props", "reading", "title")

    sign_in @member
    get "/readings/#{reading.id}/edit", headers: NAV
    assert_equal reading.id, response.parsed_body.dig("props", "reading", "id")
    assert_equal @member.id, response.parsed_body.dig("props", "currentUser", "id")

    get "/readings/mine", headers: NAV
    assert_equal "My readings | RecoveryBot", response.parsed_body["title"]
  end

  test "a draft someone else can't see redirects through the check" do
    draft = Reading.create!(title: "Draft", user: @member)
    get "/readings/#{draft.id}", headers: NAV
    assert_equal "/readings", URI(response.parsed_body["redirect"]).path
  end

  test "the service readings and the reader hand over their props" do
    reading = ServiceReading.create!(title: "How It Works", source: "Big Book")
    get "/service_readings", headers: NAV
    assert_equal "Service readings | RecoveryBot", response.parsed_body["title"]
    assert_equal false, response.parsed_body.dig("props", "isAdmin")
    get "/service_readings/#{reading.id}", headers: NAV
    assert_equal "How It Works", response.parsed_body.dig("props", "reading", "title")

    get "/books/big-book/chapters/one", headers: NAV
    assert_response :success
    assert_equal({ "bookSlug" => "big-book", "chapterSlug" => "one" }, response.parsed_body["props"])
  end

  test "a shared decision that isn't there is a real 404, not a title" do
    get "/d/nope", headers: NAV
    assert_response :not_found
  end

  test "home, with the app on: the page keeps its search markup and its props reach the app" do
    ENV["SPA_SECTIONS"] = "all"
    get "/"
    assert_select "#app-root"
    assert_select "script[type='application/ld+json']"
    assert_select "title", text: "RecoveryBot | Meetings, readings and tools for recovery groups"

    get "/privacy"
    props = JSON.parse(css_select("#app-root").first["data-props"])
    assert props.key?("google")
  ensure
    ENV.delete("SPA_SECTIONS")
  end

  test "with the setting empty, every section keeps its own page" do
    ENV.delete("SPA_SECTIONS")
    sign_in @member
    get "/recovery"
    assert_select "#recovery-root"
    assert_select "#app-root", 0
  end

  test "a turned-on section is drawn by the app, which hears which sections it has" do
    ENV["SPA_SECTIONS"] = "recovery,people"
    sign_in @member
    get "/recovery"
    assert_select "#recovery-root", 0
    assert_select "#app-root[data-sections=?]", "recovery,people"
    assert_select "title", text: "Recovery | RecoveryBot"

    get "/groups/#{@group.slug}"
    assert_select "#groups-root"
  ensure
    ENV.delete("SPA_SECTIONS")
  end

  test "the check tells the app which build the server has now" do
    sign_in @member
    get "/recovery", headers: NAV
    assert_match %r{app}, response.parsed_body["build"].to_s
  end

  test "a site admin tries every built section in this browser, and turns it off again" do
    ENV["ADMIN_EMAILS"] = "boss@example.com"
    admin = User.create!(email: "boss@example.com", name: "Boss", password: "password123", confirmed: true, admin: true, onboarded_at: 1.month.ago)
    sign_in admin
    get "/spa/try"
    assert_redirected_to "/people"
    get "/recovery"
    assert_select "#app-root[data-sections=?]", SpaPage::BUILT.join(",")

    get "/spa/try?off=1"
    get "/recovery"
    assert_select "#recovery-root"
  ensure
    ENV.delete("ADMIN_EMAILS")
  end

  test "nobody else can turn it on" do
    sign_in @member
    get "/spa/try"
    assert_redirected_to "/"
    get "/recovery"
    assert_select "#recovery-root"
  end

  test "the switch: listed sections, all, and a site admin trying them" do
    stub_const(SpaPage, :BUILT, %w[groups recovery]) do
      assert SpaPage.serves?("groups", setting: "groups, people")
      refute SpaPage.serves?("recovery", setting: "groups, people")
      assert SpaPage.serves?("recovery", setting: "all")
      refute SpaPage.serves?("people", setting: "all") # not built here
      refute SpaPage.serves?("groups", setting: "")

      admin = Struct.new(:suite_admin?).new(true)
      member = Struct.new(:suite_admin?).new(false)
      assert SpaPage.serves?("groups", user: admin, cookie: "all", setting: "")
      refute SpaPage.serves?("groups", user: member, cookie: "all", setting: "")
      refute SpaPage.serves?("groups", user: nil, cookie: "all", setting: "")
    end
  end

  private

  def stub_const(mod, name, value)
    old = mod.const_get(name)
    mod.send(:remove_const, name)
    mod.const_set(name, value)
    yield
  ensure
    mod.send(:remove_const, name)
    mod.const_set(name, old)
  end
end
