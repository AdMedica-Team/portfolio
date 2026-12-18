/* Scroll-triggered animations for the case study's challenge sections:
   "The Challenge" illustration (idle loops in main.css take over after its
   entry), that title's red underline, the "Key Challenges" box, and the
   "Our Approach" block (text side + layered illustration), and the
   "Process Breakdown" arc underline and cards, "The Solution", and the
   "Brochures & Documents" before/after mockups, "Video Content", the video
   gallery, the contact block, and the footer. */
(function () {
  function reveal(el, startClass, inClass) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) return;
    el.classList.add(startClass);
    const root = document.documentElement;
    const coverUp = root.classList.contains('has-preloader') && !root.classList.contains('preloader-done');
    const io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        // let the hidden start state paint before transitioning out of it
        requestAnimationFrame(function () { el.classList.add(inClass); });
        io.disconnect();
      }
    }, { threshold: 0, rootMargin: '0px 0px -15% 0px' });
    // don't play anything hidden behind the preloader: start watching once it lifts
    if (coverUp) window.addEventListener('preloader:done', function () { io.observe(el); }, { once: true });
    else io.observe(el);
  }

  // Same as reveal(), but never disconnects: toggles inClass off (instant,
  // no transition - same "hidden" look as the first load) every time the
  // element leaves the screen, so its entry transition is ready to replay
  // in full next time it scrolls back into view, scrolling down or up.
  // Only "The Challenge" section uses this - every other section on this
  // page still plays its entry once via reveal() above.
  function revealRepeat(el, startClass, inClass) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) return;
    el.classList.add(startClass);
    const root = document.documentElement;
    const coverUp = root.classList.contains('has-preloader') && !root.classList.contains('preloader-done');
    const io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        requestAnimationFrame(function () { el.classList.add(inClass); });
      } else {
        el.classList.remove(inClass);
      }
    }, { threshold: 0, rootMargin: '0px 0px -15% 0px' });
    if (coverUp) window.addEventListener('preloader:done', function () { io.observe(el); }, { once: true });
    else io.observe(el);
  }

  const art = document.querySelector('#casepage .challenge-art');
  if (art && !('IntersectionObserver' in window)) art.classList.add('is-in');
  revealRepeat(art, 'ca-anim', 'is-in');
  // Lays an inline, drawable SVG copy exactly over a heading's ::after box
  // (whose size/position change per breakpoint) and keeps it there.
  function overlayAfter(host, svg, pseudo) {
    const place = function () {
      const box = getComputedStyle(host, pseudo || '::after');
      svg.style.top = box.top;
      svg.style.left = box.left;
      svg.style.width = box.width;
      svg.style.height = box.height;
      svg.style.transform = box.transform === 'none' ? '' : box.transform;
    };
    place();
    window.addEventListener('resize', place);
    // the box depends on the heading's width, which changes once web fonts load
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(host);
  }

  // "The Challenge" underline, drawn stroke by stroke.
  const title = document.querySelector('#casepage .section4-title h2');
  const pen = title && title.querySelector('.ul-draw');
  if (pen && 'IntersectionObserver' in window) {
    overlayAfter(title, pen);
    revealRepeat(title, 'ul-anim', 'ul-in');
  }

  revealRepeat(document.querySelector('#casepage .section5-title'), 'kc-anim', 'kc-in');

  // "Our Approach": lay the layered copy exactly over the static PNG (same
  // box + same transform, both of which change per breakpoint), then hide it.
  const apArt = document.querySelector('#casepage .section6-title .ap-art');
  const apImg = apArt && apArt.parentElement.querySelector('img[src*="casestudyapproach-side"]');
  if (apArt && apImg && 'IntersectionObserver' in window) {
    const AP_WIDTH = 375; // natural width of casestudyapproach-side.png
    const placeApproach = function () {
      if (!apImg.offsetWidth) return;
      const cs = getComputedStyle(apImg);
      apArt.style.left = apImg.offsetLeft + 'px';
      apArt.style.top = apImg.offsetTop + 'px';
      apArt.style.width = apImg.offsetWidth + 'px';
      apArt.style.height = apImg.offsetHeight + 'px';
      apArt.style.transform = cs.transform === 'none' ? '' : cs.transform;
      apArt.style.transformOrigin = cs.transformOrigin;
      apArt.style.setProperty('--ap-scale', apImg.offsetWidth / AP_WIDTH);
      apImg.style.visibility = 'hidden';
      apArt.classList.add('ap-ready');
    };
    if (apImg.complete) placeApproach();
    apImg.addEventListener('load', placeApproach);
    window.addEventListener('resize', placeApproach);
    if ('ResizeObserver' in window) new ResizeObserver(placeApproach).observe(apImg);
    revealRepeat(apArt, 'ap-anim', 'ap-in');
  }

  // "Our Approach" text side: ruled lines, title, hand-drawn arrow, paragraph.
  const apText = document.querySelector('#casepage .section6-title .bg-Approach');
  const apTitle = apText && apText.querySelector('h2');
  const arrow = apTitle && apTitle.querySelector('.apx-arrow');
  if (arrow && 'IntersectionObserver' in window) {
    overlayAfter(apTitle, arrow);
    revealRepeat(apText, 'apx-anim', 'apx-in');
  }

  // "Process Breakdown" arc underline, drawn left to right.
  const pbTitle = document.querySelector('#casepage .section7-title .titlerotate h2');
  const arc = pbTitle && pbTitle.querySelector('.pb-arc');
  if (arc && 'IntersectionObserver' in window) {
    overlayAfter(pbTitle, arc);
    reveal(pbTitle, 'pb-anim', 'pb-in');
  }

  // "Process Breakdown" cards: each animated SVG copy is laid exactly over
  // its static <img> (same box + transform, which vary per breakpoint and
  // per image), then each card plays its entry when it scrolls into view.
  document.querySelectorAll('#casepage .section7-title .tabs, #casepage .section7-title .tabs2').forEach(function (card) {
    const art = card.querySelector('.pc-art');
    const img = art && art.parentElement.querySelector('img');
    if (!img || !('IntersectionObserver' in window)) return;
    const place = function () {
      if (!img.offsetWidth) return;
      const cs = getComputedStyle(img);
      art.style.left = img.offsetLeft + 'px';
      art.style.top = img.offsetTop + 'px';
      art.style.width = img.offsetWidth + 'px';
      art.style.height = img.offsetHeight + 'px';
      art.style.transform = cs.transform === 'none' ? '' : cs.transform;
      art.style.transformOrigin = cs.transformOrigin;
      img.style.visibility = 'hidden';
      art.classList.add('pc-ready');
    };
    if (img.complete) place();
    img.addEventListener('load', place);
    window.addEventListener('resize', place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(img);
    revealRepeat(card, 'pc-anim', 'pc-in');
  });

  // "The Solution": the pink loop is the h2's own background picture
  // (background-size: contain; background-position: 57% 50%), so the
  // drawable copy reproduces that exact geometry inside the h2's box.
  const solution = document.querySelector('#casepage .section8-title');
  const solTitle = solution && solution.querySelector('h2');
  const loop = solTitle && solTitle.querySelector('.sol-loop');
  if (loop && 'IntersectionObserver' in window) {
    const placeLoop = function () {
      const w = solTitle.clientWidth, h = solTitle.clientHeight;
      const s = Math.min(w / 393, h / 105);
      const lw = 393 * s, lh = 105 * s;
      loop.style.left = (w - lw) * 0.57 + 'px';
      loop.style.top = (h - lh) * 0.5 + 'px';
      loop.style.width = lw + 'px';
      loop.style.height = lh + 'px';
    };
    placeLoop();
    window.addEventListener('resize', placeLoop);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeLoop);
    if ('ResizeObserver' in window) new ResizeObserver(placeLoop).observe(solTitle);
    revealRepeat(solution, 'sol-anim', 'sol-in');
  }

  // "Brochures & Documents": the intro card, then each before/after mockup.
  // The mockup's three pages are separate layers laid exactly over the
  // static composite image (same box, scaled from its natural width).
  revealRepeat(document.querySelector('#casepage .section9-title .tabs'), 'dc-anim', 'dc-in');
  document.querySelectorAll('#casepage .section9-title .before-doc-wrap, #casepage .section9-title .after-doc-wrap').forEach(function (wrap) {
    const art = wrap.querySelector('.dc-art');
    const img = art && wrap.querySelector('img.img-fluid');
    if (!img || !('IntersectionObserver' in window)) return;
    const natural = parseFloat(art.dataset.w);
    const place = function () {
      if (!img.offsetWidth) return;
      art.style.left = img.offsetLeft + 'px';
      art.style.top = img.offsetTop + 'px';
      art.style.width = img.offsetWidth + 'px';
      art.style.height = img.offsetHeight + 'px';
      art.style.setProperty('--dc-scale', img.offsetWidth / natural);
      img.style.visibility = 'hidden';
      art.classList.add('dc-ready');
    };
    if (img.complete) place();
    img.addEventListener('load', place);
    window.addEventListener('resize', place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(img);
    reveal(wrap, 'dc-anim', 'dc-in');
  });

  // "Video Content": title letters (split into spans here so the markup
  // stays plain), the intro + list, the tilted video frame, the caption.
  const video = document.querySelector('#casepage .section10-title');
  if (video && 'IntersectionObserver' in window) {
    const vTitle = video.querySelector('h2');
    if (vTitle) {
      const text = vTitle.textContent.trim();
      vTitle.setAttribute('aria-label', text);
      vTitle.textContent = '';
      Array.from(text).forEach(function (ch, i) {
        const span = document.createElement('span');
        span.className = 'vc-ch';
        span.setAttribute('aria-hidden', 'true');
        span.style.setProperty('--i', i);
        span.textContent = ch === ' ' ? '\u00a0' : ch;
        vTitle.appendChild(span);
      });
      reveal(vTitle, 'vc-anim', 'vc-in');
    }
    reveal(video.querySelector('.col-lg-10'), 'vc-anim', 'vc-in');
    reveal(video.querySelector('.plyImg-wrap'), 'vc-anim', 'vc-in');
    reveal(video.querySelector('.imgTitle > p'), 'vc-anim', 'vc-in');
  }

  // Video gallery: each photo wipes in, cards one after another.
  const gallery = document.querySelector('#casepage .section11-title .img-video');
  if (gallery && 'IntersectionObserver' in window) {
    reveal(gallery, 'vg-anim', 'vg-in');
  }

  // Contact block: the pink loop is the title's ::before picture.
  const contact = document.querySelector('#casepage #contact');
  const ctTitle = contact && contact.querySelector('.contact-title h3');
  const ctLoop = ctTitle && ctTitle.querySelector('.ct-loop');
  if (ctLoop && 'IntersectionObserver' in window) {
    overlayAfter(ctTitle, ctLoop, '::before');
    reveal(contact, 'ct-anim', 'ct-in');
  }

  // Footer: links + the logo, whose three parts (ring, R, X) are an inline
  // copy laid exactly over the static logo image.
  const footTop = document.querySelector('#casepage .footer .footer-top');
  const ftLogo = footTop && footTop.querySelector('.ft-logo');
  const ftImg = ftLogo && ftLogo.parentElement.querySelector('img');
  if (ftImg && 'IntersectionObserver' in window) {
    const placeLogo = function () {
      if (!ftImg.offsetWidth) return;
      ftLogo.style.left = ftImg.offsetLeft + 'px';
      ftLogo.style.top = ftImg.offsetTop + 'px';
      ftLogo.style.width = ftImg.offsetWidth + 'px';
      ftLogo.style.height = ftImg.offsetHeight + 'px';
      ftImg.style.visibility = 'hidden';
      ftLogo.classList.add('ft-ready');
    };
    if (ftImg.complete) placeLogo();
    ftImg.addEventListener('load', placeLogo);
    window.addEventListener('resize', placeLogo);
    if ('ResizeObserver' in window) new ResizeObserver(placeLogo).observe(ftImg);
    reveal(footTop, 'ft-anim', 'ft-in');
  }

  // Hero title's halo (an inline copy of its ::after picture)
  const heroTitle = document.querySelector('#casepage .starter-section h3');
  const halo = heroTitle && heroTitle.querySelector('.cs-halo');
  if (halo) {
    overlayAfter(heroTitle, halo, '::after');
    heroTitle.classList.add('cs-ready');
  }
})();
