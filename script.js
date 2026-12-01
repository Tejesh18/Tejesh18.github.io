const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const themeColors = { dark: '#0b0d10', light: '#f6f7f9' };

function setTheme(theme, save) {
  root.dataset.theme = theme;
  document.getElementById('theme-color').setAttribute('content', themeColors[theme]);
  // the button shows the command that would switch to the other theme
  document.getElementById('theme-arg').textContent = theme === 'dark' ? '--light' : '--dark';
  if (save) { try { localStorage.setItem('theme', theme); } catch (e) {} }
}
const toggleTheme = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);

document.getElementById('theme-btn').addEventListener('click', toggleTheme);
document.addEventListener('keydown', (e) => {
  if (e.key !== 't' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest('input, textarea, [contenteditable]')) return;
  toggleTheme();
});

// type "whoami", then show the output
function typeIntro() {
  const el = document.getElementById('typed');
  const out = document.getElementById('hero-out');
  const text = el.dataset.text;
  if (reduceMotion) { el.textContent = text; out.classList.add('shown'); return; }
  let i = 0;
  setTimeout(function step() {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(step, 70 + Math.random() * 60);
    else setTimeout(() => {
      document.getElementById('cursor').remove();
      out.classList.add('shown');
    }, 250);
  }, 400);
}

function reveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('visible')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
  }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  els.forEach((el) => io.observe(el));
}

setTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);
typeIntro();
reveal();

