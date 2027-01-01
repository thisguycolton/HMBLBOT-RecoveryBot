// The sections the one-app router (entrypoints/app.jsx) can draw, and which addresses belong
// to each. A section only moves in place when the server turned it on for this browser
// (SpaPage: #app-root's data-sections); a link to any other address is an ordinary page load.
// Each `load` is its own chunk, fetched the first time the section is needed.
//
// serverProps: the section's pages draw from what their controller hands them (@props), which
// can differ page to page, so even a move inside the section asks the controller first.
const under = (prefix) => (path) => path === prefix || path.startsWith(`${prefix}/`);
const exact = (...paths) => (path) => paths.includes(path);
const either = (...tests) => (path) => tests.some((test) => test(path));

export const SECTIONS = [
  { name: "groups", match: under("/groups"), load: () => import("./groups") },
  { name: "recovery", match: under("/recovery"), load: () => import("./recovery") },
  { name: "people", match: under("/people"), load: () => import("./people") },
  { name: "home", match: exact("/"), load: () => import("./home") },
  { name: "profile", match: exact("/users/edit"), load: () => import("./profile") },
  { name: "welcome", match: exact("/welcome"), load: () => import("./welcome"), serverProps: true },
  { name: "events", match: under("/events"), load: () => import("./events") },
  { name: "polls", match: either(under("/polls"), under("/p")), load: () => import("./polls") },
  { name: "schedule_polls", match: under("/schedule_polls"), load: () => import("./schedulePolls") },
  { name: "docs", match: either(under("/docs"), exact("/about", "/history")), load: () => import("./docs") },
  { name: "library", match: under("/library"), load: () => import("./library") },
  {
    name: "site",
    match: either(exact("/privacy", "/terms", "/contact", "/install", "/delete-account", "/testflight"), under("/d")),
    load: () => import("./site"),
    serverProps: true,
  },
  // Stage 3: the readings, the service readings and the book reader. Each page draws from its
  // controller. (The Topicificator, scratch paper, chapter editors and court verification stay
  // their own pages.)
  {
    name: "readings",
    match: (path) => under("/readings")(path) && !/^\/readings\/(title_matches|[^/]+\/(adoptable|shares))/.test(path),
    load: () => import("./readings"),
    serverProps: true,
  },
  { name: "service_readings", match: under("/service_readings"), load: () => import("./serviceReadings"), serverProps: true },
  { name: "reader", match: (path) => /^\/books\/[^/]+\/chapters\/[^/]+\/?$/.test(path), load: () => import("./reader"), serverProps: true },
];

// Addresses under a section's addresses that aren't its pages: other actions that redirect
// (an invite link, "Ask to join", an event's unsubscribe link), served by Rails on their own
const NOT_PAGES = [
  /^\/groups\/join\//,
  /^\/groups\/[^/]+\/ask\/?$/,
  /^\/groups\/timeline\/?$/,
  /^\/events\/[^/]+\/unsubscribe\/?$/,
];

export function sectionFor(pathname, enabled) {
  if (NOT_PAGES.some((re) => re.test(pathname))) return null;
  const section = SECTIONS.find((s) => s.match(pathname));
  return section && enabled.includes(section.name) ? section : null;
}
