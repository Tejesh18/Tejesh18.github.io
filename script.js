// Theme: follows the system unless the visitor picks one.
(function theme() {
  const root = document.documentElement;
  const btn = document.getElementById('theme');
  const meta = document.getElementById('theme-color');
  const isDark = () => root.dataset.theme
    ? root.dataset.theme === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches;
  const sync = () => meta.setAttribute('content', isDark() ? '#0f1115' : '#fbfbfa');
  sync();
  btn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  });
})();

// Hover tooltip on every bar: method, value, and what the chart measures.
(function tooltips() {
  const tip = document.getElementById('tip');
  const show = (row, x, y) => {
    const fig = row.closest('figure');
    const metric = fig.querySelector('figcaption').textContent;
    const name = row.querySelector('.k').textContent;
    const val = row.querySelector('.v').textContent;
    tip.innerHTML = '';
    const b = document.createElement('b'); b.textContent = name; tip.append(b);
    tip.append(document.createElement('br'), `${metric}: ${val}`);
    if (row.classList.contains('on')) tip.append(document.createElement('br'), 'shipped');
    tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let left = x + 14, top = y + 14;
    if (left + w > innerWidth - 8) left = x - w - 14;
    if (top + h > innerHeight - 8) top = y - h - 14;
    tip.style.translate = `${left}px ${top}px`;
  };
  document.querySelectorAll('.row').forEach((row) => {
    row.addEventListener('mousemove', (e) => show(row, e.clientX, e.clientY));
    row.addEventListener('mouseleave', () => { tip.hidden = true; });
  });
})();
