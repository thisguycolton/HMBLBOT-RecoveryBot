// A member's own recovery tools at /recovery: the pages are in routes/recovery.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";

import recovery from "../routes/recovery";
import { mountSection } from "../routes/section";

mountSection("recovery-root", recovery);
