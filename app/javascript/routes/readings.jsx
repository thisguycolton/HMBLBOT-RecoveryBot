// The readings archive (/readings), your own readings (/readings/mine), one reading
// (/readings/:id), and the reading form (/readings/new, /readings/:id/edit), ReadingsController.
// Each page's props come from the controller (routes/pageProps.js).
import React from "react";

import Navbar from "../components/Navbar";
import ReadingArchive from "../components/ReadingArchive";
import MyReadings from "../components/MyReadings";
import ReadingShow from "../components/ReadingShow";
import ReadingEditor from "../components/ReadingEditor";
import PropsPage from "./PropsPage";
import { BARE } from "./section";

// The form draws the whole window under the top bar alone
function Editor(props) {
  return (
    <>
      <Navbar isAuthenticated={document.body.dataset.currentUser === "true"} />
      <ReadingEditor {...props} />
    </>
  );
}

const routes = [
  { path: "/readings", element: <PropsPage page={ReadingArchive} /> },
  { path: "/readings/mine", element: <PropsPage page={MyReadings} /> },
  { path: "/readings/new", handle: BARE, element: <PropsPage page={Editor} bare /> },
  { path: "/readings/:id/edit", handle: BARE, element: <PropsPage page={Editor} bare /> },
  { path: "/readings/:id", element: <PropsPage page={ReadingShow} /> },
];

export default { name: "readings", routes };
