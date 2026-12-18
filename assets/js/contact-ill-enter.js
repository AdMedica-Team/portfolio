/* Contact page illustration: the person glides in horizontally from off the
   right edge of the page and eases smoothly into her place. The blue wave and drops stay fixed in place. Plays once,
   when the illustration first comes into view. Styles in media.css. */
(function () {
  const ill = document.querySelector('.contact-ill');
  if (!ill || !ill.querySelector('.contact-ill__person')) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  ill.classList.add('ci-ready');
  const io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    ill.classList.add('ci-in');
  }, { threshold: 0.2 });
  io.observe(ill);
})();
