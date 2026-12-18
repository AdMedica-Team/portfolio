/* Case Study: the "Vocera by Stryker" hero (photo + titles + blue box).
   Tags the pieces and adds .vh-in once the hero scrolls into view; the motion
   itself is in main.css ("Case Study: Vocera hero"). Without this script
   nothing is hidden. */
(function () {
  const section = document.querySelector('#casepage .bluetextbg-section');
  if (!section) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // "Vocera" -> letters that rise out of a mask one after another
  const big = section.querySelector('.casetitless h4');
  if (big) {
    const word = big.textContent.trim();
    big.setAttribute('aria-label', word);
    big.textContent = '';
    Array.from(word).forEach(function (ch, i) {
      const s = document.createElement('span');
      s.className = 'vh-ch';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i);
      s.textContent = ch;
      big.appendChild(s);
    });
  }

  section.classList.add('vh-ready');
  const show = function () { section.classList.add('vh-in'); };
  if (!('IntersectionObserver' in window)) { show(); return; }
  const io = new IntersectionObserver(function (entries) {
    if (entries.some(function (e) { return e.isIntersecting; })) { show(); io.disconnect(); }
  }, { threshold: 0.15 });
  io.observe(section);
})();
