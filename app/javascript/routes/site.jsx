// The site's own pages: the privacy policy (/privacy), the terms of use (/terms), the contact
// form (/contact), getting the app (/install), deleting an account (/delete-account), asking to
// try the iPhone or Android app (/testflight), and a group decision shared by link (/d/:token).
// Each page's props come from its controller (routes/pageProps.js).
import React from "react";

import Layout from "../components/Layout";
import PrivacyPage from "../components/site/PrivacyPage";
import TermsPage from "../components/site/TermsPage";
import ContactPage from "../components/site/ContactPage";
import InstallPage from "../components/site/InstallPage";
import DeleteAccountPage from "../components/site/DeleteAccountPage";
import TestflightPage from "../components/site/TestflightPage";
import DecisionSharePage from "../components/site/DecisionSharePage";
import { usePageProps } from "./pageProps";

function SitePage({ page: Page }) {
  const props = usePageProps();
  return (
    <Layout isAuthenticated={document.body.dataset.currentUser === "true"}>
      <Page {...props} />
    </Layout>
  );
}

const routes = [
  { path: "/privacy", element: <SitePage page={PrivacyPage} /> },
  { path: "/terms", element: <SitePage page={TermsPage} /> },
  { path: "/contact", element: <SitePage page={ContactPage} /> },
  { path: "/install", element: <SitePage page={InstallPage} /> },
  { path: "/delete-account", element: <SitePage page={DeleteAccountPage} /> },
  { path: "/testflight", element: <SitePage page={TestflightPage} /> },
  { path: "/d/:token", element: <SitePage page={DecisionSharePage} /> },
];

// These pages scroll themselves (#anchors in the privacy policy): ScrollManager handles that
export default { name: "site", routes };
