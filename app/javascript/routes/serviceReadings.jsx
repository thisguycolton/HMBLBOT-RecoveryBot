// The service readings (/service_readings), one of them (/service_readings/:id), and the form
// site admins add or change them with (new, :id/edit), ServiceReadingsController. Each page's
// props come from the controller (routes/pageProps.js).
import React from "react";

import ServiceReadingsIndex from "../components/ServiceReadingsIndex";
import ServiceReadingShow from "../components/ServiceReadingShow";
import ServiceReadingEditor from "../components/ServiceReadingEditor";
import PropsPage from "./PropsPage";

const signedIn = () => document.body.dataset.currentUser === "true";

const routes = [
  { path: "/service_readings", element: <PropsPage page={ServiceReadingsIndex} /> },
  { path: "/service_readings/new", element: <PropsPage page={ServiceReadingEditor} /> },
  { path: "/service_readings/:id/edit", element: <PropsPage page={ServiceReadingEditor} /> },
  {
    path: "/service_readings/:id",
    element: <PropsPage page={ServiceReadingShow} map={(props) => ({ ...props, isAuthenticated: signedIn() })} />,
  },
];

export default { name: "service_readings", routes };
