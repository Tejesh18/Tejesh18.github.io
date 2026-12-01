// Theme: follows the system unless the visitor picks one.
(function theme() {
  const root = document.documentElement;
  const btn = document.getElementById('theme');
  const meta = document.getElementById('theme-color');
  const isDark = () => root.dataset.theme
    ? root.dataset.theme === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches;
  const sync = () => meta.setAttribute('content', isDark() ? '#17150f' : '#f6f3ec');
  sync();
  btn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  });
})();

// Hover tooltip on every bar: what it is, the value, and what's measured.
(function tooltips() {
  const tip = document.getElementById('tip');
  const show = (row, x, y) => {
    const name = row.dataset.label || row.querySelector('.k')?.textContent || '';
    const metric = row.dataset.metric || row.closest('figure').querySelector('figcaption').textContent.split('.')[0];
    const val = row.querySelector('.v').textContent;
    tip.replaceChildren();
    const b = document.createElement('b'); b.textContent = name;
    tip.append(b, document.createElement('br'), `${metric}: ${val}`);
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
