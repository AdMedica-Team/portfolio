/* Keeps the site header pinned to the top of the screen whenever the mobile
   menu button shows (below 1200px), on every page, so the menu is always one
   tap away. The header sits *inside* the hero: where it used to take its own
   slot in the page flow (it's `static` at some phone widths), that height is
   added to the hero's own top padding instead, so the hero's background runs
   up behind the header box - no separate strip of page background between
   them. Adds html.hdr-scrolled once the page is scrolled off the top.
   Styles: main.css ("Pinned mobile header"). */
(function () {
  const header = document.getElementById('header');
  if (!header) return;
  const hero = document.querySelector('main > section');
  const mq = window.matchMedia('(max-width: 1199.98px)');
  const root = document.documentElement;

  const apply = function () {
    // measure how the page lays the header and hero out on their own...
    root.classList.remove('hdr-pinned');
    if (hero) hero.style.removeProperty('padding-top');
    if (!mq.matches) return;
    const pos = getComputedStyle(header).position;
    if ((pos === 'static' || pos === 'relative') && hero) {
      // ...then give the header's slot to the hero (rounded down, so the
      // header overlaps the hero slightly rather than leaving a hairline)
      const own = parseFloat(getComputedStyle(hero).paddingTop) || 0;
      hero.style.paddingTop = (own + Math.floor(header.getBoundingClientRect().height)) + 'px';
    }
    root.classList.add('hdr-pinned');
  };

  // off the top of the page: give the header its own background (main.js's
  // body.scrolled only works for headers with the template's sticky classes)
  let ticking = false;
  const onScroll = function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      root.classList.toggle('hdr-scrolled', window.scrollY > 10);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  root.classList.toggle('hdr-scrolled', window.scrollY > 10);

  apply();
  let t = null;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(apply, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(apply);
  window.addEventListener('load', apply);
})();
