# Accounts and a group for the browser smoke test (test/smoke/run.mjs), in a development
# database only. Never in production.
namespace :smoke do
  desc "Create the smoke test's member, site admin and group (development only)"
  task seed: :environment do
    abort "smoke:seed is for a development database only" unless Rails.env.development?

    password = "smoke-pass-123"
    admin_email = "smoke-admin@example.com"
    member = User.find_or_initialize_by(email: "smoke-member@example.com")
    member.update!(name: "Sam M.", password: password, confirmed: true, onboarded_at: 1.month.ago)
    admin = User.find_or_initialize_by(email: admin_email)
    admin.update!(name: "Ada A.", password: password, confirmed: true, onboarded_at: 1.month.ago, admin: true)

    group = Group.find_or_create_by!(title: "Smoke Test Group") { |g| g.time_zone = "America/Los_Angeles" }
    group.memberships.find_or_create_by!(user: admin) { |m| m.role = "admin" }
    group.memberships.find_or_create_by!(user: member) { |m| m.role = "member" }

    puts "Member #{member.email}, site admin #{admin.email} (password #{password}), group /groups/#{group.slug}"
    puts "Start the server with ADMIN_EMAILS=#{admin_email} GROUPS_FOR_EVERYONE=1 so the admin is a site admin."
  end
end
