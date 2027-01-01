// The Docs (/docs, DocsController) and the About and History pages (/about, /history, which
// are docs pages with an alias): components/docs/. The docs draw a frame of their own (no site
// sidebar or bars), so every page here is BARE. No basename: /about and /history aren't under /docs.
import React from "react";
import "../components/docs/docs.css";

import DocsApp from "../components/docs/DocsApp";
import DocsHome from "../components/docs/DocsHome";
import DocsSectionPage from "../components/docs/DocsSectionPage";
import DocPageView from "../components/docs/DocPageView";
import DocEditor from "../components/docs/DocEditor";
import { BARE } from "./section";

// editor: may this person edit docs pages (the page's data-props today)
export function docsRoutes({ editor = false } = {}) {
  return [
    {
      path: "/",
      handle: BARE,
      element: <DocsApp editor={!!editor} />,
      children: [
        { path: "docs", element: <DocsHome /> },
        { path: "docs/:section", element: <DocsSectionPage /> },
        { path: "docs/:section/:page", element: <DocPageView /> },
        { path: "docs/:section/:page/edit", element: <DocEditor /> },
        { path: "about", element: <DocPageView alias="about" /> },
        { path: "history", element: <DocPageView alias="history" /> },
      ],
    },
  ];
}

// DocsApp moves its own links without a load and scrolls to the top itself, so no ScrollManager.
// linkPrefix keeps what docs.jsx did before (registerRouter(router, "/docs")). A function of the
// page's props ({ editor }): the one-app router calls it with the props the section opened with.
export default function docsSection(props) {
  return { name: "docs", linkPrefix: "/docs", scroll: false, routes: docsRoutes(props) };
}
