// Profiles at /people: the pages are in routes/people.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";
import "../styles/events.css";
import "../styles/writebook.css";

import people from "../routes/people";
import { mountSection } from "../routes/section";

mountSection("people-root", people);
