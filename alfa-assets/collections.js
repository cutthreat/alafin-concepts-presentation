(() => {
  const catalog = document.querySelector('#catalog');
  const header = catalog.querySelector('.section-head');
  const panels = [...catalog.querySelectorAll('.alfa-selection')];
  const tabs = [...catalog.querySelectorAll('.alfa-collection-nav a')];
  const footer = document.querySelector('.alfa-context-apply');
  const tag = document.querySelector('.alfa-selected-context');
  const fallback = panels[0];
  let lastPanel = null;

  function choose(panel) {
    const target = panel || fallback;
    for (const item of panels) item.hidden = item !== target;
    for (const tab of tabs) {
      if (tab.hash === '#' + target.id) tab.setAttribute('aria-current', 'location');
      else tab.removeAttribute('aria-current');
    }

    if (lastPanel !== panel) {
      document.dispatchEvent(new CustomEvent('alafin-category', {
        detail: panel?.dataset.key || 'general'
      }));
    }
    lastPanel = panel;
    footer.dataset.leaseMode = panel?.dataset.key || 'general';
    footer.querySelector('[data-action-text]').textContent = panel?.dataset.action || 'Подать заявку';
    tag.textContent = panel ? 'Выбрано: ' + panel.dataset.short : '';
    tag.hidden = !panel;
  }

  function currentPanel(hash) {
    return panels.find(panel => '#' + panel.id === hash);
  }

  function goToCatalog(panel, moveFocus) {
    choose(panel);
    if (moveFocus) panel.querySelector('h3').focus({ preventScroll: true });
    header.scrollIntoView({ block: 'start' });
  }

  function restoreLocation() {
    const panel = currentPanel(location.hash);
    if (panel) goToCatalog(panel, false);
    else if (!location.hash || location.hash === '#banner' || location.hash === '#top') choose(null);
  }

  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[data-collection]');
    if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const panel = currentPanel(anchor.hash);
    if (!panel) return;
    event.preventDefault();
    if (location.hash !== anchor.hash) {
      try {
        history.pushState(null, '', anchor.hash);
      } catch (error) {
        if (location.protocol !== 'file:' || error.name !== 'SecurityError') throw error;
        location.hash = anchor.hash;
      }
    }
    goToCatalog(panel, true);
  });

  choose(null);
  if (currentPanel(location.hash)) requestAnimationFrame(restoreLocation);
  window.addEventListener('hashchange', restoreLocation);
})();
