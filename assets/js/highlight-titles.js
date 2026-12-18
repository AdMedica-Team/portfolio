/* Section titles with the hand-drawn highlighter behind them ("Our
   Approach", "Services", "Clients" - the bgText.png picture on each
   host's ::before). When a title scrolls into view (and after the
   preloader, if one is up) - every time, scrolling down or up - the title rises in, a highlighter paints the
   yellow zigzag behind it stripe by stripe and a pen draws the pink line
   underneath. The picture is rebuilt here as an inline SVG from its two
   layers (bgText-marker.png + bgText-line.png) and laid exactly over the
   ::before box, whose size changes per breakpoint.
   Styles: main.css ("Highlighted section titles"). */
(function () {
  if (!('IntersectionObserver' in window)) return;
  const hosts = document.querySelectorAll('.index-page .about .content, .index-page .services-titleBack, .index-page .clients-title, .teamabout-titleBack');
  const root = document.documentElement;
  const coverUp = root.classList.contains('has-preloader') && !root.classList.contains('preloader-done');
  const NS = 'http://www.w3.org/2000/svg';

  hosts.forEach(function (host, i) {
    const id = 'hlMarker' + i, clip = 'hlPen' + i;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'hl-mark');
    svg.setAttribute('viewBox', '0 0 540 143');
    svg.setAttribute('preserveAspectRatio', 'xMinYMin meet');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML =
      '<defs>' +
        // the highlighter's zigzag, in painting order
        '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="-20" y="-20" width="580" height="183">' +
          '<path d="M32 19L458 12L72 53L528 43L8 81L500 73L100 117" pathLength="1"/>' +
        '</mask>' +
        '<clipPath id="' + clip + '"><rect class="hl-pen" x="0" y="0" width="540" height="143"/></clipPath>' +
      '</defs>' +
      '<image href="assets/img/bgText-marker.png" width="540" height="143" mask="url(#' + id + ')"/>' +
      '<image href="assets/img/bgText-line.png" width="540" height="143" clip-path="url(#' + clip + ')"/>';
    host.appendChild(svg);

    const place = function () {
      const box = getComputedStyle(host, '::before');
      svg.style.top = box.top;
      svg.style.left = box.left;
      svg.style.width = box.width;
      svg.style.height = box.height;
      // some breakpoints centre the picture with translate(-50%)
      svg.style.transform = box.transform === 'none' ? '' : box.transform;
    };
    place();
    window.addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(host);

    host.classList.add('hl-host', 'hl-anim');
    // plays every time the title comes into view - scrolling down or up -
    // and resets (no transition) once it is off screen, ready to replay
    const io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        requestAnimationFrame(function () { host.classList.add('hl-in'); });
      } else {
        host.classList.remove('hl-in');
      }
    }, { threshold: 0, rootMargin: '0px' });

    // don't play it hidden behind the preloader
    if (coverUp) window.addEventListener('preloader:done', function () { io.observe(host); }, { once: true });
    else io.observe(host);
  });
})();
