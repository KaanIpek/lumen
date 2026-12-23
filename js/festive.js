/* =====================================================================
 * LUMEN — Christmas
 *
 * The first Christmas pass was one more world: a picture behind the same
 * neon bars, on a card most players would never open. The verdict on it was
 * "it does not feel like much changed", and that was right. A holiday is the
 * thing you are holding, not the wallpaper.
 *
 * So everything the player touches dresses up:
 *
 *   the gates    whole candy canes that turn like a barber's pole, and stacks
 *                of wrapped presents
 *   the corridor a garland of blinking lights above, a snow bank below
 *   the orb      a Santa hat, on any orb without a costume of its own
 *   the motes    every bauble plays the next few notes of a carol
 *   the bounty   a present on a parachute, and it goes in the sack
 *   flow         northern lights, and a sleigh going past
 *   the crash    confetti
 *
 * Where it applies: `world()` is YULETIDE itself, on any day of the year.
 * `active()` is YULETIDE, or any world while Christmas is in season. The hat,
 * the presents and the confetti follow `active()`; everything that belongs to
 * a place follows `world()`.
 *
 * Three rules it inherits and must not break:
 *   - The hitbox is the bar. Nothing here is drawn inside an opening.
 *   - HIGH CONTRAST and the colour-vision presets outrank decoration: the
 *     gates fall back to the plain bar and its white lips.
 *   - Nothing can be missed. The sack fills on YULETIDE all year, so a player
 *     who opens the game in March can still earn every present in it.
 * ===================================================================== */
