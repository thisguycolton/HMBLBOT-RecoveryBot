// Party play, the Guide's side: every couple of seconds the game tells the server whether joining
// is open, the fork on screen (its call words) and whether name tags show, and gets back who's in
// the party and the taps at the fork (POST /api/v1/quest_sessions/:id/party). People join from
// their phone at /q/CODE (join_app.js).
export const PARTY_POLL_MS = 2000;

export const inviteUrl = (code) => `${window.location.origin}/q/${code}`;

export default class Party {
  constructor({ api, sessionId, onUpdate }) {
    this.api = api;
    this.sessionId = sessionId;
    this.onUpdate = onUpdate;
    this.pending = {}; // what to tell the server on the next ask
    this.members = [];
    this.counts = {};
    this.open = true;
    this.names = false;
    this.tick();
  }

  async tick() {
    clearTimeout(this.timer);
    const body = this.pending;
    this.pending = {};
    try {
      const r = await this.api(`/api/v1/quest_sessions/${this.sessionId}/party`, { method: "POST", body });
      if (r && !this.stopped) {
        Object.assign(this, { members: r.members || [], counts: r.counts || {}, open: r.open, names: r.names, code: r.code });
        this.onUpdate?.(this);
      }
    } catch {
      Object.assign(this.pending, body, this.pending); // try again next time
    }
    if (!this.stopped) this.timer = setTimeout(() => this.tick(), PARTY_POLL_MS);
  }

  send(change) {
    Object.assign(this.pending, change);
    this.tick();
  }

  // { id, words } while a fork is on screen, else null
  setFork(fork) {
    this.forkId = fork?.id || null;
    this.send({ fork: fork || "" });
  }

  setOpen(open) { this.send({ open }); }
  setNames(names) { this.send({ names }); }

  async remove(id) {
    try { await this.api(`/api/v1/quest_sessions/${this.sessionId}/party/${id}`, { method: "DELETE" }); } catch {}
    this.tick();
  }

  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
  }
}
