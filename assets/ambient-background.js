(function () {
  const layers = [
    { element: document.querySelector('.mjd-ambient-depth-far'), distance: -5 },
    { element: document.querySelector('.mjd-ambient-depth-near'), distance: 14 },
  ];

  if (layers.some(({ element }) => !element) || !window.matchMedia) return;

  const desktopMotion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let frame = null;
  let pointerX = 0;
  let pointerY = 0;

  function applyOffset() {
    frame = null;
    for (const { element, distance } of layers) {
      element.style.setProperty('--mjd-ambient-x', `${pointerX * distance}px`);
      element.style.setProperty('--mjd-ambient-y', `${pointerY * distance * 0.7}px`);
    }
  }

  function trackPointer(event) {
    if (event.pointerType !== 'mouse') return;
    pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerY = (event.clientY / window.innerHeight) * 2 - 1;
    if (frame === null) frame = window.requestAnimationFrame(applyOffset);
  }

  function resetOffset() {
    if (frame !== null) window.cancelAnimationFrame(frame);
    pointerX = 0;
    pointerY = 0;
    applyOffset();
  }

  function syncMotionPreference() {
    if (desktopMotion.matches) {
      window.addEventListener('pointermove', trackPointer, { passive: true });
      document.documentElement.addEventListener('pointerleave', resetOffset);
      window.addEventListener('blur', resetOffset);
    } else {
      window.removeEventListener('pointermove', trackPointer);
      document.documentElement.removeEventListener('pointerleave', resetOffset);
      window.removeEventListener('blur', resetOffset);
      resetOffset();
    }
  }

  desktopMotion.addEventListener('change', syncMotionPreference);
  syncMotionPreference();
})();
