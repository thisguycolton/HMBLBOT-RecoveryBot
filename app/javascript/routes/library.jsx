// The library at /library (PagesController#library): every book, a book's contents, its edit
// page, and your highlights. The chapter reader (/books/:book/chapters/:chapter) is still its
// own page (entrypoints/topicificator.jsx).
import React from "react";
import { Link, Outlet, useRouteError } from "react-router-dom";

import Layout from "../components/Layout";
import BooksIndex from "../components/book/BooksIndex";
import BookEdit from "../components/book/BookEdit";
import BookToc from "../components/book/BookToc";
import HighlightsPage from "../components/book/HighlightsPage";

const isAuthenticated = () => document.body.dataset.currentUser === "true";

function ErrorBoundary() {
  const err = useRouteError();
  return (
    <div className="mx-auto max-w-2xl p-6 text-red-600">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <pre className="mt-3 text-sm whitespace-pre-wrap">
        {err?.statusText || err?.message || String(err)}
      </pre>
      <Link className="underline" to="/">Back to Library</Link>
    </div>
  );
}

function LibraryShell() {
  return (
    <Layout isAuthenticated={isAuthenticated()}>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </div>
    </Layout>
  );
}

const routes = [
  {
    path: "/",
    element: <LibraryShell />,
    errorElement: <ErrorBoundary />,
    children: [
      { index: true, element: <BooksIndex /> },
      { path: "highlights", element: <HighlightsPage /> },
      { path: "highlights/:token", element: <HighlightsPage /> },
      { path: ":slug", element: <BookToc /> },
      { path: ":slug/edit", element: <BookEdit /> },
    ],
  },
];

export default { name: "library", basename: "/library", routes };
