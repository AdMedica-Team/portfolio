/* Home "Services" grid on phones/tablets (below 768px, two cards per row):
   - a description that would take only 2 lines is narrowed just enough to
     push its last word onto a 3rd line, so every card reads as 3 lines while
     the text still runs (almost) the full card width;
   - the cards side by side get their titles started at the same height and
     the same title and paragraph heights, so the rows stay lined up. */
(function () {
  const cols = Array.from(document.querySelectorAll('#services .row.gy-4 > div'));
  if (!cols.length) return;
  const mq = window.matchMedia('(max-width: 767.98px)');
  const LINES = 3;

  // number of rendered text lines (distinct line boxes of the text)
  function lineCount(p) {
    const r = document.createRange();
    r.selectNodeContents(p);
    const tops = [];
    Array.prototype.forEach.call(r.getClientRects(), function (rect) {
      if (rect.width < 1) return;
      if (!tops.some(function (t) { return Math.abs(t - rect.top) < 3; })) tops.push(rect.top);
    });
    return tops.length;
  }

  // (!important: the stylesheet sets these descriptions to max-width:100% !important)
  function setW(p, px) { p.style.setProperty('max-width', px + 'px', 'important'); }

  // narrow a description that wraps to fewer than LINES lines until it uses
  // exactly LINES (widest box that still gives LINES lines)
  function toLines(p) {
    const full = p.getBoundingClientRect().width;
    if (!full || lineCount(p) >= LINES) return;
    let lo = full * 0.3, hi = full; // lo: gives >= LINES lines, hi: fewer
    setW(p, lo);
    if (lineCount(p) < LINES) { p.style.removeProperty('max-width'); return; }
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      setW(p, mid);
      if (lineCount(p) >= LINES) lo = mid; else hi = mid;
    }
    setW(p, Math.floor(lo));
    if (lineCount(p) !== LINES) setW(p, Math.floor(lo) - 1);
  }

  function equalize() {
    cols.forEach(function (c) {
      const h = c.querySelector('h3'), p = c.querySelector('p');
      if (h) { h.style.minHeight = ''; h.style.marginTop = ''; }
      if (p) { p.style.minHeight = ''; p.style.removeProperty('max-width'); }
    });
    if (!mq.matches) return;

    // a description that only needs 2 lines gets its box narrowed just
    // enough that its last word drops to a 3rd line (lines 1-2 stay full width)
    cols.forEach(function (c) { const p = c.querySelector('p'); if (p) toLines(p); });

    // group the cards that share a row (same top edge)
    const rows = {};
    cols.forEach(function (c) {
      const key = Math.round(c.offsetTop);
      (rows[key] = rows[key] || []).push(c);
    });
    Object.keys(rows).forEach(function (k) {
      const group = rows[k];
      if (group.length < 2) return;
      // start the titles at the same height (the icons above them differ)
      const titles = group.map(function (c) { return c.querySelector('h3'); }).filter(Boolean);
      const tops = titles.map(function (h) { return h.getBoundingClientRect().top; });
      const lowest = Math.max.apply(null, tops);
      titles.forEach(function (h, i) {
        const extra = lowest - tops[i];
        if (extra > 0.5) h.style.marginTop = (parseFloat(getComputedStyle(h).marginTop) + extra) + 'px';
      });
      ['h3', 'p'].forEach(function (sel) {
        const els = group.map(function (c) { return c.querySelector(sel); }).filter(Boolean);
        const h = Math.max.apply(null, els.map(function (e) { return e.getBoundingClientRect().height; }));
        els.forEach(function (e) { e.style.minHeight = h + 'px'; });
      });
    });
  }

  let t;
  const later = function () { clearTimeout(t); t = setTimeout(equalize, 100); };
  equalize();
  window.addEventListener('load', equalize);
  window.addEventListener('resize', later);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(equalize);
})();
