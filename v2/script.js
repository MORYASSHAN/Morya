const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const motion = document.documentElement.classList.contains('motion');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* Headings: words rise into place when they come into view */
if (motion) {
  $$('.split').forEach(h => {
    h.innerHTML = h.textContent.split(' ').map((w, n) => `<span class="w" style="--n:${n}"><span>${w}</span></span>`).join(' ');
  });
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { threshold: .2 });
  $$('.split').forEach(h => seen.observe(h));
}

/* Hero: the consent switch opens and closes records */
const consent = $('#consent');
function setConsent(on) {
  consent.setAttribute('aria-checked', on);
  $('#sheet').classList.toggle('open', on);
  $('#consentMsg').textContent = on ? 'Open to Dr. Rao for 7 days' : 'Closed to everyone';
}
let touched = false;
consent.addEventListener('click', () => { touched = true; setConsent(consent.getAttribute('aria-checked') !== 'true'); });
if (motion) setTimeout(() => { if (!touched) setConsent(true); }, 2600);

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
  return `<i style="--n:${x + y}" class="${(f ?? (x * 7 + y * 11 + x * y * 3) % 5 < 2) ? 'x' : ''}"></i>`;
}).join('');

/* Promises strip: repeat the list so it loops without a gap */
if (motion) {
  const ul = $('#strip ul');
  for (let i = 0; i < 3; i++) {
    const c = ul.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    ul.after(c);
  }
}

/* Pinned scene: the view glides between three stops along one drawn line */
const scene = $('.scene'), world = $('#world'), stops = $$('.stop');
const wide = matchMedia('(min-width: 900px) and (min-height: 560px)');
const ink = $('.thread .ink'), ghost = $('.thread .ghost'), dot = $('.thread circle');
const P = [[0, 0], [1.12, .62], [2.24, 0]];
let len = 0;
const pinned = () => motion && wide.matches;
function layout() {
  if (!pinned()) { world.style.transform = ''; return; }
  const W = innerWidth, H = innerHeight;
  const d = `M ${W * .8} ${H * .45} C ${W * 1.12} ${H * .1}, ${W * 1.02} ${H * 1.3}, ${W * 1.32} ${H * 1.02}
    S ${W * 1.62} ${H * .8}, ${W * 1.92} ${H * 1.07}
    C ${W * 2.24} ${H * 1.4}, ${W * 2.1} ${H * .2}, ${W * 2.44} ${H * .36} S ${W * 2.8} ${H * .3}, ${W * 3.04} ${H * .45}`;
  ink.setAttribute('d', d);
  ghost.setAttribute('d', d);
  len = ink.getTotalLength();
  ink.style.strokeDasharray = len;
}
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
let at = null;
function drawScene() {
  const r = scene.getBoundingClientRect();
  const goal = clamp(-r.top / (r.height - innerHeight));
  at = at === null ? goal : at + (goal - at) * .14;          // soft follow
  if (Math.abs(goal - at) < .0004) at = goal;
  const a = ease(clamp((at - .16) / .27)), b = ease(clamp((at - .57) / .27));
  const mix = i => P[0][i] + (P[1][i] - P[0][i]) * a + (P[2][i] - P[1][i]) * b;
  world.style.transform = `translate3d(${-mix(0) * innerWidth}px, ${-mix(1) * innerHeight}px, 0)`;
  const t = (a + b) / 2, p = ink.getPointAtLength(len * t);
  ink.style.strokeDashoffset = len * (1 - t);
  dot.setAttribute('cx', p.x);
  dot.setAttribute('cy', p.y);
  $('#bar').style.transform = `scaleX(${at})`;
  const inView = r.top < innerHeight * .45;
  stops.forEach((s, i) => s.classList.toggle('on', inView && i === (a < .6 ? 0 : b < .6 ? 1 : 2)));
  return at !== goal;
}
/* On small screens each step plays as it scrolls into view */
const stopSeen = new IntersectionObserver(es => es.forEach(e => {
  if (!pinned() && e.isIntersecting) e.target.closest('.stop').classList.add('on');
}), { threshold: .5 });
$$('.panel').forEach(p => stopSeen.observe(p));

/* One scroll loop for nav, scene and closing curve */
let last = scrollY, busy = false;
function frame() {
  busy = false;
  const y = scrollY;
  if (Math.abs(y - last) > 6) { $('#nav').classList.toggle('hide', y > last && y > 200); last = y; }
  if (motion) {
    const top = $('#join').getBoundingClientRect().top;
    $('#curve').style.transform = `scaleY(${clamp((top - innerHeight * .15) / (innerHeight * .85)) * .75})`;
  }
  if (pinned() && drawScene()) tick();
}
function tick() { if (!busy) { busy = true; requestAnimationFrame(frame); } }
addEventListener('scroll', tick, { passive: true });
addEventListener('resize', () => { layout(); tick(); });
layout();
tick();

/* Pricing. Edit plans here. */
const plans = {
  people: [
    { n: 'Free', m: 0, y: 'No card needed', f: ['Full health timeline', 'Unlimited doctor connections', '5 AI summaries a month'] },
    { n: 'Plus', m: 2, y: 'or $20 a year', f: ['50 AI summaries a month', 'Result charts over time', 'Visit preparation sheet'] },
    { n: 'Premium', m: 5, y: 'or $50 a year', f: ['Up to 6 family profiles', 'Shared family calendar', 'Travel health summary'] }
  ],
  doctors: [
    { n: 'Free', m: 0, y: 'No card needed', f: ['Verified profile', '30 active patients', 'Notes and signed prescriptions'] },
    { n: 'Plus', m: 19, y: 'or $190 a year', f: ['Unlimited patients', '500 AI summaries a month', 'Booking and templates'] },
    { n: 'Premium', m: 29, y: 'per doctor, or $290 a year', f: ['Unlimited staff accounts', '1,000 AI summaries per doctor', 'Team tasks and full reports'] }
  ]
};
const reel = '0123456789'.split('').map(d => `<span>${d}</span>`).join('');
$('#plans').innerHTML = plans.people.map(p => `<article class="plan"><h3>${p.n}</h3>
  <p class="amount"><b role="img"><span aria-hidden="true">$</span></b><span>a month</span></p><p class="year"></p><ul></ul></article>`).join('');
function drawPlans(aud) {
  $$('.plan').forEach((el, i) => {
    const p = plans[aud][i], b = $('.amount b', el), digits = String(p.m);
    b.setAttribute('aria-label', `$${p.m}`);
    while (b.children.length - 1 > digits.length) b.lastChild.remove();
    while (b.children.length - 1 < digits.length) b.insertAdjacentHTML('beforeend', `<span class="dig" aria-hidden="true"><span>${reel}</span></span>`);
    b.offsetWidth;                                            // let new digits roll from zero
    $$('.dig > span', b).forEach((s, k) => { s.style.transform = `translateY(-${digits[k]}em)`; });
    $('.year', el).textContent = p.y;
    $('ul', el).innerHTML = p.f.map(x => `<li>${x}</li>`).join('');
  });
}
$$('[data-aud]').forEach(b => b.addEventListener('click', () => {
  $$('[data-aud]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('#seg').classList.toggle('right', b.dataset.aud === 'doctors');
  drawPlans(b.dataset.aud);
}));
drawPlans('people');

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
      body: JSON.stringify({ email: email.value })
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    msg.textContent = 'You’re on the list. We’ll email you when the pilot opens.';
  } catch {
    msg.textContent = 'That didn’t send. Check your connection and try again.';
  }
});
