(() => {
  const form = document.querySelector('#r1-enquiry');
  const topic = form.elements.subject;
  const item = form.elements.namedItem('item');
  const name = form.elements.name;
  const phone = form.elements.phone;
  const itemRow = document.querySelector('#r1-item-row');
  const result = form.querySelector('.r1-result');

  function markField(field, invalid) {
    if (invalid) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    document.getElementById(field.getAttribute('aria-describedby')).hidden = !invalid;
  }

  document.querySelectorAll('[data-r1-topic]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
      topic.value = link.dataset.r1Topic;
      item.value = link.dataset.r1Item;
      itemRow.hidden = false;
      result.hidden = true;
      markField(topic, false);
      requestAnimationFrame(() => topic.focus({preventScroll: true}));
    });
  });

  topic.addEventListener('change', () => {
    item.value = '';
    itemRow.hidden = true;
  });

  for (const field of [topic, name, phone]) {
    field.addEventListener('input', () => markField(field, false));
  }
  form.addEventListener('input', () => {
    result.hidden = true;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const digits = phone.value.replace(/\D/g, '');
    const check = [
      [topic, !topic.value],
      [name, !name.value.trim()],
      [phone, digits.length < 9 || digits.length > 15],
    ];
    for (const [field, invalid] of check) markField(field, invalid);
    const firstError = check.find(([, invalid]) => invalid);
    result.hidden = Boolean(firstError);
    if (firstError) firstError[0].focus();
  });
})();
