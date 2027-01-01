// Your profile at /users/edit: the page is in routes/profile.jsx.
import "../styles/tailwind.css";
import "../styles/reader.css";

import profile from "../routes/profile";
import { mountSection } from "../routes/section";

mountSection("profile-root", profile);
