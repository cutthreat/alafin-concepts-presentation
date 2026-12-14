(() => {
  const header = document.querySelector('.site-header, .n-head');
  if (header) {
    const setAnchorOffset = () => {
      const top = Number.parseFloat(getComputedStyle(header).top) || 0;
      const height = header.getBoundingClientRect().height + Math.min(0, top);
      document.documentElement.style.setProperty('--al-anchor', Math.ceil(height + 16) + 'px');
    };
    new ResizeObserver(setAnchorOffset).observe(header);
    setAnchorOffset();
  }

  const footerGroups = [...document.querySelectorAll('.footer-group details')];
  if (footerGroups.length) {
    const narrow = matchMedia('(max-width: 620px)');
    const setFooterMode = () => {
      for (const group of footerGroups) group.open = !narrow.matches;
    };
    narrow.addEventListener('change', setFooterMode);
    setFooterMode();
  }

  const dialog = document.querySelector('#apply');
  const contextData = document.querySelector('#lease-context-data');
  if (!dialog || !contextData) return;

  const contexts = JSON.parse(contextData.textContent);
  const form = dialog.querySelector('form');
  const asset = form.elements.namedItem('asset');
  const listing = form.elements.namedItem('listing');
  const contextLabel = dialog.querySelector('.lease-context');
  const contextValue = contextLabel.querySelector('strong');
  const change = contextLabel.querySelector('button');
  const siteLink = dialog.querySelector('.lease-site-link');
  const result = dialog.querySelector('.lease-result');
  const drafts = new Map();
  let selected = 'general';
  let current = 'general';

  function chooseFromHash() {
    const key = Object.keys(contexts).find(key => contexts[key].hash === location.hash);
    if (key) selected = key;
    else if (!location.hash || location.hash === '#banner' || location.hash === '#top') selected = 'general';
  }

  function clearError(field) {
    field.removeAttribute('aria-invalid');
    const message = document.getElementById(field.getAttribute('aria-describedby'));
    if (message) message.hidden = true;
  }

  function configure(key, inheritedDraft) {
    const data = contexts[key];
    if (!data) return;
    if (key !== current) {
      drafts.set(current, { item: asset.value, url: listing.value });
      const draft = inheritedDraft || drafts.get(key);
      asset.value = data.item || draft?.item || '';
      listing.value = draft?.url || '';
    }

    current = key;
    asset.readOnly = Boolean(data.item);
    asset.placeholder = data.placeholder || 'Тип имущества или модель';
    listing.closest('div').hidden = Boolean(data.item);
    listing.disabled = Boolean(data.item);
    contextValue.textContent = data.label || '';
    contextLabel.hidden = !data.label;
    siteLink.href = data.href;
    siteLink.querySelector('span').textContent = data.linkLabel;
    asset.setCustomValidity('');
    form.elements.namedItem('phone').setCustomValidity('');
    for (const field of form.querySelectorAll('[aria-invalid]')) clearError(field);
    result.hidden = true;
  }

  document.addEventListener('alafin-category', event => { if (contexts[event.detail]) selected = event.detail; });
  chooseFromHash();
  window.addEventListener('hashchange', chooseFromHash);
  document.addEventListener('click', (event) => {
    if (event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
    const control = event.target.closest('a[data-lease-select]');
    if (control && contexts[control.dataset.leaseSelect]) {
      selected = control.dataset.leaseSelect;
      const title = control.dataset.leaseLanding && document.getElementById(control.dataset.leaseLanding);
      if (title) {
        event.preventDefault();
        if (location.hash !== control.hash) {
          try {
            history.pushState(null, '', control.hash);
          } catch (error) {
            if (location.protocol !== 'file:' || error.name !== 'SecurityError') throw error;
            location.hash = control.hash;
          }
        }
        title.focus({preventScroll: true});
        title.scrollIntoView({block: 'start'});
      }
    }

    const trigger = event.target.closest('[data-dialog="apply"], [data-open="apply"]');
    if (!trigger) return;
    const key = trigger.dataset.leaseMode;
    if (key && key !== 'inherit') {
      selected = contexts[key] ? key : 'general';
      configure(selected);
    } else {
      configure(selected);
    }
  }, true);

  change.addEventListener('click', () => {
    const keepProgram = contexts[current].requireItem;
    const editable = keepProgram && contexts.seller ? 'seller' : 'general';
    if (editable === current) {
      asset.focus();
      return;
    }
    selected = editable;
    configure(editable, { item: asset.value, url: listing.value });
    asset.focus();
    asset.select();
  });

  form.addEventListener('input', (event) => {
    if (event.target === asset || event.target === listing) {
      asset.setCustomValidity('');
      clearError(asset);
      clearError(listing);
    } else {
      if (event.target.type === 'tel') event.target.setCustomValidity('');
      clearError(event.target);
    }
    result.hidden = true;
  });

  form.addEventListener('submit', () => {
    const needsAsset = contexts[current].requireItem && !asset.value.trim() && !listing.value.trim();
    asset.setCustomValidity(needsAsset ? 'Укажите модель или ссылку на предложение продавца.' : '');
    const phone = form.elements.namedItem('phone');
    const digits = phone.value.replace(/\D/g, '');
    phone.setCustomValidity(digits.length >= 9 && digits.length <= 15 ? '' : 'Введите номер с кодом страны.');
  }, true);
})();
