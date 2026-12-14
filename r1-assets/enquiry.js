(() => {
  const form = document.querySelector('#r1-enquiry');
  const topic = form.elements.namedItem('subject');
  const item = form.elements.namedItem('item');
  const name = form.elements.namedItem('name');
  const phone = form.elements.namedItem('phone');
  const question = form.elements.namedItem('question');
  const itemRow = document.querySelector('#r1-item-row');
  const result = form.querySelector('.r1-result');
  const title = form.querySelector('h2');

  function markField(field, invalid) {
    if (invalid) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    document.getElementById(field.getAttribute('aria-describedby')).hidden = !invalid;
  }

  function focusForm(focusTarget) {
    focusTarget.focus({ preventScroll: true });
    title.scrollIntoView({ block: 'start' });
    result.hidden = true;
  }

  function openQuestion() {
    question.closest('details').open = true;
    focusForm(title);
  }

  document.addEventListener('click', (event) => {
    const control = event.target.closest('[data-r1-topic], [data-r1-open]');
    if (!control || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
    event.preventDefault();
    if (control.dataset.r1Topic) {
      topic.value = control.dataset.r1Topic;
      item.value = control.dataset.r1Item || '';
      itemRow.hidden = !item.value;
      markField(topic, false);
      focusForm(title);
    } else if (control.dataset.r1Open === 'question') {
      openQuestion();
    } else {
      focusForm(title);
    }
  });

  topic.addEventListener('change', () => {
    item.value = '';
    itemRow.hidden = true;
  });

  for (const field of [topic, name, phone]) {
    field.addEventListener('input', () => markField(field, false));
  }

  form.addEventListener('input', () => { result.hidden = true; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const digits = phone.value.replace(/\D/g, '');
    const errors = [
      [topic, !topic.value],
      [name, !name.value.trim()],
      [phone, digits.length < 9 || digits.length > 15],
    ];
    for (const [field, invalid] of errors) markField(field, invalid);
    const firstError = errors.find(([, invalid]) => invalid);
    result.hidden = Boolean(firstError);
    if (firstError) firstError[0].focus();
  });
})();
