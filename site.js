/* Shared by every page: menu, reveals, mosaic, smooth scroll, hover feel, forms */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const motion = document.documentElement.classList.contains('motion');
const finePointer = matchMedia('(pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const icons = {
  mark: '<svg><use href="#mark"/></svg>',
  cross: '<svg viewBox="0 0 20 20"><path d="M7 2h6v5h5v6h-5v5H7v-5H2V7h5z"/></svg>',
  pill: '<svg viewBox="0 0 20 20"><path fill-rule="evenodd" d="M7 3h6a5 5 0 0 1 5 5v4a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm4 2v10h2a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3z"/></svg>',
  heart: '<svg viewBox="0 0 20 20"><path d="M10 18 2 10a4.8 4.8 0 0 1 8-5 4.8 4.8 0 0 1 8 5z"/></svg>',
  bell: '<svg viewBox="0 0 20 20"><path d="M10 1a6 6 0 0 1 6 6v5l2 3H2l2-3V7a6 6 0 0 1 6-6zM7.500 16h5a2.500 2.500 0 0 1-5 0z"/></svg>',
  bowl: '<svg viewBox="0 0 20 20"><path d="M1 9h18a9 9 0 0 1-5 8H6a9 9 0 0 1-5-8zM5 7a5 5 0 0 1 10 0z"/></svg>'
};

/* ---------- Menu ---------- */
const nav = $('#nav'), burger = $('#burger');
const setMenu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('nav a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });

/* ---------- Reveals ---------- */
const wrapWords = (h, make) => {
  let n = 0;
  [...h.childNodes].forEach(node => {
    if (node.nodeType !== 3 || !node.textContent.trim()) return;
    const html = node.textContent.trim().split(/\s+/).map(w => make(w, n++)).join(' ');
    node.replaceWith(document.createRange().createContextualFragment(html));
  });
};
if (motion) {
  $$('.split').forEach(h => wrapWords(h, (w, n) => `<span class="w" style="--n:${n}"><span>${w}</span></span>`));
  $$('.scrub').forEach(h => wrapWords(h, w => `<span class="sw">${w}</span>`));
}
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  seen.unobserve(e.target);
  e.target.dispatchEvent(new Event('seen'));
}), { threshold: .2 });
$$('.bloom').forEach(b => { b.innerHTML = '<i></i><i></i><i></i><i></i>'; });
/* runs once every script has drawn its lists */
addEventListener('DOMContentLoaded', () =>
  $$('.giant, .split, .card, .cell, .folder-art, .tiles, .never ul, .fan, .bloom, .rise').forEach(el => seen.observe(el)));

/* ---------- Mosaic ----------
   Each token is shape, colour, optional background or icon.
   l0/l1 are petals; four of them make a marigold. Phones show the first six columns. */
