// Schedule polls at /schedule_polls: the pages are in routes/schedulePolls.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";

import schedulePolls from "../routes/schedulePolls";
import { mountSection } from "../routes/section";

mountSection("schedule-polls-root", schedulePolls);
