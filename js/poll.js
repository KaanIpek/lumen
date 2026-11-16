/*
 * LUMEN — the next-update vote
 * -------------------------------------------------------------
 * The promise this makes to a player: "five things could go into the next
 * update; you pick which one." It is only worth making if it is kept, so the
 * whole design is arranged around being able to keep it.
 *
 * WHY THE OPTIONS ARE ALWAYS A MODE, A MAP OR A COSMETIC
 * ------------------------------------------------------
 * In this codebase each of those is a TABLE ENTRY, not a feature:
 *   a mode      -> one object in js/modes.js
 *   a world     -> one object in js/cosmetics.js MAPS
 *   a signature -> one object in js/cosmetics.js SIGNATURES
 * That is what makes a monthly cadence honest. An option like "multiplayer" or
 * "level editor" is a different game, and putting it on the ballot means either
 * breaking the promise or spending three months proving you meant it. Keep the
 * ballot to things that are a table entry and you can always ship the winner.
 *
 * WHERE IDEAS COME FROM
 * ---------------------
 * NOT from a free-text box in the game. Anything a stranger types straight into
 * a shared database is a moderation problem, an abuse vector, and — once it is
 * displayed to other players — your liability. Ideas are collected wherever the
 * community already is (a link, `LUMEN.CONFIG.ideasUrl`), you read them, and
 * you choose the five. The game holds the VOTE, which is the part that has to
 * be in the game to feel real.
 *
 * ANTI-FRAUD, HONESTLY
 * --------------------
 * One vote per install, enforced by a random id in localStorage plus a unique
 * index in the database. Somebody determined can clear their storage and vote
 * again. That is fine: this is a preference poll among people who like your
 * game, not an election. Anything stronger means accounts, and accounts cost
 * more than the poll is worth.
 *
 * Everything degrades. No config, or a ballot closed for more than STALE_DAYS:
 * the screen simply is not offered, and the game is exactly as it was. A
 * freshly closed ballot is still shown, with the tally, for that grace window.
 */
