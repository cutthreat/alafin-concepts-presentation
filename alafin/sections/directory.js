(() => {
  const section = document.querySelector('[data-provider-search]');
  if (!section) return;

  const query = section.querySelector('input[type="search"]');
  const rows = [...section.querySelectorAll('.r1-index-list li')];
  const status = section.querySelector('.r1-index-count');
  const clear = section.querySelector('[data-clear-provider]');
  const more = section.querySelector('[data-provider-more]');
  const empty = section.querySelector('.r1-index-empty');
  const batch = 6;
  let visible = batch;

  function normalized(text) {
    return text.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  function render() {
    const needle = normalized(query.value);
    const matches = rows.filter(row => normalized(row.textContent).includes(needle));
    rows.forEach(row => { row.hidden = true; });
    matches.slice(0, visible).forEach(row => { row.hidden = false; });
    empty.hidden = matches.length > 0;
    more.hidden = matches.length <= visible;
    clear.hidden = !query.value;
    status.textContent = matches.length
      ? 'Показано ' + Math.min(visible, matches.length) + ' из ' + matches.length
      : 'Нет совпадений';
    return matches;
  }

  query.addEventListener('input', () => {
    visible = batch;
    render();
  });
  clear.addEventListener('click', () => {
    query.value = '';
    visible = batch;
    render();
    query.focus();
  });
  more.addEventListener('click', () => {
    const firstNewIndex = visible;
    visible += batch;
    const matches = render();
    matches[firstNewIndex]?.querySelector('a')?.focus();
  });
  render();
})();
