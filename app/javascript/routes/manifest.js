// The sections the one-app router (entrypoints/app.jsx) can draw, and which addresses belong
// to each. A section only moves in place when the server turned it on for this browser
// (SpaPage: #app-root's data-sections); a link to any other address is an ordinary page load.
// Each `load` is its own chunk, fetched the first time the section is needed.
export const SECTIONS = [
  { name: "groups", prefix: "/groups", load: () => import("./groups") },
  { name: "recovery", prefix: "/recovery", load: () => import("./recovery") },
  { name: "people", prefix: "/people", load: () => import("./people") },
];

// Addresses under a section's prefix that aren't its pages: other actions that redirect
// (an invite link, "Ask to join"), served by Rails on their own
const NOT_PAGES = [/^\/groups\/join\//, /^\/groups\/[^/]+\/ask\/?$/, /^\/groups\/timeline\/?$/];

export function sectionFor(pathname, enabled) {
  if (NOT_PAGES.some((re) => re.test(pathname))) return null;
  const section = SECTIONS.find((s) => pathname === s.prefix || pathname.startsWith(`${s.prefix}/`));
  return section && enabled.includes(section.name) ? section : null;
}
