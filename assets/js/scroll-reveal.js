/**
 * Scroll-reveal animations (replaces AOS site-wide).
 * Reuses the existing data-aos / data-aos-delay markup already on the page,
 * but drives the reveal with GSAP + ScrollTrigger for a smoother, more
 * professional easing curve than AOS's own CSS transitions.
 */
(function () {
  function initScrollReveal() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    // Speed: elements start as soon as they enter the screen and reveal
    // quickly, so the motion keeps up with the visitor's scrolling.
    var START = 'top 95%';     // trigger point (was 'top 85%')
    var DELAY_SCALE = 0.35;    // data-aos-delay is shortened to this share
    var MAX_DELAY = 0.2;       // ...and never more than this (s)

    // Respect the visitor's OS-level "reduce motion" preference: skip all
    // scroll-triggered animation and just show everything in its final
    // state immediately.
    var prefersReducedMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      gsap.set('[data-aos], #Media_Production > .row > [class*="col-"], #Motion_Videos > .row > [class*="col-"]', {
        opacity: 1,
        clearProps: 'transform,clipPath'
      });
      return;
    }

    // Phones / small screens: every reveal plays ONCE and the element then
    // stays visible. Re-hiding sections as they leave the screen (and
    // replaying them on the way back) left whole sections blank while the
    // visitor was scrolling on a phone - a section passes the small screen
    // faster than its staggered reveal can finish, and any re-measure
    // (address bar showing/hiding, late images) could re-run the hide step.
    var ONCE = window.matchMedia('(max-width: 767.98px)').matches;

    // Portfolio grid thumbnails: each card starts fully invisible sitting
    // exactly on top of the card right before it, then slides out from
    // under it into its own slot - so it visually reads as "emerging from
    // beneath the previous card" rather than just fading in in place.
    // The reveal ORDER follows a snake/boustrophedon path: row 1 goes
    // left-to-right, drops a row, row 2 goes right-to-left, drops a row,
    // row 3 goes left-to-right again, and so on. Rows are detected by
    // actual rendered top position (not a fixed item count) because some
    // grids mix 3-column cards with full-width banner rows.
    // #SocialMedia_Posts is excluded here - it now runs as a static
    // curved half-cylinder layout (see portfolio-curve.js) instead of a
    // flat grid reveal.
    [
      '#Media_Production > .row > [class*="col-"]',
      '#Motion_Videos > .row > [class*="col-"]'
    ].forEach(function (selector) {
      const items = Array.from(document.querySelectorAll(selector));
      const naturalRects = items.map(function (el) {
        return el.getBoundingClientRect();
      });

      const rows = [];
      items.forEach(function (el, i) {
        const lastRow = rows[rows.length - 1];
        if (lastRow && Math.abs(naturalRects[lastRow[0]].top - naturalRects[i].top) < 5) {
          lastRow.push(i);
        } else {
          rows.push([i]);
        }
      });

      const gridItems = [];
      const gridRects = [];
      const gridIsBigCard = [];
      // Only multi-column rows alternate direction - a lone full-width
      // banner row is a pass-through and must NOT flip the parity, or
      // the next real multi-column row ends up going the same direction
      // as the previous one instead of reversing.
      let multiColRowCount = 0;
      rows.forEach(function (rowIndexes) {
        let reversed = false;
        if (rowIndexes.length > 1) {
          reversed = multiColRowCount % 2 === 1;
          multiColRowCount++;
        }
        const ordered = reversed ? rowIndexes.slice().reverse() : rowIndexes;
        ordered.forEach(function (idx) {
          gridItems.push(items[idx]);
          gridRects.push(naturalRects[idx]);
          // A row with only one item is a full-width banner card - it
          // gets its own left-to-right content reveal once it lands.
          gridIsBigCard.push(rowIndexes.length === 1);
        });
      });

      if (!gridItems.length) return;

      // Stack later cards UNDER earlier ones permanently, so a card that
      // overlaps its predecessor mid-animation renders behind it, not on
      // top of it.
      gridItems.forEach(function (el, i) {
        gsap.set(el, { position: 'relative', zIndex: gridItems.length - i });
      });

      gridItems.forEach(function (el, i) {
        const fromVars = { opacity: 0 };
        if (i > 0) {
          const prevRect = gridRects[i - 1];
          const rect = gridRects[i];
          fromVars.x = prevRect.left - rect.left;
          fromVars.y = prevRect.top - rect.top;
        }
        // Big/banner cards also reveal their own content left-to-right
        // once they land, on top of the slide-in.
        if (gridIsBigCard[i]) {
          fromVars.clipPath = 'inset(0 100% 0 0)';
        }
        gsap.set(el, fromVars);
      });

      // One shared timeline, triggered ONCE as the grid scrolls into
      // view and then played through in real time (not scrubbed to
      // scroll position). Cards appear "with the scroll" in the sense
      // that reaching the grid is what starts them, but once shown they
      // stay shown - scrolling back up does NOT reverse or hide them
      // again, since toggleActions here never reverses the timeline.
      // Using one timeline (instead of each card having its own
      // independent ScrollTrigger) still guarantees the snake sequence
      // can never bunch up or overlap.
      // Ease approximates cubic-bezier(0.22, 1, 0.36, 1) ("easeOutQuint") -
      // GSAP's built-in power4.out is the closest match without pulling in
      // the CustomEase plugin, giving a smooth, controlled, no-bounce
      // settle for each card's own slide-in.
      // A HOLD gap ("+=") is inserted between consecutive cards on
      // purpose: once a card lands, it needs to sit still, fully in
      // place, for a moment before the next one starts - giving the
      // visitor time to actually look at it and click through to its
      // campaign if they want, instead of the grid immediately pulling
      // their eye onward.
      const rowEl = items[0].parentElement;
      const STEP_DURATION = 0.45;
      const HOLD = 0.06;
      const EASE = 'power4.out';
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rowEl,
          start: START,
          toggleActions: 'play none none none'
        }
      });
      gridItems.forEach(function (el, i) {
        const toVars = { opacity: 1, duration: STEP_DURATION, ease: EASE };
        if (i > 0) {
          toVars.x = 0;
          toVars.y = 0;
        }
        // clip-path stays inline (not cleared yet) for big cards so the
        // reveal tween right after can animate from it.
        toVars.clearProps = 'transform';
        tl.to(el, toVars, i === 0 ? 0 : '+=' + HOLD);
        if (gridIsBigCard[i]) {
          tl.to(el, {
            clipPath: 'inset(0 0% 0 0)',
            duration: STEP_DURATION * 0.8,
            ease: EASE,
            clearProps: 'clipPath'
          });
        }
      });

      // Once every card has settled, keep the grid feeling alive: pulse
      // a random card with a soft hover-style lift every couple of
      // seconds, indefinitely - a gentle, continuous, non-repeating-
      // feeling ambient motion rather than a static finished grid.
      // Guarded to start only once - with scrub, onComplete can re-fire
      // if the visitor scrolls back and forth across the section's end.
      let ambientStarted = false;
      // Once every card has settled, replay the SAME tilt/lift look the
      // image gets on real mouse hover (tilt-3d.js: rotateX/rotateY +
      // scale3d) - but as an endless auto-cycling loop, so it's always
      // playing instead of waiting for the visitor's cursor. It targets
      // the .js-tilt <img> itself (not the card wrapper), matching
      // exactly what a real hover would move. Each card drifts to a
      // different random tilt angle with its own randomized duration/
      // delay, so the whole grid feels alive rather than moving in
      // lockstep.
      tl.eventCallback('onComplete', function () {
        if (ambientStarted) return;
        ambientStarted = true;
        gridItems.forEach(function (el) {
          const img = el.querySelector('.js-tilt') || el;
          const maxTilt = 6;
          gsap.set(img, { transformPerspective: 900, transformOrigin: 'center center' });
          gsap.to(img, {
            rotateX: (Math.random() - 0.5) * maxTilt * 2,
            rotateY: (Math.random() - 0.5) * maxTilt * 2,
            scale: 1.03,
            duration: 2.4 + Math.random() * 1.6,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            delay: Math.random() * 2
          });
        });
      });
    });

    // Vocera case-study intro card (the big blue "Vocera / by Stryker" panel):
    // everything INSIDE the card (heading, subheading, paragraph, then the
    // phone illustration) animates in - only the blue background box itself
    // stays static/immediately visible, never clipped or faded.
    (function () {
      var card = document.querySelector('#casepage .section3-title');
      if (!card) return;
      var textEls = [
        card.querySelector('h2'),
        card.querySelector('h5'),
        card.querySelector('p')
      ].filter(Boolean);
      // .vocera-device is a JS-positioned overlay sitting exactly over
      // .section3Img (see vocera-device.js) - animated together, with no
      // stagger between the two, so the overlay never appears detached from
      // the image it's dressing up.
      var deviceEls = [
        card.querySelector('.section3Img'),
        card.querySelector('.vocera-device')
      ].filter(Boolean);
      if (!textEls.length && !deviceEls.length) return;

      var allEls = textEls.concat(deviceEls);
      var tl = null;

      // Plays every time the card comes into view - scrolling down OR up -
      // and resets (instantly, no animation) once it's fully left the
      // screen in either direction, so the reveal is ready to replay next
      // time it's scrolled back into view. Matches the directional
      // hide/reveal pattern used for the generic [data-aos] elements below.
      var hide = function (fromAbove) {
        if (tl) tl.kill();
        gsap.set(allEls, { opacity: 0, y: fromAbove ? -30 : 30 });
      };
      var reveal = function () {
        if (tl) tl.kill();
        tl = gsap.timeline();
        if (textEls.length) {
          tl.to(textEls, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
            stagger: 0.15,
            clearProps: 'transform'
          });
        }
        if (deviceEls.length) {
          tl.to(deviceEls, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
            clearProps: 'transform'
          }, textEls.length ? '-=0.5' : 0);
        }
      };

      hide(false);
      ScrollTrigger.create({
        trigger: card,
        start: 'top bottom',
        end: 'bottom top',
        onEnter: reveal,
        onEnterBack: reveal,
        onLeave: function () { if (!ONCE) hide(true); },
        onLeaveBack: function () { if (!ONCE) hide(false); }
      });
    })();

    // Section titles with the highlighter (Our Approach, Services, Clients,
    // Our Team) are animated by highlight-titles.js every time they come
    // into view - keep the data-aos wrappers around them out of this
    // one-off reveal so they don't hide them.
    var TITLES = '.about .content, .services-titleBack, .clients-title, .teamabout-titleBack';
    var titleWrappers = new Set();
    document.querySelectorAll(TITLES).forEach(function (title) {
      var wrap = title.closest('[data-aos]');
      while (wrap) {
        titleWrappers.add(wrap);
        wrap = wrap.parentElement && wrap.parentElement.closest('[data-aos]');
      }
    });

    // Home "Services" cards: they come in in order, row by row - left to
    // right when scrolling down, right to left when scrolling back up (from
    // above) - each card rising/dropping in, then its icon popping, then its
    // title and text. Replays every time; resets only once fully off screen.
    var svcCards = Array.prototype.slice.call(document.querySelectorAll('#services .row.gy-4 > div'));
    var svcSet = new Set(svcCards);
    if (svcCards.length) {
      // position of each card within its row (rows found from layout)
      var rowInfo = new Map();
      var measureRows = function () {
        var rows = {};
        svcCards.forEach(function (c) {
          var key = Math.round(c.offsetTop / 10);
          (rows[key] = rows[key] || []).push(c);
        });
        Object.keys(rows).forEach(function (k) {
          var row = rows[k].sort(function (a, b) { return a.offsetLeft - b.offsetLeft; });
          row.forEach(function (c, i) { rowInfo.set(c, { i: i, n: row.length }); });
        });
      };
      measureRows();
      ScrollTrigger.addEventListener('refreshInit', measureRows);

      svcCards.forEach(function (card) {
        var art = card.querySelector('.sv-art') || card.querySelector('img');
        var texts = card.querySelectorAll('h3, p');
        var tl = null;
        var hide = function (fromAbove) {
          if (tl) tl.kill();
          var dir = fromAbove ? -1 : 1;
          gsap.set(card, { opacity: 0, y: 46 * dir, scale: .94 });
          gsap.set(art, { opacity: 0, scale: .55 });
          gsap.set(texts, { opacity: 0, y: 14 * dir });
        };
        var reveal = function (fromAbove) {
          if (tl) tl.kill();
          var info = rowInfo.get(card) || { i: 0, n: 1 };
          var order = fromAbove ? info.n - 1 - info.i : info.i;
          tl = gsap.timeline({ delay: order * .14 })
            .to(card, { opacity: 1, y: 0, scale: 1, duration: .6, ease: 'power3.out', clearProps: 'transform' })
            .to(art, { opacity: 1, scale: 1, duration: .55, ease: 'back.out(2.2)', clearProps: 'transform,opacity' }, '-=.38')
            .to(texts, { opacity: 1, y: 0, duration: .45, stagger: .09, ease: 'power2.out', clearProps: 'transform' }, '-=.4');
        };
        hide(false);
        // plays as the card comes properly into view...
        ScrollTrigger.create({
          trigger: card,
          start: 'top 92%',
          end: 'bottom 8%',
          onEnter: function () { reveal(false); },
          onEnterBack: function () { reveal(true); }
        });
        // ...and resets only once it is completely off screen
        ScrollTrigger.create({
          trigger: card,
          start: 'top bottom',
          end: 'bottom top',
          onLeave: function () { if (!ONCE) hide(true); },
          onLeaveBack: function () { if (!ONCE) hide(false); }
        });
      });
    }

    // Two triggers per element: it plays as it comes properly into view
    // (from below, or from above when scrolling back up) and resets only
    // once it is completely off screen.
    var dirTriggers = function (el, reveal, hide) {
      hide(false);
      ScrollTrigger.create({
        trigger: el, start: 'top 92%', end: 'bottom 8%',
        onEnter: function () { reveal(false); },
        onEnterBack: function () { reveal(true); }
      });
      ScrollTrigger.create({
        trigger: el, start: 'top bottom', end: 'bottom top',
        onLeave: function () { if (!ONCE) hide(true); },
        onLeaveBack: function () { if (!ONCE) hide(false); }
      });
    };

    // Contact block: the whole section - blue band, title and details - rises
    // in as one piece (drops in from above when scrolling back up), then the
    // girl comes in once it is in place.
    var contact = document.querySelector('#contact');
    var ctItems = contact ? Array.prototype.slice.call(contact.querySelectorAll('.contactInfo .info-item')) : [];
    var ctTitle = contact ? contact.querySelector('.contact-title') : null;
    var ctSet = new Set(ctItems);   // these move with the section, not on their own
    if (ctTitle) ctSet.add(ctTitle);
    if (contact) {
      var ctTw = null, ctGirlTimer = null;
      // the illustration column (CSS: .contact .contact-Img.fade-target)
      var ctGirl = contact.querySelector('.contact-Img.fade-target');
      // once the section has come in it stays put - it no longer hides
      // again when scrolled away (it used to disappear on scroll)
      var ctShown = false;
      dirTriggers(contact, function () {
        ctShown = true;
        if (ctTw) ctTw.kill();
        ctTw = gsap.to(contact, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', clearProps: 'transform' });
        clearTimeout(ctGirlTimer);
        if (ctGirl) ctGirlTimer = setTimeout(function () { ctGirl.classList.add('fade-in'); }, 600);
      }, function (fromAbove) {
        if (ctShown) return;
        if (ctTw) ctTw.kill();
        clearTimeout(ctGirlTimer);
        if (ctGirl) {
          ctGirl.classList.remove('fade-in');
          ctGirl.classList.toggle('from-above', fromAbove);
        }
        gsap.set(contact, { opacity: 0, y: fromAbove ? -80 : 80 });
      });
    }

    // Footer (not the case study page, which has its own): the links come in
    // one after another, then the logo pops in with a little turn.
    var footTop = document.querySelector('body:not(#casepage) #footer .footer-top');
    var ftLinks = footTop ? Array.prototype.slice.call(footTop.querySelectorAll('.footer-links li')) : [];
    var ftLogo = footTop ? footTop.querySelector('img') : null;
    if (footTop && ftLinks.length) {
      var ftTl = null;
      dirTriggers(footTop, function (fromAbove) {
        if (ftTl) ftTl.kill();
        var list = fromAbove ? ftLinks.slice().reverse() : ftLinks;
        ftTl = gsap.timeline()
          .to(list, { opacity: 1, y: 0, duration: .45, stagger: .07, ease: 'power3.out', clearProps: 'transform' }, 0);
        if (ftLogo) ftTl.to(ftLogo, { opacity: 1, scale: 1, rotate: 0, duration: .6, ease: 'back.out(2)', clearProps: 'transform' }, .15);
      }, function (fromAbove) {
        if (ftTl) ftTl.kill();
        gsap.set(ftLinks, { opacity: 0, y: fromAbove ? -24 : 24 });
        if (ftLogo) gsap.set(ftLogo, { opacity: 0, scale: .6, rotate: -18 });
      });
    }

    document.querySelectorAll('[data-aos]').forEach(function (el) {
      if (titleWrappers.has(el) || svcSet.has(el) || ctSet.has(el)) return;
      // the contact block's illustration has its own smooth rise
      // (.contact-Img.fade-rise); moving the whole block too doubled it up
      if (el.matches('#contact > .container')) return;
      // the "Contact Us" title sits right under the top of its blue band:
      // fade it in place, so its loop never slides out of the band
      const type = el.matches('.contact-title') ? 'fade' : el.getAttribute('data-aos');
      const delayAttr = el.getAttribute('data-aos-delay');
      const delay = delayAttr ? Math.min(MAX_DELAY, parseInt(delayAttr, 10) / 1000 * DELAY_SCALE) : 0;

      // Team photo cards get a clip-path "wipe" reveal instead of the
      // default fade-up, for a more premium entrance.
      const isTeam = el.matches('#teamabout .col-3');
      const hiddenVars = isTeam
        ? { clipPath: 'inset(0 100% 0 0)', opacity: 0 }
        : (type === 'fade-up' ? { opacity: 0, y: 44 } : { opacity: 0 });
      const shownVars = isTeam
        ? { clipPath: 'inset(0 0% 0 0)', opacity: 1, duration: 0.7, ease: 'power2.out', clearProps: 'clipPath' }
        // clearProps: once settled, drop the inline transform so the element
        // stops being promoted to its own GPU layer - leaving it on forever
        // causes a faint compositing "seam" around rounded/clipped cards
        : { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', clearProps: 'transform' };
      shownVars.delay = delay;

      // Plays every time the element comes into view - scrolling down OR
      // up - from the side it is entering: from below when scrolling down,
      // from above when scrolling up (so nothing jumps against the scroll).
      // It only resets once it is completely off screen.
      let tween = null;
      const hide = function (fromAbove) {
        if (tween) tween.kill();
        const v = Object.assign({}, hiddenVars);
        if (v.y) v.y = fromAbove ? -Math.abs(v.y) : Math.abs(v.y);
        gsap.set(el, v);
      };
      const reveal = function () {
        tween = gsap.to(el, shownVars);
      };
      hide(false);
      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onEnter: reveal,
        onEnterBack: reveal,
        onLeave: function () { if (!ONCE) hide(true); },
        onLeaveBack: function () { if (!ONCE) hide(false); }
      });
    });
  }

  // Safety net (phones): once scrolling stops, anything that is on screen
  // but still invisible and not animating is shown, so a missed trigger can
  // never leave a blank section.
  function revealStragglers() {
    if (typeof gsap === 'undefined') return;
    var vh = window.innerHeight;
    document.querySelectorAll('[data-aos], #services .row.gy-4 > div, #services .row.gy-4 > div .sv-art, #services .row.gy-4 > div img, #services .row.gy-4 > div h3, #services .row.gy-4 > div p, #contact, #footer .footer-links li').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (!r.height || r.bottom < 0 || r.top > vh) return;
      if (gsap.isTweening(el)) return;
      if (parseFloat(getComputedStyle(el).opacity) > 0.05) return;
      gsap.to(el, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform,clipPath' });
    });
    document.querySelectorAll('.fade-target:not(.fade-in)').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.height && r.bottom > 0 && r.top < vh) el.classList.add('fade-in');
    });
  }
  window.addEventListener('load', function () {
    if (!window.matchMedia('(max-width: 767.98px)').matches) return;
    var t = null;
    window.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(revealStragglers, 450);
    }, { passive: true });
    setTimeout(revealStragglers, 1500);
  });

  window.addEventListener('load', initScrollReveal);
})();
