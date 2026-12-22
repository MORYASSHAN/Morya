const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Nav shrinks once you scroll */
const onScroll = () => $('#nav').classList.toggle('small', scrollY > 120);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Hero: rotating word */
const words = ['reports', 'doctors', 'medicines', 'family'];
let w = 0;
if (!calm) setInterval(() => {
  w = (w + 1) % words.length;
  $('#word').innerHTML = [...words[w]].map((c, n) => `<span style="--n:${n}">${c}</span>`).join('');
}, 2600);

/* Hero: mosaic. Each token is shape, colour, optional background or icon.
   l0/l1 are petals; four of them make a marigold. */
const colour = { m: 'marigold', c: 'coral', g: 'green', l: 'leaf', k: 'sky' };
const icons = {
  mark: '<svg><use href="#mark"/></svg>',
  cross: '<svg viewBox="0 0 20 20"><path d="M7 2h6v5h5v6h-5v5H7v-5H2V7h5z"/></svg>',
  pill: '<svg viewBox="0 0 20 20"><path fill-rule="evenodd" d="M7 3h6a5 5 0 0 1 5 5v4a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm4 2v10h2a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3z"/></svg>',
  heart: '<svg viewBox="0 0 20 20"><path d="M10 18 2 10a4.8 4.8 0 0 1 8-5 4.8 4.8 0 0 1 8 5z"/></svg>'
};
const map = `
  l0,m l1,m s,g  .    q0,c q1,k s,l  l0,k l1,k .    s,m  q1,g
  l1,m l0,m t,c  c,m,mark q3,g q2,m . l1,k l0,k s,c,cross c,l .
  .    s,k,pill q0,g q1,g a,m .  s,l  l0,c,l l1,c,l t,g s,m l0,g
  s,c  c,m  q3,k .    s,g  q2,k .  l1,c,l l0,c,l c,k,heart . l1,g`;
$('#mosaic').innerHTML = map.trim().split(/\s+/).map((tok, n) => {
  const [s, c, x] = tok.split(',');
  const delay = (3 - Math.floor(n / 12)) * 170 + (n % 12) * 45;
  if (s === '.') return '<div></div>';
  const bg = colour[x] ? `;--b:var(--${colour[x]})` : '';
  return `<div class="t s-${s}" style="--n:${delay};--f:var(--${colour[c]})${bg}"><i>${icons[x] || ''}</i></div>`;
}).join('');

/* Who can see what */
const records = ['Blood test', 'Clinic note', 'Prescription', 'Chest X-ray', 'Vaccinations', 'Allergies', 'Next visit', 'Messages'];
const who = {
  doctor: { c: 'sky', on: [0, 1], end: 'After 7 days', h: 'Your doctor sees the records you choose', p: 'Connecting doesn’t open anything. You pick the records and how long access lasts.' },
  pharmacy: { c: 'coral', on: [2], end: 'When the code expires', h: 'Your pharmacy sees one prescription', p: 'The pharmacist scans your code and opens that prescription. Nothing else.' },
  second: { c: 'green', on: [0, 1, 3], end: 'On the date you set', h: 'A second doctor sees it for a set time', p: 'Share what’s needed for a second opinion. Access then ends by itself.' },
  family: { c: 'leaf', on: [6], end: 'When you remove them', h: 'Your family helps with set tasks', p: 'Let a relative manage appointments without seeing your full history.' }
};
function showAccess(key) {
  const d = who[key];
  $$('.orbit button').forEach(b => b.setAttribute('aria-pressed', b.dataset.who === key));
  $('#accTitle').textContent = d.h;
  $('#accText').textContent = d.p;
  $('#accUntil').textContent = d.end;
  $('#records').style.setProperty('--c', `var(--${d.c})`);
  $('#records').innerHTML = records.map((r, i) => d.on.includes(i)
    ? `<li class="on">${r}<span>Open</span></li>` : `<li>${r}<span>Closed</span></li>`).join('');
}
$$('.orbit button').forEach(b => b.addEventListener('click', () => showAccess(b.dataset.who)));
showAccess('doctor');

