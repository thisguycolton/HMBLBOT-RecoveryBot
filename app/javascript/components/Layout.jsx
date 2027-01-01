import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from "lucide-react";
import Footer from "./Footer";
import { ShellLogo } from "./brand/Logo";
import BottomBar from "./shell/BottomBar";
import { ChromeSheets, useChrome } from "./shell/Chrome";
import { PUSH_WIDTH } from "./shell/Sheet";
import { pageInfo } from "./shell/pageInfo";
import { isShareView } from "./shell/shareView";
import Sidebar from "./shell/Sidebar";
import TopBar from "./shell/TopBar";
import { ShellContext, useMedia, usePath, useNav, useRail, useTheme } from "./shell/useShell";
import { forgetPushAfterSignOut, isStandalone, registerServiceWorker } from "../lib/push";
import { edgeSwipe, swipeToDismiss } from "../lib/swipe";

// The site's shell, around every page: the sidebar on the left (categories with sub menus),
// the bar along the top (search, Donate, theme, notifications, account), and the stage, the
// rounded panel the page itself sits in. A page can hand the shell a side panel (PageAside):
// the column beside the stage on wide screens, a sheet from the bottom bar on phones.
// `fill`: the page takes the stage as it is, with no footer or padding under it (the chat).
//
// Under the one-app router (routes/AppHost.jsx) the shell is drawn once, by AppShell, and stays
// while pages and sections change. A page's own <Layout> then draws nothing of its own: it
// hands its options (fill, showFooter, bottomBar) to that shell and renders its children.
const HostShell = createContext(null);

export default function Layout(props) {
  const host = useContext(HostShell);
  const [share] = useState(isShareView);
  if (host) return <NestedLayout host={host} {...props} />;
  return share ? <ShareLayout>{props.children}</ShareLayout> : <Shell {...props} />;
}

function NestedLayout({ host, children, showFooter = true, fill = false, bottomBar = true }) {
  useLayoutEffect(() => {
    host.set({ showFooter, fill, bottomBar });
    return () => host.set(null);
  }, [host, showFooter, fill, bottomBar]);
  return children;
}

// The shell for the one-app router: drawn once, with the options of the page inside it
export function AppShell({ children }) {
  const [share] = useState(isShareView);
  const [options, setOptions] = useState(null);
  const host = useMemo(() => ({ set: setOptions }), []);
  const page = <HostShell.Provider value={host}>{children}</HostShell.Provider>;
  if (share) return <ShareLayout>{page}</ShareLayout>;
  return <Shell isAuthenticated={document.body.dataset.currentUser === "true"} {...(options || {})}>{page}</Shell>;
}

