// The welcome wizard (/welcome): the page is in routes/welcome.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";

import welcome from "../routes/welcome";
import { mountSection } from "../routes/section";
import { readPagePropsFrom } from "../routes/pageProps";

readPagePropsFrom(document.getElementById("welcome-page"));
mountSection("welcome-page", welcome);
