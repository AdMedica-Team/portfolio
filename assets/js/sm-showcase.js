/* Social Media Posts showcase: one scene.
   Reads the projects already in #SocialMedia_Posts (each cover opens a
   Bootstrap modal with that project's posts) and shows their posts in a
   rounded frame with its own header: the AdMedica logo and a "Start a
   project" button that opens WhatsApp. The frame stays pinned while the page
   scrolls, and the scroll drives it:
     - a ribbon of posts comes up from the bottom, crosses the
       headline to the top right, goes out past the right edge and comes
       back in lower down, crosses the middle again and leaves at the top
       left: a loop like a figure eight; then it comes back in low on the
       left and rises across the middle to leave at the top right;
     - the posts come in small and grow as they travel;
     - the two lines of the headline slide past each other.
   With a mouse, the ribbon leans toward the pointer. Clicking a post opens
   its campaign. Every post shows whole. */
(function () {
  'use strict';

  const section = document.getElementById('SocialMedia_Posts');
  if (!section || !window.bootstrap) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const RIBBON = 0;                        // posts in the ribbon, 0 for all of them
  const WHATSAPP = '201000853321';         // the number the site's WhatsApp button uses
  const ARROW = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4.5 11.5l7-7M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const wa = function (text) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text); };

  /* ---------- the projects, read from the existing markup ---------- */
  // the showcase uses lighter copies of the posts (720px wide, "-sm.webp"
  // next to each one); the campaign windows keep the full-size pictures
  const small = function (src) {
    return src && /^assets\/img\/portfolio\/.+\.webp$/.test(src) ? src.replace(/\.webp$/, '-sm.webp') : src;
  };
  const field = function (modal, name) {
    const li = Array.prototype.find.call(modal.querySelectorAll('.portfolio-info li'), function (l) {
      const s = l.querySelector('strong');
      return s && s.textContent.trim() === name;
    });
    return li ? li.textContent.replace(/^[^:]*:\s*/, '').trim() : '';
  };
  const projects = [];
  section.querySelectorAll('[data-bs-target^="#"]').forEach(function (trigger) {
    const modal = document.querySelector(trigger.getAttribute('data-bs-target'));
    if (!modal || projects.some(function (p) { return p.modal === modal; })) return;
    const seen = {};
    const posts = [];
    modal.querySelectorAll('.swiper-slide img').forEach(function (img) {
      const src = img.getAttribute('src');
      if (!src || seen[src]) return;
      seen[src] = true;
      posts.push({ src: small(src), w: Number(img.getAttribute('width')) || 1, h: Number(img.getAttribute('height')) || 1 });
    });
    if (!posts.length) posts.push({ src: small(trigger.getAttribute('src')), w: 1, h: 1 });
    projects.push({ modal: modal, name: field(modal, 'Project Name') || 'Project', client: field(modal, 'Client'), posts: posts });
  });
  if (!projects.length) return;

  // the modals must not sit inside the hidden grid
  projects.forEach(function (p) { document.body.appendChild(p.modal); });

  // every post is a card; neighbouring cards come from different campaigns
  const cards = [];
  projects.forEach(function (p, pi) {
    p.posts.forEach(function (post, k) { cards.push({ p: p, pi: pi, k: k, post: post }); });
  });
  // wide posts (a long carousel strip) would stretch across the ribbon:
  // only square and upright posts go in it
  const fits = function (c) { return c.post.w / c.post.h <= 1.3; };
  const order = cards.map(function (c, i) { return i; }).filter(function (i) { return fits(cards[i]); }).sort(function (a, b) {
    return (cards[a].k * 100 + cards[a].pi) - (cards[b].k * 100 + cards[b].pi);
  }).slice(0, RIBBON || cards.length);

  /* ---------- markup ---------- */
  const esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };

  const root = document.createElement('div');
  root.className = 'sx sx--scroll';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Social media posts showcase');
  root.innerHTML =
    '<div class="sx-pin"><div class="sx-frame">' +
      '<button type="button" class="sx-play" aria-pressed="true" aria-label="Pause the motion">' +
        '<svg class="sx-play__pause" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><rect x="4" y="3" width="2.6" height="10" rx=".8" fill="currentColor"/><rect x="9.4" y="3" width="2.6" height="10" rx=".8" fill="currentColor"/></svg>' +
        '<svg class="sx-play__play" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M5 3.2v9.6L13 8z" fill="currentColor"/></svg>' +
      '</button>' +
      '<div class="sx-copy">' +
        '<h2 class="sx-h sx-h--hero"><span class="sx-hl sx-hl--a">Healthcare <em>stories</em>,</span><span class="sx-hl sx-hl--b">told post by post.</span></h2>' +
        '<h3 class="sx-h sx-h--grid">Selected campaigns, <em>post by post</em>.</h3>' +
      '</div>' +
      '<div class="sx-stage">' +
        order.map(function (i) {
          const c = cards[i];
          return '<button type="button" class="sx-card" data-i="' + i + '" style="--ar:' + (c.post.w / c.post.h).toFixed(4) + '"' +
            ' aria-label="' + esc(c.p.name + (c.p.client ? ', ' + c.p.client : '') + ': open the campaign') + '">' +
            '<span class="sx-card__pic"><img src="' + esc(c.post.src) + '" alt="" width="' + c.post.w + '" height="' + c.post.h + '" decoding="async"></span>' +
          '</button>';
        }).join('') +
      '</div>' +
      '<i class="sx-progress" aria-hidden="true"></i>' +
    '</div></div>';

  // the original grid: hidden, replaced by the showcase
  const oldRow = section.querySelector(':scope > .row');
  if (oldRow) { oldRow.hidden = true; oldRow.setAttribute('aria-hidden', 'true'); }
  section.appendChild(root);

  const $ = function (s) { return root.querySelector(s); };
  const pin = $('.sx-pin');
  const frame = $('.sx-frame');
  const stage = $('.sx-stage');
  const bar = $('.sx-progress');
  const playBtn = $('.sx-play');
  const els = Array.prototype.slice.call(stage.querySelectorAll('.sx-card'));

  let heroP = 0;            // how far the scroll is through the showcase, 0 - 1
  // the showcase also plays by itself: as soon as it has settled in its
  // place on the screen the posts start moving, without waiting for the scroll. autoP is how far it has
  // played on its own; the scroll adds to it (AUTO_SECONDS for the whole run)
  const AUTO_SECONDS = 53;
  // once the frame has settled, it waits AUTO_DELAY seconds before it starts
  const AUTO_DELAY = 1.5;
  let autoP = 0, scrollP = 0, settledFor = 0;
  let loopEnd = 0.5;        // where along it the ribbon has left the loop
  let riseStart = 0.55;     // and where the second pass begins (between them the frame is empty)
  let riseEnd = 0.75;       // where the second pass has left (a short pause follows)
  let stackStart = 0.8;     // and where the third part begins
  let phase = 0;            // a slow sway of the ribbon
  let conv = 0;             // how long the third part's belts have run by themselves
  let rowStart = 2;         // where the very last part begins: the panels line up in one row
  let ECHO = [];            // the two far rings, of copies, deep in the tunnel
  let gridStart = 2;        // where the grid begins: the tunnel rises away and the posts come up in rows
  let tunStart = 2;         // where the tunnel begins: the posts go round in rings
  let tunT = 0;             // how far the tunnel has run by itself
  let tunTX = 0;            // tunT when the rings start to leave (the tube stops its own travel then)
  let exitStart = 2;        // where the rings start to leave
  let rowDrift = 0;         // how far the row has drifted to the right, in cards
  let cycFreeze = null;     // the pairs' turn, held still once the row begins
  let pairStart = 0.95;     // where the last part begins: two posts come out to the front
  let pconv = 0;            // how long the last part has run by itself
  let cycS = -1;            // the pairs' turn as shown: it follows the scroll softly
  let raf = null, lastT = 0;
  let playing = true;
  let inView = false, hovering = false;
  // the mouse over the frame, -1 - 1 from the centre: the target, and the
  // eased value the ribbon actually follows
  const mouse = { tx: 0, ty: 0, x: 0, y: 0 };

  /* ---------- where each card goes ---------- */
  // per card: {x, y, z, rx, ry, rz, s, o, w[, tf]} - px from the stage centre;
  // tf, when given, is the whole transform
  const layout = function (ph) {
    const W = stage.clientWidth, H = stage.clientHeight;
    const narrow = W < 640;
    const out = new Array(cards.length);
    const hide = function () { return { x: 0, y: H * 0.1, z: -500, rx: 0, ry: 0, rz: 0, s: 0.4, o: 0, w: 80 }; };
    // one wide ribbon of posts laid edge to edge. Scrolling sends it along
    // a looping path (below) that leaves the frame on the right and comes
    // back in, then out at the top left, and in again from the left
    const lerp = function (a, b, k) { return a + (b - a) * k; };
    const sm = function (t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    const h = H * (narrow ? 0.17 : 0.25);
    const gap = 1;
    // two paths, drawn as points across the frame (x and y as parts of its
    // width and height from the centre, z the depth). The first: up from
    // the bottom, across the middle to the top right, out past the right
    // edge (the turn is out of sight) and back in lower down, across the
    // middle again (behind the first pass) and out at the top left
    // the first: one sweep. Up from below the bottom left, curving over
    // to run almost level through the gap between the headline's two
    // lines, and out past the right edge. It does not come back in
    // SWEEP: the curve itself
    const SWEEP = narrow ? [
      [-0.3, 0.78, -60], [-0.28, 0.53, 0], [-0.22, 0.36, 30], [-0.13, 0.24, 50], [-0.02, 0.16, 60],
      [0.12, 0.12, 50], [0.26, 0.1, 30], [0.42, 0.095, 10], [0.62, 0.1, 0], [0.85, 0.105, 0]
    ] : [
      [-0.32, 0.66, -60], [-0.3, 0.44, 0], [-0.25, 0.3, 30], [-0.17, 0.18, 50], [-0.07, 0.1, 60],
      [0.06, 0.055, 50], [0.2, 0.035, 30], [0.34, 0.035, 10], [0.48, 0.04, 0], [0.66, 0.045, 0]
    ];
    // then, out of sight past the right edge, it turns round and comes
    // back in as a big, level row across the middle of the frame, a little
    // nearer (in front of the headline and the small posts), and runs right
    // to left out past the left edge
    // the row comes in far off (small) at the right, swings nearer as it
    // crosses the middle (the posts stretch and grow) and goes off again
    // at the left, the posts getting smaller and turned away as they leave:
    // a gentle arc in depth, sloping up toward the left
    const TURN = narrow ? [[1.2, 0.105, 0], [1.6, 0.11, -200], [1.4, 0.1, -350]]
                        : [[0.9, 0.05, 0], [1.2, 0.07, -200], [1.1, 0.08, -350]];
    const ROW2 = narrow
      ? [[1.0, 0.09, -300], [0.55, 0.065, -80], [0.15, 0.035, 140], [-0.25, 0.0, 200], [-0.6, -0.035, 60], [-0.95, -0.07, -200], [-1.5, -0.12, -450]]
      : [[0.75, 0.09, -300], [0.45, 0.065, -80], [0.15, 0.035, 140], [-0.15, 0.0, 200], [-0.42, -0.04, 60], [-0.68, -0.08, -200], [-1.1, -0.14, -450]];
    // the third: once the big row has gone off far away at the left, it
    // turns there and comes back behind it, further off (smaller) and higher
    // up, running left to right and rising gently toward the right
    const ROW3 = narrow
      ? [[-1.2, -0.08, -600], [-0.7, -0.16, -650], [-0.2, -0.25, -650], [0.3, -0.36, -650], [0.8, -0.5, -650], [1.5, -0.68, -650]]
      : [[-0.85, -0.08, -600], [-0.5, -0.16, -650], [-0.15, -0.25, -650], [0.2, -0.36, -650], [0.6, -0.5, -650], [1.1, -0.68, -650]];
    const LOOP = SWEEP.concat(TURN, ROW2, ROW3);
    const K3 = SWEEP.length + TURN.length + ROW2.length - 0.5;   // where the third row begins (in path points)
    // the second, once the whole ribbon has left: in low from the left
    // edge, up across the middle and out at the top right
    const RISE = [
      [-0.8, 0.36, 40], [-0.5, 0.34, 60], [-0.41, 0.34, 80], [-0.28, 0.29, 100], [-0.16, 0.18, 120],
      [0, -0.01, 120], [0.15, -0.18, 100], [0.29, -0.27, 60], [0.48, -0.36, 20], [0.7, -0.44, 0]
    ];
    // the posts come in small and grow to full size over the first GROW
    // points of a path. A smaller post takes less of the path, so each
    // path is measured in full-size lengths (rr) and the posts stay edge to edge
    const GROW = 3.8;
    const STEPS = 600;
    // back(k): between these points (k counts path points) the path runs
    // right to left, and the posts are turned round so they stay upright
    const makePath = function (PTS, back, flat) {
      const N = PTS.length - 1;
      const P = function (u) {
        const f = Math.min(N - 1e-9, Math.max(0, u * N));
        const k = Math.floor(f), tt = f - k;
        const p0 = PTS[Math.max(0, k - 1)], p1 = PTS[k], p2 = PTS[k + 1], p3 = PTS[Math.min(N, k + 2)];
        const cr = function (j) {   // Catmull-Rom through the points
          return 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * tt + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * tt * tt +
            (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * tt * tt * tt);
        };
        return { x: cr(0) * W, y: cr(1) * H, z: cr(2) * (narrow ? 0.6 : 1) };
      };
      // flat: a size of its own along the path (a function of u); otherwise small at first, growing
      const grow = function (u) { return flat ? flat(u) : 0.3 + 0.7 * sm(u * N / GROW); };
      const rr = [0];
      let prev = P(0);
      for (let k = 1; k <= STEPS; k++) {
        const q = P(k / STEPS);
        rr.push(rr[k - 1] + Math.hypot(q.x - prev.x, q.y - prev.y, q.z - prev.z) / grow((k - 0.5) / STEPS));
        prev = q;
      }
      const total = rr[STEPS];
      const isBack = function (u) { return back(u * N); };
      const at = function (d) {   // d: full-size length along the path -> point, heading and size
        const dd = Math.min(total, Math.max(0, d));
        let lo = 1, hi = STEPS;
        while (lo < hi) { const m = (lo + hi) >> 1; if (rr[m] < dd) lo = m + 1; else hi = m; }
        const k = lo;
        const u = (k - 1 + (dd - rr[k - 1]) / Math.max(1e-6, rr[k] - rr[k - 1])) / STEPS;
        const a = P(Math.max(0, u - 0.002)), b = P(Math.min(1, u + 0.002)), q = P(u);
        let rz = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        const f = isBack(u);
        if (f) rz += 180;
        return { x: q.x, y: q.y, z: q.z, rz: rz, g: grow(u), u: u, f: f };
      };
      return { at: at, total: total, rr: rr, N: N, isBack: isBack };
    };
    // one size up the curve; on the level stretch toward the right the posts
    // grow a little (to 1.6 of their size) as they go out
    // the first sweep: one size up the curve, a little bigger (1.6) going
    // out at the right. Below the frame the posts grow to big (2 of the
    // small size, about full size); the second sweep goes the same way,
    // a little bigger again (1.35 more) going out
    const loop = makePath(LOOP, function (k) { return k > 11 && k < K3; }, function (u) {   // the big row runs right to left
      const k = u * (LOOP.length - 1);
      const first = 1 + 0.6 * sm((k - 4.5) / 4);
      const second = 1.4 + 0.8 * sm((k - 12) / 3);   // in small, stretching out to big
      // the third row, far behind, has smaller posts (0.75 of the big ones)
      return (first + (second - first) * sm((k - 10) / 2)) * (1 - 0.25 * sm((k - K3 + 1.5) / 1.5));
    });
    const rise = makePath(RISE, function () { return false; });
    // the perspective, done here (the stage has none, so no browser adds
    // its own on top): a point in 3D
    // (from the card anchor, 50% / 52% of the stage) -> a point on screen
    const FOCAL = 1400, OX = W / 2, OY = H * 0.4;
    const proj = function (x, y, z) {
      const k = FOCAL / Math.max(200, FOCAL - z);
      const X = W / 2 + x, Y = H * 0.52 + y;
      return { x: OX + (X - OX) * k, y: OY + (Y - OY) * k };
    };
    // a w x hh rectangle (its top left at the anchor ax, ay) mapped onto four
    // screen corners: a projective transform, written as matrix3d
    const quadTf = function (w, hh, p0, p1, p2, p3, ax, ay) {
      const P0 = { x: p0.x - ax, y: p0.y - ay }, P1 = { x: p1.x - ax, y: p1.y - ay },
        P2 = { x: p2.x - ax, y: p2.y - ay }, P3 = { x: p3.x - ax, y: p3.y - ay };
      const sx = P0.x - P1.x + P2.x - P3.x, sy = P0.y - P1.y + P2.y - P3.y;
      let a, b, c, d, e, f, g = 0, k = 0;
      if (Math.abs(sx) < 1e-6 && Math.abs(sy) < 1e-6) {
        a = P1.x - P0.x; b = P3.x - P0.x; d = P1.y - P0.y; e = P3.y - P0.y;
      } else {
        const dx1 = P1.x - P2.x, dx2 = P3.x - P2.x, dy1 = P1.y - P2.y, dy2 = P3.y - P2.y;
        const den = dx1 * dy2 - dx2 * dy1 || 1e-6;
        g = (sx * dy2 - dx2 * sy) / den;
        k = (dx1 * sy - sx * dy1) / den;
        a = P1.x - P0.x + g * P1.x; b = P3.x - P0.x + k * P3.x;
        d = P1.y - P0.y + g * P1.y; e = P3.y - P0.y + k * P3.y;
      }
      c = P0.x; f = P0.y;
      a /= w; d /= w; g /= w; b /= hh; e /= hh; k /= hh;
      const n = function (v) { return +v.toFixed(8); };
      return 'matrix3d(' + [n(a), n(d), 0, n(g), n(b), n(e), 0, n(k), 0, 0, 1, 0, n(c), n(f), 0, 1].join(',') + ')';
    };
    const list = order;
    // every post is as tall as the ribbon, as wide as its own shape: one even strip, nothing cut
    const widths = list.map(function (i) { return h * cards[i].post.w / cards[i].post.h; });
    const ribbon = widths.reduce(function (a, b) { return a + b + gap; }, 0);
    // where the head of the ribbon is. At the top of the page the whole
    // ribbon waits below the frame and only the headline shows; the
    // scroll brings it up from the bottom at an even pace, round the
    // loop until its last post has left, then along the rise
    const lead0 = 0;
    // the third part: when the end of the rise has almost left at the top
    // right, the posts come back in two rows of cards standing one behind
    // the other, one row from the bottom left and one from the top right,
    // both sliding in toward the middle and away into the distance (STACK
    // of the run)
    const STACK = ribbon * 1.6;
    // after the second pass a short empty pause (GAP2), for the headline to come back once more
    const GAP2 = H * 0.9;
    // (the second pass, the rise, is left out: runB is 0, so its posts never come on)
    const runA = loop.total * 1.02 + ribbon - lead0, runB = 0;
    // an empty pause between the passes, for the headline to come back
    const GAP = H * 1.6;
    // the last part: one post from each group comes out to the middle and
    // stands flat, facing the viewer, beside the other; then they go back
    // and the next two come out (PAIR of the run, then on by itself)
    const PAIR = ribbon * 0.6;
    // the very last part: the panels move, each from its own place, into
    // one row across the frame, small in the middle and large at the sides,
    // as seen from inside a ring (ROWP of the run)
    const ROWP = (runA + GAP + runB + STACK + PAIR) * 0.114;
    // and then the tunnel: the posts leave the row and go round in rings,
    // as if looking down a tunnel, the rings turning and coming toward the
    // viewer (TUNP of the run)
    const TUNP = (runA + GAP + runB + STACK + PAIR) * 0.07;
    // and at the end the tunnel rises up out of the frame, and the posts
    // come up from the bottom, row after row, laid out in a grid with
    // their campaign's name under each (GRIDP of the run)
    const GRIDP = (runA + GAP + runB + STACK + PAIR) * 0.2;
    // between them, the rings come forward and leave one after another,
    // new ones still coming for a while (EXITP of the run, plus the start
    // of the grid part: about 6 seconds when the showcase plays by itself)
    const EXITP = (runA + GAP + runB + STACK + PAIR) * 0.12;
    const runAll = runA + GAP + runB + STACK + PAIR + ROWP + TUNP + EXITP + GRIDP;
    const start6 = runA + GAP + runB + STACK + PAIR;
    const start7 = start6 + ROWP;
    rowStart = start6 / runAll;
    tunStart = start7 / runAll;
    const u6 = Math.min(1, Math.max(0, (heroP * runAll - start6) / ROWP));
    const u7 = Math.min(1, Math.max(0, (heroP * runAll - start7) / TUNP));
    const startX = start7 + TUNP, start8 = startX + EXITP;
    exitStart = startX / runAll;
    gridStart = start8 / runAll;
    const u8 = Math.min(1, Math.max(0, (heroP * runAll - start8) / GRIDP));
    // the tunnel stays where it is, still turning, and fades out in place
    // before the grid comes up
    // the pairs begin as soon as the belt is full (FULL of the third part)
    const FULL = 0.55;
    const start5 = runA + GAP + runB + STACK * FULL;
    pairStart = start5 / runAll;
    loopEnd = runA / runAll;
    riseStart = (runA + GAP) / runAll;
    stackStart = (runA + GAP + runB) / runAll;
    riseEnd = (runA + GAP + runB - GAP2) / runAll;
    const run = heroP * runAll + Math.sin(ph * 0.012) * h * 0.15 * Math.min(1, heroP * 20);
    const path = run < runA ? loop : rise;
    // on the first sweep the posts are smaller (SM of their size); they
    // still take the same stretch of scroll to go by
    const SM = narrow ? 0.6 : 0.56;
    // and wider gaps between them (GAPL, along the path, so every gap's
    // edges stand square to the curve, at the same angle as the posts' own)
    const GAPL = h * SM * 0.1;
    const lead = run < runA ? lead0 + run * (loop.total * 1.02 + ribbon * SM + GAPL * list.length - lead0) / runA : -1e9;   // the rise is left out: its posts stay off the path
    const total = path.total, at = path.at;
    cards.forEach(function (c, i) { out[i] = hide(); });
    // the third part: two groups of panels on one diagonal line, all turned
    // the same way, as in one file seen from a little above: each panel's
    // top edge runs gently down to the right, and the next panel stands a
    // step up and to the right of it, behind it. One group settles at the
    // bottom left corner, the other at the top right one, and the middle of
    // the frame stays empty for the headline. The panels come in one after
    // another from outside the frame and keep travelling along the line,
    // evenly spaced, like a conveyor belt (see stack below).
    // Points on the line: t = 0 at the bottom left corner, 1 at the top right
    const B0 = narrow ? [W * 0.14, H * 0.92] : [W * 0.05, H * 0.9];
    const B1 = narrow ? [W * 0.88, H * 0.06] : [W * 0.97, H * 0.07];
    const G = 18;                                // panels in each group
    const IN = narrow ? 0.19 : 0.26;               // how far in from its corner a group reaches
    // how far the third part has gone, 0 - 1 (no sway here: the belt moves by itself)
    const u3 = (heroP * runAll - (runA + GAP + runB)) / STACK;
    const u3Of = function () { return Math.min(FULL, Math.max(0, u3)); };   // the belt stands still once the pairs begin
    const T0 = -0.1;                             // where the panels come in: just past the corner
    const PH = narrow ? Math.min(W * 0.44, H * 0.21) : Math.min(H * 0.4, W * 0.25);   // a panel's height (before depth)
    // one belt runs the whole line, like a conveyor: the panels come in past
    // the bottom left corner, travel slowly there (the first group), cross the
    // empty middle quickly one by one, travel slowly again at the top right
    // (the second group) and leave past that corner, going away; then they come round
    // again. Nothing fades in front of the viewer. The scroll pushes the belt
    // along, and it keeps going by itself (conv, counted in the tick) while
    // the third part is on screen
    const N = G * 2;                             // panels on the belt
    // the order the panels come on in: each new one goes into the middle of
    // the widest empty stretch of the belt
    const RANK = (function () {
      const r = new Array(N).fill(-1), got = [0]; r[0] = 0;
      for (let n = 1; n < N; n++) {
        let best = -1, far = -1;
        for (let j = 0; j < N; j++) {
          if (r[j] >= 0) continue;
          let d = N;
          got.forEach(function (g) { const e = Math.abs(j - g); d = Math.min(d, e, N - e); });
          if (d > far) { far = d; best = j; }
        }
        r[best] = n; got.push(best);
      }
      return r;
    })();
    const O = u3Of() * 1.4 + conv * 0.0009;      // how far the belt has run, in rounds
    const DASH = 0.04;                           // half the share of a round spent crossing the middle
    const warp = function (s) {                  // even time -> place on the line: slow in the corners, quick in the middle
      const x = Math.min(1, Math.max(0, (s - 0.5 + DASH) / (2 * DASH)));
      return 0.8 * s + 0.2 * x * x * (3 - 2 * x);
    };
    // at first only a few panels ride the belt, spread out; with the scroll
    // more come on, each into an empty place between them, until the belt
    // is full. Every panel keeps its own place on the belt, so no two ever
    // lie on top of each other
    const fill = (function () { const x = Math.min(1, Math.max(0, (u3Of() - 0.06) / 0.46)); return x * x * (3 - 2 * x); })();
    const SHOWN = lerp(3, N, fill);              // how many panels are on the belt
    // the top right panels' own belt: it runs back at first, slows, turns
    // and from U1 on runs with the main one (OB = O). Its scroll part is the
    // sum of a speed that goes from -1.4 to +1.4; it starts a round ahead
    const U1 = 0.714;
    const uu = u3Of(), rv = Math.max(0, 1 - uu / U1);
    const back0 = uu < U1 ? uu - uu * uu / (2 * U1) : U1 / 2;
    const OB = 1.4 * (uu - 2 * back0 + U1) + conv * 0.0009 * (1 - 2 * rv);
    // in the last part each group runs outward, toward its own corner:
    // the bottom left panels come forward to the bottom left, the top right
    // ones go on to the top right. A panel that leaves at a corner comes back
    // in through the hidden strip in the middle. SMID: where the middle is
    let SMID = 0.5;
    (function () { let a = 0, b = 1; for (let q = 0; q < 30; q++) { const m = (a + b) / 2; if (T0 + (1 - 2 * T0) * warp(m) < 0.5) a = m; else b = m; } SMID = (a + b) / 2; })();
    let SHIFT = 0;                               // how far the groups have run, in belt lengths
    const sOf = function (j, shift) {
      const c = OB - j / N, s0 = c - Math.floor(c);
      if (!shift) return s0;
      // one way only: every panel comes forward, from the top right toward the bottom left
      const v = s0 - shift; return v - Math.floor(v);
    };
    let GRID = null;                             // each panel's place in the grid at the end
    let TUN = null;                              // each panel's place in the tunnel
    let ROW = null;                              // each panel's place in the row of the very last part
    let beltWrap = false;                        // the belt goes round freely in the last part
    let BELT = OB;                               // where the belt stands, with its steps in the last part
    const finish = function (j, w, a, b, d, px, py, ry, z, o) {
      const r = ROW && ROW[j];
      if (r && r.f > 0) {
        const f = r.f;
        a = lerp(a, r.k, f); b = lerp(b, 0, f); d = lerp(d, r.k, f);
        px = lerp(px, r.x, f); py = lerp(py, r.y, f); ry = lerp(ry, r.ang, f);
        z = Math.round(lerp(z, r.z, f)); o = Math.max(o, f);
      }
      let c = 0, rx = 0, bend = null;
      const g8 = GRID && GRID[j];
      if (g8 && u8 > 0.3) {
        return {
          tf: 'translate(-50%, -50%) translate(' + g8.x.toFixed(1) + 'px,' + g8.y.toFixed(1) + 'px)',
          x: g8.x, y: g8.y, z: 500, rx: 0, ry: 0, rz: 0, s: 1, o: g8.hide ? 0 : (g8.o == null ? 1 : g8.o), w: g8.w, stack: true, grid: g8.hide ? null : g8
        };
      }
      const q7 = TUN && TUN[j];
      if (q7 && q7.tw > 0.001 && r) {
        // in the tunnel the post lies on the tunnel's wall: its strips are
        // mapped from where they stand in the row onto the wall, turning
        // round the middle as they go (so the row curls into the rings)
        const tw = q7.tw, hh = w / q7.ar, ca = Math.cos(r.ang * Math.PI / 180), sa = Math.sin(r.ang * Math.PI / 180);
        const flat = function (u, v) {
          const X = (u - 0.5) * w, Y = (v - 0.5) * hh, s = 1500 / (1500 + X * sa);
          return [r.x + r.k * X * ca * s, r.y + r.k * Y * s];
        };
        const wall = function (u, v) {
          const th = q7.th - (0.5 - u) * q7.da, zz = q7.z1 + v * q7.len;   // top near us, bottom toward the middle
          return [q7.F * Math.cos(th) / zz, q7.F * Math.sin(th) / zz];
        };
        // the whole post turns by one angle round the middle, its centre's;
        // each corner only adds its own small difference, so the post never twists
        const wrap = function (x) { return x - Math.round(x / (Math.PI * 2)) * Math.PI * 2; };
        const C0 = flat(0.5, 0.5), C1 = wall(0.5, 0.5);
        const turn = wrap(Math.atan2(C1[1], C1[0]) - Math.atan2(C0[1], C0[0]));
        // the post moves as one piece: its centre swings round the middle,
        // and it turns as it goes so its top ends up facing outward; only
        // then does it take the tunnel's curve. So it never folds over
        const rC = lerp(Math.hypot(C0[0], C0[1]), Math.hypot(C1[0], C1[1]), tw), aC = Math.atan2(C0[1], C0[0]) + turn * tw;
        const cx = Math.cos(aC) * rC, cy = Math.sin(aC) * rC;
        const spin = wrap(Math.atan2(C1[1], C1[0]) + Math.PI / 2) * tw, cs = Math.cos(spin), sn = Math.sin(spin);
        const pt = function (u, v) {
          const A = flat(u, v), B = wall(u, v);
          const ax = A[0] - C0[0], ay = A[1] - C0[1];
          const ox = lerp(ax * cs - ay * sn, B[0] - C1[0], tw), oy = lerp(ax * sn + ay * cs, B[1] - C1[1], tw);
          return [cx + ox + w / 2, cy + oy + hh / 2 - q7.lift];
        };
        const quads = [];
        for (let i = 0; i < STRIPS; i++) {
          const u0 = Math.max(0, i / STRIPS - 0.004), u1 = Math.min(1, (i + 1) / STRIPS + 0.004);
          quads.push({ u0: u0, u1: u1, q: [pt(u0, 0), pt(u1, 0), pt(u1, 1), pt(u0, 1)] });
        }
        return {
          tf: 'translate(-50%, -50%)', x: 0, y: 0, z: Math.round(lerp(r.z, q7.z, tw)), rx: 0, ry: 0, rz: 0, s: 1,
          o: lerp(1, q7.o, tw) * q7.tf, w: w, stack: true, bend: { quads: quads, h: hh }
        };
      }
      return {
        tf: 'translate(-50%, -50%) translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)' +
          ' matrix(' + a.toFixed(3) + ',' + b.toFixed(3) + ',' + c.toFixed(3) + ',' + d.toFixed(3) + ',0,0)' +
          ' perspective(1500px) rotateY(' + ry.toFixed(1) + 'deg)' + (rx ? ' rotateX(' + rx.toFixed(1) + 'deg)' : ''),
        x: px, y: py, z: z, rx: 0, ry: 0, rz: 0, s: 1, o: o, w: w, stack: true, bend: bend
      };
    };
    const stack = function (side, j, u, w) {
      const on = Math.min(1, Math.max(0, SHOWN - RANK[j]));   // fades in as its turn comes
      if (on <= 0) return null;
      // panel j has its own place on the belt. At first the whole belt runs
      // the other way (the top right panels come toward the middle), then it
      // slows, turns and runs on; all panels move together, so none ever
      // passes through the others
      const c = OB - j / N;
      if ((c <= 0 && !beltWrap) || u <= 0) return null;
      const s = beltWrap ? sOf(j, SHIFT) : c - Math.floor(c);               // 0 past the bottom left corner, 1 past the top right one
      // the panels come in large at the bottom left and go back, away from
      // the viewer, growing smaller toward the top right
      const tt = T0 + (1 - 2 * T0) * warp(s);    // place on the line, from just past one corner to just past the other
      const bob = Math.sin(ph * 0.03 + j * 1.1) * H * 0.012 * (1 - hold);
      // while posts meet in the middle, both groups draw back toward their
      // corners, so the middle around them is empty
      // (each group packs closer toward its own corner, so none leaves the frame)
      // both groups pack into their corners; a panel going from one group
      // to the other crosses the middle quickly, whole and solid, behind
      // the posts that meet there
      const BAND = 0.04, EDGE = 0.23;            // the quick crossing, and where each group ends
      const packed = tt < 0.5 - BAND ? tt * EDGE / (0.5 - BAND)
        : tt > 0.5 + BAND ? 1 - (1 - tt) * EDGE / (0.5 - BAND)
        : EDGE + (tt - (0.5 - BAND)) / (2 * BAND) * (1 - 2 * EDGE);
      const tp = lerp(tt, packed, pairIn);
      const sx = lerp(B0[0], B1[0], tp) - W / 2, sy = lerp(B0[1], B1[1], tp) - H * 0.52 + bob;
      // in the last part the middle of the line clears for the two posts
      // a panel crossing the hidden middle strip shrinks away and grows back
      // instead of fading, so every panel on screen stays solid
      const vis = 1;
      const o = 1;   // only off screen, past the corners

      // depth: the panels near the bottom left are larger, those toward the
      // top right a little smaller
      // a panel crossing the middle keeps its size, and on reaching the
      // other group it lies in front of the panels already there
      const back = 0;
      const k = PH / h * lerp(1.2, 0.78, Math.min(1, Math.max(0, tp))) * (1 - 0.45 * back) * vis;
      // each panel stands turned well away, seen from a little above: its
      // top edge runs steeply down to the right, and its far edge is a
      // little shorter than its near one
      // a panel left standing in the middle strip (between the two groups)
      // while posts meet there fades away, so nothing shows behind them
      const inMid = 1 - Math.min(1, Math.max(0, (Math.abs(tt - 0.5) - BAND) / 0.04));
      const z0 = Math.round((1 - tp) * 600 - back * 500), o0 = o * on * (1 - 0.15 * back) * (1 - inMid * hold);
      // in the last part, the two chosen panels leave their places, meet
      // flat in the middle facing the viewer, and go back to the same places
      const pick5 = CHOSEN[j];
      if (pick5 && pick5.e > 0) {
        const side5 = pick5.s;
        // each post gets a cell of the same size and sits whole in the
        // middle of it, so the posts line up evenly however they are shaped
        const quad = pick5.row >= 0;             // four, two by two
        const GAPC = narrow ? W * 0.025 : Math.min(W * 0.014, H * 0.022);
        let CW, CH;
        if (quad) { CH = narrow ? H * 0.16 : H * 0.31; CW = narrow ? (W * 0.8 - GAPC) / 2 : CH; }
        else if (narrow) { CH = H * 0.2; CW = (W * 0.84 - GAPC) / 2; }   // on a phone too: side by side
        else { CH = H * 0.32; CW = CH; }
        const k1 = Math.min(CH / h, CW / w);
        // each post leans on the middle, so the gaps between them are even
        const wi = w * k1, hi = h * k1;
        let sx1, sy1;
        if (quad) {
          sx1 = (side5 ? 1 : -1) * (GAPC + wi) / 2;
          sy1 = (pick5.row ? 1 : -1) * (GAPC + hi) / 2 + H * 0.02;
        } else {
          sx1 = (side5 ? 1 : -1) * (GAPC + wi) / 2; sy1 = H * 0.02;
        }
        const e = pick5.e;
        const a = lerp(0.66 * k, k1, e), b = lerp(0.5 * k, 0, e), d = lerp(k, k1, e);
        const px = lerp(sx, sx1, e), py = lerp(sy, sy1, e);
        return finish(j, w, a, b, d, px, py, 24 * (1 - e), Math.round(lerp(z0, 900, Math.min(1, e * 3))), Math.max(o0, Math.min(1, e * 4)));
      }
      // the panel further down and to the left lies over the one behind it
      return finish(j, w, 0.66 * k, 0.5 * k, k, sx, sy, 24, z0, o0);
    };
    const PICK = Math.min(G * 2, list.length);   // how many posts take part in this part
    // the last part: which two posts are out, and how far along their turn
    const u5 = (heroP * runAll - start5) / (STACK * (1 - FULL) + PAIR);
    const REST = list.length - PICK;             // the posts not on the belt take turns
    const pairIn = u5 > 0 ? Math.min(1, u5 / 0.2) : 0;   // how far the middle has cleared
    const cycT = u5 > 0 ? u5 * 2.2 + pconv * 0.0028 : -1;   // a few pairs with the scroll, then on by themselves
    // the shown turn eases toward it frame by frame, so a jump of the scroll
    // never jerks the pair
    if (cycT < 0) cycS = -1;
    else if (cycS < 0 || !moves()) cycS = cycT;
    else cycS += (cycT - cycS) * 0.12;
    if (u6 <= 0) cycFreeze = null; else if (cycFreeze === null) cycFreeze = cycS;
    const cyc = u6 > 0 ? cycFreeze : cycS;
    const turn = Math.floor(cyc), tf5 = cyc - turn;
    // how far a pair is out in the middle (0 - 1): the panels behind it stop
    // bobbing then, so nothing moves behind the posts as they meet
    const clamp01 = function (x) { return Math.min(1, Math.max(0, x)); };
    const ss = function (x) { x = clamp01(x); return x * x * (3 - 2 * x); };
    const hold = cyc >= 0 ? ss(tf5 / 0.13) * (1 - ss((tf5 - 0.5) / 0.13)) : 0;
    const ease = function (x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    // out over the first part of a turn, back over the last
    const outK = cyc < 0 ? 0 : ease(tf5 / 0.1) * (1 - ease((tf5 - 0.88) / 0.1));   // out quickly, hold, back quickly
    // which belt panels come out on this turn: one from each group, in turn
    const CHOSEN = {};
    const smooth = function (x) { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
    const MOVE = 0.16;                           // share of a turn a move takes (about 0.9 s)
    // between one pair and the next the belt moves on one place, in the
    // same moment as the swap; through a turn it stands still
    // each turn: the posts come out (the belt stands), hold in the middle,
    // go back, and then the belt runs on until the next posts come out
    const OUT = 0.13, BACK = 0.5, RUN0 = BACK + OUT;   // shares of a turn
    const RUNK = 3;                              // places the belt runs between two meetings (few, so it moves gently)
    // the belt stands still while the posts are out in the middle, and runs
    // on (softly, slow at both ends) only once they are back in place
    const step = cyc < 0 ? 0 : turn + ss((tf5 - (BACK + OUT * 0.5)) / (1 - BACK - OUT * 0.5));
    // in this part the belt runs the other way: the panels come forward,
    // from the top right toward the bottom left
    SHIFT = step * RUNK / N;
    beltWrap = cyc >= 0;
    if (u6 > 0) {
      // the row: the panels keep their order along the belt, from the bottom
      // left one to the top right one, and line up from left to right. The
      // middle ones stand small and far, the side ones large and near, each
      // turned toward the middle; the ones past the sides run off the frame
      const ord = [];
      for (let j = 0; j < Math.min(G * 2, list.length); j++) {
        const s = beltWrap ? sOf(j, SHIFT) : (OB - j / N) - Math.floor(OB - j / N);
        ord.push([T0 + (1 - 2 * T0) * warp(s), j]);
      }
      ord.sort(function (a, b) { return a[0] - b[0]; });
      const M = ord.length, mid = (M - 1) / 2, HALF = narrow ? 3.2 : 7.5;
      const RH = narrow ? H * 0.15 : H * 0.25, GAPR = W * 0.006;
      // the row drifts slowly to the right; a card that runs off the right
      // side comes back in, out of sight, past the left one
      const rows = ord.map(function (o, r) {
        let rr = r + rowDrift; rr = rr - Math.floor(rr / M) * M;
        const uu = (rr - mid) / HALF, au = Math.min(1.8, Math.abs(uu));
        const cd = cards[list[list.length - 1 - o[1]]].post;
        const hh = RH * (0.42 + 0.58 * Math.pow(au, 1.5)), k = hh / h;
        const ang = -Math.max(-1.6, Math.min(1.6, uu)) * 38;
        const aw = hh * cd.w / cd.h * Math.cos(ang * Math.PI / 180);
        return { j: o[1], uu: uu, k: k, ang: ang, aw: aw };
      });
      // a card's place across the row follows from where it is on the ring,
      // so the row can slide on smoothly: the sum of the widths up to it
      const span1 = function (v) {
        const av = Math.min(1.8, Math.abs(v)), an = Math.max(-1.6, Math.min(1.6, v)) * 38;
        return RH * (0.42 + 0.58 * Math.pow(av, 1.5)) * 0.9 * Math.cos(an * Math.PI / 180) + GAPR;
      };
      rows.forEach(function (q) {
        const n = 24, du = q.uu / n; let x = 0;
        for (let s = 0; s < n; s++) x += span1((s + 0.5) * du) * du * HALF;
        q.x = x;
      });
      const cx = 0;
      ROW = {};
      rows.forEach(function (q) {
        // the middle ones settle first, then the rest outward
        const f = smooth((u6 - 0.22 * Math.min(1, Math.abs(q.uu) / 2)) / 0.5);
        ROW[q.j] = { uu: q.uu, x: q.x - cx, y: H * (narrow ? 0.1 : 0.09) + Math.sin(ph * 0.02 + q.j) * H * 0.006, k: q.k, ang: q.ang,
          z: Math.round(300 + Math.min(1.8, Math.abs(q.uu)) * 350), f: f };
      });
    }
    if (!(u7 > 0)) ECHO = [];
    if (u7 > 0 && ROW) {
      // the tunnel: the posts line the inside of a long round tube that we
      // look straight down. Six rings of six posts, each post bent round the
      // tube, its top toward the far end; the far rings show as thin arcs
      // round the middle, the near ones large round the edges. The tube
      // slowly comes toward us: a ring that passes us goes round to the far
      // end again. Each ring turns the other way from the next
      TUN = {};
      const keys = Object.keys(ROW).map(Number).sort(function (x, y) { return Math.abs(ROW[x].uu) - Math.abs(ROW[y].uu); });
      // six rings of the posts themselves, and eight more of copies of other
      // posts that start out farthest away, to fill the middle of the tube
      const REAL = 6, FAR = 2, NR = REAL + FAR, PER = Math.ceil(keys.length / REAL), DA = Math.PI * 2 / PER, GAPZ = 1.5, Z0 = 0.55;
      const F = Math.hypot(W, H) * (narrow ? 0.5 : 0.6);
      const travel = Math.min(tunT, tunTX) * 5.5;
      const ringAt = function (q) {
        let zq = (NR - 1 - q) * GAPZ - travel; zq -= Math.floor(zq / (NR * GAPZ)) * NR * GAPZ;
        const z1 = Z0 + zq;
        return { z1: z1, spin: (q % 2 ? -1 : 1) * tunT * 0.8 + q * 0.5,
          fade: Math.max(0, Math.min(1, (z1 - Z0) / 0.45) * Math.min(1, (Z0 + NR * GAPZ - z1) / 1.2)) };
      };
      // the tunnel goes away by coming toward us: the whole tube travels
      // forward in one smooth move (easing in and out), the same way the
      // rings move at the start, so the rings pass us one after another, in
      // order, each growing at the same even rate. A ring keeps its posts'
      // own shape; once it is near (ZC), it goes on growing evenly as a
      // whole until even its inner edge is past the frame's corners, then it
      // is gone. Nothing turns see-through. (From the end of the tunnel part
      // through the first TOUT of the grid part.)
      const TOUT = 0.25;
      const zs = []; for (let q = 0; q < NR; q++) zs.push(ringAt(q).z1);
      const ux = Math.min(1, Math.max(0, (heroP * runAll - startX) / (EXITP + GRIDP * TOUT)));
      const RX = Math.hypot(W, H) * 0.55, ZC = Z0 + 0.5, LMAX = DA * 0.8 / 0.5;
      const zOutAt = function (zc) { return F / (RX * (1 + LMAX / zc)); };
      // While the tube comes forward, new small rings keep appearing at its
      // far end in the middle and come on the same way (a ring that has
      // left comes round again as a new small ring), for one more full round
      // of the tube (DSPAWN); then no more come, and the last ones leave.
      const L = NR * GAPZ, ZEND = Z0 + L, DSPAWN = L;
      const zGone = function (zc) { return zc + zc * Math.log(zOutAt(zc) / zc); };
      const DTOT = DSPAWN + ZEND - zGone(ZC) + 0.05;
      const D = DTOT * (0.5 - 0.5 * Math.cos(Math.PI * ux));
      // which round of the ring is on screen now: its depth z and the depth
      // zc from which it grows as a whole; null when none is (it has left
      // and no new one may come any more)
      const ringNow = function (q) {
        for (let n = 0; n < 4; n++) {
          const base = zs[q] + n * L, z = base - D, zc = n ? ZC : Math.min(ZC, zs[q]);
          if (z < zGone(zc)) continue;
          if (n && (z > ZEND || base - ZEND > DSPAWN)) return null;
          return { z: z, zc: zc };
        }
        return null;
      };
      // the ring's depth as it is seen, and how much it is scaled as a whole
      const ringV = function (q) {
        const r = ringNow(q);
        if (!r) return zs[q];
        return r.z >= r.zc ? r.z : r.zc * Math.exp((r.z - r.zc) / r.zc);
      };
      const ringM = function (q) { const r = ringNow(q); return !r || r.z >= r.zc ? 1 : ringV(q) / r.zc; };
      const ringFade = function (q) { return ux <= 0 || ringNow(q) ? 1 : 0; };
      // once the move starts, only the far end of the tube is still faint
      // (a new ring comes in out of the distance)
      const ringSolid = function (q, f) {
        if (ux <= 0) return f;
        const r = ringNow(q);
        const far = r ? Math.max(0, Math.min(1, (ZEND - r.z) / 1.2)) : 0;
        return lerp(f, far, smooth(ux / 0.08));
      };
      ECHO = [];
      for (let q = 0; q < FAR; q++) {
        const g = ringAt(q);
        for (let i = 0; i < PER; i++) {
          const n = q * PER + i, cd = cards[list[(n * 5 + 3) % list.length]].post, ar = cd.w / cd.h, da = DA * 0.8;
          const m = ringM(q), z1 = ringV(q);
          ECHO.push({ n: n, th: i * DA + g.spin + Math.PI / 2, da: da, len: da / ar * m, z1: z1, F: F, ar: ar,
            z: Math.round(900 - z1 * 80), o: ringSolid(q, g.fade * smooth((u7 - 0.15) / 0.4)) * ringFade(q), lift: 0 });
        }
      }
      for (let qr = 0; qr < REAL; qr++) {
        const q = qr + FAR;
        const ring = keys.slice(qr * PER, qr * PER + PER);
        ring.sort(function (x, y) {
          const ax = ROW[x].uu < 0 ? Math.PI + Math.abs(ROW[x].uu) : Math.abs(ROW[x].uu);
          const ay = ROW[y].uu < 0 ? Math.PI + Math.abs(ROW[y].uu) : Math.abs(ROW[y].uu);
          return ax - ay;
        });
        const g = ringAt(q), m = ringM(q), z1 = ringV(q), spin = g.spin, fade = g.fade;
        ring.forEach(function (j, i) {
          const r = ROW[j], cd = cards[list[list.length - 1 - j]].post, ar = cd.w / cd.h;
          const p0 = Math.min(1, Math.abs(r.uu) / 3);
          const da = DA * 0.8, len = da / ar * m;
          TUN[j] = { th: i * DA + spin + Math.PI / 2, da: da, len: len, z1: z1, F: F, ar: ar,
            z: Math.round(900 - z1 * 80), o: ringSolid(q, Math.max(0, fade)), tf: ringFade(q), lift: 0,
            tw: smooth((u7 - 0.1 * p0) / 0.4) };
        });
      }
    }
    if (u8 > 0 && ROW) {
      // the grid: twelve posts, one from each campaign (on a phone too),
      // packed in columns like bricks, each post right under the one above
      // it; the whole grid fits in the frame, as large as it can be, and
      // the posts come up from the bottom one after another and stop there
      GRID = {};
      const keys = Object.keys(ROW).map(Number).sort(function (x, y) { return x - y; });
      const N = 12, seen = [], pick = [];
      keys.forEach(function (j) {
        const c = cards[list[list.length - 1 - j]];
        if (pick.length < N && seen.indexOf(c.p) < 0) { seen.push(c.p); pick.push(j); }
      });
      const side = W * (narrow ? 0.06 : 0.05), gap = narrow ? 10 : 16, cap = narrow ? 36 : 44;
      const top = H * (narrow ? 0.25 : 0.2), room = H * 0.96 - top;
      // lay the posts out in k columns of width cw: each goes under the shortest column
      const pack = function (k, cw) {
        const hs = []; for (let i = 0; i < k; i++) hs.push(0);
        const at = pick.map(function (j) {
          const cd = cards[list[list.length - 1 - j]].post;
          let c = 0; for (let i = 1; i < k; i++) if (hs[i] < hs[c] - 0.5) c = i;
          const y = hs[c], h = cw * cd.h / cd.w;
          hs[c] += h + cap + gap;
          return { c: c, y: y, h: h };
        });
        return { at: at, tall: Math.max.apply(null, hs) - gap };
      };
      // try each number of columns and keep the one that gives the biggest posts.
      // On a phone the posts keep a readable size in three columns: the grid
      // is taller than the frame and slides up slowly to show the last rows
      let best = null;
      if (narrow) { const cw3 = (W - side * 2 - gap * 2) / 3; best = { k: 3, cw: cw3, lay: pack(3, cw3) }; }
      for (let k = 2; !narrow && k <= 7; k++) {
        let cw = (W - side * 2 - gap * (k - 1)) / k;
        let lay = pack(k, cw);
        for (let it = 0; it < 6 && lay.tall > room; it++) {
          cw *= Math.max(0.5, room / lay.tall) * 0.985;   // too tall: make the posts smaller
          lay = pack(k, cw);
        }
        if ((lay.tall <= room || !best) && (!best || cw > best.cw || best.lay.tall > room)) best = { k: k, cw: cw, lay: lay };
      }
      const k = best.k, cw = best.cw, lay = best.lay;
      const over = Math.max(0, lay.tall - room);
      const slide = over * smooth((u8 - 0.5) / 0.48);
      const x0 = -(k * cw + (k - 1) * gap) / 2, y0 = top + (over ? 0 : (room - lay.tall) * 0.3) - slide;
      const order = lay.at.map(function (a, i) { return i; }).sort(function (a, b) { return lay.at[a].y - lay.at[b].y || lay.at[a].c - lay.at[b].c; });
      keys.forEach(function (j) { GRID[j] = { hide: true, x: 0, y: H, w: cw, name: '', client: '' }; });
      pick.forEach(function (j, i) {
        const a = lay.at[i], cd = cards[list[list.length - 1 - j]];
        const up = H * 1.1 * (1 - smooth((u8 - 0.3 - order.indexOf(i) / pick.length * 0.25) / 0.25));
        GRID[j] = { x: x0 + a.c * (cw + gap) + cw / 2, y: y0 + a.y + a.h / 2 - H * 0.52 + up,
          w: cw, name: cd.p.name, client: cd.p.client || '',
          // while the grid slides up, a post fades as it reaches the headline
          o: over ? Math.min(1, Math.max(0, (y0 + a.y - top + H * 0.12) / (H * 0.08))) : 1 };
      });
    }
    if (cyc >= 0) {
      // a turn's pair comes out at its start and goes back at the start of
      // the next, while the next pair comes out: the two moves overlap.
      // Each move is slow at both ends (smootherstep). The pair is picked
      // where the belt stands during its turn, so it stays the same pair
      [turn].forEach(function (tn) {
        if (tn < 0) return;
        const x = cyc - tn;
        const e = smooth(x / OUT) * (1 - smooth((x - BACK) / OUT)) * (1 - smooth(u6 / 0.2));
        if (e <= 0) return;
        const at = OB - tn * RUNK / N;
        const L = [], R = [];
        for (let j = 0; j < PICK; j++) {
          if (SHOWN - RANK[j] < 1) continue;
          const c = OB - j / N;
          if (c <= 0 && !beltWrap) continue;
          const tt = T0 + (1 - 2 * T0) * warp(sOf(j, tn * RUNK / N));
          if (tt > 0.06 && tt < 0.3) L.push([tt, j]);
          else if (tt > 0.7 && tt < 0.94) R.push([tt, j]);
        }
        // the front panels of each group first
        L.sort(function (a, b) { return a[0] - b[0]; });
        R.sort(function (a, b) { return a[0] - b[0]; });
        // the same spot in each group every turn: the belt has moved on one
        // place, so it is a new panel each time, and its place stays in the group
        // turns take two posts and four in turn: four stand two by two
        // the posts that meet are all of one shape (square, or upright 4:5,
        // turn about), so they stand as an even grid
        const ar = function (jj) { const cd = cards[list[list.length - 1 - jj]].post; return cd.w / cd.h; };
        const TA = (tn >> 1) % 2 ? 0.8 : 1;
        const same = function (jj) { return Math.abs(ar(jj) - TA) < 0.04; };
        // the same spot in each group every turn, or the nearest post of the right shape
        const take = function (arr, from, dir, n) {
          const got = [];
          for (let q = 0; q < arr.length && got.length < n; q++) {
            const ix = from + dir * q;
            if (ix >= 0 && ix < arr.length && same(arr[ix][1])) got.push(arr[ix][1]);
          }
          for (let q = 0; q < arr.length && got.length < n; q++) {   // none of that shape: any
            const ix = from + dir * q;
            if (ix >= 0 && ix < arr.length && got.indexOf(arr[ix][1]) < 0) got.push(arr[ix][1]);
          }
          return got;
        };
        const four = tn % 2 === 1 && L.length >= 4 && R.length >= 4;
        const nn = four ? 2 : 1;
        const lp = take(L, L.length - 3, -1, nn), rp = take(R, R.length - 3, -1, nn);
        lp.forEach(function (jj, q) { CHOSEN[jj] = { s: 0, e: e, row: four ? q : -1 }; });
        rp.forEach(function (jj, q) { CHOSEN[jj] = { s: 1, e: e, row: four ? q : -1 }; });
      });
    }
    const pair = function (side, w) {
      // where it starts: in its group, standing turned like the others
      // where it starts: small, far back behind its group, turned like the others
      const tt = side ? 0.8 : 0.2;
      const sx0 = lerp(B0[0], B1[0], tt) - W / 2, sy0 = lerp(B0[1], B1[1], tt) - H * 0.52;
      const k0 = PH / h * lerp(1.2, 0.78, tt) * 0.55;
      // where it ends: flat in the middle, facing the viewer, beside the other
      const FH = narrow ? Math.min(H * 0.26, W * 0.62 * h / w) : Math.min(H * 0.4, W * 0.26 * h / w);
      const k1 = FH / h;
      const gapX = (w * k1) / 2 + W * 0.012;
      const sx1 = narrow ? 0 : (side ? gapX : -gapX), sy1 = narrow ? (side ? -1 : 1) * (FH / 2 + H * 0.012) : H * 0.02;
      const e = outK;
      const k = lerp(k0, k1, e);
      const a = lerp(0.66 * k0, k1, e), b = lerp(0.5 * k0, 0, e), d = lerp(k0, k1, e);
      const sx = lerp(sx0, sx1, e), sy = lerp(sy0, sy1, e) + Math.sin(ph * 0.03 + side * 2) * H * 0.006 * e;
      return {
        tf: 'translate(-50%, -50%) translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)' +
          ' matrix(' + a.toFixed(3) + ',' + b.toFixed(3) + ',0,' + d.toFixed(3) + ',0,0)' +
          ' perspective(1500px) rotateY(' + (24 * (1 - e)).toFixed(1) + 'deg)',
        x: sx, y: sy, z: Math.round(lerp(-150, 900, e)), rx: 0, ry: 0, rz: 0, s: 1,
        o: Math.min(1, e / 0.15), w: w, stack: true
      };
    };
    let acc = 0;
    list.forEach(function (i, n) {
      const sc = path === loop ? SM : 1;
      const w = widths[n] * sc;
      // each post runs from where the one ahead of it ended (d0) to d1. It
      // is drawn as a four-cornered piece of the strip: its ends stand
      // square to the path, so the gap to the next post is the same at the
      // top and the bottom, and the strip bends smoothly from post to post
      const d1 = lead - acc, d0 = d1 - w;
      acc += w + (path === loop ? GAPL : gap);
      let r = null;
      if (d0 >= 0 && d1 <= total) place: {
        const a = at(d0), b = at(d1);
        const flip = path.isBack((a.u + b.u) / 2);   // on the way back: left and right swap
        const L = flip ? b : a, R = flip ? a : b;
        // the mouse moves the whole ribbon, more in its middle
        const mid = (d0 + d1) / 2 / total;
        const pull = 0.4 + 0.6 * Math.sin(Math.min(1, Math.max(0, mid)) * Math.PI);
        const mx = mouse.x * W * 0.03 * pull, my = mouse.y * H * 0.035 * pull;
        // an end's top and bottom corners: half the strip's height either
        // side of the path, along the line square to it
        const end = function (q, sgn) {
          // both ends turn the same way as the post, even when the post
          // straddles the turn and one end has already been turned round
          const th = (q.rz + (q.f !== flip ? 180 : 0)) * Math.PI / 180, hh = h * sc * q.g / 2;
          // a soft wave runs along the ribbon: each point rises and falls a
          // little, a moment after the one before it, like a swell on water
          const wv = H * (narrow ? 0.006 : 0.008) * Math.sin(q.x / (W * (narrow ? 0.9 : 0.32)) - ph * 0.022);
          return proj(q.x + mx + Math.sin(th) * hh * sgn, q.y + my + wv - Math.cos(th) * hh * sgn, q.z);
        };
        const tl = end(L, 1), bl = end(L, -1), tr = end(R, 1), br = end(R, -1);
        // a safe shape only: four corners going round one way (no twist),
        // none far outside the frame; anything else would stretch the post
        // across the whole frame, so it is left out
        const cross = function (p, q2, s) { return (q2.x - p.x) * (s.y - q2.y) - (q2.y - p.y) * (s.x - q2.x); };
        const c1 = cross(tl, tr, br), c2 = cross(tr, br, bl), c3 = cross(br, bl, tl), c4 = cross(bl, tl, tr);
        const ok = (c1 > 0 && c2 > 0 && c3 > 0 && c4 > 0) || (c1 < 0 && c2 < 0 && c3 < 0 && c4 < 0);
        const far = [tl, tr, br, bl].some(function (c) { return Math.abs(c.x - W / 2) > W * 1.5 || Math.abs(c.y - H / 2) > H * 1.5; });
        if (!ok || far) break place;
        const ph0 = w / (cards[i].post.w / cards[i].post.h);   // the card's own height for width w
        const cx = (tl.x + tr.x + br.x + bl.x) / 4, cy = (tl.y + tr.y + br.y + bl.y) / 4;
        const lx = (tl.x + bl.x) / 2, ly = (tl.y + bl.y) / 2, rx2 = (tr.x + br.x) / 2, ry2 = (tr.y + br.y) / 2;
        r = {
          // where it is on screen
          x: cx - W / 2, y: cy - H * 0.52, z: (a.z + b.z) / 2, rx: 0, ry: 0,
          rz: Math.atan2(ry2 - ly, rx2 - lx) * 180 / Math.PI, s: 1, o: 1,
          w: Math.hypot(rx2 - lx, ry2 - ly),
          off: false
        };
        // the drawn shape: the card's rectangle mapped onto the four corners
        const quad = {
          tf: quadTf(w, ph0, tl, tr, br, bl, W / 2, H * 0.52), origin: '0 0',
          // which post lies on top goes by where it is along the path, not by
          // its depth: where the strands cross, the earlier one lies whole
          // over the later one, and the posts of one strand never mix in
          // (on the first part it is the other way: the big row that comes back
          // in from the right lies over the small posts; the third row, far
          // behind, lies under everything)
          x: r.x, y: r.y, z: Math.round(path !== loop ? 600 - (a.u + b.u) / 2 * 1200 : (a.u + b.u) / 2 * (LOOP.length - 1) > K3 ? -1500 - (a.u + b.u) / 2 * 100 : (a.u + b.u) / 2 * 1200 - 600), rx: 0, ry: 0, rz: r.rz, s: 1, o: 1, w: w
        };
        r.quad = quad;
      }
      if (r && !r.off) out[i] = r.quad;
      if (u3 > 0) {
        // the last posts in the ribbon come first, one to each group in turn
        const m = list.length - 1 - n;
        if (m < PICK) {
          const q = stack(1, m, u3, w);
          if (q) out[i] = q;
        }
      }
    });
    // rotate the bend first, then the heading in the screen plane
    out.forEach(function (q) {
      if (q && q.o > 0 && !q.tf) {
        q.tf = 'translate(-50%, -50%) translate3d(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px,' + q.z.toFixed(1) + 'px)' +
          ' rotateX(' + q.rx.toFixed(1) + 'deg) rotateZ(' + q.rz.toFixed(1) + 'deg) rotateY(' + q.ry.toFixed(1) + 'deg)';
      }
    });
    return out;
  };

  const apply = function (pos) {
    els.forEach(function (el) {
      const p = pos[Number(el.dataset.i)];
      el.style.width = p.w.toFixed(1) + 'px';
      el.style.transformOrigin = p.origin || '';
      el.style.transform = p.tf || ('translate(-50%, -50%) translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,' + p.z.toFixed(1) + 'px)' +
        ' rotateX(' + p.rx.toFixed(1) + 'deg) rotateY(' + p.ry.toFixed(1) + 'deg) rotateZ(' + p.rz.toFixed(1) + 'deg) scale(' + p.s.toFixed(3) + ')');
      el.style.opacity = p.o;
      el.style.zIndex = Math.round(1000 + p.z);
      const off = p.o < 0.05;
      el.tabIndex = off ? -1 : 0;
      el.classList.toggle('is-off', off);
      el.classList.toggle('is-stack', !!p.stack);
      bendCard(el, p);
      gridCard(el, p);
    });
  };
  // in the grid each post has its campaign's name under it, and the client
  const gridCard = function (el, p) {
    const on = !!p.grid;
    if (el.classList.contains('is-grid') !== on) el.classList.toggle('is-grid', on);
    if (!on) return;
    let capEl = el.querySelector('.sx-card__cap');
    if (!capEl) {
      capEl = document.createElement('span'); capEl.className = 'sx-card__cap'; capEl.setAttribute('aria-hidden', 'true');
      capEl.innerHTML = '<b></b><i></i>';
      el.appendChild(capEl);
    }
    if (capEl.firstChild.textContent !== p.grid.name) {
      capEl.firstChild.textContent = p.grid.name;
      capEl.lastChild.textContent = p.grid.client;
    }
  };
  // On the rings each post bends along its circle: it is drawn as thin
  // upright strips of the same picture, each turned a little round the
  // middle of the tunnel, so the whole post stays in view, only curved
  const STRIPS = 12;
  // the matrix that lays a w x h box onto the four corners q (clockwise
  // from the top left), as a picture lies on a surface seen at a slant
  const onto = function (w, h, q) {
    const x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1 || 1e-9;
    const g = (dx3 * dy2 - dx2 * dy3) / den, k = (dx1 * dy3 - dx3 * dy1) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    return 'matrix3d(' + [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(function (n) { return n.toFixed(6); }).join(',') + ')';
  };
  const bendCard = function (el, p) {
    const b = p.bend;
    if (!b) { if (el.classList.contains('is-bent')) el.classList.remove('is-bent'); return; }
    let box = el.querySelector('.sx-card__bend');
    if (!box) {
      const img = el.querySelector('img');
      box = document.createElement('span'); box.className = 'sx-card__bend'; box.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < STRIPS; i++) {
        const s = document.createElement('span');
        s.style.backgroundImage = 'url("' + (img.currentSrc || img.src) + '")';
        box.appendChild(s);
      }
      el.appendChild(box);
    }
    el.classList.add('is-bent');
    // the strips are drawn at a size close to how big they show (in whole
    // steps, up to 4x), so a post that grows on screen stays sharp
    let big = 0;
    b.quads.forEach(function (qd) { big = Math.max(big, Math.hypot(qd.q[3][0] - qd.q[0][0], qd.q[3][1] - qd.q[0][1])); });
    const S = Math.min(4, Math.max(1, Math.ceil(big / b.h - 0.15)));
    const w = p.w * S, h = b.h * S;
    Array.prototype.forEach.call(box.children, function (s, i) {
      const qd = b.quads[i], sw = (qd.u1 - qd.u0) * w;
      s.style.width = sw.toFixed(2) + 'px';
      s.style.height = h.toFixed(2) + 'px';
      s.style.backgroundSize = w.toFixed(1) + 'px ' + h.toFixed(1) + 'px';
      s.style.backgroundPosition = (-qd.u0 * w).toFixed(2) + 'px 0';
      s.style.transform = onto(sw, h, qd.q);
    });
  };
  // the copies in the two far rings: pictures only, not buttons
  const echoEls = [];
  const drawEcho = function () {
    ECHO.forEach(function (e) {
      let el = echoEls[e.n];
      if (!el) {
        const cd = cards[order[(e.n * 5 + 3) % order.length]].post;
        el = document.createElement('span'); el.className = 'sx-card sx-card--echo'; el.setAttribute('aria-hidden', 'true');
        el.innerHTML = '<span class="sx-card__pic"><img src="' + esc(cd.src) + '" alt="" decoding="async"></span>';
        stage.appendChild(el); echoEls[e.n] = el;
      }
      const w = 200, hh = w / e.ar, quads = [];
      const wall = function (u, v) {
        const th = e.th - (0.5 - u) * e.da, zz = e.z1 + v * e.len;
        return [e.F * Math.cos(th) / zz + w / 2, e.F * Math.sin(th) / zz + hh / 2 - e.lift];
      };
      for (let i = 0; i < STRIPS; i++) {
        const u0 = Math.max(0, i / STRIPS - 0.004), u1 = Math.min(1, (i + 1) / STRIPS + 0.004);
        quads.push({ u0: u0, u1: u1, q: [wall(u0, 0), wall(u1, 0), wall(u1, 1), wall(u0, 1)] });
      }
      // the box must be as tall as the picture, so the rings share one centre
      el.style.width = w + 'px';
      el.style.height = hh.toFixed(1) + 'px';
      el.style.transform = 'translate(-50%, -50%)';
      el.style.opacity = e.o;
      el.style.zIndex = Math.round(1000 + e.z);
      el.style.display = e.o > 0.01 ? '' : 'none';
      bendCard(el, { w: w, bend: { quads: quads, h: hh } });
    });
    if (!ECHO.length) echoEls.forEach(function (el) { if (el) el.style.display = 'none'; });
  };
  const draw = function () { apply(layout(phase)); drawEcho(); };

  /* ---------- the sway and the mouse ---------- */
  const moves = function () { return playing && !reduce.matches; };
  const tick = function (t) {
    raf = null;
    if (!moves() || !inView || document.hidden) { lastT = 0; return; }
    const dt = lastT ? Math.min(64, t - lastT) : 16;
    lastT = t;
    if (!hovering) phase += dt / 16;
    // it plays by itself only once the frame has settled in its place on the
    // screen (pinned), not while it is still scrolling into view
    // (after a short wait, AUTO_DELAY)
    if (autoP < 1 && root.getBoundingClientRect().top <= pinTop() + 2) {
      if (settledFor < AUTO_DELAY) settledFor += dt / 1000;
      else { autoP = Math.min(1, autoP + dt / 1000 / AUTO_SECONDS); heroT = Math.min(1, scrollP + autoP); }
    } else if (autoP === 0) settledFor = 0;
    // follow the scroll softly (about a third of a second to catch up)
    const gapP = heroT - heroP;
    if (Math.abs(gapP) > 1e-5) setHero(heroP + gapP * Math.min(1, dt / 16 * 0.085));
    else if (gapP) setHero(heroT);
    if (heroP < stackStart) conv = 0; else if (heroP < pairStart) conv += dt / 16;   // still in the last part
    if (heroP >= pairStart) pconv += dt / 16; else pconv = 0;
    if (heroP >= tunStart + (gridStart - tunStart) * 0.4) tunT += dt / 16 * 0.002; else if (heroP < tunStart) tunT = 0;
    if (heroP < exitStart) tunTX = tunT;
    if (heroP >= rowStart + (tunStart - rowStart) * 0.75 && heroP < tunStart) rowDrift += dt / 16 * 0.008; else if (heroP < rowStart) rowDrift = 0;
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    draw();
    raf = requestAnimationFrame(tick);
  };
  const start = function () { if (!raf && moves() && inView) raf = requestAnimationFrame(tick); };

  /* ---------- the scroll: the frame stays pinned, the scroll drives it ---------- */
  const pinTop = function () { return parseFloat(getComputedStyle(pin).top) || 0; };
  const span = function () { return Math.max(1, root.offsetHeight - pin.offsetHeight); };
  // the scroll sets where the showcase should be (heroT); what is shown
  // (heroP) follows it softly in the tick, so every stage glides into the
  // next instead of jumping with each notch of the wheel
  let heroT = 0, settled = false;
  const onScroll = function () {
    const p = Math.min(1, Math.max(0, (pinTop() - root.getBoundingClientRect().top) / span()));
    scrollP = p;
    heroT = Math.min(1, p + autoP);
    // the first time, and whenever nothing is moving, it goes straight there
    if (!settled || !moves() || !inView) { settled = true; setHero(heroT); if (!raf) draw(); return; }
    start();
  };
  // the frame's background moves through soft shades, one for each stage,
  // blending smoothly from one into the next all the way to the end
  const BG = ['#F4F3EF', '#EEE8F8', '#E4E9FB', '#FAE6EF', '#E0F1F4', '#E2E7FA', '#F7EEDF', '#E5E9FB'];
  const hex = function (c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); };
  const BGC = BG.map(hex);
  const bgAt = function (p) {
    const at = [0, loopEnd * 0.5, Math.min(stackStart, 1), Math.min(pairStart, 1), Math.min(rowStart, 1), Math.min(tunStart, 1), Math.min(gridStart, 1), 1];
    for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1] + 1e-4);
    let i = 0;
    while (i < at.length - 2 && p > at[i + 1]) i++;
    let k = Math.min(1, Math.max(0, (p - at[i]) / (at[i + 1] - at[i])));
    k = k * k * (3 - 2 * k);
    const a = BGC[i], b = BGC[i + 1];
    return 'rgb(' + a.map(function (v, j) { return Math.round(v + (b[j] - v) * k); }).join(',') + ')';
  };
  const setHero = function (p) {
    heroP = p;
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    frame.style.setProperty('--sx-bg', bgAt(p));
    // the two lines of the headline slide apart
    // the headline splits while the ribbon goes round the loop, and is gone by the time it has left
    // and comes back together in the empty pause, then splits the same way
    // as the second pass comes in
    const ramp = function (a, b) { const k = Math.min(1, Math.max(0, (p - a) / (b - a))); return k * k * (3 - 2 * k); };
    const gapMid = (loopEnd + riseStart) / 2;
    // timings (when it plays by itself, about 50 s in all): the headline
    // shows alone for a moment, leaves in about 3 s as the posts cross it,
    // comes back in about 3 s as the last posts leave, stays about 4 s,
    // leaves again in about 3 s, comes back with the row and fades out in
    // about 1.1 s, so it is gone before the rings of the tunnel form
    const split = p < loopEnd * 0.86 ? ramp(loopEnd * 0.5, loopEnd * 0.72)
      : p < gapMid ? 1 - ramp(loopEnd * 0.86, gapMid)
      // during the second pass it splits, then comes back together as the
      // end of the pass leaves at the top right
      : p < stackStart ? 0
      // and splits once more as the two groups come in
      : ramp(stackStart + (1 - stackStart) * 0.075, stackStart + (1 - stackStart) * 0.165)
        * (1 - ramp(rowStart, rowStart + (tunStart - rowStart) * 0.6));
    frame.style.setProperty('--sx-hero-x', split.toFixed(4));
    frame.style.setProperty('--sx-hero-fade', ramp(rowStart + (tunStart - rowStart) * 0.7, tunStart - (tunStart - rowStart) * 0.03).toFixed(4));
    // once the grid is up, the posts fade out under the logo bar as they go up
    frame.classList.toggle('sx-frame--grid', heroP > gridStart + (1 - gridStart) * 0.3);
    frame.style.setProperty('--sx-grid', ramp(gridStart + (1 - gridStart) * 0.25, gridStart + (1 - gridStart) * 0.45).toFixed(4));
    frame.style.setProperty('--sx-hero-y', ramp(rowStart, rowStart + (tunStart - rowStart) * 0.6).toFixed(4));
  };
  let scrollQ = false;
  window.addEventListener('scroll', function () {
    if (scrollQ) return;
    scrollQ = true;
    requestAnimationFrame(function () { scrollQ = false; onScroll(); });
  }, { passive: true });

  // pause / play: stops and starts the sway
  const setPlaying = function (on) {
    playing = on;
    frame.classList.toggle('is-paused', !on);
    playBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    playBtn.setAttribute('aria-label', on ? 'Pause the motion' : 'Play the motion');
    if (on) { lastT = 0; start(); } else if (heroP !== heroT) { setHero(heroT); draw(); }
  };

  /* ---------- events ---------- */
  // the logo goes back to the start of the showcase
  // ('instant': the site's CSS makes plain scrolling smooth)
  playBtn.addEventListener('click', function () { setPlaying(!playing); });
  stage.addEventListener('click', function (e) {
    const el = e.target.closest('.sx-card');
    if (!el || el.classList.contains('is-off')) return;
    window.bootstrap.Modal.getOrCreateInstance(cards[Number(el.dataset.i)].p.modal).show();
  });
  frame.addEventListener('pointerenter', function () { hovering = true; });
  frame.addEventListener('pointerleave', function () {
    hovering = false;
    mouse.tx = 0; mouse.ty = 0;
  });
  frame.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !finePointer.matches || reduce.matches) return;
    const r = stage.getBoundingClientRect();
    mouse.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    mouse.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    start();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      inView = en[0].isIntersecting;
      if (inView) start();
    }, { threshold: 0.25 }).observe(frame);
  } else inView = true;

  let lastW = 0;
  const onResize = function () {
    if (stage.clientWidth === lastW) return;
    lastW = stage.clientWidth;
    if (!raf) draw();
  };
  // on a phone the frame lines up with the site's header bar, left and right
  const hdr = document.querySelector('.header .hdrBg');
  const alignHeader = function () {
    root.style.marginLeft = root.style.marginRight = '';
    if (!hdr || window.innerWidth > 767) return;
    const h = hdr.getBoundingClientRect(), r = root.getBoundingClientRect();
    if (!h.width) return;
    root.style.marginLeft = Math.round(h.left - r.left) + 'px';
    root.style.marginRight = Math.round(r.right - h.right) + 'px';
  };
  alignHeader();
  window.addEventListener('resize', alignHeader);
  window.addEventListener('load', alignHeader);
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(stage);
  else window.addEventListener('resize', onResize);
  if (reduce.addEventListener) reduce.addEventListener('change', function () { draw(); start(); });

  draw();
  onScroll();
  setPlaying(true);
})();
