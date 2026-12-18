/* Home "Services" icons: each <img> keeps its (many, per-breakpoint) size
   rules and stays as a hidden placeholder; its inline, part-grouped copy
   (.sv-art, animated in main.css "Services icons") is laid exactly over it. */
(function () {
  document.querySelectorAll('#services .service-item').forEach(function (item) {
    const img = item.querySelector('img');
    const art = item.querySelector('.sv-art');
    if (!img || !art) return;
    const place = function () {
      if (!img.offsetWidth) return;
      art.style.left = img.offsetLeft + 'px';
      art.style.top = img.offsetTop + 'px';
      art.style.width = img.offsetWidth + 'px';
      art.style.height = img.offsetHeight + 'px';
      img.style.visibility = 'hidden';
      art.classList.add('sv-ready');
    };
    if (img.complete) place();
    img.addEventListener('load', place);
    window.addEventListener('resize', place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(img);
  });
})();
