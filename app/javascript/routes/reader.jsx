// A book's chapter in the reader (/books/:book/chapters/:chapter, PagesController#reader), or,
// for a members-only book this reader can't open, how to get access. Props come from the
// controller (routes/pageProps.js).
import React from "react";

import ChapterViewer from "../components/ChapterViewer";
import MembersOnlyPage from "../components/book/MembersOnlyPage";
import PropsPage from "./PropsPage";

function Chapter({ bookSlug, chapterSlug, membersOnly }) {
  if (membersOnly) return <MembersOnlyPage info={membersOnly} backHref={`/library/${membersOnly.book_slug}`} />;
  return (
    <div className="prose-headings:my-1 md:prose-headings:my-2 xl:prose-headings:my-2 prose-p:my-0 md:prose-p:my-1 xl:prose-p:my-1">
      <ChapterViewer bookSlug={bookSlug} slug={chapterSlug} className="pt-16" />
    </div>
  );
}

const routes = [{ path: "/books/:bookSlug/chapters/:chapterSlug", element: <PropsPage page={Chapter} /> }];

export default { name: "reader", routes };
