// Groups at /groups: the pages are in routes/groups.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";
import "../styles/events.css";
import "../styles/writebook.css";
import "../styles/documents.css";

import groups from "../routes/groups";
import { mountSection } from "../routes/section";

mountSection("groups-root", groups);
