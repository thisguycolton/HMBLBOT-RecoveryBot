// A page drawn from what its controller handed it (routes/pageProps.js), inside the shell's
// Layout unless `bare`. Keyed by address: a move from one reading to another (or to the next
// page of the archive) draws a fresh page, since these pages copy their props into state.
import React from "react";
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import { usePageProps } from "./pageProps";

export default function PropsPage({ page: Page, bare = false, map }) {
  const { pathname, search } = useLocation();
  const props = usePageProps();
  const page = <Page key={`${pathname}${search}`} {...(map ? map(props) : props)} />;
  if (bare) return page;
  return <Layout isAuthenticated={document.body.dataset.currentUser === "true"}>{page}</Layout>;
}