// ---------- interactive prompt ----------
(function terminal() {
  const out = document.getElementById('term-out');
  const input = document.getElementById('term-in');
  const term = document.getElementById('term');
  const history = [];
  let hIdx = 0;

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clean = (s) => s.replace(/\s+/g, ' ').trim();

  // pull content from the page so the terminal never goes out of date
  const projects = [...document.querySelectorAll('.proj')].map((h) => {
    const item = h.closest('.item');
    const a = h.querySelector('a');
    return {
      name: clean(h.textContent).replace(/[\/↗\s]+$/, ''),
      desc: clean(item.querySelector('.desc').textContent),
      tags: [...item.querySelectorAll('.tags span')].map((t) => t.textContent).join(', '),
      url: a ? a.href : null,
    };
  });
  const jobs = [...document.querySelectorAll('.item')].filter((i) => i.querySelector('.points') && !i.querySelector('.proj')).map((i) => ({
    title: clean(i.querySelector('h3').textContent),
    when: clean((i.querySelector('.when') || {}).textContent || ''),
    points: [...i.querySelectorAll('.points li')].map((li) => clean(li.textContent)),
  }));
  const notes = [...document.querySelectorAll('.note')].map((n) => ({
    name: clean(n.querySelector('summary').textContent),
    body: [...n.querySelectorAll('.note-body p, .note-body pre')].map((p) => p.tagName === 'PRE' ? p.textContent : clean(p.textContent)).join('\n\n'),
  }));
  const links = {
    email: 'mailto:tejeshannavarapu1804@gmail.com',
    github: 'https://github.com/Tejesh18',
    linkedin: 'https://www.linkedin.com/in/tejeshannavarapu/',
  };

  // passages for `ask`: every sentence-ish chunk on the page
  const passages = [...document.querySelectorAll('.bio, .points li, .desc, .note-body p, .misc li')].map((el) => clean(el.textContent));
  const stop = new Set('a an the and or of to in on at for is it i my me you your with by from that this as be are was what how do does did who where when which have has can tell about any'.split(' '));
  const terms = (s) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((t) => !stop.has(t));
  function ask(q) {
    const qs = terms(q);
    if (!qs.length) return null;
    const scored = passages.map((p) => {
      const pt = terms(p);
      let s = 0;
      qs.forEach((t) => { if (pt.includes(t)) s += 1; else if (t.length > 3 && pt.some((w) => w.startsWith(t.slice(0, 4)))) s += .5; });
      return { p, s: s / qs.length };
    }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s);
    return scored.slice(0, 2);
  }

  const link = (href, text) => `<a href="${href}" target="${href.startsWith('mailto') ? '_self' : '_blank'}" rel="noopener">${esc(text)}</a>`;

  const commands = {
    help: () => [
      'things you can type:',
      '',
      '  <span class="hl">whoami</span>            short version of me',
      '  <span class="hl">ls</span> [work|projects|notes]',
      '  <span class="hl">open</span> &lt;project&gt;    details, or the live link if there is one',
      '  <span class="hl">cat</span> &lt;note&gt;        read a note right here',
      '  <span class="hl">ask</span> &lt;question&gt;    e.g. ask have you fine-tuned a model',
      '  <span class="hl">contact</span>           email, github, linkedin',
      '  <span class="hl">theme</span> [light|dark]',
      '  <span class="hl">clear</span>',
      '',
      'there are a couple of others. you\'ll find them.',
    ].join('\n'),

    whoami: () => 'tejesh. ai engineer in richmond, va. originally from hyderabad.\nRAG, multi-agent systems, and the data plumbing under them.\nwhen I\'m not coding: sports (watching or playing, any sport), then movies.',

    traceroute: (arg) => {
      if (!/home|hyd|hyderabad|india/i.test(arg || '')) return 'usage: traceroute home';
      return [
        'traceroute to hyderabad.in, 30 hops max',
        ' 1  richmond.va.us          0.4 ms',
        ' 2  vcu.edu                 1.2 ms',
        ' 3  dulles.va.us            9.8 ms',
        ' 4  ~ atlantic ocean ~      74.1 ms',
        ' 5  dubai.ae                162.3 ms',
        ' 6  <span class="ok">hyderabad.in</span>            211.7 ms   <span class="hl">home</span>',
      ].join('\n');
    },

    ls: (arg) => {
      arg = (arg || '').replace(/\/$/, '');
      if (!arg) return '<span class="hl">work/  projects/  notes/</span>  misc.txt';
      if (arg === 'projects') return projects.map((p) => `<span class="hl">${esc(p.name)}/</span>${p.url ? '  ↗' : ''}`).join('\n');
      if (arg === 'notes') return notes.map((n) => esc(n.name)).join('\n');
      if (arg === 'work') return jobs.map((j) => `${esc(j.title)}  <span class="ok">${esc(j.when)}</span>`).join('\n');
      return `<span class="err">ls: ${esc(arg)}: no such directory</span>`;
    },

    open: (arg) => {
      if (!arg) return 'open what? try <span class="hl">ls projects</span>';
      const key = arg.toLowerCase().replace(/\/$/, '');
      if (links[key]) { window.open(links[key], '_blank'); return `opening ${key}…`; }
      const p = projects.find((x) => x.name.toLowerCase().startsWith(key));
      if (!p) return `<span class="err">open: ${esc(arg)}: not found</span>`;
      const lines = [`<span class="hl">${esc(p.name)}/</span>`, esc(p.desc), `<span class="ok">${esc(p.tags)}</span>`];
      if (p.url) { window.open(p.url, '_blank'); lines.push('opened it in a new tab.'); }
      else lines.push('no public link yet, ask me about it.');
      return lines.join('\n');
    },

    cat: (arg) => {
      if (!arg) return 'cat what? try <span class="hl">ls notes</span>';
      if (arg === 'misc.txt') return esc(clean(document.querySelector('.misc').innerText.replace(/\n/g, ' · ')));
      const n = notes.find((x) => x.name.toLowerCase().startsWith(arg.toLowerCase()));
      return n ? esc(n.body) : `<span class="err">cat: ${esc(arg)}: no such file</span>`;
    },

    ask: (q) => {
      if (!q) return 'ask me something. e.g. <span class="hl">ask what are you working on</span>';
      const hits = ask(q);
      if (!hits || !hits.length) return 'nothing on this page about that. just email me, I\'ll answer.';
      return hits.map((h) => '› ' + esc(h.p)).join('\n') + '\n<span class="dim">(keyword search over this page. no LLM, I promise.)</span>';
    },

    contact: () => [
      'email     ' + link(links.email, 'tejeshannavarapu1804@gmail.com'),
      'github    ' + link(links.github, 'github.com/Tejesh18'),
      'linkedin  ' + link(links.linkedin, 'in/tejeshannavarapu'),
    ].join('\n'),
    email: () => commands.contact(),

    theme: (arg) => {
      const t = arg === 'light' || arg === 'dark' ? arg : (root.dataset.theme === 'dark' ? 'light' : 'dark');
      setTheme(t, true);
      return `theme set to ${t}`;
    },

    clear: () => { out.innerHTML = ''; return null; },
    history: () => history.map((h, i) => `  ${i + 1}  ${esc(h)}`).join('\n') || '(empty)',
    pwd: () => '/home/tejesh',
    date: () => new Date().toString(),
    echo: (arg) => esc(arg || ''),

    // the "couple of others"
    sudo: () => '<span class="err">tejesh is not in the sudoers file. this incident will be reported.</span>',
    rm: (arg) => /-r/.test(arg || '') ? 'nice try. this site is static, there\'s nothing to delete.' : '<span class="err">rm: permission denied</span>',
    hire: () => '<span class="ok">great idea.</span> ' + link(links.email, 'email me') + ' and let\'s talk.',
    coffee: () => 'brewing... ok, it\'s ready. now we can talk.',
    vim: () => 'you are now stuck in vim. just kidding. type :q to feel better.',
    ':q': () => 'see? free.',
    exit: () => 'there is no escape. but you can close the tab.',
  };
  const hidden = ['sudo', 'rm', 'hire', 'coffee', 'vim', ':q', 'exit', 'email', 'traceroute'];
  const names = Object.keys(commands).filter((c) => !hidden.includes(c));

  function print(cmd, html) {
    const e = document.createElement('p');
    e.className = 'echo';
    e.innerHTML = `<span class="ps">~ $</span> ${esc(cmd)}`;
    out.appendChild(e);
    if (html != null && html !== '') {
      const r = document.createElement('div');
      r.className = 'res';
      r.innerHTML = html;
      out.appendChild(r);
    }
    input.scrollIntoView({ block: 'nearest' });
  }

  function run(raw) {
    const line = raw.trim();
    if (!line) { print('', null); return; }
    history.push(line); hIdx = history.length;
    const [cmd, ...rest] = line.split(/\s+/);
    const arg = rest.join(' ');
    const fn = commands[cmd.toLowerCase()];
    const res = fn ? fn(arg) : `<span class="err">${esc(cmd)}: command not found.</span> try <span class="hl">help</span>`;
    if (cmd.toLowerCase() !== 'clear') print(line, res);
  }

  function complete() {
    const v = input.value;
    const parts = v.split(/\s+/);
    let pool;
    if (parts.length === 1) pool = names;
    else if (parts[0] === 'ls') pool = ['work', 'projects', 'notes'];
    else if (parts[0] === 'open') pool = projects.map((p) => p.name.toLowerCase()).concat(Object.keys(links));
    else if (parts[0] === 'cat') pool = notes.map((n) => n.name).concat('misc.txt');
    else if (parts[0] === 'theme') pool = ['light', 'dark'];
    else return;
    const last = parts[parts.length - 1].toLowerCase();
    const hits = pool.filter((p) => p.toLowerCase().startsWith(last));
    if (hits.length === 1) {
      parts[parts.length - 1] = hits[0];
      input.value = parts.join(' ') + (parts.length === 1 ? ' ' : '');
    } else if (hits.length > 1) print(v, hits.map(esc).join('  '));
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { run(input.value); input.value = ''; }
    else if (e.key === 'Tab') { e.preventDefault(); complete(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.innerHTML = ''; }
  });
  term.addEventListener('click', (e) => {
    if (!e.target.closest('a') && !getSelection().toString()) input.focus();
  });
})();

// ---------- screenshot previews on project links ----------
(function previews() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const box = document.getElementById('preview');
  const img = box.querySelector('img');
  const W = 340, GAP = 18;
  const place = (e) => {
    const h = box.offsetHeight;
    let x = e.clientX + GAP, y = e.clientY + GAP;
    if (x + W > innerWidth - 8) x = e.clientX - W - GAP;
    if (y + h > innerHeight - 8) y = Math.max(8, e.clientY - h - GAP);
    box.style.translate = `${x}px ${y}px`;
  };
  document.querySelectorAll('[data-preview]').forEach((a) => {
    new Image().src = a.dataset.preview;
    a.addEventListener('mouseenter', (e) => { img.src = a.dataset.preview; place(e); box.classList.add('on'); });
    a.addEventListener('mousemove', place);
    a.addEventListener('mouseleave', () => box.classList.remove('on'));
  });
})();
