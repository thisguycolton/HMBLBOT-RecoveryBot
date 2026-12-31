// app/javascript/entrypoints/topicificator.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";

import "../styles/tailwind.css";
import "../styles/reader.css";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import TopicificatorApp from "../components/TopicificatorApp";
import ChapterEditor from "../components/ChapterEditor";
import ChapterAdmin from "../components/ChapterAdmin";
import home from "../routes/home";
import readings from "../routes/readings";
import serviceReadings from "../routes/serviceReadings";
import reader from "../routes/reader";
import { readPagePropsFrom } from "../routes/pageProps";
import { mountSection } from "../routes/section";
import CourtVerificationForm from "../components/CourtVerificationForm";
import ScratchPaper from "../components/ScratchPaper";
import Layout from "../components/Layout";



// ---- shared flags/config ----
const body = document.body;
const isAuthenticated = body.dataset.currentUser === "true";

// The Topicificator takes the whole window: the shell's top bar only, the sidebar behind its menu
mountReact("topicificator-root", () => (
  <div className="w-full">
    <Navbar isAuthenticated={isAuthenticated} />
    <main className="pt-[var(--nav-h)]">
      <TopicificatorApp />
    </main>
  </div>
));

const csrf = document
  .querySelector('meta[name="csrf-token"]')
  ?.getAttribute("content");

if (csrf) axios.defaults.headers.common["X-CSRF-Token"] = csrf;
axios.defaults.headers.common["Accept"] = "application/json";

// ---- createRoot() guard (prevents double-mount warnings) ----
function mountReact(id, renderFn) {
  const el = document.getElementById(id);
  if (!el) return;

  const key = `__root_${id}__`;
  const existing = window[key];
  const root = existing?.el === el ? existing.root : createRoot(el);
  window[key] = { root, el };

  root.render(renderFn(el));
}


// ---------------- Chapter Editor ----------------
mountReact("chapter-editor", (edit) => (
  <>
    <Navbar isAuthenticated={isAuthenticated} />
    <main className="pt-[var(--nav-h,56px)]">
      <ChapterEditor bookSlug={edit.dataset.bookSlug} slug={edit.dataset.chapterSlug} />
    </main>
  </>
));

// ---------------- Chapter Admin ----------------
mountReact("chapter-admin", (admin) => (
  <>
    <Navbar isAuthenticated={isAuthenticated} />
    <ChapterAdmin bookSlug={admin.dataset.bookSlug} slug={admin.dataset.chapterSlug} />
  </>
));

// ---------------- Court Verification ----------------
mountReact("court-verification-root", (rootEl) => (
  <Layout isAuthenticated={isAuthenticated}>
    <CourtVerificationForm group={rootEl.dataset.group ? JSON.parse(rootEl.dataset.group) : null} />
  </Layout>
));

// ---------------- Scratch Paper ----------------
mountReact("scratchpaper-root", () => (
  <Layout isAuthenticated={isAuthenticated}>
    <ScratchPaper />
  </Layout>
));

// ---------------- Home Page (Landing) ----------------
// routes/home.jsx, shared with the one-app router
mountSection("home-root", home);

// ---------------- Readings, service readings, the book reader ----------------
// routes/readings.jsx, serviceReadings.jsx and reader.jsx, shared with the one-app router;
// each view renders <div id="…-page" data-props="{...}"> with what its controller handed it
for (const [id, section] of [["readings-page", readings], ["service-readings-page", serviceReadings], ["reader-page", reader]]) {
  const mount = document.getElementById(id);
  if (mount) {
    readPagePropsFrom(mount);
    mountSection(id, section);
  }
}
