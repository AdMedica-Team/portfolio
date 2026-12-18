/* Careers page: the job cards slide in one after another as they scroll
   into view (main.css "Careers: job cards"), and the hero title's stars
   (an inline copy of its ::after picture, laid exactly over that box -
   whose size changes per breakpoint) animate (main.css "Careers: title stars"). */
(function () {
  const title = document.querySelector('#careerpage .starter-section h3');
  const stars = title && title.querySelector('.cr-stars');
  if (stars) {
    const place = function () {
      const box = getComputedStyle(title, '::after');
      stars.style.top = box.top;
      stars.style.left = box.left;
      stars.style.width = box.width;
      stars.style.height = box.height;
      stars.style.transform = box.transform === 'none' ? '' : box.transform;
    };
    place();
    window.addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(title);
    title.classList.add('cr-ready');
  }

  const rows = document.querySelectorAll('#careerpage .jobs-table tbody tr');
  if (!rows.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('job-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  rows.forEach(function (row, i) {
    row.style.setProperty('--i', i);
    row.classList.add('job-anim');
    io.observe(row);
  });
})();
