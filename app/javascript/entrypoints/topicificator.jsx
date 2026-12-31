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
import ChapterViewer from "../components/ChapterViewer";
import MembersOnlyPage from "../components/book/MembersOnlyPage";
import ChapterAdmin from "../components/ChapterAdmin";
import ReadingArchive from "../components/ReadingArchive";
import ReadingEditor from "../components/ReadingEditor";
import ReadingShow from "../components/ReadingShow";
import MyReadings from "../components/MyReadings";
import home from "../routes/home";
import { mountSection } from "../routes/section";
import CourtVerificationForm from "../components/CourtVerificationForm";
import ScratchPaper from "../components/ScratchPaper";
import ServiceReadingsIndex from "../components/ServiceReadingsIndex";
import ServiceReadingShow from "../components/ServiceReadingShow";
import ServiceReadingEditor from "../components/ServiceReadingEditor";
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


// ---------------- Chapter Viewer ----------------
mountReact("chapter-viewer", (mount) => {
  // A members-only book this reader can't open (PagesController#reader): how to get access
  if (mount.dataset.membersOnly) {
    const info = JSON.parse(mount.dataset.membersOnly);
    return (
      <Layout isAuthenticated={isAuthenticated}>
        <MembersOnlyPage info={info} backHref={`/library/${info.book_slug}`} />
      </Layout>
    );
  }

  let bookSlug = mount.dataset.bookSlug;
  let chapterSlug = mount.dataset.chapterSlug;

  if (!bookSlug) {
    const m = location.pathname.match(/\/books\/([^/]+)\/chapters\/([^/]+)/);
    if (m) {
      bookSlug = m[1];
      chapterSlug = chapterSlug || m[2];
    }
  }

  if (!bookSlug) {
    const meta = document.querySelector('meta[name="hb:book-slug"]');
    if (meta) bookSlug = meta.content;
  }

  if (!bookSlug || !chapterSlug) {
    console.error("Missing bookSlug or chapterSlug for ChapterViewer", {
      bookSlug,
      chapterSlug,
    });
    return (
      <>
        <Navbar isAuthenticated={isAuthenticated} />
        <div className="p-6 text-red-600">Missing book or chapter.</div>
      </>
    );
  }

  return (
    <Layout isAuthenticated={isAuthenticated}>
      <div className="prose-headings:my-1 md:prose-headings:my-2 xl:prose-headings:my-2 prose-p:my-0 md:prose-p:my-1 xl:prose-p:my-1">
        <ChapterViewer bookSlug={bookSlug} slug={chapterSlug} className="pt-16" />
      </div>
    </Layout>
  );
});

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

// ---------------- Reading Archive ----------------
mountReact("reading-archive-root", (rootEl) => {
  const readings = JSON.parse(rootEl.dataset.readings || "[]");
  const tags = JSON.parse(rootEl.dataset.tags || "[]");

  return (
    <Layout isAuthenticated={isAuthenticated}>
      <ReadingArchive
        readings={readings}
        tags={tags}
        notice={rootEl.dataset.notice || null}
        selectedTag={rootEl.dataset.selectedTag || null}
        page={Number(rootEl.dataset.page) || 1}
        pages={Number(rootEl.dataset.pages) || 1}
        total={Number(rootEl.dataset.total) || readings.length}
        query={rootEl.dataset.query || ""}
      />
    </Layout>
  );
});

// ---------------- My Readings ----------------
mountReact("my-readings-root", (rootEl) => {
  const readings = JSON.parse(rootEl.dataset.readings || "[]");

  return (
    <Layout isAuthenticated={isAuthenticated}>
      <MyReadings readings={readings} />
    </Layout>
  );
});

// ---------------- Reading Editor ----------------
mountReact("reading-editor-root", (rootEl) => {
  const reading = JSON.parse(rootEl.dataset.reading || "{}");
  const currentUser = JSON.parse(rootEl.dataset.currentUser || "null");
  const tags = JSON.parse(rootEl.dataset.tags || "[]");

  return (
    <>
    <Navbar isAuthenticated={isAuthenticated} />
    <ReadingEditor
      reading={reading}
      currentUser={currentUser}
      tags={tags}
    />
    </>
  );
});

// ---------------- Reading Show ----------------
mountReact("reading-show-root", (rootEl) => {
  const reading = JSON.parse(rootEl.dataset.reading || "{}");
  const currentUser = JSON.parse(rootEl.dataset.currentUser || "null");


  return (
    <>
        <Layout
    isAuthenticated={isAuthenticated}
  >
      <ReadingShow reading={reading} currentUser={currentUser}/>
      </Layout>
    </>
  );
});

// ---------------- Scratch Paper ----------------
mountReact("scratchpaper-root", () => (
  <Layout isAuthenticated={isAuthenticated}>
    <ScratchPaper />
  </Layout>
));

// ---------------- Service Readings Index ----------------
mountReact("service-readings-root", (rootEl) => {
  const serviceReadings = JSON.parse(rootEl.dataset.serviceReadings || "[]");
  const isAdmin = rootEl.dataset.isAdmin === "true";

  return (
    <Layout isAuthenticated={isAuthenticated}>
      <ServiceReadingsIndex
        serviceReadings={serviceReadings}
        isAdmin={isAdmin}
      />
    </Layout>
  );
});

// ---------------- Service Reading Show ----------------

mountReact("service-reading-show-root", (el) => {
  const reading = JSON.parse(el.dataset.reading || "{}");
  const isAdmin = el.dataset.admin === "true";

  return (
    <Layout isAuthenticated={isAuthenticated}>
      <ServiceReadingShow
        reading={reading}
        notice={el.dataset.notice}
        isAdmin={isAdmin}
        isAuthenticated={isAuthenticated}
      />
    </Layout>
  );
});

// ---------------- Service Reading New / Edit ----------------
mountReact("service-reading-editor-root", (el) => {
  const reading = JSON.parse(el.dataset.reading || "{}");

  return (
    <Layout isAuthenticated={isAuthenticated}>
      <ServiceReadingEditor reading={reading} />
    </Layout>
  );
});

// ---------------- Home Page (Landing) ----------------
// routes/home.jsx, shared with the one-app router
mountSection("home-root", home);
