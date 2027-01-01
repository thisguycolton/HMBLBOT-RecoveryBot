// Your profile and account settings at /users/edit (app/controllers/profiles_controller.rb)
import React from "react";
import Layout from "../components/Layout";
import ProfilePage from "../components/profile/ProfilePage";

const routes = [
  {
    path: "/users/edit",
    element: (
      <Layout isAuthenticated>
        <div className="mx-auto max-w-7xl px-4 py-6">
          <ProfilePage />
        </div>
      </Layout>
    ),
  },
];

export default { name: "profile", routes };
