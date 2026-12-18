/**
* Template Name: FlexStart
* Template URL: https://bootstrapmade.com/flexstart-bootstrap-startup-template/
* Updated: Nov 01 2024 with Bootstrap v5.3.3
* Author: BootstrapMade.com
* License: https://bootstrapmade.com/license/
*/

(function() {
  "use strict";

  /**
   * Apply .scrolled class to the body as the page is scrolled down
   */
  function toggleScrolled() {
    const selectBody = document.querySelector('body');
    const selectHeader = document.querySelector('#header');
    if (!selectHeader.classList.contains('scroll-up-sticky') && !selectHeader.classList.contains('sticky-top') && !selectHeader.classList.contains('fixed-top')) return;
    window.scrollY > 100 ? selectBody.classList.add('scrolled') : selectBody.classList.remove('scrolled');
  }

  document.addEventListener('scroll', toggleScrolled);
  window.addEventListener('load', toggleScrolled);

  /**
   * Mobile nav toggle
   */
  const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

  function mobileNavToogle() {
    const isBurger = mobileNavToggleBtn.classList.contains('burger');
    // the open menu turns the nav into a full-screen fixed layer, which would
    // move the button: pin it to exactly where it is on screen right now
    const spot = isBurger ? mobileNavToggleBtn.getBoundingClientRect() : null;
    // ...and the header pill would shrink once the nav leaves it: keep its height
    const pill = isBurger ? mobileNavToggleBtn.closest('.hdrBg') : null;
    const pillH = pill ? pill.offsetHeight : 0;
    // the menu panel opens just below the header pill instead of over it
    // (set before opening so the panel doesn't slide there)
    const nav = document.querySelector('#navmenu');
    if (pill && nav && !document.body.classList.contains('mobile-nav-active')) {
      nav.style.setProperty('--menu-top', Math.round(pill.getBoundingClientRect().bottom + 10) + 'px');
    }
    const open = document.querySelector('body').classList.toggle('mobile-nav-active');
    if (isBurger) {
      if (open) {
        Object.assign(mobileNavToggleBtn.style, { position: 'fixed', top: spot.top + 'px', left: spot.left + 'px', right: 'auto', margin: '0', zIndex: '9999' });
        if (pill) pill.style.minHeight = pillH + 'px';
      } else {
        ['position', 'top', 'left', 'right', 'margin', 'zIndex'].forEach(function (k) { mobileNavToggleBtn.style[k] = ''; });
        if (pill) pill.style.minHeight = '';
      }
      // animated burger: bars cross into an X while the middle bar draws a circle
      mobileNavToggleBtn.classList.toggle('is-active', open);
      mobileNavToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileNavToggleBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    } else {
      mobileNavToggleBtn.classList.toggle('bi-list');
      mobileNavToggleBtn.classList.toggle('bi-x');
    }
  }
  if (mobileNavToggleBtn) {
    mobileNavToggleBtn.addEventListener('click', mobileNavToogle);
  }

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.mobile-nav-active')) {
        mobileNavToogle();
      }
    });

  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
    navmenu.addEventListener('click', function(e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  scrollTop.addEventListener('click', (e) => {
    // the box also holds the WhatsApp button: only the arrow scrolls up
    if (!e.target.closest('.scrollIcon')) return;
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  /**
   * Animation on scroll: handled by assets/js/scroll-reveal.js (GSAP +
   * ScrollTrigger), which reads the same data-aos / data-aos-delay markup.
   */

  /**
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
  });

  /**
   * Initiate Pure Counter
   */
  new PureCounter();

  /**
   * Frequently Asked Questions Toggle
   */
  document.querySelectorAll('.faq-item h3, .faq-item .faq-toggle').forEach((faqItem) => {
    faqItem.addEventListener('click', () => {
      faqItem.parentNode.classList.toggle('faq-active');
    });
  });

  /**
   * Init isotope layout and filters
   */
  document.querySelectorAll('.isotope-layout').forEach(function(isotopeItem) {
    let layout = isotopeItem.getAttribute('data-layout') ?? 'masonry';
    let filter = isotopeItem.getAttribute('data-default-filter') ?? '*';
    let sort = isotopeItem.getAttribute('data-sort') ?? 'original-order';

    let initIsotope;
    imagesLoaded(isotopeItem.querySelector('.isotope-container'), function() {
      initIsotope = new Isotope(isotopeItem.querySelector('.isotope-container'), {
        itemSelector: '.isotope-item',
        layoutMode: layout,
        filter: filter,
        sortBy: sort
      });
    });

    isotopeItem.querySelectorAll('.isotope-filters li').forEach(function(filters) {
      filters.addEventListener('click', function() {
        isotopeItem.querySelector('.isotope-filters .filter-active').classList.remove('filter-active');
        this.classList.add('filter-active');
        initIsotope.arrange({
          filter: this.getAttribute('data-filter')
        });
        if (typeof aosInit === 'function') {
          aosInit();
        }
      }, false);
    });

  });

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      const slideCount = swiperElement.querySelectorAll(".swiper-slide").length;
      if (config.loop && swiperElement.classList.contains("portfolio-details-slider")) {
        // slidesPerView:"auto" can't auto-size the loop duplicates, so tell
        // Swiper explicitly how many real slides it has to loop with.
        config.loopedSlides = slideCount;
      } else if (config.loop && slideCount < 8) {
        config.loop = false;
      }

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  window.addEventListener("load", initSwiper);

  /**
   * Correct scrolling position upon page load for URLs containing hash links.
   */
  window.addEventListener('load', function(e) {
    if (window.location.hash) {
      if (document.querySelector(window.location.hash)) {
        setTimeout(() => {
          let section = document.querySelector(window.location.hash);
          let scrollMarginTop = getComputedStyle(section).scrollMarginTop;
          window.scrollTo({
            top: section.offsetTop - parseInt(scrollMarginTop),
            behavior: 'smooth'
          });
        }, 100);
      }
    }
  });

  /**
   * Navmenu Scrollspy
   */
  let navmenulinks = document.querySelectorAll('.navmenu a');

  function navmenuScrollspy() {
    navmenulinks.forEach(navmenulink => {
      if (!navmenulink.hash) return;
      let section = document.querySelector(navmenulink.hash);
      if (!section) return;
      let position = window.scrollY + 200;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        document.querySelectorAll('.navmenu a.active').forEach(link => link.classList.remove('active'));
        navmenulink.classList.add('active');
      } else {
        navmenulink.classList.remove('active');
      }
    })
  }
  window.addEventListener('load', navmenuScrollspy);
  document.addEventListener('scroll', navmenuScrollspy);

  /**
   * Hero video (now the site's own MP4 - see useLocalVideo below), click to play.
   * The hero shows the video's first frame with a play button; the player
   * loads behind it without playing. Pressing play starts it from the
   * beginning WITH sound - a press is what lets browsers play sound.
   * After that, clicking the video pauses/resumes it.
   * If YouTube can't play here (page opened as a local file - error 153 -
   * offline, blocked or failing) the local MP4 is used instead.
   */
  const heroYT = document.querySelector('.hero .hero-yt');
  if (heroYT) {
    const videoId = heroYT.dataset.ytId;
    const cover = document.querySelector('.hero .hero-cover');
    const shield = document.querySelector('.hero .hero-yt-shield');
    // Both players (YouTube, or the local MP4 fallback) are driven through
    // the same small interface, so the play/sound/button logic is shared.
    let media = null, ready = false, wanted = false, started = false, fellBack = false;

    const youTubeMedia = function (player) {
      return {
        play: function () { player.playVideo(); },
        pause: function () { player.pauseVideo(); },
        mute: function () { player.mute(); },
        unmute: function () { player.unMute(); player.setVolume(100); },
        isMuted: function () { return player.isMuted(); },
        isPlaying: function () {
          const st = player.getPlayerState();
          return st === YT.PlayerState.PLAYING || st === YT.PlayerState.BUFFERING;
        },
        rewind: function () { player.seekTo(0, true); }
      };
    };
    const videoMedia = function (video) {
      return {
        play: function () { return video.play().catch(function () {}); },
        pause: function () { video.pause(); },
        mute: function () { video.muted = true; },
        unmute: function () { video.muted = false; },
        isMuted: function () { return video.muted; },
        isPlaying: function () { return !video.paused; },
        rewind: function () { video.currentTime = 0; }
      };
    };

    const start = function () {
      if (started || !ready || !wanted) return;
      started = true;
      media.rewind();
      media.unmute();
      media.play();
      heroYT.classList.add('is-on');
      cover.classList.add('is-hidden');
      setTimeout(function () {
        if (media.isPlaying()) return;
        if (fellBack) {
          // the browser still refused sound: play muted rather than not at all
          media.mute();
          media.play();
        } else {
          // the YouTube player wants its own tap (some mobile browsers):
          // let taps reach it directly
          heroYT.style.pointerEvents = 'auto';
          if (shield) shield.style.display = 'none';
        }
      }, 1500);
    };

    let giveUp = null;
    const play = function () {
      wanted = true;
      if (!ready && !fellBack) {
        loadYouTube();
        // YouTube still not ready a while after the press: use the local MP4
        if (!giveUp) giveUp = setTimeout(useLocalVideo, 6000);
      }
      if (fellBack && media) heroYT.querySelector('video').preload = 'auto';
      start();
    };

    const useLocalVideo = function () {
      if (fellBack) return;
      fellBack = true;
      const wasStarted = started;
      // nothing is downloaded until the visitor actually asks to play
      // sharp version on larger screens, a lighter one on phones
      const src = window.matchMedia('(max-width: 900px)').matches ? 'assets/media/intro-720.mp4' : 'assets/media/intro-hd.mp4';
      heroYT.innerHTML = '<video loop playsinline preload="' + (wanted || started ? 'auto' : 'none') + '" poster="assets/img/hero-poster.webp"><source src="' + src + '" type="video/mp4"></video>';
      heroYT.classList.add('is-local');
      heroYT.style.pointerEvents = '';
      if (shield) shield.style.display = '';
      media = videoMedia(heroYT.querySelector('video'));
      ready = true;
      started = false;
      if (wasStarted) wanted = true;
      start();
    };

    // if sound ended up muted anyway, the next press anywhere turns it on
    document.addEventListener('pointerdown', function () {
      if (started && media.isMuted()) { media.unmute(); media.play(); }
    });

    cover.querySelector('.hero-play').addEventListener('click', play);

    // The YouTube player (~1MB of scripts) is loaded only on the visitor's
    // first interaction, or when play is pressed - never while the page is
    // still loading (it used to slow phones down a lot, and if it
    // wasn't ready within 8s the big local MP4 was downloaded unasked).
    let ytRequested = false;
    const loadYouTube = function () {
      if (ytRequested || fellBack) return;
      ytRequested = true;
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prevReady === 'function') prevReady();
        if (fellBack) return;
        const player = new YT.Player('heroYT', {
          videoId: videoId,
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            autoplay: 0, controls: 0, disablekb: 1, fs: 0, rel: 0,
            playsinline: 1, iv_load_policy: 3, modestbranding: 1, cc_load_policy: 0
          },
          events: {
            onReady: function () {
              if (fellBack) return;
              clearTimeout(giveUp);
              const frame = player.getIframe();
              frame.setAttribute('title', heroYT.dataset.ytTitle || 'AdMedica showreel');
              frame.setAttribute('tabindex', '-1');
              media = youTubeMedia(player);
              ready = true;
              start();
            },
            onError: function () { clearTimeout(giveUp); useLocalVideo(); },
            onStateChange: function (e) {
              // seamless loop
              if (e.data === YT.PlayerState.ENDED) { player.seekTo(0, true); player.playVideo(); }
            }
          }
        });
      };
      const api = document.createElement('script');
      api.src = 'https://www.youtube.com/iframe_api';
      api.onerror = function () { clearTimeout(giveUp); useLocalVideo(); };
      document.head.appendChild(api);
    };
    // The hero plays the site's own MP4 (user's choice 2026-10-18) instead of
    // the YouTube showreel: nothing is downloaded until play is pressed, and
    // the press itself starts it with sound. The YouTube code above is kept
    // unused in case it's wanted back (call loadYouTube() instead).
    useLocalVideo();

    // once playing, clicking the video pauses / resumes it
    if (shield) {
      shield.addEventListener('click', function () {
        if (!started) return;
        if (media.isPlaying()) {
          media.pause();
        } else {
          media.unmute();
          media.play();
        }
      });
    }
  }

  /* ── Our Progress illustration: lay the cut-out layers (girl, rocket) exactly over the
     picture (its size/margins change per breakpoint) ── */
  const pgBase = document.querySelector('#progressGif .pg-base');
  const pgLayers = document.querySelectorAll('#progressGif .pg-girl');
  if (pgBase && pgLayers.length) {
    const pgBox = pgBase.parentElement;
    // exact (sub-pixel) box, so the two layers line up without a seam
    const placeGirl = () => {
      const b = pgBase.getBoundingClientRect();
      const c = pgBox.getBoundingClientRect();
      pgLayers.forEach(layer => {
        layer.style.left = (b.left - c.left - pgBox.clientLeft) + 'px';
        layer.style.top = (b.top - c.top - pgBox.clientTop) + 'px';
        layer.style.width = b.width + 'px';
        layer.style.height = b.height + 'px';
      });
    };
    placeGirl();
    pgBase.addEventListener('load', placeGirl);
    window.addEventListener('resize', placeGirl);
    if ('ResizeObserver' in window) new ResizeObserver(placeGirl).observe(pgBase);
  }

  /* ── Our Progress title: split into letters; they appear one after
     another every time it comes into view (scrolling down or up), then a
     pink wave runs along them every few seconds. Styles: main.css ── */
  const pgLabel = document.querySelector('.progress-section__label');
  if (pgLabel) {
    const text = pgLabel.textContent.trim();
    pgLabel.setAttribute('aria-label', text);
    pgLabel.innerHTML = '';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'pl-letter';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--i', i);
      span.textContent = ch === ' ' ? '\u00a0' : ch;
      pgLabel.appendChild(span);
    });
    pgLabel.classList.add('pl-anim');
    new IntersectionObserver(entries => {
      pgLabel.classList.toggle('is-in', entries[0].isIntersecting);
    }, { threshold: 0, rootMargin: '0px' }).observe(pgLabel);
  }

  /* ── Our Progress counters: fast-then-slow count-up, pink→white color ── */
  const counterEls = document.querySelectorAll('.counter');

  function lerpColor(c1, c2, t) {
    const r = Math.round(c1.r + (c2.r - c1.r) * t);
    const g = Math.round(c1.g + (c2.g - c1.g) * t);
    const b = Math.round(c1.b + (c2.b - c1.b) * t);
    return `rgb(${r},${g},${b})`;
  }

  const white = { r: 255, g: 255, b: 255 };
  const pink = { r: 213, g: 34, b: 107 };

  // Runs all the time while the stats are on screen: counts up, holds the
  // final number for a moment, then counts again from 0 - and starts over
  // from 0 every time they come into view (scrolling down or up). Stops
  // while they are off screen.
  const COUNT_TIME = 1500;  // ms to count up
  const HOLD_TIME = 2500;   // ms the final number stays before recounting
  const counterTimers = new Map();
  const counterPrefix = el => el.closest('.counter-item__number-wrap')?.querySelector('.counter-item__prefix');
  const stopCounter = el => {
    const t = counterTimers.get(el);
    if (t) { clearInterval(t.interval); clearTimeout(t.hold); }
    counterTimers.delete(el);
  };
  const resetCounter = el => {
    stopCounter(el);
    el.textContent = 0;
    el.style.color = `rgb(${pink.r},${pink.g},${pink.b})`;
    const prefix = counterPrefix(el);
    if (prefix) prefix.style.color = el.style.color;
  };
  const runCounter = el => {
    resetCounter(el);
    const target = +el.getAttribute('data-target');
    const totalFrames = Math.round(COUNT_TIME / 16);
    const prefix = counterPrefix(el);
    const timers = {};
    counterTimers.set(el, timers);
    let frame = 0;
    timers.interval = setInterval(() => {
      frame++;
      const eased = 1 - Math.pow(1 - frame / totalFrames, 6);
      el.textContent = Math.min(Math.round(eased * target), target);
      const color = lerpColor(pink, white, eased);
      el.style.color = color;
      if (prefix) prefix.style.color = color;
      if (frame >= totalFrames) {
        clearInterval(timers.interval);
        el.textContent = target;
        el.style.color = 'white';
        if (prefix) prefix.style.color = 'white';
        timers.hold = setTimeout(() => runCounter(el), HOLD_TIME);
      }
    }, 16);
  };
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) runCounter(entry.target);
      else resetCounter(entry.target);
    });
  }, { threshold: 0 });

  counterEls.forEach(el => counterObserver.observe(el));

  /* ── Fade-in on scroll (ShowReels section + cards) ── */
  // Replays every time it comes into view, from the side it enters:
  // - left through the bottom (scrolling up past it): reset, so reaching it
  //   again scrolling down it rises in from below;
  // - left through the top (scrolling down past it): reset with .from-above,
  //   so coming back to it scrolling up it drops in from above.
  // Nothing changes while any part of it is still on screen.
  const smallScreen = window.matchMedia('(max-width: 767.98px)');
  const fadeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const el = entry.target;
      if (entry.isIntersecting) {
        el.classList.add('fade-in');
        // phones: show once and keep it (see scroll-reveal.js)
        if (smallScreen.matches) fadeObserver.unobserve(el);
      } else if (entry.boundingClientRect.top >= window.innerHeight) {
        el.classList.remove('fade-in', 'from-above');
      } else if (entry.boundingClientRect.bottom <= 0) {
        el.classList.remove('fade-in');
        el.classList.add('from-above');
      }
    });
  }, { threshold: 0 });

  window.addEventListener('load', () => {
    // (the contact illustration is timed by scroll-reveal.js, after its blue band)
    document.querySelectorAll('.fade-target:not(.contact-Img)').forEach(el => fadeObserver.observe(el));
  });

  /* ── ShowReels video popup (YouTube embeds) ── */
  const videoModal = document.getElementById('videoModal');
  const videoPlayer = document.getElementById('videoModalPlayer');
  const videoTriggers = document.querySelectorAll('.showreel-card--trigger');
  const videoClose = videoModal ? videoModal.querySelector('.video-modal__close') : null;
  const videoBackdrop = videoModal ? videoModal.querySelector('.video-modal__backdrop') : null;
  const videoContent = videoModal ? videoModal.querySelector('.video-modal__content') : null;
  const hasGSAP = () => typeof window.gsap !== 'undefined';

  let isClosingModal = false;

  function openVideoModal(youtubeId) {
    isClosingModal = false;
    videoPlayer.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`;
    videoModal.classList.add('is-open');

    if (hasGSAP() && videoContent && videoBackdrop) {
      gsap.killTweensOf([videoContent, videoBackdrop]);
      gsap.set(videoBackdrop, { opacity: 0 });
      gsap.set(videoContent, { opacity: 0, scale: 0.8, y: 60, rotateX: -8 });
      gsap.to(videoBackdrop, { opacity: 1, duration: 0.35, ease: 'power2.out' });
      gsap.to(videoContent, { opacity: 1, scale: 1, y: 0, rotateX: 0, duration: 0.7, ease: 'back.out(1.6)' });
      setTimeout(() => {
        if (videoModal.classList.contains('is-open')) {
          gsap.set(videoBackdrop, { opacity: 1 });
          gsap.set(videoContent, { opacity: 1, scale: 1, y: 0, rotateX: 0 });
        }
      }, 800);
    }
  }

  function closeVideoModal() {
    if (isClosingModal || !videoModal.classList.contains('is-open')) return;
    isClosingModal = true;

    const finish = () => {
      if (!isClosingModal) return;
      isClosingModal = false;
      videoModal.classList.remove('is-open');
      videoPlayer.removeAttribute('src');
    };

    if (hasGSAP() && videoContent && videoBackdrop) {
      gsap.killTweensOf([videoContent, videoBackdrop]);
      gsap.to(videoContent, { opacity: 0, scale: 0.85, y: 30, duration: 0.28, ease: 'power2.in' });
      gsap.to(videoBackdrop, { opacity: 0, duration: 0.28, ease: 'power2.in', onComplete: finish });
      setTimeout(finish, 450);
    } else {
      finish();
    }
  }

  if (videoModal && videoPlayer) {
    videoTriggers.forEach(btn => {
      btn.addEventListener('click', () => openVideoModal(btn.getAttribute('data-youtube-id')));
    });
    if (videoClose) videoClose.addEventListener('click', closeVideoModal);
    if (videoBackdrop) videoBackdrop.addEventListener('click', closeVideoModal);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeVideoModal();
    });
  }

  /**
   * Bootstrap modal video players (case study / portfolio "watch video" modals):
   * clear the iframe src on close so playback stops, restore it on open.
   */
  document.querySelectorAll('.modal').forEach(modalEl => {
    const iframe = modalEl.querySelector('iframe');
    if (!iframe) return;
    // data-video-src (when present) is preferred over a plain src: pages that set it
    // ship the iframe with NO src at all, so the video never loads/starts running
    // until its modal is actually opened, instead of every video on the page loading
    // at once on page load and only being paused after the fact here.
    const originalSrc = iframe.getAttribute('data-video-src') || iframe.getAttribute('src');
    if (!originalSrc) return;

    modalEl.addEventListener('hide.bs.modal', () => {
      iframe.setAttribute('src', '');
    });
    modalEl.addEventListener('show.bs.modal', () => {
      iframe.setAttribute('src', originalSrc);
    });
  });

  /**
   * Blog article title on one line on small phones (425px and below). Each post's
   * title is a different length, so a single CSS size can't fit them all - this
   * shrinks each title just enough to fit its own width on one line, and puts the
   * stylesheet size back above 425px. Re-runs on resize/rotation and once web fonts
   * finish loading (a font swap changes the text width).
   */
  const blogTitles = document.querySelectorAll('#blogsspage .blogsspageIntro h2');
  if (blogTitles.length) {
    const smallPhones = window.matchMedia('(max-width: 425.98px)');
    const fitBlogTitles = () => {
      blogTitles.forEach(title => {
        title.style.fontSize = '';
        title.style.whiteSpace = '';
        if (!smallPhones.matches) return;
        title.style.whiteSpace = 'nowrap';
        const available = title.clientWidth;
        const needed = title.scrollWidth;
        if (needed > available) {
          const current = parseFloat(getComputedStyle(title).fontSize);
          title.style.fontSize = (current * available / needed * 0.98) + 'px';
        }
      });
    };
    fitBlogTitles();
    window.addEventListener('resize', fitBlogTitles);
    if (smallPhones.addEventListener) smallPhones.addEventListener('change', fitBlogTitles);
    // Watch each title's container too: it catches width changes that don't fire a
    // window resize (e.g. device emulation, scrollbar appearing).
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => requestAnimationFrame(fitBlogTitles));
      blogTitles.forEach(title => ro.observe(title.parentElement));
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBlogTitles);
  }



  /**
   * Below-the-fold looping videos (video[data-lazy-play]): nothing is
   * downloaded on page load; each one loads and plays as it comes near the
   * screen and pauses again when scrolled away (less work for phones).
   */
  const lazyVideos = function () {
    const vids = document.querySelectorAll('video[data-lazy-play]');
    if (!vids.length) return;
    const go = function (v) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(function () {}); };
    if (!('IntersectionObserver' in window)) { vids.forEach(function (v) { v.preload = 'auto'; go(v); }); return; }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        const v = e.target;
        if (e.isIntersecting) { if (v.preload !== 'auto') v.preload = 'auto'; go(v); }
        else if (!v.paused) v.pause();
      });
    }, { rootMargin: '300px 0px' });
    vids.forEach(function (v) { io.observe(v); });
  };
  if (document.readyState === 'complete') lazyVideos();
  else window.addEventListener('load', lazyVideos, { once: true });

  /**
   * img[data-defer-src] (the big "Our Progress" GIF layers): their file is
   * requested only after the page has loaded; width/height attributes keep
   * their space reserved meanwhile so nothing moves when they arrive.
   * (No ScrollTrigger.refresh() here or for lazy images: re-measuring while
   * the page is in use re-ran the reveal triggers' hide step and left
   * sections invisible on phones. Every lazy <img> carries width/height so
   * the layout never shifts in the first place.)
   */
  const deferImages = function () {
    document.querySelectorAll('img[data-defer-src]').forEach(function (img) {
      img.src = img.getAttribute('data-defer-src');
      img.removeAttribute('data-defer-src');
    });
  };
  if (document.readyState === 'complete') setTimeout(deferImages, 300);
  else window.addEventListener('load', function () { setTimeout(deferImages, 300); }, { once: true });

})();