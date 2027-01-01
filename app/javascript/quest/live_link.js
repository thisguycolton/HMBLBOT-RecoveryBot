// Run from HostDeck: the game opened as /game/game?live=CODE (HostDeck's ACID QUEST activity opens
// it that way) asks the server every moment and a half for the hosts' commands, and says what
// it's showing (GET /api/quest_links/:code). Commands each have an id; the window runs the ones
// that came after it opened, so a reload doesn't replay old ones.
export const LIVE_POLL_MS = 1500;

export default class LiveLink {
  constructor(code, { status, run }) {
    this.code = code;
    this.status = status;
    this.run = run;
    this.seen = null; // the newest command id when the window opened
    this.tick();
  }

  async tick() {
    try {
      const s = encodeURIComponent(JSON.stringify(this.status()));
      const r = await fetch(`/api/quest_links/${encodeURIComponent(this.code)}?status=${s}`, { headers: { Accept: "application/json" }, credentials: "same-origin" });
      if (r.ok) {
        const { commands = [] } = await r.json();
        const newest = commands.reduce((m, c) => Math.max(m, c.id || 0), 0);
        if (this.seen == null) this.seen = newest;
        for (const c of commands) {
          if (c.id > this.seen) {
            this.seen = c.id;
            try { this.run(c); } catch (e) { console.warn("HostDeck command failed", e); }
          }
        }
      }
    } catch {}
    this.timer = setTimeout(() => this.tick(), LIVE_POLL_MS);
  }

  stop() {
    clearTimeout(this.timer);
  }
}
