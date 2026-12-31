// The Docs, /about and /history: the pages are in routes/docs.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";
import "../components/docs/docs.css";

import docsSection from "../routes/docs";
import { mountSection } from "../routes/section";

const mount = document.getElementById("docs-app");
const props = JSON.parse(mount?.dataset.props || "{}");

mountSection("docs-app", docsSection(props));
