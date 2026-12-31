// Events at /events/:token (app/controllers/events_controller.rb): the event page, and the
// HMBLBOT Editor at /events/:token/edit.
import React from "react";
import { Outlet } from "react-router-dom";

import Layout from "../components/Layout";
import EventPage from "../components/events/EventPage";
import EventEditor from "../components/events/editor/EventEditor";
import { BARE } from "./section";

const isAuthenticated = () => document.body.dataset.currentUser === "true";

function PageShell() {
  return (
    <div className="ev-root w-full">
      <Layout isAuthenticated={isAuthenticated()}>
        <Outlet />
      </Layout>
    </div>
  );
}

const routes = [
  { path: "/:token/edit", handle: BARE, element: <div className="ev-root w-full"><EventEditor /></div> },
  { path: "/:token", element: <PageShell />, children: [{ index: true, element: <EventPage /> }] },
];

export default { name: "events", basename: "/events", routes };
