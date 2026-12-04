// Live Richmond time in the header and footer.
(function clock() {
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const short = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false, timeZoneName: 'short' });
  const a = document.getElementById('clock'), b = document.getElementById('clock2');
  const tick = () => { const d = new Date(); a.textContent = fmt.format(d); b.textContent = 'Richmond ' + short.format(d); };
  tick(); setInterval(tick, 1000);
})();

// Skills strip: duplicate the list so the scroll loops seamlessly.
(function marquee() {
  const t = document.querySelector('.marquee .track');
  if (!t || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  t.innerHTML += t.innerHTML;
  t.querySelectorAll('span').forEach((s, i, all) => { if (i >= all.length / 2) s.setAttribute('aria-hidden', 'true'); });
})();

// GitHub contribution heatmap from contrib.json (pulled from the GitHub API).
(async function heatmap() {
  const heat = document.getElementById('heat'), months = document.getElementById('months');
  try {
    const data = await (await fetch('contrib.json')).json();
    document.getElementById('total').textContent = data.total.toLocaleString('en-US');
    if (data.year) document.getElementById('year').textContent = data.year;
    const frag = document.createDocumentFragment();
    let lastMonth = -1;
    data.weeks.forEach((week, wi) => {
      // first week may start mid-week: pad so rows line up Sunday..Saturday
      if (wi === 0) for (let p = 0; p < new Date(week[0][0] + 'T00:00:00').getDay(); p++) frag.append(document.createElement('span'));
      week.forEach(([date, count, level]) => {
        const c = document.createElement('i');
        c.className = 'l' + level;
        c.title = `${count.toLocaleString('en-US')} contribution${count === 1 ? '' : 's'} on ${date}`;
        frag.append(c);
      });
      const m = new Date(week[0][0] + 'T00:00:00').getMonth();
      if (m !== lastMonth) {
        const lab = document.createElement('span');
        lab.textContent = new Date(data.year || 2026, m, 1).toLocaleString('en-US', { month: 'short' });
        lab.style.gridColumn = String(wi + 1);
        months.append(lab);
        lastMonth = m;
      }
    });
    heat.append(frag);
  } catch (e) {
    heat.closest('.contrib').hidden = true;
  }
})();

// Avatar: blinks every few seconds; tap on touch screens to make him wave.
(function avatar() {
  const a = document.getElementById('avatar');
  if (!a) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const blink = () => {
    a.classList.add('blink');
    setTimeout(() => a.classList.remove('blink'), 140);
    if (Math.random() < .3) setTimeout(() => { a.classList.add('blink'); setTimeout(() => a.classList.remove('blink'), 120); }, 260);
    setTimeout(blink, 2500 + Math.random() * 3000);
  };
  if (!reduce) setTimeout(blink, 1500);
  a.addEventListener('click', () => { a.classList.add('happy'); setTimeout(() => a.classList.remove('happy'), 1800); });
})();
