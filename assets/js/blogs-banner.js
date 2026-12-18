/* Home "Blogs" banner: splits the big "Blogs" title and the "What's New?"
   heading into letters (the markup stays plain text) so main.css
   ("Blogs banner") can drop the title's letters in one by one and type
   the heading out once the section fades in. */
(function () {
  const banner = document.querySelector('.blogs-banner');
  if (!banner) return;

  function split(el, cls) {
    if (!el) return 0;
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    Array.from(text).forEach(function (ch, i) {
      const span = document.createElement('span');
      span.className = cls;
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--i', i);
      span.textContent = ch === ' ' ? ' ' : ch;
      el.appendChild(span);
    });
    return text.length;
  }

  split(banner.querySelector('.blogs-banner__title h2'), 'bl-ch');
  const heading = banner.querySelector('.blogs-banner__text h4');
  const typed = split(heading, 'bl-type');
  if (heading) {
    // lets the paragraph wait until the heading has finished typing
    banner.style.setProperty('--typed', typed);
    const caret = document.createElement('span');
    caret.className = 'bl-caret';
    caret.setAttribute('aria-hidden', 'true');
    heading.appendChild(caret);
  }
  banner.classList.add('bl-split');

  // the animated vector copy of the illustration sits exactly over the
  // picture (whose size changes per breakpoint); the picture then hides
  const pic = banner.querySelector('.blogs-banner__img .blg-placeholder');
  const art = banner.querySelector('.blogs-banner__img .blg-art');
  if (pic && art) {
    const box = pic.parentElement;
    const place = function () {
      if (!pic.offsetWidth) return;
      const b = pic.getBoundingClientRect();
      const c = box.getBoundingClientRect();
      // the wrapper may be scaled while it fades in: work in its own units
      const k = box.offsetWidth ? c.width / box.offsetWidth : 1;
      art.style.left = (b.left - c.left) / k - box.clientLeft + 'px';
      art.style.top = (b.top - c.top) / k - box.clientTop + 'px';
      art.style.width = b.width / k + 'px';
      art.style.height = b.height / k + 'px';
      pic.style.visibility = 'hidden';
      art.classList.add('blg-ready');
    };
    if (pic.complete) place();
    pic.addEventListener('load', place);
    window.addEventListener('resize', place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(pic);
  }
})();
