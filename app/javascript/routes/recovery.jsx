// A member's own recovery tools at /recovery (app/controllers/recovery_controller.rb): their
// chips, the nightly 10th step and gratitude lists (only ever their own, unless they send one
// to their sponsor), their step work, their sponsors and sponsees, and giving chips for a group they host for.
import React from "react";
import { Outlet } from "react-router-dom";

import Layout from "../components/Layout";
import ChipsPage from "../components/recovery/ChipsPage";
import InventoryPage from "../components/recovery/InventoryPage";
import GratitudePage from "../components/recovery/GratitudePage";
import GivePage from "../components/recovery/GivePage";
import SponsorshipPage from "../components/recovery/SponsorshipPage";
import StepsPage from "../components/recovery/steps/StepsPage";
import StepWorkPage from "../components/recovery/steps/StepWorkPage";
import WorksheetEditor from "../components/recovery/steps/WorksheetEditor";

function Shell() {
  return (
    <Layout isAuthenticated>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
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
      { index: true, element: <ChipsPage /> },
      { path: "inventory", element: <InventoryPage /> },
      { path: "inventory/:on", element: <InventoryPage /> },
      { path: "gratitude", element: <GratitudePage /> },
      { path: "gratitude/:on", element: <GratitudePage /> },
      { path: "give", element: <GivePage /> },
      { path: "sponsorship", element: <SponsorshipPage /> },
      { path: "sponsorship/:id", element: <SponsorshipPage /> },
      { path: "steps", element: <StepsPage /> },
      { path: "steps/:id", element: <StepWorkPage /> },
      { path: "steps/:id/edit", element: <WorksheetEditor /> },
      // Site Admin > Step worksheets: a site-wide worksheet, in the same editor
      { path: "steps/templates/:id/edit", element: <WorksheetEditor template /> },
    ],
  },
];

// The sidebar's links into recovery move without a load
export default { name: "recovery", basename: "/recovery", linkPrefix: "/recovery", routes };
