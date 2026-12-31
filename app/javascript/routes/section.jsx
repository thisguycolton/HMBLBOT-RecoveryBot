// A section of the site (groups, recovery, people...): the address its pages live under and
// the pages themselves. Each section's entrypoint mounts it on its own today; the one-app
// router (the single page app plan, stage 1) will load the same files, so the pages are
// written once.
//
// A route whose page draws the whole window itself (the HMBLBOT Editor, HostDeck, the docs'
// own frame) carries `handle: BARE`. Nothing reads it yet: the one-app shell will, to know
// when not to draw the sidebar and bars around the page.
import React from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { registerRouter } from "../components/shell/useShell";
import { withScrollManager } from "../components/shell/ScrollManager";

export const BARE = Object.freeze({ chrome: "bare" });

// Is the page at these matches one that draws the whole window? (the last match that says wins)
export function isBare(matches) {
  for (let i = matches.length - 1; i >= 0; i -= 1) {
    const chrome = matches[i].route.handle?.chrome;
    if (chrome) return chrome === "bare";
  }
  return false;
}

// section: { basename?, routes, scroll? (false: no ScrollManager), linkPrefix? (the sidebar's
// links under this prefix move without a load, shell/useShell followLink) }
export function createSectionRouter(section) {
  const routes = section.scroll === false ? section.routes : withScrollManager(section.routes);
  const router = createBrowserRouter(routes, section.basename ? { basename: section.basename } : undefined);
  if (section.linkPrefix) registerRouter(router, section.linkPrefix);
  return router;
}

// The entrypoints' way in: draw the section into the element with this id, once
export function mountSection(id, section) {
  const mount = document.getElementById(id);
  if (!mount) return null;
  const key = `__section_root_${id}__`;
  const existing = window[key];
  if (existing?.el === mount) return existing.router;
  const router = createSectionRouter(section);
  const root = createRoot(mount);
  window[key] = { el: mount, root, router };
  root.render(<RouterProvider router={router} />);
  return router;
}