/* Decorative QR. It does not scan to anything. */
const N = 17;
const finder = (x, y) => {
  for (const [a, b] of [[0, 0], [N - 7, 0], [0, N - 7]]) {
    const i = x - a, j = y - b;
    if (i >= -1 && i <= 7 && j >= -1 && j <= 7) {
      if (i < 0 || j < 0 || i > 6 || j > 6) return false;
      return i === 0 || j === 0 || i === 6 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5);
    }
  }
  return null;
};
$('#qr').innerHTML = Array.from({ length: N * N }, (_, k) => {
  const x = k % N, y = Math.floor(k / N), f = finder(x, y);
  return `<i class="${(f ?? (x * 7 + y * 11 + x * y * 3) % 5 < 2) ? 'x' : ''}"></i>`;
}).join('');

/* Folders */
$('#folders').innerHTML = [
  ['Blood tests', 'sky', 4], ['Prescriptions', 'marigold', 58], ['Visits', 'leaf', 30], ['Scans', 'coral', 4],
  ['Vaccinations', 'sky', 58], ['Allergies', 'green', 30], ['Referrals', 'marigold', 4]
].map(([t, c, x], i) => `<div class="fold" style="--i:${i};--c:var(--${c});--x:${x}%"><b>${t}</b></div>`).join('');

/* Pricing. Edit plans here. */
const plans = {
  people: [
    { n: 'Free', for: 'Keep your records and connect', m: 0, y: 0, c: 'leaf', f: ['Full health timeline', 'Unlimited doctor connections', 'Todos and reminders', '5 AI summaries a month', '1 GB storage'] },
    { n: 'Plus', for: 'Understand and plan your own care', m: 2, y: 20, c: 'marigold', f: ['Everything in Free', '50 AI summaries a month', 'Result charts over time', 'Visit preparation sheet', '10 GB storage'] },
    { n: 'Premium', for: 'Look after your whole family', m: 5, y: 50, c: 'coral', f: ['Everything in Plus', 'Up to 6 family profiles', 'Shared family calendar', 'Travel health summary', '50 GB shared storage'] }
  ],
  doctors: [
    { n: 'Free', for: 'Try it with your first patients', m: 0, y: 0, c: 'leaf', f: ['Verified profile', '30 active patients', 'Notes and signed prescriptions', '20 AI summaries a month'] },
    { n: 'Plus', for: 'Run your own practice', m: 19, y: 190, c: 'sky', f: ['Everything in Free', 'Unlimited patients', '500 AI summaries a month', 'Booking and custom templates', '2 staff accounts'] },
    { n: 'Premium', for: 'Work as a clinic or hospital team', m: 29, y: 290, c: 'green', unit: 'per doctor', f: ['Everything in Plus', 'Unlimited staff accounts', '1,000 AI summaries per doctor', 'Team tasks and full reports', 'Departments and roles'] }
  ]
};
let aud = 'people', yearly = false;
function drawPlans() {
  $('#plans').innerHTML = plans[aud].map(p => {
    const unit = p.m === 0 ? 'No card<br>needed' : `${p.unit ? p.unit + '<br>' : ''}a ${yearly ? 'year' : 'month'}`;
    return `<article class="plan" style="--c:var(--${p.c})"><header><h3>${p.n}</h3><p>${p.for}</p>
      <p class="price"><b>$${yearly ? p.y : p.m}</b><span>${unit}</span></p></header>
      <ul class="ticks">${p.f.map(x => `<li>${x}</li>`).join('')}</ul></article>`;
  }).join('');
}
$$('[data-aud]').forEach(b => b.addEventListener('click', () => {
  aud = b.dataset.aud;
  $$('[data-aud]').forEach(x => x.setAttribute('aria-pressed', x === b));
  drawPlans();
}));
$('#yearly').addEventListener('click', e => {
  yearly = !yearly;
  e.currentTarget.setAttribute('aria-checked', yearly);
  drawPlans();
});
drawPlans();

/* Closing flowers */
$$('.bloom').forEach(b => { b.innerHTML = '<i></i><i></i><i></i><i></i>'; });

/* Sign-up form: sends JSON to data-endpoint once you set it */
$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget, msg = $('#msg'), email = $('#email');
  if (!email.checkValidity()) {
    msg.textContent = 'Enter an email address like you@example.com.';
    email.focus();
    return;
  }
  if (!form.dataset.endpoint) {
    msg.textContent = 'Sign-ups aren’t open yet. Your email was not saved.';
    return;
  }
  msg.textContent = 'Sending…';
  try {
    const res = await fetch(form.dataset.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    msg.textContent = 'You’re on the list. We’ll email you when the pilot opens.';
  } catch {
    msg.textContent = 'That didn’t send. Check your connection and try again.';
  }
});