(function () {
  'use strict';
  const LUMEN = (window.LUMEN = window.LUMEN || {});
  const Store = LUMEN.Store;

  const Poll = {
    // Set from config.js via LUMEN.Poll.configure(). Null means "no poll", and
    // no poll means the button never appears.
    _sb: null,
    current: null,        // { id, closes, options: [{ id, kind }] }
    _results: null,       // { total, counts: { optionId: n } }
    _fetchedAt: 0,

    configure(url, anonKey) {
      if (!url || !anonKey) return;
      this._sb = { url: String(url).replace(/\/$/, ''), key: String(anonKey) };
    },
    // A closed ballot stays on screen for a grace window ("Voting is closed.
    // The winner is being built.") and then takes itself down. The promise in
    // that sentence is only kept if somebody reads the tally and opens the
    // next ballot; when nobody does, the game used to repeat it for as long as
    // the config sat there — September carried it for ten days, and the
    // 2026-10 ballot was still saying it on 16 Nov with the backend gone, so
    // there was no tally to build from at all. After STALE_DAYS the button and
    // the screen simply disappear, which is the honest default: no ballot is
    // better than a promise nobody is keeping. Opening the next ballot (a new
    // id and closes in config.js) brings it straight back.
    STALE_DAYS: 7,
    get enabled() { return !!this._sb && !!this.current && !this.stale; },

    // A stable, anonymous id for this install. Not a device fingerprint and not
    // tied to anything else the player has — its only job is "has this copy of
    // the game already voted".
    voterId() {
      let id = Store ? Store.voterId : '';
      if (!id) {
        id = 'v' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        if (Store) Store.voterId = id;
      }
      return id;
    },

    // Has this ballot already been PUT IN FRONT of the player? Tracked apart
    // from whether they voted, so somebody who looks and closes it is left
    // alone — the offer is made once, not until they give in.
    seen() {
      const s = Store ? Store.pollSeen : '';
      return !!(this.current && s === this.current.id);
    },
    markSeen() { if (Store && this.current) Store.pollSeen = this.current.id; },

    // Should the game open the vote by itself right now?
    //
    // Waiting for the player to notice a menu button means most never see it.
    // But a first-time player has no opinion about a fourth game mode yet, and
    // handing them a ballot before they have played is noise — so this waits
    // until they have finished a few runs, and then asks exactly once.
    RUNS_BEFORE_ASKING: 3,
    shouldOffer() {
      return this.enabled
        && !this.closed
        && !this.seen()
        && !this.hasVoted()
        && !!Store && Store.runs >= this.RUNS_BEFORE_ASKING;
    },

    votedFor() { return Store ? Store.pollVote : ''; },
    hasVoted() {
      const v = this.votedFor();
      return !!v && this.current && v.indexOf(this.current.id + ':') === 0;
    },
    myChoice() {
      const v = this.votedFor();
      return this.hasVoted() ? v.slice(this.current.id.length + 1) : '';
    },

    // Compared as plain YYYY-MM-DD in the player's own day, the same rule the
    // Daily uses — a poll should not close at a different moment for two
    // people looking at the same screen.
    _ymd(d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')
        + '-' + String(d.getDate()).padStart(2, '0');
    },
    get closed() {
      if (!this.current || !this.current.closes) return false;
      return this._ymd(new Date()) > this.current.closes;
    },
    // Closed for longer than the grace window. Day arithmetic goes through a
    // local Date at noon, so a DST change can never move the boundary a day.
    get stale() {
      const c = this.current && this.current.closes;
      const m = c && /^(\d{4})-(\d{2})-(\d{2})$/.exec(c);
      if (!m) return false;
      const end = new Date(+m[1], +m[2] - 1, +m[3] + this.STALE_DAYS, 12);
      return this._ymd(new Date()) > this._ymd(end);
    },

    _fetch(path, opts) {
      const s = this._sb;
      if (!s) return Promise.reject(new Error('no poll backend'));
      const o = opts || {};
      const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const t = setTimeout(() => ctl && ctl.abort(), 6000);
      return fetch(s.url + '/rest/v1' + path, {
        method: o.method || 'GET',
        headers: Object.assign({
          apikey: s.key,
          Authorization: 'Bearer ' + s.key,
          'Content-Type': 'application/json',
        }, o.headers || {}),
        body: o.body ? JSON.stringify(o.body) : undefined,
        signal: ctl ? ctl.signal : undefined,
      }).then((r) => {
        clearTimeout(t);
        if (!r.ok) { const e = new Error('http ' + r.status); e.status = r.status; throw e; }
        // PostgREST answers an insert with 201 and an empty body unless asked
        // otherwise — parsing unconditionally would read success as failure.
        return r.text().then((txt) => (txt ? JSON.parse(txt) : null));
      }).catch((e) => { clearTimeout(t); throw e; });
    },

    // Live tallies. Cached for a minute: this is a poll, not a scoreboard, and
    // hammering the database to watch a number move is nobody's idea of fun.
    results(force) {
      if (!this.enabled) return Promise.resolve(null);
      const fresh = Date.now() - this._fetchedAt < 60000;
      if (!force && fresh && this._results) return Promise.resolve(this._results);
      return this._fetch('/poll_tally?poll_id=eq.' + encodeURIComponent(this.current.id))
        .then((rows) => {
          const counts = {};
          let total = 0;
          for (const r of rows || []) {
            const n = r.votes | 0;
            counts[r.option_id] = n;
            total += n;
          }
          this._results = { total, counts };
          this._fetchedAt = Date.now();
          return this._results;
        })
        .catch(() => this._results);   // keep whatever we last knew
    },

    // Returns { ok } — and records the choice locally either way, because a
    // player who votes on a flaky train should not be asked again forever.
    //
    // NO `Prefer: resolution=ignore-duplicates`. That header turns the insert
    // into INSERT ... ON CONFLICT DO NOTHING, and poll_votes is deliberately
    // unreadable (no SELECT policy: ballots are private), so Postgres refuses
    // every such row — 401, "new row violates row-level security policy".
    // Measured on 30 Sep: the request exactly as this file used to send it was
    // refused, and the same body without the header was stored and counted.
    // Every vote of the 2026-09 poll died that way, and because the failure was
    // caught and reported as `offline`, everybody who voted was told "Voted"
    // while the tally sat at zero. A plain insert needs only the insert policy;
    // a second vote from the same install hits the primary key and comes back
    // 409, which means the ballot is already in the box — as good as a 201.
    vote(optionId) {
      if (!this.enabled || this.closed) return Promise.resolve({ ok: false, reason: 'closed' });
      if (this.hasVoted()) return Promise.resolve({ ok: false, reason: 'already' });
      const ok = (this.current.options || []).some((o) => o.id === optionId);
      if (!ok) return Promise.resolve({ ok: false, reason: 'unknown' });
      if (Store) Store.pollVote = this.current.id + ':' + optionId;
      this._results = null; this._fetchedAt = 0;
      LUMEN.Analytics && LUMEN.Analytics.track('poll_vote', { poll: this.current.id, option: optionId });
      return this._send(this.current.id, optionId);
    },

    // One attempt to put a ballot in the box. A failure is no longer swallowed
    // into "fine": the ballot stays PENDING, and flushPending() delivers it the
    // next time the game starts or the vote is opened.
    _send(pollId, optionId) {
      if (Store) Store.pollPending = pollId + ':' + optionId;
      return this._fetch('/poll_votes', {
        method: 'POST',
        body: [{ poll_id: pollId, option_id: optionId, voter: this.voterId() }],
      }).then(() => true, (e) => !!(e && e.status === 409))
        .then((stored) => {
          if (stored && Store) Store.pollPending = '';
          return stored ? { ok: true } : { ok: true, offline: true };
        });
    },

    // A ballot cast while the network was away, delivered now. Only for the
    // poll that is still open: a ballot for a closed poll is history, and one
    // for a poll that has since been replaced is simply dropped.
    flushPending() {
      const p = Store ? Store.pollPending : '';
      if (!p || !this.enabled || this.closed) return Promise.resolve(false);
      const id = this.current.id;
      if (p.indexOf(id + ':') !== 0) { if (Store) Store.pollPending = ''; return Promise.resolve(false); }
      return this._send(id, p.slice(id.length + 1)).then((r) => !r.offline);
    },

    // An option's own words. These live in config.js, NOT in i18n.js, because
    // the ballot changes every month and running a new poll must never require
    // shipping code. Accepts a plain string or a { en, tr, es, zh } map, and
    // falls back to English rather than showing a player a blank row.
    text(opt, field) {
      const v = opt && opt[field];
      if (v == null) return '';
      if (typeof v === 'string') return v;
      const lang = LUMEN.i18n ? LUMEN.i18n.lang : 'en';
      return v[lang] || v.en || Object.values(v)[0] || '';
    },

    // The option with the most votes, once the poll has closed.
    winner() {
      if (!this._results || !this.current) return null;
      let best = null;
      for (const o of this.current.options) {
        const n = this._results.counts[o.id] | 0;
        if (!best || n > best.votes) best = { id: o.id, votes: n };
      }
      return best;
    },
  };

  LUMEN.Poll = Poll;
})();
