// The welcome wizard a new account sees once after signing in (/welcome, WelcomeController).
// Its props (groups, where to go next) come from the controller (routes/pageProps.js).
import React from "react";
import Layout from "../components/Layout";
import WelcomeWizard from "../components/welcome/WelcomeWizard";
import { usePageProps } from "./pageProps";

function Welcome() {
  const props = usePageProps();
  return (
    <Layout isAuthenticated bottomBar={false} showFooter={false}>
      <WelcomeWizard {...props} />
    </Layout>
  );
}

const routes = [{ path: "/welcome", element: <Welcome /> }];

export default { name: "welcome", routes };
