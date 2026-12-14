(() => {
  const catalog = document.querySelector('#catalog');
  const panels = [...catalog.querySelectorAll('.alfa-selection')];
  const tabs = [...catalog.querySelectorAll('.alfa-collection-nav a')];
  const defaults = panels[0].id;
  let selection = '';
  let draftKey = '';
  const drafts = new Map();
  const dialog = document.querySelector('#apply');
  const field = dialog.querySelector('#seller-item');
  const listing = dialog.querySelector('#seller-listing');
  const sourceText = dialog.querySelector('.alfa-form-context');

  function panelFor(id) {
    return panels.find(panel => panel.id === id);
  }

  function show(id, explicit = true) {
    const chosen = panelFor(id) || panels[0];
    selection = explicit ? chosen.id : '';
    for (const panel of panels) panel.hidden = panel !== chosen;
    for (const tab of tabs) {
      if (tab.hash === '#' + chosen.id) tab.setAttribute('aria-current', 'location');
      else tab.removeAttribute('aria-current');
    }
    const footer = document.querySelector('.alfa-context-apply');
    const context = selection ? chosen.dataset.subject : '';
    footer.dataset.subject = context;
    footer.querySelector('[data-action-text]').textContent = context ? chosen.dataset.action : 'Подать заявку';
    const quickActions = document.querySelectorAll('.mobile-dock [data-dialog=apply], .mainbar [data-dialog=apply]');
    for (const button of quickActions) button.dataset.subject = context;
    const tag = document.querySelector('.alfa-selected-context');
    tag.textContent = context ? 'Выбрано: ' + chosen.dataset.short : '';
    tag.hidden = !context;
  }

  function fromAddress() {
    const id = location.hash.slice(1);
    if (panelFor(id)) show(id);
    else if (!id || id === 'banner' || id === 'top') show(defaults, false);
  }

  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[data-collection]');
    if (anchor && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      const target = panelFor(anchor.hash.slice(1));
      if (target) {
        show(target.id);
        target.querySelector('h3').focus({preventScroll:true});
      }
    }

    const trigger = event.target.closest('[data-dialog="apply"]');
    if (!trigger) return;
    const subject = trigger.dataset.subject || '';
    const offer = trigger.dataset.offer || '';
    const key = JSON.stringify([subject, offer]);
    if (draftKey && draftKey !== key) {
      drafts.set(draftKey, {item: field.value, link: listing.value});
    }
    if (draftKey !== key) {
      const draft = drafts.get(key);
      field.value = draft ? draft.item : offer;
      listing.value = draft ? draft.link : '';
      draftKey = key;
    }
    field.placeholder = subject ? 'Например, интересующая модель' : 'Укажите тип имущества или модель';
    sourceText.textContent = subject;
    sourceText.hidden = !subject;
    for (const input of dialog.querySelectorAll('[aria-invalid]')) {
      input.removeAttribute('aria-invalid');
      const error = document.getElementById(input.getAttribute('aria-describedby'));
      if (error) error.hidden = true;
    }
    dialog.querySelector('.lease-result').hidden = true;
  }, true);

  const form = dialog.querySelector('form');
  form.addEventListener('submit', event => event.preventDefault());
  show(defaults, false);
  fromAddress();
  window.addEventListener('hashchange', fromAddress);
})();
