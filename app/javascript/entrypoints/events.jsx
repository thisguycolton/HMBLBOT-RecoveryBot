// Events at /events/:token: the pages are in routes/events.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";
import "../styles/events.css";

import events from "../routes/events";
import { mountSection } from "../routes/section";

mountSection("events-root", events);
