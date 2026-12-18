/* Inner pages' hero title (".starter-section h3": Portfolio, Case Study,
   Careers, Partners): the word is split into letters that rise in one after
   another, then a soft wave runs through them every few seconds (main.css
   "Inner pages: hero title letters"). Only the title's leading text is split,
   so any picture inside the h3 (stars, halo, photo cards) is left alone.
   About / Contact / Blogs split their titles in their own page scripts and
   get the same wave from main.css. */
(function () {
  const title = document.querySelector('.starter-section .section-title h3');
  if (!title) return;
  const text = title.firstChild;
  if (!text || text.nodeType !== 3 || !text.textContent.trim()) return;
  const word = text.textContent;
  title.setAttribute('aria-label', word.trim());
  const frag = document.createDocumentFragment();
  Array.from(word).forEach(function (ch, i) {
    const s = document.createElement('span');
    s.className = 'ht-ch';
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--i', i);
    s.textContent = ch === ' ' ? ' ' : ch;
    frag.appendChild(s);
  });
  title.replaceChild(frag, text);
})();