const colour = { m: 'marigold', c: 'coral', g: 'green', l: 'leaf', k: 'sky' };
const maps = {
  home: `l0,m l1,m s,g  .    q0,c q1,k s,l,bell l0,k l1,k .    s,m  q1,g
         l1,m l0,m t,c  c,m,mark q3,g q2,m . l1,k l0,k s,c,cross c,l .
         .    s,k,pill q0,g q1,g a,m .  s,l  l0,c,l l1,c,l t,g s,m,bowl l0,g
         s,c  c,m  q3,k .    s,g  q2,k .  l1,c,l l0,c,l c,k,heart . l1,g`,
  about: `l0,m l1,m c,k,heart s,g q0,c q1,k  l0,k,l l1,k,l t,g s,m a,c .
          l1,m l0,m t,c . q3,g q2,m  l1,k,l l0,k,l c,m,mark s,c q0,g q1,g`,
  doctors: `s,c,cross q0,k q1,m l0,g l1,g .  s,m t,k l0,c l1,c c,l,pill s,g
            c,m q3,g q2,c l1,g l0,g s,l  a,k . l1,c l0,c d,m q2,k`,
  help: `q0,g q1,g l0,c l1,c s,k,bell .  t,m c,g l0,k l1,k s,c a,m
         q3,m q2,k l1,c l0,c . d,l  s,l,heart q1,c l1,k l0,k . c,m`,
  contact: `s,k l0,m,l l1,m,l t,c c,g,mark .  q0,c q1,m s,g l0,k l1,k d,c
            a,c l1,m,l l0,m,l . s,m q2,g  q3,k q2,g . l1,k l0,k s,l`,
  how: `s,k,mark l0,m l1,m c,c q0,g q1,g  t,m s,l l0,k l1,k d,c .
        c,l l1,m l0,m t,k s,c,pill q2,m  . a,g l1,k l0,k s,m,cross q3,c`,
  features: `s,m,bell q0,c q1,k l0,g l1,g t,m  c,l,bowl s,k l0,c l1,c a,g .
             t,k q3,m q2,c l1,g l0,g c,k,heart  s,g . l1,c l0,c d,m s,l,pill`,
  pricing: `c,m q0,g q1,l s,k t,c c,g  l0,m l1,m s,c a,k c,l q0,m
            a,c q3,k q2,m d,g s,m l0,c  l1,m l0,m t,g c,c s,k q3,g`,
  roadmap: `t,g s,m c,c l0,k l1,k .  q0,m q1,c s,l t,k c,g l0,m
            s,l t,c . l1,k l0,k a,m  q3,g q2,k d,c s,m . l1,m`,
  join: `l0,c l1,c s,m,mark q0,k q1,g t,l  c,m l0,g l1,g s,c,heart a,k .
         l1,c l0,c t,g q3,m q2,c s,k  d,l l1,g l0,g c,m . s,g`,
  legal: `s,g c,m q0,k q1,c . l0,g  l1,g s,c,cross t,k c,l s,m .
          t,m s,l q3,g q2,m c,c l1,g  l0,g . s,k d,c a,g q1,m`
};
$$('[data-map]').forEach(el => {
  el.innerHTML = maps[el.dataset.map].trim().split(/\s+/).map((tok, n) => {
    const [s, c, x] = tok.split(',');
    if (s === '.') return '<div></div>';
    const row = Math.floor(n / 12), delay = 420 + (3 - row) * 150 + (n % 12) * 45;
    const bg = colour[x] ? `;--b:var(--${colour[x]})` : '';
    return `<div class="t s-${s}" data-x="${n % 12}" data-y="${row}" style="--n:${delay};--f:var(--${colour[c]})${bg}"><i>${icons[x] || ''}</i></div>`;
  }).join('');
});
/* Each shape turns by an amount that leaves the pattern whole */
const spin = el => {
  const step = { l: 180, t: 90, d: 90 }[el.className.match(/s-(\w)/)[1]] || 360;
  el.turn = (el.turn || 0) + step;
  el.firstChild.style.rotate = el.turn + 'deg';
};
if (motion) {
  const tiles = $$('.t:not(.s-s)');
  $$('.t').forEach(t => t.addEventListener('pointerenter', () => spin(t)));
  if (tiles.length) setInterval(() => { if (scrollY < innerHeight && !document.hidden) spin(tiles[Math.floor(Math.random() * tiles.length)]); }, 700);
}

/* ---------- Scroll loop. Pages add their own scenes with onFrame(). ---------- */
const scenes = [];
const onFrame = fn => scenes.push(fn);
let velocity = 0, lastY = scrollY, queued = false;
function frame() {
  queued = false;
  velocity += (clamp(scrollY - lastY, -120, 120) - velocity) * .2;
  lastY = scrollY;
  scenes.forEach(fn => fn(innerHeight));
  if (Math.abs(velocity) > .05) tick();
}
function tick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
addEventListener('scroll', tick, { passive: true });
addEventListener('resize', tick);
addEventListener('load', tick);

