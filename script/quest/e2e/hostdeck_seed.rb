# Dev database only: a group "Quest Crew" with a meeting today and a host (guide@example.com /
# password123), for hostdeck_remote.mjs. `bin/rails runner script/quest/e2e/hostdeck_seed.rb`
u = User.find_or_create_by!(email: "guide@example.com") { |x| x.name = "Gail"; x.password = "password123"; x.confirmed = true }
u.update!(password: "password123", confirmed: true) rescue nil
g = Group.find_by(title: "Quest Crew") || Group.create!(title: "Quest Crew", time_zone: "America/Los_Angeles")
g.memberships.find_or_create_by!(user: u) { |m| m.role = "admin"; m.can_host = true }
today = g.zone.today
m = g.meetings.find_by(name: "Quest Night") || g.meetings.create!(name: "Quest Night", recurrence: "weekly", day_of_week: today.wday, start_minute: 0)
m.hosts.find_or_create_by!(role: "host", user: u) { |h| h.starts_on = today - 30 }
puts "#{g.slug} #{m.id}"
HostingSession.where(meeting: m).update_all(activity: nil) # each run starts with nothing picked
