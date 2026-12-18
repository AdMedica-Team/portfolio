/* Partners page logo wall (#logos): tiles flip in row by row as they scroll
   into view (left to right within a row), each logo inking in from grey to
   its colours; afterwards a soft light keeps sweeping diagonally across the
   whole wall. The grid position of every tile is measured here (the number
   of columns changes per breakpoint) and handed to main.css ("Partners logo wall") as --col / --d. */
(function () {
  const wall = document.getElementById('logos');
  if (!wall) return;
  const tiles = Array.from(wall.children).filter(function (el) { return el.tagName === 'DIV'; });
  if (!tiles.length) return;

  const measure = function () {
    // tiles in a row have different heights (and are centred), so a new
    // row is where the next tile starts further left, not a different top
    let row = -1, col = 0, lastLeft = Infinity;
    tiles.forEach(function (tile) {
      const left = tile.offsetLeft;
      if (left <= lastLeft) { row++; col = 0; }
      lastLeft = left;
      tile.style.setProperty('--col', col);
      tile.style.setProperty('--d', row + col);   // diagonal index for the light sweep
      col++;
    });
  };
  measure();
  window.addEventListener('resize', measure);

  wall.classList.add('pl-wall');
  if (!('IntersectionObserver' in window)) {
    tiles.forEach(function (t) { t.classList.add('pl-in'); });
    return;
  }
  wall.classList.add('pl-anim');
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('pl-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  tiles.forEach(function (t) { io.observe(t); });
})();
