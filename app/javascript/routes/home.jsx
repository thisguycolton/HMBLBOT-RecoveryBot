// The home page at / (PagesController#home): what RecoveryBot is and how it works.
import React from "react";
import Layout from "../components/Layout";
import HomePage from "../components/HomePage";

const isAuthenticated = () => document.body.dataset.currentUser === "true";

const routes = [
  { path: "/", element: <Layout isAuthenticated={isAuthenticated()}><HomePage /></Layout> },
];

export default { name: "home", routes };
