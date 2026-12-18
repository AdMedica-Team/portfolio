/* Lays the animated Vocera badge (.vocera-device) exactly over the static
   phone image, which keeps its responsive CSS positioning at every breakpoint. */
(function () {
  const SRC_WIDTH = 805; // natural width of Devicepng.png

  document.querySelectorAll('#casepage .section3-title').forEach(function (section) {
    const img = section.querySelector('.section3Img');
    const device = section.querySelector('.vocera-device');
    if (!img || !device) return;

    function place() {
      if (!img.offsetWidth) return;
      device.style.left = img.offsetLeft + 'px';
      device.style.top = img.offsetTop + 'px';
      device.style.width = img.offsetWidth + 'px';
      device.style.height = img.offsetHeight + 'px';
      device.style.setProperty('--vd-scale', img.offsetWidth / SRC_WIDTH);
      section.classList.add('vd-ready');
    }

    if (img.complete) place();
    img.addEventListener('load', place);
    window.addEventListener('resize', place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(img);
  });
})();