onFrame(() => nav.classList.toggle('small', scrollY > 120));
if (motion) {
  onFrame(H => {
    const top = $('.end').getBoundingClientRect().top;
    if (top < H) $$('.bloom').forEach((b, i) => { b.style.rotate = `${(i ? -1 : 1) * (H - top) * .16}deg`; });
  });
  $$('.scrub').forEach(h => {
    const ws = $$('.sw', h);
    onFrame(H => {
      const r = h.getBoundingClientRect(), p = (H * .84 - r.top) / (H * .3 + r.height * .6);
      ws.forEach((w, i) => { w.style.opacity = .16 + .84 * clamp(p * (ws.length + 5) - i, 0, 1); });
    });
  });
}

/* ---------- Smooth wheel scrolling (mouse only; touch and keys stay native) ---------- */
if (motion && finePointer) {
  let to = scrollY, at = scrollY, running = false, before = 0;
  const glide = now => {
    if (!running) return;
    const dt = Math.min(48, now - before); before = now;
    at += (to - at) * (1 - Math.exp(-dt / 95));
    if (Math.abs(to - at) < .5) { at = to; running = false; }
    scrollTo({ top: at, behavior: 'instant' });
    if (running) requestAnimationFrame(glide);
  };
  addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest('textarea')) return;
    e.preventDefault();
    if (!running) at = to = scrollY;
    to = clamp(to + e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1), 0, document.documentElement.scrollHeight - innerHeight);
    if (!running) { running = true; before = performance.now(); requestAnimationFrame(glide); }
  }, { passive: false });
  ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { running = false; }));
}

/* ---------- Hover feel ---------- */
if (motion && finePointer) {
  /* buttons lean towards the cursor */
  $$('.btn').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });
  /* app screens tilt in 3D */
  $$('.card-art, .cell, .ws-wrap').forEach(area => {
    const ui = $('.ui', area);
    area.addEventListener('pointermove', e => {
      const r = area.getBoundingClientRect();
      ui.style.transform = `perspective(1100px) rotateX(${((e.clientY - r.top) / r.height - .5) * -5}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 6}deg)`;
    });
    area.addEventListener('pointerleave', () => { ui.style.transform = ''; });
  });
  /* the giant letters stretch up near the cursor */
  const giant = $('.giant');
  giant.addEventListener('pointermove', e => $$('span', giant).forEach(s => {
    const r = s.getBoundingClientRect(), near = clamp(1 - Math.abs(e.clientX - r.left - r.width / 2) / (r.width * 1.7));
    s.style.scale = `1 ${1 + near * near * .42}`;
  }));
  giant.addEventListener('pointerleave', () => $$('span', giant).forEach(s => { s.style.scale = ''; }));
}

/* ---------- Forms: send JSON to data-endpoint once you set it ---------- */
$$('form[data-endpoint]').forEach(form => form.addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('[role=status]', form), bad = $$('input, textarea', form).find(f => !f.checkValidity());
  if (bad) {
    msg.textContent = bad.type === 'email' ? 'Enter an email address like you@example.com.' : `Fill in “${form.querySelector(`label[for=${bad.id}]`).textContent}” to continue.`;
    bad.focus();
    return;
  }
  if (!form.dataset.endpoint) { msg.textContent = form.dataset.closed; return; }
  msg.textContent = 'Sending…';
  try {
    const res = await fetch(form.dataset.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    msg.textContent = form.dataset.ok;
  } catch {
    msg.textContent = 'That didn’t send. Check your connection and try again.';
  }
}));

/* /join?role=doctor arrives with Doctor already chosen */
const role = $(`.end [name=role][value="${CSS.escape(new URLSearchParams(location.search).get('role') || '')}"]`);
if (role) role.checked = true;

/* ---------- Help search ---------- */
const search = $('#helpSearch');
if (search) search.addEventListener('input', () => {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  let hits = 0;
  $$('.topic').forEach(t => {
    let any = false;
    $$('details', t).forEach(d => {
      const ok = words.every(w => d.textContent.toLowerCase().includes(w));
      d.hidden = !ok;
      if (ok) { any = true; hits++; }
    });
    t.hidden = !any;
  });
  $('#helpNone').hidden = hits > 0;
});
tick();
