// What a page's Rails view hands it (the controller's @props: the privacy page's sign-in
// options, a shared decision, the welcome wizard's groups...), kept by address. A first load
// reads them off the page; a move in the one-app router gets them from the navigation check
// (SpaPage) before the page draws. Each page reads its own address's, so a page leaving the
// screen never draws with the next page's.
import { useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";

const byAddress = new Map();
const listeners = new Set();
let version = 0;

const keyOf = (pathname, search = "") => `${pathname}${search}`;

export function setPageProps(pathname, search, props) {
  byAddress.set(keyOf(pathname, search), props || {});
  version += 1;
  listeners.forEach((fn) => fn());
}

export function hasPageProps(pathname, search) {
  return byAddress.has(keyOf(pathname, search));
}

export function pagePropsAt(pathname, search) {
  return byAddress.get(keyOf(pathname, search)) || {};
}

const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export function usePageProps() {
  const { pathname, search } = useLocation();
  useSyncExternalStore(subscribe, () => version);
  return pagePropsAt(pathname, search);
}

// The props a page was loaded with (data-props on its mount element), for this address
export function readPagePropsFrom(el) {
  let props = {};
  try { props = JSON.parse(el?.dataset.props || "{}"); } catch { /* none */ }
  setPageProps(window.location.pathname, window.location.search, props);
  return props;
}
