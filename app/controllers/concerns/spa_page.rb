# The single page app plan: one React app (app.jsx) will draw the site's everyday sections
# (groups, recovery, people...) and move between them without a page load. Rails still answers
# every first visit through the section's own controller, so its sign-in checks, redirects,
# link previews (@share), search listing and robot rules stay where they are.
#
# A controller that includes this:
# - answers a navigation check: the app asks for the same address with the X-HB-Navigate: 1
#   header before it moves there in place. The controller runs all its checks as usual and
#   answers JSON instead of the page: { title, props } when the page can open (props: the
#   controller's @props, which the page's view hands it on a first load), { redirect: "/path" }
#   when it would have redirected (flash messages are kept for the page the redirect lands on).
#   Anything else (a 401 from Devise, an error) tells the app to load the address for real.
# - sets the page's title in @page_title, which the view puts in <title> and the check returns.
# - says whether the app or the old entrypoint draws a section: views call
#   spa_root_or("section") { old markup } (SpaHelper), see SpaPage.serves?
module SpaPage
  extend ActiveSupport::Concern

  NAVIGATE_HEADER = "X-HB-Navigate"
  # Sections the app can draw so far (routes/manifest.js lists the same). Any other section is
  # drawn by its own entrypoint, whatever SPA_SECTIONS says.
  BUILT = %w[groups recovery people home profile welcome events polls schedule_polls docs library site
                readings service_readings reader].freeze
  # A site admin's browser with this cookie set to "all" gets every built section, to try a
  # stage in production before it's turned on for everyone
  TRY_COOKIE = "hb-spa"

  # Does the app draw this section for this request? SPA_SECTIONS in the environment lists
  # the sections turned on for everyone ("groups,recovery" or "all"); emptying it puts every
  # section back on its own page without a deploy.
  def self.serves?(section, user: nil, cookie: nil, setting: ENV["SPA_SECTIONS"])
    section = section.to_s
    return false unless BUILT.include?(section)
    return true if cookie == "all" && user.respond_to?(:suite_admin?) && user.suite_admin?

    listed = setting.to_s.split(",").map(&:strip)
    listed.include?("all") || listed.include?(section)
  end

  included do
    helper_method :spa_section?, :spa_sections, :spa_navigation?
  end

  def spa_navigation?
    request.get? && request.headers[NAVIGATE_HEADER] == "1"
  end

  def spa_section?(section)
    SpaPage.serves?(section, user: current_user, cookie: cookies[TRY_COOKIE])
  end

  # Every section the app draws for this request (#app-root's data-sections)
  def spa_sections
    BUILT.select { |section| spa_section?(section) }
  end

  private

  # Rendering the page (the action's own template, or the one it names, like the contact form's
  # :new): for a navigation check, its title and props instead. A render of anything else (JSON,
  # plain text, an error status) goes out as it is, and the app loads that address for real.
  # The action didn't render: Rails would look for a JSON template (there are none) and answer
  # 406, so render the page, which the navigation check turns into its title and props below
  def default_render(*)
    return super unless spa_navigation?

    render
  end

  def render(*args, &block)
    options = args.last.is_a?(Hash) ? args.last : {}
    page = (options.keys & %i[json plain body html js xml inline file]).empty? &&
           [nil, :ok, 200].include?(options[:status])
    return super unless spa_navigation? && page

    spa_navigation_headers
    super(json: { title: spa_page_title, props: @props, build: spa_build }.compact)
  end

  # A redirect during a navigation check (a before_action, or the action itself) is answered
  # as JSON, so the app can go there itself instead of fetch following it to an HTML page
  def redirect_to(options = {}, response_options = {})
    return super unless spa_navigation?

    self.class._flash_types.each { |type| flash[type] = response_options[type] if response_options.key?(type) }
    flash.update(response_options[:flash]) if response_options[:flash]
    spa_navigation_headers
    render json: { redirect: _compute_redirect_to_location(request, options) }
  end

  # The app's script as this server would serve it now: a page still running an older one
  # loads the next page for real, so a deploy reaches open apps
  def spa_build
    view_context.vite_asset_path("app.jsx")
  rescue StandardError
    nil
  end

  def spa_page_title
    @page_title.presence || "RecoveryBot"
  end

  # The same address answers HTML or JSON depending on the header: don't let a cache mix them up
  def spa_navigation_headers
    response.headers["Cache-Control"] = "no-store"
    response.headers["Vary"] = [response.headers["Vary"], NAVIGATE_HEADER].compact.join(", ")
  end
end
