/* Contact page form animation (#contact-content):
   - "Hello!" is split into letters that drop in one after another, then do a
     small wave every few seconds;
   - "Leave us a Message", every field and the Send button slide up in turn
     the first time the form scrolls into view.
   The styles live in main.css ("Contact page form: animation"). Without this
   script nothing is hidden, so the form always stays usable. */
(function () {
  const box = document.querySelector('#contact-content .formcontainer');
  if (!box) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // "Hello!" -> one span per letter
  const hello = box.querySelector('.contact-title h2');
  if (hello) {
    const text = hello.textContent.trim();
    hello.setAttribute('aria-label', text);
    hello.textContent = '';
    Array.from(text).forEach(function (ch, i) {
      const s = document.createElement('span');
      s.className = 'cf-ch';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i);
      s.textContent = ch;
      hello.appendChild(s);
    });
  }

  if (reduced) return;

  // everything that slides in, in reading order
  const items = [box.querySelector('.contact-title h4')].concat(
    Array.from(box.querySelectorAll('form input, form textarea, form button[type=submit]'))
  ).filter(Boolean);
  items.forEach(function (el, i) {
    el.classList.add('cf-item');
    el.style.setProperty('--i', i);
  });

  box.classList.add('cf-ready');
  const show = function () {
    box.classList.add('cf-in');
    // once everything has slid in, drop the stagger delays so focus/hover feel instant
    setTimeout(function () { box.classList.add('cf-done'); }, 350 + items.length * 90 + 800);
  };
  if (!('IntersectionObserver' in window)) { show(); return; }
  const io = new IntersectionObserver(function (entries) {
    if (entries.some(function (e) { return e.isIntersecting; })) { show(); io.disconnect(); }
  }, { threshold: 0.2 });
  io.observe(box);
})();
