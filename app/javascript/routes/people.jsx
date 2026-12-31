// Profiles at /people (app/controllers/people_controller.rb): someone's page (made in the
// HMBLBOT Editor at /people/me/edit) with their notes and highlights, and People, with
// what the people you follow share, and a #hashtag's notes (/people/tags/:tag).
import React from "react";
import { Outlet } from "react-router-dom";

import Layout from "../components/Layout";
import PeopleIndex from "../components/people/PeopleIndex";
import ProfilePage from "../components/people/ProfilePage";
import ProfileEditor from "../components/people/ProfileEditor";
import HashtagPage from "../components/people/HashtagPage";
import HostingPage from "../components/people/HostingPage";
import { BARE } from "./section";

const isAuthenticated = () => document.body.dataset.currentUser === "true";

function Shell() {
  return (
    <Layout isAuthenticated={isAuthenticated()}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <Outlet />
      </div>
    </Layout>
  );
}

const routes = [
  // The HMBLBOT Editor takes the whole window
  { path: "/me/edit", handle: BARE, element: <div className="ev-root w-full"><ProfileEditor /></div> },
  {
    path: "/",
    element: <Shell />,
    children: [
      { index: true, element: <PeopleIndex /> },
      { path: "tags/:tag", element: <HashtagPage /> },
      { path: "me/hosting", element: <HostingPage /> },
      { path: ":username", element: <ProfilePage /> },
    ],
  },
];

// The sidebar's links into people move without a load
export default { name: "people", basename: "/people", linkPrefix: "/people", routes };