function Shell({ children, isAuthenticated, showFooter: footer = true, fill = false, bottomBar = true }) {
  const showFooter = footer && !fill;
  const nav = useNav();
  const theme = useTheme();
  const path = usePath();
  const chrome = useChrome();
  const [rail, toggleRail] = useRail();
  const [submenu, setSubmenu] = useState(false);
  const [panelTarget, setPanelTarget] = useState(null);
  const [wideAside, setWideAside] = useState(null);
  const [phoneAside, setPhoneAside] = useState(null);
  const wide = useMedia("(min-width: 1280px)");
  const asideTarget = wide ? wideAside : phoneAside;
  const [aside, setAside] = useState(null); // { title } while a page shows a side panel
  const [asideOpen, setAsideOpen] = useState(false);

  // The service worker shows push notifications (lib/push.js); logging out, this browser stops getting them
  useEffect(() => { registerServiceWorker().then(() => forgetPushAfterSignOut()); }, []);
  // In the apps, the last page's shell stands in until this one draws (layouts/_app_launch_body)
  useLayoutEffect(() => { document.getElementById("shell-ghost")?.remove(); }, []);
  useEffect(() => { chrome.close(); setAsideOpen(false); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  // #today opens the Today panel (the app's day count widget links to recoverybot://open/#today)
  useEffect(() => {
    const check = () => {
      if (window.location.hash !== "#today") return;
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      chrome.show("today");
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!asideOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setAsideOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [asideOpen]);

  const context = useMemo(() => ({ asideTarget, setAside }), [asideTarget]);
  const openAside = useCallback(() => setAsideOpen(true), []);
  const homeActive = path === "/people" || path === "/";
  const push = usePush(asideOpen && !wide ? "aside" : chrome.open === "menu" || chrome.open === "today" ? chrome.open : null);
  const closePush = () => (push?.which === "aside" ? setAsideOpen(false) : chrome.close());
  const page = useRef(null);
  const closeRef = useRef(closePush);
  closeRef.current = closePush;
  // While a side sheet shows, swiping the page back over it (from anywhere) closes it: the page
  // follows the finger, then slides home or back aside
  const pushedSide = push?.open ? push.side : null;
  useEffect(() => {
    if (!pushedSide) return undefined;
    return swipeToDismiss(document, {
      directions: [pushedSide === "left" ? "left" : "right"],
      targets: () => [page.current],
      onDismiss: () => closeRef.current(),
    });
  }, [pushedSide]);
  // In the app (and the home-screen app), a swipe in from the left edge opens the menu on phones
  const showMenu = useRef(null);
  showMenu.current = () => { if (!chrome.open && window.innerWidth < 1024) chrome.show("menu"); };
  useEffect(() => (isStandalone() ? edgeSwipe(() => showMenu.current()) : undefined), []);

  return (
    <ShellContext.Provider value={context}>
      <div className="shell min-h-dvh w-full self-stretch bg-[#ececec] text-slate-900 dark:bg-neutral-950 dark:text-neutral-100 [&_.shell-side_p]:!font-sans [&_.shell-side_p]:!text-left">
        {/* The page layer: everything but the sheets. A side sheet lies under it, and it slides
            aside as one rounded card to show it (usePush) */}
        <div ref={page} className="shell-page bg-[#ececec] dark:bg-neutral-950" style={pushStyle(push)}>
        {push?.open && <button type="button" aria-label="Close" onClick={closePush} className="absolute inset-0 z-[3000] cursor-default !bg-transparent" />}
        {/* The column folds down to its icons and back (useRail), remembered in this browser. Opening
            one of its sub menus folds the list down to its icons too, and the sub menu slides into
            the room that leaves (Sidebar.jsx), so the column keeps its width and the page doesn't move */}
        <aside className={`shell-side fixed inset-y-0 left-0 z-40 hidden w-[var(--side-w)] flex-col overflow-hidden motion-safe:transition-[width] motion-safe:duration-200 lg:flex print:!hidden`}>
          <a href={isAuthenticated ? "/people" : "/"} className={`flex h-16 shrink-0 items-center !text-slate-900 dark:!text-white ${rail ? "justify-center" : "px-7"}`} aria-label="RecoveryBot home">
            <ShellLogo mark={rail} loading={isAuthenticated && !nav} />
          </a>
          <div className="flex min-h-0 flex-1">
            <div className={`flex shrink-0 flex-col ${submenu && !rail ? "w-[4.75rem]" : "w-full"} ease-out motion-safe:transition-[width] motion-safe:duration-[220ms]`}>
              <div className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-4 pb-4 pt-2">
                <Sidebar nav={nav} isAuthenticated={isAuthenticated} path={path} mode={rail ? "rail" : "column"} panelTarget={panelTarget} onSubmenu={setSubmenu} />
              </div>
              <div className="shrink-0 border-t border-neutral-300/70 px-4 py-2 dark:border-neutral-800">
                <button type="button" onClick={toggleRail} aria-expanded={!rail} aria-label={rail ? "Expand the menu" : "Collapse the menu"} title={rail ? "Show the menu's names" : "Fold the menu down to icons"}
                  className="flex w-full items-center gap-3 overflow-hidden whitespace-nowrap rounded-xl !bg-transparent px-3 py-2 text-[0.94rem] text-slate-500 hover:!bg-white/60 hover:text-slate-800 dark:text-neutral-400 dark:hover:!bg-neutral-800/60 dark:hover:text-white">
                  {rail ? <PanelLeftOpen className="size-5 shrink-0" /> : <PanelLeftClose className="size-5 shrink-0" />}
                  <span className={`transition-opacity duration-150 ${rail || submenu ? "opacity-0" : ""}`} aria-hidden="true">Collapse</span>
                </button>
              </div>
            </div>
            {/* Where an open sub menu goes */}
            <div ref={setPanelTarget} className="relative min-w-0 flex-1" />
          </div>
        </aside>

        <div data-pull-refresh data-shell-top className={`fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] bg-[#ececec] lg:left-[var(--side-w)] motion-safe:transition-[left] motion-safe:duration-200 dark:bg-neutral-950 print:!hidden ${chrome.open ? "z-[2100]" : ""}`}>
          <TopBar nav={nav} isAuthenticated={isAuthenticated} theme={theme} bottomMenu
            onMenu={() => chrome.show("menu")} onSearch={() => chrome.show("search")} searching={chrome.open === "search"} onSearchDone={chrome.close} onDonate={() => chrome.show("donate")} onCourt={() => chrome.show("court")}
            onAside={openAside} asideLabel={aside?.title || "Info"} />
        </div>

        {/* The window scrolls, so the stage's rounded corner would scroll away under the top bar:
            this stays put over that corner, drawn in the shell's color (the bar is solid on wide screens) */}
        <div aria-hidden="true"
          className="pointer-events-none fixed left-[var(--side-w)] motion-safe:transition-[left] motion-safe:duration-200 top-[var(--nav-h)] z-40 hidden size-8 bg-[radial-gradient(circle_at_100%_100%,transparent_31.5px,#ececec_32px)] dark:bg-[radial-gradient(circle_at_100%_100%,transparent_31.5px,var(--color-neutral-950)_32px)] lg:block print:!hidden" />
        {/* The same corner in the open sub menu's lighter backdrop (Sidebar.jsx), fading with it */}
        <div aria-hidden="true"
          className={`pointer-events-none fixed left-[var(--side-w)] top-[var(--nav-h)] z-40 hidden size-8 bg-[radial-gradient(circle_at_100%_100%,transparent_31.5px,#f6f6f6_32px)] transition-opacity ease-out dark:bg-[radial-gradient(circle_at_100%_100%,transparent_31.5px,#101010_32px)] lg:block print:!hidden ${submenu && !rail ? "opacity-100 duration-200" : "opacity-0 duration-150"}`} />

        <div className="pt-[var(--nav-space,var(--nav-h))] lg:pl-[var(--side-w)] motion-safe:transition-[padding] motion-safe:duration-200 print:!p-0" style={push ? { marginTop: -push.y } : undefined}>
          <div className="stage flex min-h-[calc(100dvh-var(--nav-h))] overflow-clip bg-white dark:bg-neutral-900 max-lg:rounded-b-[28px] lg:rounded-l-[32px] print:!rounded-none">
            <main className={`flex min-w-0 flex-1 flex-col ${fill ? "" : showFooter ? "pb-10" : "pb-24 lg:pb-0"}`}>
              <div className="flex-1">{children}</div>
            </main>

            {/* The page's side panel on wide screens: the column beside the stage */}
            <aside aria-label={aside?.title || "Side panel"} className={`${aside ? "xl:block" : ""} hidden xl:w-[24rem] xl:shrink-0 print:!hidden`}>
              <div ref={setWideAside} className="sticky top-[var(--nav-h)] max-h-[calc(100dvh-var(--nav-h))] overflow-y-auto py-12 pl-2 pr-8" />
            </aside>
          </div>
          {/* Under the stage, on the shell's own color: scrolled down to it, the stage's bottom
              corner rounds like its top one, so the page reads as one contained card */}
          {showFooter && <div className={bottomBar ? "pb-20 lg:pb-0" : ""}><Footer /></div>}
        </div>

        {/* bottomBar={false}: a page that is only a form (sign in, sign up) keeps the phone's
            bottom bar out of the way; the logo in the top bar still goes home */}
        {bottomBar && <BottomBar nav={nav} isAuthenticated={isAuthenticated} homeActive={homeActive}
          onMenu={() => chrome.show("menu")} onActions={() => chrome.show("actions")} onToday={() => chrome.show("today")}
          onAside={openAside} asideLabel={aside?.title || "Info"} />}
        </div>

        {/* The page's side panel below that: under the page layer, shown as it slides aside */}
        <aside aria-label={aside?.title || "Info"} style={{ width: PUSH_WIDTH.right }}
          className={`${push?.which === "aside" ? "flex" : "hidden"} fixed inset-y-0 right-0 z-[2100] flex-col bg-[#ececec] dark:bg-neutral-950 xl:hidden print:!hidden`}>
          <div className="flex items-center justify-between px-5 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))]">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{aside?.title || "Info"}</h2>
            <button type="button" onClick={() => setAsideOpen(false)} aria-label="Close" className="inline-grid size-9 place-items-center rounded-full !bg-white/80 dark:!bg-neutral-800"><X className="size-4" /></button>
          </div>
          <div ref={setPhoneAside} className={`m-3 mt-2 overflow-y-auto ${aside ? "flex-1" : ""} ${aside?.plain ? "pb-6" : "rounded-3xl bg-white p-5 dark:bg-neutral-900"}`}>
            {/* A page with nothing of its own here: what the page is for */}
            {!aside && push?.which === "aside" && <PageInfo path={path} />}
          </div>
        </aside>

        <ChromeSheets chrome={chrome} nav={nav} isAuthenticated={isAuthenticated} theme={theme} path={path} pushed={push?.which ?? null} />
      </div>
    </ShellContext.Provider>
  );
}

// The screen-share view (shell/shareView.js): the page alone on the whole window, for a host
// sharing it in Zoom from HostDeck. No sidebar, bars or footer, and a page's side panel isn't
// shown. A small corner card goes back to HostDeck, switches the theme, or brings the menus back.
const NO_ASIDE = { asideTarget: null, setAside: () => {} };
const cornerButton = "inline-grid size-9 shrink-0 place-items-center rounded-xl !bg-transparent text-slate-600 hover:!bg-neutral-100 dark:text-neutral-300 dark:hover:!bg-neutral-800";

function ShareLayout({ children }) {
  const theme = useTheme();
  useEffect(() => {
    document.documentElement.classList.add("share-view");
    return () => document.documentElement.classList.remove("share-view");
  }, []);
  const opener = (() => { try { return window.opener && !window.opener.closed ? window.opener : null; } catch { return null; } })();
  const back = () => { try { opener.focus(); } catch { /* another site */ } window.close(); };
  const menus = new URL(window.location.href);
  menus.searchParams.set("screen", "0");
  return (
    <ShellContext.Provider value={NO_ASIDE}>
      <div className="share-stage min-h-dvh w-full self-stretch bg-white text-slate-900 dark:bg-neutral-900 dark:text-neutral-100">
        <div className="fixed right-3 top-3 z-[2200] flex items-center rounded-xl bg-white/80 shadow-panel ring-1 ring-neutral-200 backdrop-blur print:!hidden dark:bg-neutral-900/80 dark:ring-neutral-800">
          {opener && <button type="button" className={cornerButton} onClick={back} title="Back to HostDeck" aria-label="Back to HostDeck"><ArrowLeft className="size-5" /></button>}
          <button type="button" className={cornerButton} onClick={theme.toggle} title={theme.isDark ? "Light mode" : "Dark mode"} aria-label={theme.isDark ? "Light mode" : "Dark mode"}>{theme.isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}</button>
          <a className={cornerButton} href={`${menus.pathname}${menus.search}${menus.hash}`} title="Show the site's menus" aria-label="Show the site's menus"><Menu className="size-5" /></a>
        </div>
        <main className="pb-10">{children}</main>
      </div>
    </ShellContext.Provider>
  );
}

function PageInfo({ path }) {
  const { title, icon: Icon, about } = pageInfo(path);
  return (
    <div className="!font-sans">
      <div className="mb-2 flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-accent/10 text-accent"><Icon className="size-4" /></span>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
      </div>
      <p className="!text-left !font-sans text-slate-600 dark:text-neutral-300">{about}</p>
    </div>
  );
}

const SLIDE_MS = 420;
const PUSH_SIDE = { menu: "left", today: "right", aside: "right" };

// The stage slides aside for a side sheet. The window scrolls the page, so while it's aside the
// page layer is pinned to the screen (shifted up by how far it was scrolled) and the scroll is
// put back once it has slid home. `which` is the sheet asked for; the answer keeps the last one
// while the stage slides back, so the sheet stays under it until it's covered.
function usePush(which) {
  const [push, setPush] = useState(null); // { which, side, y, open }
  const reduced = useMedia("(prefers-reduced-motion: reduce)");

  useLayoutEffect(() => {
    if (which) {
      setPush((p) => (p ? { ...p, which, side: PUSH_SIDE[which] } : { which, side: PUSH_SIDE[which], y: window.scrollY, path: window.location.pathname, open: false }));
      let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => setPush((p) => p && { ...p, open: true })); });
      return () => cancelAnimationFrame(frame);
    }
    setPush((p) => p && { ...p, open: false });
    const timer = setTimeout(() => setPush(null), reduced ? 0 : SLIDE_MS);
    return () => clearTimeout(timer);
  }, [which, reduced]);

  // Back where you were, unless a link in the sheet went to another page
  const last = useRef(null);
  useLayoutEffect(() => {
    if (push) last.current = push;
    else if (last.current) {
      window.scrollTo(0, last.current.path === window.location.pathname ? last.current.y : 0);
      last.current = null;
    }
  }, [push]);
  return push;
}

function pushStyle(push) {
  if (!push) return undefined;
  const shift = push.side === "left" ? PUSH_WIDTH.left : `calc(-1 * ${PUSH_WIDTH.right})`;
  return {
    position: "fixed",
    inset: 0,
    zIndex: 2150,
    overflow: "hidden",
    transform: `translateX(${push.open ? shift : "0px"})`,
    borderRadius: push.open ? 32 : 0,
    boxShadow: push.open ? "0 0 48px rgb(0 0 0 / 0.28)" : "none",
    transition: `transform ${SLIDE_MS}ms cubic-bezier(0.32, 0.72, 0, 1), border-radius ${SLIDE_MS}ms, box-shadow ${SLIDE_MS}ms`,
  };
}
