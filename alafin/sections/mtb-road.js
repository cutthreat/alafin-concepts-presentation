(() => {
  const road = document.querySelector('.transport-route');
  if (!road) return;

  const mobile = matchMedia('(max-width: 800px)');
  const panels = [...road.querySelectorAll('.road-stops > li')];
  const markers = [...road.querySelectorAll('.road-step-button')];
  const previous = road.querySelector('.road-previous');
  const next = road.querySelector('.road-next');
  const status = road.querySelector('.road-status');
  let active = -1;

  function choose(index, announce = true) {
    if (!panels[index] || index === active) return;

    const restoreFocus = panels[active]?.contains(document.activeElement);
    active = index;
    panels.forEach((panel, i) => panel.toggleAttribute('data-road-current', i === active));
    markers.forEach((marker, i) => {
      if (i === active) marker.setAttribute('aria-current', 'step');
      else marker.removeAttribute('aria-current');
    });
    previous.setAttribute('aria-disabled', String(active === 0));
    next.setAttribute('aria-disabled', String(active === panels.length - 1));

    if (announce) {
      const heading = panels[active].querySelector('h3').textContent;
      status.textContent = `Шаг ${active + 1} из ${panels.length}. ${heading}`;
    } else {
      status.textContent = '';
    }
    if (restoreFocus) markers[active].focus({ preventScroll: true });
  }

  markers.forEach((marker, i) => marker.addEventListener('click', () => choose(i, false)));
  previous.addEventListener('click', () => choose(active - 1));
  next.addEventListener('click', () => choose(active + 1));

  road.addEventListener('keydown', event => {
    if (!mobile.matches || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: panels.length - 1 }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    const fromMarker = markers.includes(event.target);
    choose(index, !fromMarker);
    if (fromMarker) markers[active].focus({ preventScroll: true });
  });

  let start = null;
  let suppressClickUntil = 0;
  road.addEventListener('pointerdown', event => {
    suppressClickUntil = 0;
    start = mobile.matches && event.isPrimary && event.pointerType === 'touch' ? event : null;
  });
  road.addEventListener('pointercancel', () => { start = null; });
  road.addEventListener('pointerup', event => {
    if (!start || event.pointerId !== start.pointerId) return;
    const dx = start.clientX - event.clientX;
    const dy = start.clientY - event.clientY;
    start = null;
    if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    suppressClickUntil = performance.now() + 450;
    choose(active + Math.sign(dx));
  });
  road.addEventListener('click', event => {
    if (!event.detail || performance.now() >= suppressClickUntil) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  choose(0, false);
  road.setAttribute('data-road-slider', '');
})();
