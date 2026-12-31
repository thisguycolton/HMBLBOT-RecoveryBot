// The one-app router (the single page app plan, stage 1): the sections the server turned on
// (SpaPage, #app-root's data-sections) share one shell that stays drawn, and moving between
// them doesn't load a new page. Each section's pages are in routes/<section>.jsx, loaded the
// first time they're needed. Sections not turned on still have their own entrypoints.
import React from "react";
import { createRoot } from "react-dom/client";

// Every section's styles, once: they already live side by side on group and profile pages
import "../styles/tailwind.css";
import "../styles/reader.css";
import "../styles/events.css";
import "../styles/writebook.css";
import "../styles/documents.css";

import AppHost, { startingSection } from "../routes/AppHost";
import { readPagePropsFrom } from "../routes/pageProps";

const mount = document.getElementById("app-root");
const enabled = (mount?.dataset.sections || "").split(",").map((s) => s.trim()).filter(Boolean);

// The section's chunk didn't load (a deploy mid-load, a dropped connection): try the page once
// more, but never over and over
function reloadOnce() {
  const key = "hb-app-reloaded";
  try {
    if (sessionStorage.getItem(key) === window.location.pathname) return;
    sessionStorage.setItem(key, window.location.pathname);
  } catch { return; }
  window.location.reload();
}

if (mount && !mount.dataset.mounted) {
  mount.dataset.mounted = "true";
  readPagePropsFrom(mount); // the controller's @props for the page this load opened
  startingSection(enabled)
    .then((initial) => {
      if (!initial) return; // the server drew this page for a section that isn't turned on: nothing to do
      try { sessionStorage.removeItem("hb-app-reloaded"); } catch { /* private mode */ }
      createRoot(mount).render(<AppHost enabled={enabled} initial={initial} />);
    })
    .catch(reloadOnce);
}
