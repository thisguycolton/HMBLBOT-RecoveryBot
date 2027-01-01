// The one-app router's host (entrypoints/app.jsx): draws the shell once (AppShell) and the
// section the address belongs to inside it. Moving within a section is that section's own
// React Router, as before. Moving to another section:
//   1. loads the section's chunk and, at the same time, asks the page's own Rails controller
//      whether the page can open (SpaPage's navigation check: X-HB-Navigate: 1)
//   2. on { title }: adds the address to the history, makes the section's router from it, and
//      swaps it in (with a cross-fade where the browser has view transitions)
//   3. on anything else (a redirect, signed out, an error, a chunk that's gone after a deploy,
//      a newer build on the server): loads the address for real
// Back and Forward across sections swap routers the same way, without asking again.
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { RouterProvider } from "react-router-dom";
import { AppShell } from "../components/Layout";
import { createSectionRouter, isBare } from "./section";
import { sectionFor } from "./manifest";
import { setSectionMove } from "./sectionMove";
import { hasPageProps, pagePropsAt, setPageProps } from "./pageProps";

// The address as the section's own router sees it (its basename taken off)
function inSection(def, url) {
  const rest = def.basename ? url.pathname.slice(def.basename.length) || "/" : url.pathname;
  return `${rest}${url.search}${url.hash}`;
}

// A section's routes file exports its pages, or (docs) a function of the page's props
function sectionDef(mod, url) {
  const def = mod.default;
  return typeof def === "function" ? def(pagePropsAt(url.pathname, url.search)) : def;
}

function openSection(section, mod, url) {
  const def = sectionDef(mod, url);
  return { section: { ...section, def }, router: createSectionRouter(def) };
}

// React Router keeps { usr, key, idx } in each history entry; a section's router made later
// reads them, so Back and scroll positions line up across sections
const newKey = () => Math.random().toString(36).slice(2, 10);

function loadForReal(href) {
  window.location.assign(href);
}

// The build of app.jsx this page runs, to notice a deploy (the check answers the server's)
const myBuild = () => document.querySelector('script[type="module"][src*="/app-"], script[type="module"][src$="/app.jsx"]')?.getAttribute("src") || null;

async function check(href) {
  const res = await fetch(href, {
    headers: { "X-HB-Navigate": "1", Accept: "application/json" },
    credentials: "same-origin",
    redirect: "manual",
  });
  if (res.status !== 200) return null;
  const data = await res.json().catch(() => null);
  if (!data || typeof data.title !== "string") return data?.redirect ? { redirect: data.redirect } : null;
  if (data.build && myBuild() && data.build !== myBuild()) return null; // a deploy since: load the new code
  return data; // { title, props?, build? }
}

function swap(apply) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) return apply();
  // A second move before the first one's fade finished skips that fade: nothing's wrong
  const fade = document.startViewTransition(() => flushSync(apply));
  for (const done of [fade.ready, fade.finished, fade.updateCallbackDone]) done?.catch(() => {});
  return undefined;
}

export default function AppHost({ enabled, initial }) {
  const [current, setCurrent] = useState(initial); // { section, router }: what's drawn
  // The router that's live now, which can run ahead of what's drawn while a swap waits for its
  // fade. null between disposing one router and making the next.
  const live = useRef(initial);
  const ticket = useRef(0);

  useEffect(() => {
    // Draw a new section's router (made from the address the history now has). A newer move
    // or Back may replace it before its fade comes round: then it's skipped.
    function show(next, kind) {
      live.current?.router.dispose();
      setSectionMove(kind);
      live.current = next;
      swap(() => { if (live.current === next) setCurrent(next); });
    }

    // Move to an address: in place when one of the turned-on sections owns it
    async function go(href, { replace = false } = {}) {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return loadForReal(href);
      const section = sectionFor(url.pathname, enabled);
      const now = live.current;
      if (!section || !now) return loadForReal(url.href);
      if (section.name === now.section.name && !section.serverProps) {
        now.router.navigate(inSection(now.section.def, url), { replace });
        return undefined;
      }
      const mine = ++ticket.current;
      document.documentElement.classList.add("hb-moving");
      try {
        const same = section.name === now.section.name;
        const [mod, answer] = await Promise.all([same ? null : section.load(), check(url.href)]);
        if (mine !== ticket.current) return undefined; // tapped somewhere else meanwhile
        if (!answer) return loadForReal(url.href);
        if (answer.redirect) return loadForReal(answer.redirect);
        setPageProps(url.pathname, url.search, answer.props);
        document.title = answer.title;
        // A move inside a section whose pages draw from their controller: now it can move
        if (same) {
          if (live.current === now) now.router.navigate(inSection(now.section.def, url), { replace });
          else loadForReal(url.href);
          return undefined;
        }
        const idx = (window.history.state?.idx ?? 0) + 1;
        const state = { usr: null, key: newKey(), idx };
        if (replace) window.history.replaceState(state, "", `${url.pathname}${url.search}${url.hash}`);
        else window.history.pushState(state, "", `${url.pathname}${url.search}${url.hash}`);
        show(openSection(section, mod, url), "push");
      } catch {
        if (mine === ticket.current) loadForReal(url.href);
      } finally {
        if (mine === ticket.current) document.documentElement.classList.remove("hb-moving");
      }
      return undefined;
    }

    // Back or Forward: this listens in the capture phase, so it runs before the routers hear
    // about it. Inside the live router's section, that router handles it. Otherwise the live
    // router goes before it can try to draw an address it doesn't have, and the section the
    // address belongs to is drawn.
    async function onPop() {
      const url = new URL(window.location.href);
      const section = sectionFor(url.pathname, enabled);
      const now = live.current;
      const mine = ++ticket.current;
      // A page that draws from its controller, but whose props this tab never got: load it
      const noProps = section?.serverProps && !hasPageProps(url.pathname, url.search);
      if (now && section?.name === now.section.name && !noProps) return undefined;
      now?.router.dispose();
      live.current = null;
      if (!section || noProps) return loadForReal(url.href);
      try {
        const mod = await section.load();
        if (mine !== ticket.current) return undefined; // another Back or Forward since
        show(openSection(section, mod, url), "pop");
      } catch {
        if (mine === ticket.current) loadForReal(url.href);
      }
      return undefined;
    }

    // Any link on the page to an address the app owns (a sidebar row, a card, a notification),
    // unless something already handled it (React Router's own links) or it's meant elsewhere
    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.dataset.reload !== undefined) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || !sectionFor(url.pathname, enabled)) return;
      // A link to this same address with only a #hash: let the browser scroll
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return;
      e.preventDefault();
      go(url.href);
    }

    window.hbApp = { navigate: go, owns: (path) => !!sectionFor(path, enabled) };
    window.addEventListener("popstate", onPop, true);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("popstate", onPop, true);
      document.removeEventListener("click", onClick);
      delete window.hbApp;
    };
  }, [enabled]);

  // The shell stays drawn while sections swap under it; a page that draws the whole window
  // itself (the HMBLBOT Editor, HostDeck) goes without it
  const { router } = current;
  const bare = useSyncExternalStore(router.subscribe, () => isBare(router.state.matches));
  const page = <RouterProvider key={current.section.name} router={router} />;
  return bare ? page : <AppShell>{page}</AppShell>;
}

// The section the page was loaded at, ready to draw (null if none of the turned-on ones own it)
export async function startingSection(enabled) {
  const section = sectionFor(window.location.pathname, enabled);
  if (!section) return null;
  const mod = await section.load();
  return openSection(section, mod, new URL(window.location.href));
}
