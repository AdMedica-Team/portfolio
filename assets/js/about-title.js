/* About page hero title: the letters of "About Us" rise in one after another,
   and the two bursts next to it (an inline copy of the title's ::after
   picture, laid exactly over that box - whose size changes per breakpoint)
   go off like fireworks and keep sparkling (main.css "About: hero title"). */
(function () {
  const title = document.querySelector('#aboutpage .starter-section h3');
  if (!title) return;

  // "About Us" -> one span per letter (the svg stays where it is)
  const text = title.firstChild;
  if (text && text.nodeType === 3) {
    const word = text.textContent;
    title.setAttribute('aria-label', word.trim());
    const frag = document.createDocumentFragment();
    Array.from(word).forEach(function (ch, i) {
      const s = document.createElement('span');
      s.className = 'ab-ch';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i);
      s.textContent = ch === ' ' ? ' ' : ch;
      frag.appendChild(s);
    });
    title.replaceChild(frag, text);
  }

  const bursts = title.querySelector('.ab-bursts');
  if (bursts) {
    const place = function () {
      const box = getComputedStyle(title, '::after');
      bursts.style.top = box.top;
      bursts.style.left = box.left;
      bursts.style.width = box.width;
      bursts.style.height = box.height;
      bursts.style.transform = box.transform === 'none' ? '' : box.transform;
    };
    place();
    window.addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(title);
  }
  title.classList.add('ab-ready');
})();
