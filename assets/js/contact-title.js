/* Contact page hero title: the letters of "Contact Us" rise in one after
   another, and the picture beside it (an inline copy of the title's ::after
   picture, laid exactly over that box - whose size changes per breakpoint)
   comes alive: the paper plane flies in and keeps gliding, and the two
   notes flutter (main.css "Contact: hero title"). */
(function () {
  const title = document.querySelector('#contactpage .starter-section h3');
  if (!title) return;

  const text = title.firstChild;
  if (text && text.nodeType === 3) {
    const word = text.textContent;
    title.setAttribute('aria-label', word.trim());
    const frag = document.createDocumentFragment();
    Array.from(word).forEach(function (ch, i) {
      const s = document.createElement('span');
      s.className = 'ct-ch';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i);
      s.textContent = ch === ' ' ? ' ' : ch;
      frag.appendChild(s);
    });
    title.replaceChild(frag, text);
  }

  const icon = title.querySelector('.ct-icon');
  if (icon) {
    const place = function () {
      const box = getComputedStyle(title, '::after');
      icon.style.top = box.top;
      icon.style.left = box.left;
      icon.style.width = box.width;
      icon.style.height = box.height;
      icon.style.transform = box.transform === 'none' ? '' : box.transform;
    };
    place();
    window.addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(title);
  }
  title.classList.add('ct-ready');
})();