(function () {
  'use strict';
  const LUMEN = (window.LUMEN = window.LUMEN || {});
  const Store = LUMEN.Store;
  const TAU = Math.PI * 2;
  const T = (k, v) => (LUMEN.t ? LUMEN.t(k, v) : k);
  const calm = () => !!(LUMEN.calmVisuals ? LUMEN.calmVisuals() : Store.reduceFlash);
  const plain = () => Store.highContrast || Store.colorblind !== 'off';

  // ---- where it applies ----------------------------------------------------
  const ID = 'yuletide';
  const season = () => {
    const C = LUMEN.Cosmetics;
    return !!(C && C.inSeason && C.inSeason() === ID);
  };
  // The date does not change mid-frame, and the render path asks several times
  // a frame, so the answer is kept for a few seconds.
  let _s = false, _at = -1e9, _fn = null;
  const seasonCached = () => {
    const now = Date.now(), C = LUMEN.Cosmetics;
    const fn = C && C.inSeason;
    if (now - _at > 5000 || now < _at || fn !== _fn) { _s = season(); _at = now; _fn = fn; }
    return _s;
  };
  const world = (g) => !!(g && g.world && g.world.id === ID);
  const active = (g) => world(g) || seasonCached();

  // ---- baked surfaces ------------------------------------------------------
  // Everything below is painted once and blitted. Keyed on the size it was
  // painted for; a handful of entries at most.
  const cache = new Map();
  function bake(key, w, h, scale, draw) {
    let c = cache.get(key);
    if (c) return c;
    if (cache.size > 24) cache.clear();
    c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(w * scale));
    c.height = Math.max(2, Math.round(h * scale));
    const x = c.getContext('2d');
    x.scale(c.width / w, c.height / h);
    draw(x, w, h);
    cache.set(key, c);
    return c;
  }
  const px = (g) => Math.min(2, Math.max(1, g.dpr || 1));

  // A cylinder: dark at both edges, one hard highlight. Laid over anything flat.
  function round3d(x, w, h, deep) {
    const s = x.createLinearGradient(0, 0, w, 0);
    s.addColorStop(0, `hsla(350 90% 12% / ${deep})`);
    s.addColorStop(0.20, 'hsla(350 80% 20% / 0)');
    s.addColorStop(0.27, 'hsla(0 0% 100% / 0.55)');
    s.addColorStop(0.36, 'hsla(0 0% 100% / 0)');
    s.addColorStop(0.62, 'hsla(350 80% 16% / 0)');
    s.addColorStop(1, `hsla(350 90% 10% / ${deep + 0.12})`);
    x.fillStyle = s;
    x.fillRect(0, 0, w, h);
  }

  // The cane. One tall strip, periodic in y, read through a moving window: the
  // stripes climb, one blit a bar, and no seam.
  const PERIOD = 1.5;                       // stripes repeat every 1.5 bar-widths
  function cane(g) {
    const w = Math.max(6, Math.round(g.obstacleW)), p = w * PERIOD;
    const n = Math.ceil(g.playH / p) + 2, h = p * n;
    const c = bake('cane:' + w + ':' + n + ':' + px(g), w, h, px(g), (x) => {
      x.fillStyle = 'hsl(354 86% 47%)';
      x.fillRect(0, 0, w, h);
      const sl = w * 0.62;
      for (let i = -1; i <= n; i++) {
        const y = i * p;
        x.fillStyle = 'hsl(30 60% 97%)';
        x.beginPath();
        x.moveTo(0, y + sl); x.lineTo(w, y); x.lineTo(w, y + p * 0.40); x.lineTo(0, y + sl + p * 0.40);
        x.closePath(); x.fill();
        // the thin second stripe is what says candy rather than barrier tape
        x.beginPath();
        x.moveTo(0, y + sl + p * 0.62); x.lineTo(w, y + p * 0.62);
        x.lineTo(w, y + p * 0.70); x.lineTo(0, y + sl + p * 0.70);
        x.closePath(); x.fill();
      }
      round3d(x, w, h, 0.42);
    });
    c._p = p;
    return c;
  }

  // The presents. Boxes stacked to the height of the corridor, each with its
  // own paper, ribbon and bow. `up` stacks from the bottom edge instead, so the
  // box at the opening is always a whole box and never a slice of one.
  const PAPER = [
    ['hsl(354 80% 44%)', 'hsl(45 95% 68%)', 'dots'],
    ['hsl(152 62% 28%)', 'hsl(354 82% 56%)', 'bands'],
    ['hsl(36 48% 92%)', 'hsl(354 82% 48%)', 'stars'],
    ['hsl(354 72% 34%)', 'hsl(36 48% 94%)', 'bands'],
    ['hsl(166 58% 22%)', 'hsl(45 95% 68%)', 'dots'],
  ];
  function bowAt(x, cx, cy, s, col) {
    x.fillStyle = col;
    for (const m of [-1, 1]) {
      x.beginPath();
      x.moveTo(cx, cy);
      x.bezierCurveTo(cx + m * s * 0.5, cy - s * 0.95, cx + m * s * 1.35, cy - s * 0.55, cx + m * s * 1.15, cy + s * 0.05);
      x.bezierCurveTo(cx + m * s * 0.95, cy + s * 0.55, cx + m * s * 0.4, cy + s * 0.35, cx, cy);
      x.closePath(); x.fill();
      x.beginPath();                                   // the tails
      x.moveTo(cx, cy); x.lineTo(cx + m * s * 0.80, cy + s * 1.15); x.lineTo(cx + m * s * 0.34, cy + s * 1.10);
      x.closePath(); x.fill();
    }
    x.fillStyle = 'hsla(0 0% 0% / 0.22)';
    for (const m of [-1, 1]) {
      x.beginPath(); x.ellipse(cx + m * s * 0.72, cy - s * 0.12, s * 0.26, s * 0.16, m * 0.4, 0, TAU); x.fill();
    }
    x.fillStyle = col;
    x.beginPath(); x.arc(cx, cy, s * 0.30, 0, TAU); x.fill();
    x.fillStyle = 'hsla(0 0% 100% / 0.45)';
    x.beginPath(); x.arc(cx - s * 0.08, cy - s * 0.10, s * 0.11, 0, TAU); x.fill();
  }
  function gifts(g, up) {
    const w = Math.max(6, Math.round(g.obstacleW));
    const h = Math.ceil(g.playH) + 4;
    return bake('gift:' + w + ':' + h + ':' + (up ? 1 : 0) + ':' + px(g), w, h, px(g), (x) => {
      const sizes = [1.75, 1.25, 2.10, 1.40, 1.60];     // tall enough to read as boxes on a phone
      let at = 0;
      for (let i = 0; at < h; i++) {
        const bh = Math.round(w * sizes[(i * 3) % 5]), y = up ? h - at - bh : at;
        const [paper, rib, pat] = PAPER[i % PAPER.length];
        x.save();
        x.beginPath(); x.rect(0, y, w, bh); x.clip();
        x.fillStyle = paper; x.fillRect(0, y, w, bh);
        x.fillStyle = rib; x.globalAlpha = 0.42;
        if (pat === 'dots') {
          for (let a = 0; a < 3; a++) for (let b = 0; b < 6; b++) {
            x.beginPath(); x.arc(w * (0.18 + a * 0.32), y + w * (0.16 + b * 0.40) + (a % 2) * w * 0.20, w * 0.062, 0, TAU); x.fill();
          }
        } else if (pat === 'bands') {
          for (let b = 0; b < 8; b++) x.fillRect(0, y + w * 0.36 * b + w * 0.12, w, w * 0.09);
        } else {
          for (let a = 0; a < 2; a++) for (let b = 0; b < 6; b++) {
            const cx = w * (0.20 + a * 0.60), cy = y + w * (0.20 + b * 0.42) + a * w * 0.20;
            x.fillRect(cx - w * 0.09, cy - w * 0.025, w * 0.18, w * 0.05);
            x.fillRect(cx - w * 0.025, cy - w * 0.09, w * 0.05, w * 0.18);
          }
        }
        x.globalAlpha = 1;
        x.fillStyle = rib;                                                 // the ribbon, both ways
        x.fillRect(w * 0.42, y, w * 0.16, bh);
        x.fillRect(0, y + bh * 0.42, w, w * 0.13);
        x.fillStyle = 'hsla(0 0% 0% / 0.16)';
        x.fillRect(w * 0.55, y, w * 0.03, bh);
        round3d(x, w, y + bh, 0.34);
        bowAt(x, w * 0.5, y + bh * 0.42 + w * 0.065, w * 0.34, rib);
        x.fillStyle = 'hsla(350 60% 6% / 0.55)';                           // the seam between two boxes
        x.fillRect(0, y + bh - Math.max(1, w * 0.05), w, Math.max(1, w * 0.05));
        x.fillStyle = 'hsla(0 0% 100% / 0.28)';
        x.fillRect(0, y, w, Math.max(0.8, w * 0.035));
        x.restore();
        at += bh;
      }
    });
  }

  // Snow lying on top of a bar: a drift that rises behind the lip and drips
  // DOWN the front of it. The top edge is dead flat, because that edge is what
  // the player is aiming at.
  function snowcap(g) {
    const w = Math.max(6, Math.round(g.obstacleW)), W = w * 1.44, H = w * 0.86;
    return bake('cap:' + w + ':' + px(g), W, H, px(g), (x) => {
      const drip = [0.62, 0.40, 0.78, 0.46, 0.96, 0.50, 0.70];
      const n = drip.length, s = W / n;
      const body = (dy, col) => {
        x.fillStyle = col;
        x.beginPath();
        x.moveTo(w * 0.10, 0); x.lineTo(W - w * 0.10, 0);
        x.quadraticCurveTo(W, 0, W, H * 0.16 + dy);
        for (let i = n - 1; i >= 0; i--) {
          const x1 = s * i, yb = H * drip[i] + dy;
          x.lineTo(x1 + s, H * 0.24 + dy);
          x.bezierCurveTo(x1 + s * 0.98, yb * 1.06, x1 + s * 0.02, yb * 1.06, x1, H * 0.24 + dy);
        }
        x.quadraticCurveTo(0, 0, w * 0.10, 0);
        x.closePath(); x.fill();
      };
      body(0, 'hsl(212 52% 74%)');
      x.save(); x.scale(1, 0.80); body(0, 'hsl(206 70% 97%)'); x.restore();
    });
  }
  // A bow for the hanging end of a cane, and holly for the standing one.
  function bow(g) {
    const w = Math.max(6, Math.round(g.obstacleW)), S = w * 2.0;
    return bake('bow:' + w + ':' + px(g), S, S, px(g), (x) => {
      // the band round the bar
      x.fillStyle = 'hsl(152 66% 26%)'; x.fillRect(w * 0.46, S * 0.38, w * 1.08, w * 0.34);
      x.fillStyle = 'hsla(150 70% 58% / 0.65)'; x.fillRect(w * 0.46, S * 0.38, w * 1.08, w * 0.05);
      bowAt(x, S * 0.5, S * 0.46, w * 0.56, 'hsl(150 66% 34%)');
      for (const [dx, dy] of [[-0.10, 0.02], [0.11, 0.0], [0.0, 0.17]]) {   // three berries
        x.fillStyle = 'hsl(354 88% 52%)';
        x.beginPath(); x.arc(S * 0.5 + w * dx, S * 0.46 + w * dy, w * 0.115, 0, TAU); x.fill();
        x.fillStyle = 'hsla(0 0% 100% / 0.75)';
        x.beginPath(); x.arc(S * 0.5 + w * (dx - 0.035), S * 0.46 + w * (dy - 0.04), w * 0.035, 0, TAU); x.fill();
      }
    });
  }

  // Which bars are presents. Read off numbers the gate already has, so it costs
  // the seeded stream nothing and every player's corridor stays the same.
  function isGift(ob) {
    if (ob._gift == null) {
      const s = ob.spec || {};
      ob._gift = Math.floor((((s.c || 0) * 971 + (s.gapH || 0) * 577) % 1 + 1) % 1 * 100) < 38;
    }
    return ob._gift;
  }

  // The bodies of the bars. `segs` is drawObstacles' own list of solid
  // segments, so what is painted here is exactly what kills you.
  function gates(ctx, g, segs) {
    const w = g.obstacleW, c = cane(g), k = c.width / Math.round(w);
    const cap = snowcap(g), b = bow(g);
    const spin = calm() ? 0 : (g.elapsed || 0) * w * 0.9;
    for (const s of segs) {
      const h = s.y1 - s.y0, x = s.ob.x + s.ob._mx;
      if (h <= 0) continue;
      ctx.globalAlpha = s.ob._a;
      const fromTop = s.y0 <= g.playTop + 1.5 + Math.abs(s.ob._my);
      const toBottom = s.y1 >= g.playBottom - 1.5 - Math.abs(s.ob._my);
      if (isGift(s.ob)) {
        const up = fromTop && !toBottom;                   // hangs from the ceiling: whole box at its lower end
        const t = gifts(g, up), kk = t.height / (Math.ceil(g.playH) + 4), sh = Math.min(t.height, h * kk);
        ctx.drawImage(t, 0, up ? t.height - sh : 0, t.width, sh, x, s.y0, s.ob.w, h);
      } else {
        // anchored to the opening, so a gate that moves carries its stripes
        const p = c._p, base = toBottom ? 0 : -h;
        const off = ((base + spin) % p + p) % p;
        ctx.drawImage(c, 0, off * k, c.width, Math.min(h * k, c.height - off * k), x, s.y0, s.ob.w, h);
      }
      // dress the ends that face an opening
      if (!fromTop && h > w * 0.5) {
        const cw = w * 1.44, ch = Math.min(w * 0.86, h);
        ctx.drawImage(cap, 0, 0, cap.width, cap.height * (ch / (w * 0.86)), x + w * 0.5 - cw * 0.5, s.y0, cw, ch);
      }
      if (!toBottom) {
        ctx.fillStyle = 'hsl(206 70% 97%)';
        const lip = Math.min(w * 0.16, h);
        ctx.fillRect(x - w * 0.06, s.y1 - lip, w * 1.12, lip);
        // the bow hangs above the edge, whole or not at all
        if (h > w * 2.3 && !isGift(s.ob)) ctx.drawImage(b, x + w * 0.5 - w, s.y1 - w * 2.05, w * 2, w * 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---- the corridor --------------------------------------------------------
  const BULBS = ['hsl(354 95% 62%)', 'hsl(45 100% 64%)', 'hsl(140 80% 56%)', 'hsl(200 100% 66%)', 'hsl(312 90% 68%)'];
  const GW = 200, GH = 34;                  // garland tile, css px
  function garland(g, lit) {
    return bake('gar:' + lit + ':' + px(g), GW, GH, px(g), (x) => {
      const y = (q) => 7 + Math.sin((q / GW) * Math.PI * 2 - Math.PI / 2) * 3.4 + 3.4;      // two swags, periodic
      // needles
      x.lineCap = 'round';
      for (let q = -6; q < GW + 6; q += 1.6) {
        const v = Math.sin(q * 12.9898) * 43758.5453, r = v - Math.floor(v);
        const len = 4.4 + r * 4.2, a = (r - 0.5) * 2.2 + (Math.round(q / 1.6) % 2 ? Math.PI / 2 : -Math.PI / 2);
        x.strokeStyle = `hsl(${150 + r * 14} ${52 + r * 18}% ${15 + r * 17}%)`;
        x.lineWidth = 1.5;
        x.beginPath(); x.moveTo(q, y(q)); x.lineTo(q + Math.cos(a) * len * 0.8, y(q) + Math.sin(a) * len); x.stroke();
      }
      // lamps: every second one is on in each of the two tiles
      const n = 10;
      for (let i = 0; i < n; i++) {
        const q = (i + 0.5) * (GW / n), cy = y(q) + 6.6, on = (i % 2) === lit;
        const col = BULBS[i % BULBS.length];
        if (on) {
          const gl = x.createRadialGradient(q, cy, 0, q, cy, 12);
          gl.addColorStop(0, col.replace(')', ' / 0.75)')); gl.addColorStop(1, col.replace(')', ' / 0)'));
          x.fillStyle = gl; x.beginPath(); x.arc(q, cy, 12, 0, TAU); x.fill();
        }
        x.fillStyle = 'hsl(150 30% 16%)'; x.fillRect(q - 1.3, cy - 5.2, 2.6, 2.6);
        x.globalAlpha = on ? 1 : 0.42;
        x.fillStyle = col;
        x.beginPath(); x.ellipse(q, cy, 2.7, 3.9, 0, 0, TAU); x.fill();
        x.globalAlpha = on ? 0.95 : 0.25;
        x.fillStyle = '#fff';
        x.beginPath(); x.ellipse(q - 0.8, cy - 1.2, 0.8, 1.3, 0, 0, TAU); x.fill();
        x.globalAlpha = 1;
      }
    });
  }
  const SW = 420;                            // snow tile
  function bank(g) {
    const h = Math.max(24, Math.min(90, Math.ceil(g.H - g.playBottom + 10)));
    const c = bake('bank:' + h + ':' + px(g), SW, h, px(g), (x) => {
      const y = (q) => 5 + Math.sin((q / SW) * TAU * 2) * 2.2 + Math.sin((q / SW) * TAU * 5 + 1) * 1.3;
      const gr = x.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'hsl(206 62% 92%)'); gr.addColorStop(0.20, 'hsl(210 52% 74%)');
      gr.addColorStop(0.65, 'hsl(218 44% 40%)'); gr.addColorStop(1, 'hsl(224 46% 20%)');
      // things standing in the snow, all of them BELOW the line the orb rolls on
      x.fillStyle = gr;
      x.beginPath(); x.moveTo(0, h); x.lineTo(0, y(0));
      for (let q = 0; q <= SW; q += 4) x.lineTo(q, y(q));
      x.lineTo(SW, h); x.closePath(); x.fill();
      if (h > 34) {
        const box = (bx, by, s, a, b) => {
          x.save(); x.translate(bx, by); x.rotate(Math.sin(bx) * 0.14);
          x.fillStyle = 'hsla(222 50% 12% / 0.30)'; x.beginPath(); x.ellipse(0, s * 0.55, s * 0.80, s * 0.16, 0, 0, TAU); x.fill();
          x.fillStyle = a; x.fillRect(-s * 0.55, -s * 0.45, s * 1.1, s);
          x.fillStyle = b; x.fillRect(-s * 0.12, -s * 0.45, s * 0.24, s); x.fillRect(-s * 0.55, -s * 0.06, s * 1.1, s * 0.20);
          bowAt(x, 0, -s * 0.46, s * 0.30, b);
          x.restore();
        };
        box(64, h * 0.52, 15, 'hsl(354 76% 46%)', 'hsl(45 95% 68%)');
        box(83, h * 0.62, 11, 'hsl(152 60% 30%)', 'hsl(36 50% 94%)');
        box(300, h * 0.55, 13, 'hsl(212 64% 44%)', 'hsl(36 50% 94%)');
        // a snowman, waving
        const mx = 200, my = h * 0.74, s = Math.min(9.5, h * 0.17);
        x.fillStyle = 'hsl(206 60% 96%)';
        for (const [dy, r] of [[0, 1.15], [-1.55, 0.82]]) { x.beginPath(); x.arc(mx, my + dy * s, r * s, 0, TAU); x.fill(); }
        x.strokeStyle = 'hsl(354 82% 50%)'; x.lineWidth = s * 0.34; x.lineCap = 'round';
        x.beginPath(); x.moveTo(mx - s * 0.66, my - s * 0.88); x.lineTo(mx + s * 0.70, my - s * 0.88); x.lineTo(mx + s * 0.86, my + s * 0.10); x.stroke();
        x.fillStyle = 'hsl(24 95% 58%)';
        x.beginPath(); x.moveTo(mx, my - s * 1.62); x.lineTo(mx + s * 0.86, my - s * 1.40); x.lineTo(mx, my - s * 1.32); x.closePath(); x.fill();
        x.fillStyle = 'hsl(222 50% 14%)';
        for (const m of [-0.30, 0.26]) { x.beginPath(); x.arc(mx + m * s, my - s * 1.80, s * 0.12, 0, TAU); x.fill(); }
      }
      for (let i = 0; i < 26; i++) {                                     // glints
        x.fillStyle = `hsla(200 100% 98% / ${0.35 + (i % 4) * 0.14})`;
        x.beginPath(); x.arc((i * 73.7) % SW, y((i * 73.7) % SW) + 3 + (i * 7.3) % (h * 0.45), 0.55 + (i % 3) * 0.25, 0, TAU); x.fill();
      }
    });
    c._h = h;
    return c;
  }
  function walls(ctx, g) {
    // Across the whole glass, not only the column the run is played in.
    const x0 = -(g.stageX || 0), x1 = x0 + (g.viewW || g.W);
    const roll = g.distance || 0;
    const from = (tile) => x0 - (((roll + x0) % tile) + tile) % tile;
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, g.H); ctx.clip();
    // the bank below, scrolling with the gates that stand in it
    const b = bank(g);
    for (let x = from(SW); x < x1; x += SW) ctx.drawImage(b, x, g.playBottom - 5, SW, b._h);
    // the garland above. Two tiles, crossfaded about once a second; reduce
    // flashing holds the fade still, with both sets half lit.
    const t = calm() ? 0.5 : 0.5 + 0.5 * Math.max(-1, Math.min(1, Math.sin((g.elapsed || 0) * 3.4) * 2.2));
    for (let x = from(GW); x < x1; x += GW) {
      ctx.globalAlpha = 1; ctx.drawImage(garland(g, 0), x, g.playTop - 9, GW, GH);
      if (t > 0.02) { ctx.globalAlpha = t; ctx.drawImage(garland(g, 1), x, g.playTop - 9, GW, GH); }
    }
    ctx.restore();
  }

  // ---- the sky in flow -----------------------------------------------------
  // Northern lights. Two curtains, additive, across the top of the glass, with
  // the flow meter for an alpha: the sky is the reward.
  function curtain(i) {
    return bake('aur:' + i, 512, 160, 1, (x, w, h) => {
      const hues = i ? [176, 292] : [138, 168];
      for (let q = 0; q < w; q += 2) {
        const f = q / w * TAU;                      // periodic, so it can drift without a seam
        const top = h * (0.22 + 0.13 * Math.sin(f * 2 + i * 2) + 0.07 * Math.sin(f * 5 + i));
        const len = h * (0.46 + 0.20 * Math.sin(f * 3 + 1 + i));
        const a = 0.34 + 0.24 * Math.sin(f * 7 + i * 3) + 0.14 * Math.sin(f * 19);
        const g = x.createLinearGradient(0, top - h * 0.16, 0, top + len);
        g.addColorStop(0, `hsla(${hues[1]} 90% 62% / 0)`);
        g.addColorStop(0.30, `hsla(${hues[1]} 90% 62% / ${(a * 0.55).toFixed(3)})`);
        g.addColorStop(0.62, `hsla(${hues[0]} 95% 62% / ${Math.max(0, a).toFixed(3)})`);
        g.addColorStop(1, `hsla(${hues[0]} 95% 60% / 0)`);
        x.fillStyle = g; x.fillRect(q, 0, 2.4, h);
      }
    });
  }
  function sky(ctx, g) {
    if (g.flow < 0.04) return;
    const W = g.viewW || g.W, h = g.H * 0.36, t = calm() ? 0 : g.bg.lt;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const n = LUMEN.Q && LUMEN.Q.name === 'low' ? 1 : 2;
    const w = Math.max(W, 700);
    for (let i = 0; i < n; i++) {
      const off = (((t * (i ? -17 : 23)) % w) + w) % w;
      ctx.globalAlpha = Math.min(1, g.flow * (i ? 0.62 : 0.85));
      const c = curtain(i);
      ctx.drawImage(c, -off, i * h * 0.10, w, h);
      if (w - off < W) ctx.drawImage(c, w - off, i * h * 0.10, w, h);
    }
    ctx.restore();
  }

  // The sleigh that goes past when flow lights: in colour, left to right, the
  // way you are flying, with a tail of gold behind it.
  function sleighArt() {
    return bake('sleigh', 420, 110, 2, (x) => {
      x.lineCap = 'round'; x.lineJoin = 'round';
      const hide = 'hsl(26 48% 44%)', dark = 'hsl(24 50% 26%)';
      for (let i = 2; i >= 0; i--) {                                       // three reindeer, leading right
        const cx = 216 + i * 66, cy = 58 - i * 7, s = 15;
        x.strokeStyle = dark; x.lineWidth = 3;
        x.beginPath();
        x.moveTo(cx + s * 0.8, cy + 4); x.lineTo(cx + s * 1.7, cy + s * 1.0);
        x.moveTo(cx + s * 0.6, cy + 5); x.lineTo(cx + s * 0.95, cy + s * 1.35);
        x.moveTo(cx - s * 0.8, cy + 4); x.lineTo(cx - s * 1.6, cy + s * 0.95);
        x.moveTo(cx - s * 0.6, cy + 5); x.lineTo(cx - s * 1.0, cy + s * 1.30);
        x.stroke();
        x.fillStyle = hide;
        x.beginPath(); x.ellipse(cx, cy, s * 1.15, s * 0.56, -0.08, 0, TAU); x.fill();
        x.strokeStyle = hide; x.lineWidth = 7;
        x.beginPath(); x.moveTo(cx + s * 0.85, cy - 2); x.lineTo(cx + s * 1.35, cy - s * 0.95); x.stroke();
        x.fillStyle = hide;
        x.beginPath(); x.ellipse(cx + s * 1.66, cy - s * 1.02, s * 0.50, s * 0.27, 0.30, 0, TAU); x.fill();
        x.fillStyle = 'hsl(20 40% 14%)';
        x.beginPath(); x.arc(cx + s * 2.10, cy - s * 0.90, 2.0, 0, TAU); x.fill();
        x.strokeStyle = 'hsl(38 40% 72%)'; x.lineWidth = 2;                  // antlers
        x.beginPath();
        x.moveTo(cx + s * 1.38, cy - s * 1.2); x.quadraticCurveTo(cx + s * 1.0, cy - s * 1.8, cx + s * 1.35, cy - s * 2.3);
        x.moveTo(cx + s * 1.18, cy - s * 1.7); x.lineTo(cx + s * 0.75, cy - s * 2.05);
        x.stroke();
        x.fillStyle = 'hsl(354 82% 50%)'; x.fillRect(cx - 3, cy - s * 0.58, 6, s * 1.1);     // saddle strap
        x.fillStyle = 'hsl(46 100% 66%)'; x.beginPath(); x.arc(cx + s * 0.95, cy + 1, 2.6, 0, TAU); x.fill();
      }
      x.strokeStyle = 'hsl(46 90% 62%)'; x.lineWidth = 1.6;                  // the reins
      x.beginPath(); x.moveTo(118, 56); x.quadraticCurveTo(170, 62, 222, 56); x.lineTo(354, 40); x.stroke();
      // the sack, brimming
      x.fillStyle = 'hsl(28 46% 36%)';
      x.beginPath(); x.ellipse(42, 42, 25, 25, 0, 0, TAU); x.fill();
      for (const [bx, by, s, a, r] of [[30, 18, 15, 'hsl(354 80% 50%)', 'hsl(45 95% 68%)'], [47, 13, 16, 'hsl(152 62% 34%)', 'hsl(36 50% 94%)'], [62, 24, 13, 'hsl(212 70% 54%)', 'hsl(45 95% 68%)']]) {
        x.fillStyle = a; x.fillRect(bx - s / 2, by - s / 2, s, s);
        x.fillStyle = r; x.fillRect(bx - s * 0.1, by - s / 2, s * 0.2, s); x.fillRect(bx - s / 2, by - s * 0.1, s, s * 0.2);
      }
      // Santa
      x.fillStyle = 'hsl(354 82% 46%)'; x.beginPath(); x.ellipse(92, 50, 17, 21, 0, 0, TAU); x.fill();
      x.strokeStyle = 'hsl(354 82% 46%)'; x.lineWidth = 9; x.beginPath(); x.moveTo(96, 44); x.lineTo(116, 53); x.stroke();
      x.fillStyle = 'hsl(206 50% 97%)'; x.beginPath(); x.arc(119, 54, 4.6, 0, TAU); x.fill();
      x.fillStyle = 'hsl(24 80% 78%)'; x.beginPath(); x.arc(96, 25, 9.5, 0, TAU); x.fill();
      x.fillStyle = 'hsl(206 50% 97%)'; x.beginPath(); x.ellipse(98, 34, 10, 10, 0.2, 0, TAU); x.fill();
      x.fillStyle = 'hsl(354 82% 46%)';
      x.beginPath(); x.moveTo(86, 20); x.quadraticCurveTo(92, 2, 74, 5); x.quadraticCurveTo(98, -6, 106, 19); x.closePath(); x.fill();
      x.fillStyle = 'hsl(206 50% 97%)'; x.beginPath(); x.ellipse(96, 19, 11.5, 3.2, 0.02, 0, TAU); x.fill();
      x.beginPath(); x.arc(74, 7, 4, 0, TAU); x.fill();
      x.fillStyle = 'hsl(222 50% 14%)'; x.beginPath(); x.arc(101, 25, 1.5, 0, TAU); x.fill();
      // the hull
      const hull = x.createLinearGradient(0, 40, 0, 86);
      hull.addColorStop(0, 'hsl(354 84% 50%)'); hull.addColorStop(1, 'hsl(352 84% 30%)');
      x.fillStyle = hull;
      x.beginPath();
      x.moveTo(8, 30); x.quadraticCurveTo(4, 84, 34, 84); x.lineTo(112, 84);
      x.quadraticCurveTo(142, 82, 146, 52); x.quadraticCurveTo(130, 66, 110, 60); x.quadraticCurveTo(60, 58, 34, 54);
      x.quadraticCurveTo(16, 50, 8, 30); x.closePath(); x.fill();
      x.strokeStyle = 'hsl(46 95% 64%)'; x.lineWidth = 3; x.stroke();
      x.lineWidth = 4;
      x.beginPath(); x.moveTo(10, 98); x.lineTo(128, 98); x.quadraticCurveTo(154, 98, 152, 78);
      x.moveTo(38, 84); x.lineTo(34, 98); x.moveTo(104, 84); x.lineTo(108, 98); x.stroke();
    });
  }
  const FLY = 2.6;                              // seconds to cross
  function flyby(ctx, g) {
    const t0 = g._sleighAt;
    if (t0 == null) return;
    const t = (g.bg.lt - t0) / FLY;
    if (t < 0 || t > 1) { g._sleighAt = null; return; }
    const a = sleighArt(), w = Math.min(g.W * 0.62, 300), h = w * (110 / 420);
    const x = -w + (g.W + w * 1.5) * t;
    const y = g.playTop + g.playH * (0.24 - 0.10 * Math.sin(t * Math.PI));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const k = i / 26, q = Math.sin(i * 7.7 + g.bg.lt * 5);
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.fillStyle = i % 3 ? 'hsl(45 100% 66%)' : 'hsl(200 100% 88%)';
      const s = (1 - k) * 2.6 + 0.5;
      ctx.beginPath(); ctx.arc(x + w * 0.06 - k * w * 0.95, y + h * 0.3 + q * h * 0.30 * (0.3 + k), s, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.translate(x + w * 0.5, y);
    ctx.rotate(-0.10 * Math.cos(t * Math.PI));
    ctx.drawImage(a, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  // ---- the orb -------------------------------------------------------------
  // Origin at the orb's centre, distances in r, -y the way up FEELS: the same
  // contract as every deco in game.js.
  function hat(ctx, r, hue, game, lift) {
    const p = game && game.player, t = game ? game.elapsed || 0 : 0;
    // the tail lags the fall: it swings up when you drop and down when you climb
    const v = p ? Math.max(-1, Math.min(1, (p.vy || 0) * (p.dir < 0 ? -1 : 1) / 900)) : 0;
    const sw = -v * 0.75 + Math.sin(t * 5) * 0.07;
    const y = -(lift == null ? 0.60 : lift) * r;
    ctx.save();
    ctx.translate(0, y); ctx.rotate(-0.16);
    const tx = -1.55 * r, ty = -0.55 * r + sw * r;
    const g = ctx.createLinearGradient(-r, 0, r * 0.9, 0);
    g.addColorStop(0, 'hsl(352 86% 36%)'); g.addColorStop(0.65, 'hsl(354 90% 52%)'); g.addColorStop(1, 'hsl(354 86% 40%)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-0.96 * r, -0.10 * r);
    ctx.quadraticCurveTo(-0.80 * r, -0.95 * r, tx + 0.18 * r, ty + 0.10 * r);
    ctx.lineTo(tx + 0.10 * r, ty - 0.20 * r);
    ctx.quadraticCurveTo(-0.35 * r, -2.05 * r, 0.96 * r, -0.10 * r);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'hsl(206 40% 86%)';
    ctx.beginPath(); ctx.ellipse(0, 0.03 * r, 1.12 * r, 0.29 * r, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'hsl(200 60% 98%)';
    ctx.beginPath(); ctx.ellipse(0, -0.03 * r, 1.08 * r, 0.23 * r, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(tx, ty, 0.33 * r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  const eye = (ctx, x, y, r, t) => {
    const shut = (t % 3.7) > 3.55;
    ctx.fillStyle = 'hsl(222 50% 12%)';
    ctx.beginPath(); ctx.ellipse(x, y, r, shut ? r * 0.18 : r * 1.25, 0, 0, TAU); ctx.fill();
    if (!shut) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.45, r * 0.36, 0, TAU); ctx.fill(); }
  };
  const D = LUMEN.DECOS;
  if (D) {
    // Father Christmas: all beard.
    D.kringle = (ctx, r, hue, game) => {
      const t = game ? game.elapsed || 0 : 0;
      ctx.fillStyle = 'hsl(24 82% 80%)';
      ctx.beginPath(); ctx.arc(0, 0, 1.02 * r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'hsla(354 85% 66% / 0.6)';
      for (const m of [-1, 1]) { ctx.beginPath(); ctx.arc(m * 0.60 * r, 0.08 * r, 0.20 * r, 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'hsl(206 40% 86%)';
      ctx.beginPath();
      ctx.moveTo(-1.12 * r, -0.02 * r); ctx.quadraticCurveTo(-1.20 * r, 1.25 * r, 0, 1.62 * r);
      ctx.quadraticCurveTo(1.20 * r, 1.25 * r, 1.12 * r, -0.02 * r);
      ctx.quadraticCurveTo(0.70 * r, 0.42 * r, 0, 0.30 * r); ctx.quadraticCurveTo(-0.70 * r, 0.42 * r, -1.12 * r, -0.02 * r);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'hsl(200 60% 98%)';
      for (const m of [-1, 1]) { ctx.beginPath(); ctx.ellipse(m * 0.30 * r, 0.36 * r, 0.36 * r, 0.17 * r, m * 0.32, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(0, 0.92 * r, 0.62 * r, 0.44 * r, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'hsl(10 84% 68%)'; ctx.beginPath(); ctx.arc(0, 0.16 * r, 0.19 * r, 0, TAU); ctx.fill();
      for (const m of [-1, 1]) eye(ctx, m * 0.34 * r, -0.12 * r, 0.12 * r, t);
      hat(ctx, r, hue, game, 0.58);
    };
    // A reindeer. Antlers first, so they stand behind the head.
    D.prancer = (ctx, r, hue, game) => {
      const t = game ? game.elapsed || 0 : 0;
      ctx.strokeStyle = 'hsl(38 46% 74%)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1.6, 0.20 * r);
      for (const m of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(m * 0.34 * r, -0.80 * r); ctx.quadraticCurveTo(m * 0.60 * r, -1.5 * r, m * 1.10 * r, -2.05 * r);
        ctx.moveTo(m * 0.58 * r, -1.38 * r); ctx.lineTo(m * 0.34 * r, -1.95 * r);
        ctx.moveTo(m * 0.80 * r, -1.70 * r); ctx.lineTo(m * 1.36 * r, -1.55 * r);
        ctx.stroke();
      }
      ctx.fillStyle = 'hsl(24 52% 32%)';
      for (const m of [-1, 1]) { ctx.beginPath(); ctx.ellipse(m * 1.12 * r, -0.42 * r, 0.42 * r, 0.20 * r, m * -0.45, 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'hsl(27 52% 46%)'; ctx.beginPath(); ctx.arc(0, 0, 1.02 * r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'hsl(34 58% 78%)'; ctx.beginPath(); ctx.ellipse(0, 0.48 * r, 0.62 * r, 0.46 * r, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'hsl(20 44% 16%)'; ctx.beginPath(); ctx.ellipse(0, 0.26 * r, 0.25 * r, 0.18 * r, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'hsla(0 0% 100% / 0.8)'; ctx.beginPath(); ctx.arc(-0.08 * r, 0.20 * r, 0.06 * r, 0, TAU); ctx.fill();
      for (const m of [-1, 1]) eye(ctx, m * 0.38 * r, -0.20 * r, 0.15 * r, t);
      // a red collar and the bell you hear
      ctx.strokeStyle = 'hsl(354 84% 50%)'; ctx.lineWidth = 0.24 * r;
      ctx.beginPath(); ctx.arc(0, -0.05 * r, 1.05 * r, 0.62, Math.PI - 0.62); ctx.stroke();
      ctx.fillStyle = 'hsl(46 100% 62%)'; ctx.beginPath(); ctx.arc(Math.sin(t * 7) * 0.08 * r, 1.22 * r, 0.24 * r, 0, TAU); ctx.fill();
    };
    // A snowman's head: coal, carrot, top hat, scarf in the wind.
    D.snowman = (ctx, r, hue, game) => {
      const t = game ? game.elapsed || 0 : 0;
      const fl = Math.sin(t * 6) * 0.16 * r;
      ctx.fillStyle = 'hsl(152 62% 34%)';
      ctx.beginPath(); ctx.moveTo(-0.70 * r, 0.70 * r); ctx.lineTo(-2.15 * r, 0.72 * r + fl); ctx.lineTo(-2.05 * r, 1.14 * r + fl);
      ctx.lineTo(-0.60 * r, 1.08 * r); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'hsl(206 54% 96%)'; ctx.beginPath(); ctx.arc(0, 0, 1.04 * r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'hsla(212 52% 70% / 0.45)'; ctx.beginPath(); ctx.arc(0, 0, 1.04 * r, 0.3, 2.6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'hsl(152 62% 34%)'; ctx.lineWidth = 0.34 * r; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -0.16 * r, 1.06 * r, 0.72, Math.PI - 0.72); ctx.stroke();
      ctx.fillStyle = 'hsl(24 96% 56%)';
      ctx.beginPath(); ctx.moveTo(0.02 * r, -0.08 * r); ctx.lineTo(1.30 * r, 0.20 * r); ctx.lineTo(0.02 * r, 0.24 * r); ctx.closePath(); ctx.fill();
      for (const m of [-0.36, 0.34]) eye(ctx, m * r, -0.26 * r, 0.13 * r, t + 1);
      ctx.fillStyle = 'hsl(222 44% 15%)';
      for (let i = -2; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * 0.22 * r - 0.02 * r, (0.50 - i * i * 0.035) * r, 0.065 * r, 0, TAU); ctx.fill(); }
      ctx.save(); ctx.rotate(-0.14);
      ctx.fillStyle = 'hsl(222 40% 17%)';
      ctx.fillRect(-1.06 * r, -0.98 * r, 2.12 * r, 0.24 * r); ctx.fillRect(-0.66 * r, -1.95 * r, 1.32 * r, 1.05 * r);
      ctx.fillStyle = 'hsl(354 84% 50%)'; ctx.fillRect(-0.66 * r, -1.22 * r, 1.32 * r, 0.24 * r);
      ctx.restore();
    };
  }

  // The FAIRY LIGHTS trail: one wire, and a lamp on every second point.
  function lights(ctx, g, trail, r) {
    const n = trail.length;
    if (n < 2) return;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'hsl(152 52% 34%)'; ctx.lineWidth = Math.max(1.2, r * 0.13); ctx.globalAlpha = 0.85;
    ctx.beginPath();
    for (let i = 0; i < n; i++) { if (i) ctx.lineTo(trail[i].x, trail[i].y); else ctx.moveTo(trail[i].x, trail[i].y); }
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    const beat = calm() ? 0 : Math.floor((g.elapsed || 0) * 3);
    const glow = LUMEN.glowSprite;
    for (let i = n - 1; i >= 1; i -= 2) {
      const k = 1 - i / n, col = BULBS[((i >> 1) + beat) % BULBS.length], q = trail[i];
      const y = q.y + r * 0.34, s = r * (0.55 + 0.75 * k);
      ctx.globalAlpha = 0.35 + 0.6 * k;
      if (glow) ctx.drawImage(glow(col), q.x - s * 1.5, y - s * 1.5, s * 3, s * 3);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q.x, y, s * 0.24, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // The bounty, wrapped, under a striped parachute. Gold paper: gold is what
  // "take this" looks like in every colour-vision preset, and it stays so.
  function present(ctx, m, pulse, gold) {
    const s = m.r * 1.55 * (0.94 + 0.06 * pulse), sway = Math.sin(m.pulse * 0.7) * 0.16;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.translate(m.x, m.y); ctx.rotate(sway);
    // canopy and cords
    const cy = -s * 1.75, cr = s * 1.28;
    ctx.strokeStyle = 'hsla(36 50% 92% / 0.75)'; ctx.lineWidth = Math.max(0.8, s * 0.05);
    ctx.beginPath();
    for (const q of [-1, -0.33, 0.33, 1]) { ctx.moveTo(q * cr, cy); ctx.lineTo(q * s * 0.45, -s * 0.5); }
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? 'hsl(36 50% 95%)' : 'hsl(354 84% 50%)';
      const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.arc(0, cy, cr, a0, a1 + 0.02); ctx.closePath(); ctx.fill();
    }
    // the box
    ctx.fillStyle = gold; ctx.fillRect(-s * 0.62, -s * 0.52, s * 1.24, s * 1.14);
    ctx.fillStyle = 'hsla(30 90% 30% / 0.28)'; ctx.fillRect(-s * 0.62, s * 0.30, s * 1.24, s * 0.32);
    ctx.fillStyle = 'hsl(354 84% 48%)';
    ctx.fillRect(-s * 0.13, -s * 0.52, s * 0.26, s * 1.14); ctx.fillRect(-s * 0.62, -s * 0.10, s * 1.24, s * 0.22);
    ctx.fillStyle = 'hsla(0 0% 100% / 0.5)'; ctx.fillRect(-s * 0.62, -s * 0.52, s * 1.24, s * 0.07);
    bowAt(ctx, 0, -s * 0.54, s * 0.36, 'hsl(354 88% 54%)');
    ctx.restore();
  }

  // ---- moments -------------------------------------------------------------
  const CONFETTI = ['hsl(354 90% 58%)', 'hsl(45 100% 64%)', 'hsl(145 70% 48%)', 'hsl(0 0% 100%)'];
  function confetti(g, x, y, n) {
    for (const color of CONFETTI) {
      g.particles.burst(x, y, n, { color, spMax: 330, lifeMax: 1.1, sizeMax: 5, grav: 260, drag: 0.93, glow: color !== CONFETTI[3] });
    }
  }
  function onFlow(g) {
    if (!world(g) || g.attract) return;
    g._sleighAt = calm() ? null : g.bg.lt;
    g.texts.add(g.W * 0.5, g.playTop + g.playH * 0.36, 'HO HO HO!', 'hsl(354 100% 72%)', 30);
  }

  // ---- the sack ------------------------------------------------------------
  // Presents caught, counted for good. Each goal hands over one cosmetic that
  // has no price: these are given, not sold.
  const GOALS = [
    { n: 3,  id: 'fairylights' },
    { n: 8,  id: 'snowman' },
    { n: 15, id: 'prancer' },
    { n: 24, id: 'kringle' },
  ];
  const next = () => GOALS.find((q) => Store.gifts < q.n) || null;
  function collect(g, m) {
    // Only a run that counts: not the menu's demo, not the tutorial, not a run
    // a developer cheat has touched, and not Zen, where nothing can be lost.
    if (g.attract || g.tutorial || g.cheated || (g.mode && !g.mode.ranked)) return null;
    Store.gifts = Store.gifts + 1;
    g.giftsRun = (g.giftsRun || 0) + 1;
    const won = GOALS.find((q) => q.n === Store.gifts) || null;
    const goal = next();
    confetti(g, m.x, m.y, 7);
    g.texts.add(m.x, m.y - 44, T('giftGot') + ' ' + Store.gifts + (goal || won ? '/' + (won || goal).n : ''), 'hsl(45 100% 72%)', 20);
    if (won) {
      g.giftsWon = (g.giftsWon || []).concat(won.id);
      if (LUMEN.Cosmetics) LUMEN.Cosmetics.invalidate();
      if (LUMEN.UI && LUMEN.UI.toast && LUMEN.UI._ready) LUMEN.UI.toast(T('giftOpened', { n: LUMEN.Cosmetics.name(won.id) }));
    }
    return won;
  }

  // ---- the carol -----------------------------------------------------------
  // Every bauble plays the next few notes of a song you already know, so a good
  // chain is a tune. Each entry is one mote's worth: [semitones above C5, beats].
  // All three are long in the public domain: "Jingle Bells" (1857), "We Wish You
  // a Merry Christmas" and "Deck the Halls" (both traditional).
  const E = 4, F = 5, G = 7, A = 9, B = 11, C = 0, D2 = 2, C2 = 12, G0 = -5;
  const CAROL = [
    // jingle bells / jingle bells / jingle all / the way / oh what fun / it is to ride / in a one-horse / open sleigh, hey
    [[E, 1], [E, 1], [E, 2]], [[E, 1], [E, 1], [E, 2]], [[E, 1], [G, 1], [C, 1.5], [D2, 0.5]], [[E, 3]],
    [[F, 1], [F, 1], [F, 1.5], [F, 0.5]], [[F, 1], [E, 1], [E, 1], [E, 0.5], [E, 0.5]],
    [[G, 1], [G, 1], [F, 1], [D2, 1]], [[C, 3]],
    // we wish you a / merry christmas / we wish you a / merry christmas / we wish you a / merry christmas / and a happy / new year
    [[G0, 1], [C, 1], [C, 0.5], [D2, 0.5], [C, 0.5], [B - 12, 0.5]], [[A - 12, 1], [A - 12, 1], [A - 12, 1]],
    [[D2, 1], [D2, 0.5], [E, 0.5], [D2, 0.5], [C, 0.5]], [[B - 12, 1], [G0, 1], [G0, 1]],
    [[E, 1], [E, 0.5], [F, 0.5], [E, 0.5], [D2, 0.5]], [[C, 1], [A - 12, 1], [G0, 0.5], [G0, 0.5]],
    [[A - 12, 1], [D2, 1], [B - 12, 1]], [[C, 2]],
    // deck the halls with / boughs of holly / fa la la la la / la la la la
    [[G, 1.5], [F, 0.5], [E, 1], [D2, 1]], [[C, 1], [D2, 1], [E, 1], [C, 1]],
    [[D2, 0.5], [E, 0.5], [F, 0.5], [D2, 0.5], [E, 1.5], [D2, 0.5]], [[C, 1], [B - 12, 1], [C, 2]],
  ];
  const BEAT = 0.135;                            // seconds: quick, so it lands before the next mote
  function sing(step) {
    const au = LUMEN.Audio;
    if (!au || !au.ctx || au.sfxOn === false) return 0;
    const bar = CAROL[((step % CAROL.length) + CAROL.length) % CAROL.length];
    let at = au.ctx.currentTime;
    for (const [n, beats] of bar) {
      const f = 523.251 * Math.pow(2, n / 12);
      // a hand bell: the note, and two partials that are not quite in tune
      au._tone({ type: 'sine', freq: f, dur: 0.5, gain: 0.15, attack: 0.002, release: 0.46, at, send: true });
      au._tone({ type: 'sine', freq: f * 2.76, dur: 0.22, gain: 0.040, attack: 0.001, release: 0.2, at });
      au._tone({ type: 'triangle', freq: f * 2, dur: 0.26, gain: 0.045, attack: 0.002, release: 0.24, at });
      at += beats * BEAT;
    }
    return bar.length;
  }
  // Sleigh bells: a shake, not a note.
  function jingle(loud) {
    const au = LUMEN.Audio;
    if (!au || !au.ctx || au.sfxOn === false) return;
    const t = au.ctx.currentTime, v = loud ? 1 : 0.34;
    for (let i = 0; i < (loud ? 5 : 2); i++) {
      au._noise({ dur: 0.07, gain: 0.07 * v, freq: 7600, filterType: 'bandpass', q: 5, at: t + i * 0.075 });
      au._tone({ type: 'triangle', freq: 5200 + (i % 2) * 640, dur: 0.06, gain: 0.020 * v, attack: 0.001, release: 0.055, at: t + i * 0.075 });
    }
  }

  LUMEN.Festive = {
    ID, GOALS, CAROL, season, world, active, plain,
    gates, isGift, walls, sky, flyby, hat, lights, present, confetti, onFlow,
    collect, next, sing, jingle,
    _forget() { _at = -1e9; },
  };
})();
