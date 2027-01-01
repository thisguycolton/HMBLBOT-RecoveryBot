import Creator, { walkingPreview } from "./ui/creator.js";
import { h } from "./ui/topic_flow";
import { normalizeLook } from "./look.js";
import { TILE } from "./ui/tile_scenes";

// Join the ACID QUEST party from a phone (/q/:code) while watching the Guide's screen share:
// make a character and a nickname, then tap a vote when the road forks. No account: this browser
// keeps a token for the journey (localStorage questParty:CODE) and the character (questLook).
// Signed-in members can save the character to their account. Api::QuestPartiesController.
const POLL_MS = 2000;

export default class JoinApp {
  constructor(el, code) {
    this.el = el;
    this.code = code;
    this.tokenKey = `questParty:${code}`;
    this.token = this.read(this.tokenKey);
    this.look = normalizeLook(this.readJson("questLook"));
    this.editing = false;
    this.poll();
  }

  read(key) { try { return localStorage.getItem(key); } catch { return null; } }
  readJson(key) { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; } }
  write(key, value) { try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch {} }

  async call(path, body) {
    const r = await fetch(`/api/quest_parties/${encodeURIComponent(this.code)}${path}`, {
      method: body ? "POST" : "GET",
      credentials: "same-origin",
      headers: { Accept: "application/json", "Content-Type": "application/json", "X-CSRF-Token": document.querySelector('meta[name="csrf-token"]')?.content },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.error || "Something went wrong. Try again."), { status: r.status });
    return data;
  }

  async poll() {
    clearTimeout(this.timer);
    try {
      this.apply(await this.call(this.token ? `?token=${encodeURIComponent(this.token)}` : ""));
    } catch (e) {
      if (e.status === 404 && !this.state) return this.message("No journey here", e.message);
    }
    this.timer = setTimeout(() => this.poll(), POLL_MS);
  }

  apply(state) {
    const before = this.state;
    this.state = state;
    if (state.removed) { this.write(this.tokenKey, null); this.token = null; }
    if (!state.me && this.token && !state.removed) { this.write(this.tokenKey, null); this.token = null; }
    this.look ||= normalizeLook(state.saved_look);
    // redraw only when something on the page changes (the character preview keeps walking)
    const shape = JSON.stringify([!!state.me, state.me?.nickname, state.fork, state.me?.vote, state.open, state.over, state.guide_here, state.removed, this.editing]);
    if (shape !== this.shape || !before) { this.shape = shape; this.render(); }
  }

  message(title, text) {
    this.el.replaceChildren(h("h1", {}, title), h("p", { class: "quest-lead" }, text));
  }

  render() {
    const s = this.state;
    if (s.over) return this.message("This journey is over", "Thanks for walking with the party.");
    if (!s.me || this.editing) return this.renderCreator();

    const me = s.me;
    const preview = h("canvas", { class: "quest-creator-preview", width: 4 * TILE, height: 2 * TILE, "aria-hidden": "true" });
    this.stopPreview?.();
    this.stopPreview = walkingPreview(preview, () => me.look);
    const roads = s.fork?.words?.length
      ? h("div", {},
          h("p", { class: "quest-lead" }, "The road forks. Shout it on Zoom, or tap the one you want:"),
          h("div", { class: "quest-join-roads" }, ...s.fork.words.map((word, i) =>
            h("button", { type: "button", class: "quest-join-road", "aria-pressed": String(me.vote === i), onclick: () => this.vote(i) }, word))),
          h("p", { class: "quest-muted" }, "The Guide picks the road the room wants. Your tap helps them hear you."))
      : h("p", { class: "quest-join-wait" }, s.guide_here ? "Watch the screen. When the road forks, you can vote here." : "The Guide's game isn't open right now. Stay on this page: you'll reconnect when it is.");
    this.el.replaceChildren(
      h("h1", {}, "You're in the party"),
      h("div", { class: "quest-join-me" }, preview, h("div", {}, h("p", { class: "quest-invite-link" }, me.nickname), h("p", { class: "quest-muted" }, "You walk behind the Guide on the map."))),
      roads,
      h("div", { class: "quest-card-foot" },
        h("button", { type: "button", class: "quest-btn quest-btn-secondary", onclick: () => this.leave() }, "Leave the party"),
        h("button", { type: "button", class: "quest-btn", onclick: () => { this.editing = true; this.render(); } }, "Change character")),
      this.privacyNote(),
    );
  }

  renderCreator() {
    const s = this.state;
    if (!s.me && !s.open) return this.message("Joining is closed", "The Guide has closed joining for now. You can still watch and talk on Zoom.");
    this.stopPreview?.();
    const box = h("div");
    this.el.replaceChildren(
      h("h1", {}, s.me ? "Change your character" : "Join the party"),
      s.me ? null : h("p", { class: "quest-lead" }, "Make a little pixel character and walk with the party on the Guide's screen. You'll mostly watch, and you can vote on the road at forks. It's optional, and there's no account."),
      box,
      this.privacyNote(),
    );
    this.creator = new Creator(box, {
      look: s.me?.look || this.look || undefined,
      nickname: s.me?.nickname || this.read("questNickname") || "",
      askName: true,
      signedIn: s.signed_in,
      saveDefault: true,
      doneLabel: s.me ? "Save" : "Join the party",
      onCancel: s.me ? () => { this.editing = false; this.render(); } : null,
      onDone: (picked) => this.join(picked),
    });
  }

  privacyNote() {
    return h("p", { class: "quest-join-privacy" }, "Only your nickname, your character and your taps at forks are kept, and only until the journey ends. Nothing anyone says on Zoom is recorded.");
  }

  async join({ look, nickname, save }) {
    try {
      const state = await this.call("/join", { token: this.token, look, nickname, save });
      this.token = state.token;
      this.write(this.tokenKey, state.token);
      this.write("questLook", JSON.stringify(look));
      this.write("questNickname", nickname);
      this.look = look;
      this.editing = false;
      this.shape = null;
      this.apply(state);
    } catch (e) {
      this.creator?.showError(e.message);
    }
  }

  async vote(road) {
    if (!this.state?.fork) return;
    try {
      this.apply(await this.call("/vote", { token: this.token, fork_id: this.state.fork.id, road }));
    } catch {}
  }

  async leave() {
    try { await this.call("/leave", { token: this.token }); } catch {}
    this.write(this.tokenKey, null);
    this.token = null;
    this.shape = null;
    this.poll();
  }
}
