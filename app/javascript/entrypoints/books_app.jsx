// The library at /library: the pages are in routes/library.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";

import library from "../routes/library";
import { mountSection } from "../routes/section";

mountSection("books-root", library);
