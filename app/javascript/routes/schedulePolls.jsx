// Schedule polls at /schedule_polls (app/controllers/schedule_polls_controller.rb):
// the list, new and edit pages for organizers, and the public voting page.
import React from "react";
import { Outlet } from "react-router-dom";

import Layout from "../components/Layout";
import PollsIndex from "../components/schedule_polls/PollsIndex";
import PollForm from "../components/schedule_polls/PollForm";
import PollPage from "../components/schedule_polls/PollPage";

const isAuthenticated = () => document.body.dataset.currentUser === "true";

function Shell() {
  return (
    <Layout isAuthenticated={isAuthenticated()}>
      <div className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </div>
    </Layout>
  );
}

const routes = [
  {
    path: "/",
    element: <Shell />,
    children: [
      { index: true, element: <PollsIndex /> },
      { path: "new", element: <PollForm /> },
      { path: ":token", element: <PollPage /> },
      { path: ":token/edit", element: <PollForm /> },
    ],
  },
];

export default { name: "schedule_polls", basename: "/schedule_polls", routes };
