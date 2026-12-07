(function () {
  const main = document.querySelector('main');
  const hero = document.getElementById('hero-visual-stage');
  if (!main || !hero || !window.matchMedia) return;

  const lightSurfaces = document.querySelectorAll('main > section, body > footer, #about > .luxury-card, #service-carousel, #portfolio-carousel, #find-your-fit > .luxury-card, #contact > .luxury-card, #stay-connected > .luxury-card');
  if ('IntersectionObserver' in window) {
    const visibleThreshold = .01;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) target.dataset.mjdLight = intersectionRatio >= visibleThreshold ? 'playing' : 'paused';
    }, { threshold: visibleThreshold });
    for (const surface of lightSurfaces) {
      surface.dataset.mjdLight = 'paused';
      observer.observe(surface);
    }
  } else {
    for (const surface of lightSurfaces) surface.dataset.mjdLight = 'playing';
  }

  const cardSelector = '.luxury-card, .bevel-photo-frame, .hero-float-card-3d, .inner-box-gold-3d, .inner-subbox-gold-3d';
  const cards = main.querySelectorAll(cardSelector);
  const layers = [...hero.querySelectorAll('[data-parallax]')].map((element) => ({
    element,
    depth: Number(element.dataset.parallax),
    scrollFactor: Number(element.dataset.scrollParallax || 0),
  }));
  const desktop = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  for (const card of cards) card.dataset.mjdTilt = '';

  let pointer;
  let frame;
  let activeCard;
  let cardBounds;
  let heroActive = false;
  let lastScroll = -1;

  function relativePosition(pointer, rect) {
    return {
      x: Math.max(-1, Math.min(1, (pointer.clientX - rect.left) / rect.width * 2 - 1)),
      y: Math.max(-1, Math.min(1, (pointer.clientY - rect.top) / rect.height * 2 - 1)),
    };
  }

  function clearCard() {
    if (!activeCard) return;
    delete activeCard.dataset.mjdEngaged;
    activeCard.style.removeProperty('--mjd-pitch');
    activeCard.style.removeProperty('--mjd-yaw');
    activeCard = undefined;
    cardBounds = undefined;
  }

  function clearHeroPointer() {
    if (!heroActive) return;
    for (const { element } of layers) {
      element.style.removeProperty('--mjd-motion-x');
      element.style.removeProperty('--mjd-motion-y');
    }
    heroActive = false;
  }

  function render() {
    frame = undefined;
    if (!desktop.matches) return;
    const target = pointer?.target;
    const card = target?.closest('.hero-float-card-3d') || target?.closest(cardSelector);
    const nextCard = card?.closest('#contact')?.matches(':focus-within') ? undefined : card;
    const nextBounds = nextCard && (nextCard === activeCard ? cardBounds : nextCard.getBoundingClientRect());
    const heroBounds = target && hero.contains(target) ? hero.getBoundingClientRect() : undefined;
    const scroll = Math.max(0, Math.min(window.scrollY, 240));

    if (nextCard !== activeCard) clearCard();
    if (nextBounds?.width && nextBounds.height) {
      const { x, y } = relativePosition(pointer, nextBounds);
      const strength = nextBounds.width > 680 ? 1.3 : 3.2;
      if (nextCard !== activeCard) nextCard.dataset.mjdEngaged = '';
      activeCard = nextCard;
      cardBounds = nextBounds;
      activeCard.style.setProperty('--mjd-pitch', `${(-y * strength).toFixed(2)}deg`);
      activeCard.style.setProperty('--mjd-yaw', `${(x * strength).toFixed(2)}deg`);
    }

    if (heroBounds?.width && heroBounds.height) {
      const { x, y } = relativePosition(pointer, heroBounds);
      for (const { element, depth } of layers) {
        element.style.setProperty('--mjd-motion-x', `${(x * depth * .55).toFixed(2)}px`);
        element.style.setProperty('--mjd-motion-y', `${(y * depth * .42).toFixed(2)}px`);
      }
      heroActive = true;
    } else {
      clearHeroPointer();
    }

    if (scroll !== lastScroll) {
      for (const { element, scrollFactor } of layers) {
        if (scrollFactor) element.style.setProperty('--mjd-scroll-y', `${(scroll * scrollFactor).toFixed(2)}px`);
      }
      lastScroll = scroll;
    }
  }

  function schedule() {
    if (frame === undefined) frame = window.requestAnimationFrame(render);
  }

  function trackPointer(event) {
    if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
    pointer = event;
    schedule();
  }

  function clearPointer() {
    pointer = undefined;
    schedule();
  }

  function syncPreference() {
    if (desktop.matches) {
      main.addEventListener('pointermove', trackPointer, { passive: true });
      main.addEventListener('pointerleave', clearPointer);
      main.addEventListener('focusin', clearPointer);
      window.addEventListener('blur', clearPointer);
      window.addEventListener('resize', clearPointer);
      window.addEventListener('scroll', clearPointer, { passive: true });
      schedule();
    } else {
      main.removeEventListener('pointermove', trackPointer);
      main.removeEventListener('pointerleave', clearPointer);
      main.removeEventListener('focusin', clearPointer);
      window.removeEventListener('blur', clearPointer);
      window.removeEventListener('resize', clearPointer);
      window.removeEventListener('scroll', clearPointer);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      frame = undefined;
      pointer = undefined;
      clearCard();
      clearHeroPointer();
      for (const { element } of layers) element.style.removeProperty('--mjd-scroll-y');
      lastScroll = -1;
    }
  }

  desktop.addEventListener('change', syncPreference);
  syncPreference();
})();
