// The site's own pages (/privacy, /terms, /contact, /install, /delete-account, /testflight,
// /d/:token): the pages are in routes/site.jsx. Each view renders
// <div id="site-page" data-props="{...}">.
import "../styles/tailwind.css";
import "../styles/reader.css";

import site from "../routes/site";
import { mountSection } from "../routes/section";
import { readPagePropsFrom } from "../routes/pageProps";

readPagePropsFrom(document.getElementById("site-page"));
mountSection("site-page", site);
