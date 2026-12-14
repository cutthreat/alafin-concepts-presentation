(() => {
  const modal = document.querySelector('#apply');
  const form = modal.querySelector('form');
  const fields = form.querySelector('.advance-form-program');
  const make = fields.querySelector('#advance-make');
  const listing = fields.querySelector('#advance-listing');
  const live = modal.querySelector('.advance-live');
  const heroLink = document.querySelector('a[href="#auto-request"]');

  function clearField(field) {
    field.removeAttribute('aria-invalid');
    document.getElementById(field.getAttribute('aria-describedby')).hidden = true;
  }

  document.addEventListener('click', event => {
    const action = event.target.closest('[data-dialog="apply"]');
    if (!action) return;

    const program = action.hasAttribute('data-advance-program');
    fields.hidden = !program;
    live.hidden = !program;
    for (const field of [make,listing]) {
      field.disabled = !program;
      clearField(field);
    }
    make.setCustomValidity('');
    form.querySelector('.lease-result').hidden = true;
  }, true);

  form.addEventListener('input', event => {
    if (event.target === make || event.target === listing) {
      make.setCustomValidity('');
      clearField(make);
      clearField(listing);
    }
    form.querySelector('.lease-result').hidden = true;
  });

  form.addEventListener('submit', () => {
    const missing = !fields.hidden && !make.value.trim() && !listing.value.trim();
    make.setCustomValidity(missing ? 'Укажите автомобиль или добавьте ссылку продавца.' : '');
  }, true);

  heroLink.addEventListener('click', event => {
    if (!event.altKey && !event.ctrlKey && !event.shiftKey && !event.metaKey) {
      document.querySelector('#auto-request').focus({preventScroll:true});
    }
  });
})();
