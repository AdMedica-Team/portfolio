/* Blogs pages (blogss.html + the three posts, body#blogsspage): a reading
   progress bar, the hero title's letters, and scroll-in reveals for the
   article (intro, numbered sections, conclusion, checklist). This script
   only tags elements (bp-* classes, --i for staggering) and adds .bp-in as
   they scroll into view; the motion itself is in main.css ("Blogs pages"). */
(function () {
  const page = document.getElementById('blogsspage');
  if (!page) return;
  const article = page.querySelector('.blogsspageIntro');

  // -- hero title: split into letters
  const title = page.querySelector('.starter-section .section-title h3');
  if (title) {
    const text = title.textContent.trim();
    title.setAttribute('aria-label', text);
    title.textContent = '';
    Array.from(text).forEach(function (ch, i) {
      const span = document.createElement('span');
      span.className = 'bp-ch';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--i', i);
      span.textContent = ch === ' ' ? ' ' : ch;
      title.appendChild(span);
    });
    title.classList.add('bp-title');
  }

  // -- reading progress bar across the top of the screen
  if (article) {
    const bar = document.createElement('div');
    bar.className = 'bp-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    let ticking = false;
    const update = function () {
      ticking = false;
      const r = article.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.5;
      const done = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - r.top) / (total > 0 ? total : 1)));
      bar.style.setProperty('--p', done.toFixed(4));
    };
    const onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  if (!article || !('IntersectionObserver' in window)) {
    page.classList.add('bp-static');
    return;
  }

  // -- tag the article's pieces
  const tag = function (els, kind) {
    els.forEach(function (el) { el.classList.add('bp-reveal', 'bp-' + kind); });
  };
  tag(article.querySelectorAll('h2'), 'rise');
  tag(article.querySelectorAll('h4, .endBlog h5, .blogsspageDetails ol > li'), 'band');
  tag(article.querySelectorAll('p'), 'rise');
  tag(article.querySelectorAll('.blogsspageDetails ol > span'), 'fade');
  tag(article.querySelectorAll('img.img-fluid'), 'pop');
  article.querySelectorAll('.blogsspageDetails ul, .endBlog dl').forEach(function (list) {
    const kind = list.tagName === 'DL' ? 'check' : 'item';
    Array.from(list.children).forEach(function (li, i) {
      li.classList.add('bp-reveal', 'bp-' + kind);
      li.style.setProperty('--i', i);
    });
  });

  page.classList.add('bp-anim');
  const pending = Array.from(article.querySelectorAll('.bp-reveal'));
  const reveal = function (el) {
    el.classList.add('bp-in');
    const i = pending.indexOf(el);
    if (i > -1) pending.splice(i, 1);
  };
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      io.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  pending.forEach(function (el) { io.observe(el); });

  // Fallback: on some phones the observer never fires (the page scrolls
  // inside overflow-clipped html/body), which left the article invisible.
  // Check positions directly on load and on scroll so it always shows.
  let checking = false;
  const check = function () {
    checking = false;
    const limit = window.innerHeight * 0.92;
    pending.slice().forEach(function (el) {
      const r = el.getBoundingClientRect();
      if (r.top < limit && r.bottom > 0) { reveal(el); io.unobserve(el); }
      else if (r.bottom <= 0) { reveal(el); io.unobserve(el); }
    });
    if (!pending.length) {
      window.removeEventListener('scroll', onCheck, true);
      window.removeEventListener('resize', onCheck);
    }
  };
  const onCheck = function () { if (!checking) { checking = true; setTimeout(check, 60); } };
  window.addEventListener('scroll', onCheck, { passive: true, capture: true });
  window.addEventListener('resize', onCheck);
  window.addEventListener('load', onCheck);
  setTimeout(check, 400);
})();
