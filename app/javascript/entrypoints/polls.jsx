// Polls at /polls and /p/:token: the pages are in routes/polls.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";

import polls from "../routes/polls";
import { mountSection } from "../routes/section";

mountSection("polls-root", polls);
