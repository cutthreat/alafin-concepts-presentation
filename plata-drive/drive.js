(() => {
  const modal = document.querySelector('#apply');
  const form = modal.querySelector('form');
  const item = form.querySelector('#drive-lease-item');
  const listing = form.querySelector('#drive-lease-listing');
  const optional = form.querySelector('[data-item-optional]');
  const next = modal.querySelector('.n-live');
  const initialHref = next.href;
  const routes = {
    general: { model:'', href:initialHref, label:'Подать заявку на alafin.uz' },
    seller: {
      model:'',
      href:'https://alafin.uz/object/cars/passenger/lizing-avtomobilya-po-zaprosu/',
      label:'Открыть программу на alafin.uz'
    },
    onix: {
      model:'Chevrolet ONIX TURBO AT REDLINE AT',
      href:'https://alafin.uz/object/cars/passenger/chevrolet-onix-turbo-at-redline-at-/',
      label:'Открыть карточку на alafin.uz'
    }
  };

  const drafts = new Map();
  let current = 'general';
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open="apply"]');
    if (!trigger) return;
    drafts.set(current, { model:item.value, link:listing.value });
    const key = trigger.dataset.driveCase || 'general';
    const route = routes[key];
    const saved = drafts.get(key);
    item.value = route.model || saved?.model || '';
    item.readOnly = Boolean(route.model);
    item.required = key === 'seller';
    optional.hidden = key !== 'general';
    listing.value = saved?.link || '';
    listing.disabled = Boolean(route.model);
    listing.closest('.drive-listing').hidden = Boolean(route.model);
    next.href = route.href;
    next.firstChild.textContent = route.label + ' ';
    current = key;
    for (const field of form.querySelectorAll('[aria-invalid]')) {
      field.removeAttribute('aria-invalid');
      const error = document.getElementById(field.getAttribute('aria-describedby'));
      if (error) error.hidden = true;
    }
    form.querySelector('.lease-result').hidden = true;
  }, true);

  const product = document.querySelector('#onix-redline');
  const heroLink = document.querySelector('a[href="#onix-redline"]');
  heroLink.addEventListener('click', event => {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      product.focus({preventScroll:true});
    }
  });
})();
