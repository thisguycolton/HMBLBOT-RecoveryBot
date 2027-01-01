// How the page now showing was reached when the one-app router swapped sections: "push" (a
// link), "pop" (Back or Forward) or null (a real page load). ScrollManager reads it once, as a
// section's router draws its first page: it can't tell from the browser, which saw no load.
let move = null;

export function setSectionMove(kind) { move = kind; }

export function takeSectionMove() {
  const kind = move;
  move = null;
  return kind;
}
