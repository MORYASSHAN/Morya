/* Interactive parts. Each block runs only on the page that has its section. */
/* ---------- Hero ---------- */
if ($('#word')) {
  const words = ['reports', 'doctors', 'alarms', 'meals', 'family'];
  let w = 0;
  if (motion) setInterval(() => {
    w = (w + 1) % words.length;
    $('#word').innerHTML = [...words[w]].map((c, n) => `<span style="--n:${n}">${c}</span>`).join('');
  }, 2600);
}

/* ---------- Who can see what ---------- */
if ($('#records')) {
  const records = ['Blood test', 'Clinic note', 'Prescription', 'Chest X-ray', 'Vaccinations', 'Allergies', 'Next visit', 'Messages'];
  const who = {
    doctor: { c: 'sky', on: [0, 1], end: 'After 7 days', h: 'Your doctor sees the records you choose', p: 'Connecting doesn’t open anything. You pick the records and how long access lasts.' },
    pharmacy: { c: 'coral', on: [2], end: 'After 10 minutes', h: 'Your pharmacy sees one prescription', p: 'The pharmacist scans your code and opens that prescription. Nothing else.' },
    second: { c: 'green', on: [0, 1, 3], end: 'On the date you set', h: 'A second doctor sees it for a set time', p: 'Share what’s needed for a second opinion. Access then ends by itself.' },
    family: { c: 'leaf', on: [6], end: 'When you stop it', h: 'Your family helps with set tasks', p: 'Let a relative manage appointments without seeing your full history.' }
  };
  $('#records').innerHTML = records.map((r, i) => `<li style="--n:${i}">${r}<span></span></li>`).join('');
  function showAccess(key) {
    const d = who[key];
    $$('.orbit button').forEach(b => b.setAttribute('aria-pressed', b.dataset.who === key));
    $('#accTitle').textContent = d.h;
    $('#accText').textContent = d.p;
    $('#accUntil').textContent = d.end;
    $('#records').style.setProperty('--c', `var(--${d.c})`);
    $$('#records li').forEach((li, i) => {
      li.classList.toggle('on', d.on.includes(i));
      $('span', li).textContent = d.on.includes(i) ? 'Open' : 'Closed';
    });
  }
  $$('.orbit button').forEach(b => b.addEventListener('click', () => showAccess(b.dataset.who)));
  showAccess('doctor');
}

/* ---------- Decorative QR. It does not scan to anything. ---------- */
if ($('#qr')) {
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
  let left = 600;
  if (motion) $('#qr').closest('.card').addEventListener('seen', () => setInterval(() => {
    left = left > 1 ? left - 1 : 600;
    $('#qrTime').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  }, 1000));
}

/* ---------- Live alarms ---------- */
if ($('#day')) {
  const day = [
    ['8:00', 'Morning medicine', 'After food', 'pill', 'coral', 'Taken 8:04'],
    ['9:00', 'Daily check-in', '“I’m okay”', 'heart', 'sky', 'Done'],
    ['13:00', 'Lunch', 'From your diet chart', 'bowl', 'leaf', 'Done'],
    ['16:30', 'Visit with Dr. Rao', 'Clinic', 'cross', 'green', 'Done'],
    ['20:00', 'Evening medicine', 'From signed prescription', 'pill', 'coral', 'Taken']
  ];
  let due = 2, snoozed = false;
  $('#dayList').innerHTML = day.map(([t, n, d, i, c], k) => `<li style="--n:${k};--k:var(--${c})"><time>${t}</time><i class="ic">${icons[i]}</i>
    <span><strong>${n}</strong><small>${d}</small></span><mark></mark></li>`).join('');
  function drawDay() {
    $$('#dayList li').forEach((li, k) => {
      li.className = k < due ? 'done' : k === due ? 'due' : 'next';
      $('mark', li).textContent = k < due ? day[k][5] : k === due ? (snoozed ? 'Rings in 10 min' : 'Due now') : 'Coming up';
      $('.acts', li)?.remove();
      if (k === due) li.insertAdjacentHTML('beforeend', `<div class="acts"><button data-act="done">${day[k][3] === 'pill' ? 'Taken' : 'Done'}</button><button data-act="snooze">Snooze</button></div>`);
    });
    $('#dayList').style.setProperty('--p', clamp(due / (day.length - 1)));
    if (due === day.length) $('#dayNote').innerHTML = '<button class="again" data-act="again">All done. Play again</button>';
    else $('#dayNote').textContent = 'Tuesday 22 December';
  }
  $('#day').addEventListener('click', e => {
    const act = e.target.dataset.act;
    if (!act) return;
    if (act === 'done') { due++; snoozed = false; }
    if (act === 'snooze') snoozed = true;
    if (act === 'again') due = 0;
    drawDay();
    $('#day [data-act]')?.focus({ preventScroll: true });
  });
  drawDay();
}

/* ---------- Diet chart. Example dishes, all vegetarian and peanut free. ---------- */
if ($('#meals')) {
  const meals = [
    ['8:00', ['Vegetable oats, yoghurt', 'Semolina with vegetables', 'Lentil pancakes, chutney'], 'marigold', 'green'],
    ['11:00', ['One seasonal fruit', 'Cucumber and carrot sticks', 'Yoghurt with berries'], 'coral', 'marigold'],
    ['13:00', ['Rice, lentils, spinach, salad', 'Flatbread, beans, greens', 'Millet, chickpeas, tomato'], 'green', 'leaf'],
    ['17:00', ['Roasted chickpeas', 'Steamed corn', 'Toast with tomato'], 'marigold', 'coral'],
    ['20:00', ['Flatbread, mixed vegetables', 'Vegetable soup, bread', 'Rice with peas, yoghurt'], 'sky', 'green']
  ];
  $('#meals').innerHTML = meals.map(([t, d, a, b], k) => `<li style="--n:${k};--a:var(--${a});--b2:var(--${b})"><i class="plate"></i>
    <span><small>${t}</small><strong>${d[0]}</strong></span><button data-k="${k}" aria-label="Swap the ${t} meal">Swap</button></li>`).join('');
  $('#meals').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const m = meals[b.dataset.k], li = b.parentElement, name = $('strong', li);
    m.pick = ((m.pick || 0) + 1) % m[1].length;
    $('.plate', li).style.rotate = (li.turn = (li.turn || 0) + 180) + 'deg';
    if (!motion) { name.textContent = m[1][m.pick]; return; }
    name.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], 160).onfinish = () => {
      name.textContent = m[1][m.pick];
      name.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
  });
}

/* ---------- Family circle ---------- */
if ($('#levels')) {
  const sees = [['Emergency alerts', 'On', 0], ['Next visit', 'Dr. Rao, 16:30', 1], ['Shared to-do', 'Collect prescription', 1], ['Morning medicine', 'Taken 8:04', 2],
    ['Daily check-in', 'I’m okay, 9:00', 2], ['Diet chart', '5 meals today', 3], ['Selected report', 'Blood test', 3], ['Messages with doctor', 'Never shown', 9]];
  const levelFor = ['For a neighbour or friend', 'For someone who helps with visits', 'For a son, daughter or partner', 'For the main person caring for you'];
  $('#sees').innerHTML = sees.map(([a, b], n) => `<li style="--n:${n}"><small>${a}</small><p><span>${b}</span></p></li>`).join('');
  function setLevel(l) {
    $$('#levels button').forEach((b, i) => b.setAttribute('aria-pressed', i === l));
    $('#levels').style.setProperty('--l', l);
    $('#levelFor').textContent = levelFor[l];
    $$('#sees li').forEach((li, i) => {
      const on = sees[i][2] <= l;
      li.classList.toggle('on', on);
      $('p', li).setAttribute('aria-hidden', !on);
    });
  }
  $$('#levels button').forEach((b, i) => b.addEventListener('click', () => { $('#levels').used = true; setLevel(i); }));
  setLevel(2);
  if (motion) {
    setLevel(0);
    $('.c-fam').addEventListener('seen', () => [1, 2].forEach((l, i) => setTimeout(() => { if (!$('#levels').used) setLevel(l); }, 900 + i * 1000)));
  }
}

/* ---------- Emergency alert demo. Nothing is sent. ---------- */
if ($('#hold')) {
  const PETALS = 8, hold = $('#hold'), ui = $('#sosUi'), note = $('#sosNote');
  $('#flower').innerHTML = Array.from({ length: PETALS }, (_, i) => `<i style="--n:${i}"></i>`).join('');
  const people = [['Meera', 'Daughter'], ['Ravi', 'Brother'], ['Lata', 'Neighbour']];
  let from = 0, raf = 0, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const bloom = p => $$('#flower i').forEach((el, i) => el.classList.toggle('lit', p * PETALS > i + .02));
  function press(e) {
    if (from || !ui.hidden) return;
    if (e.type === 'pointerdown') try { hold.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    from = performance.now();
    hold.classList.add('down');
    const run = now => {
      const p = clamp((now - from) / 3000);
      bloom(p);
      $('#holdText').textContent = Math.max(1, Math.ceil(3 - p * 3));
      if (p < 1) raf = requestAnimationFrame(run); else armed();
    };
    raf = requestAnimationFrame(run);
  }
  function release() {
    if (!from) return;
    cancelAnimationFrame(raf);
    from = 0;
    hold.classList.remove('down');
    $('#holdText').textContent = 'Hold';
    bloom(0);
  }
  function armed() {
    release();
    bloom(1);
    hold.hidden = true;
    ui.hidden = false;
    $('#sos').classList.add('live');
    $('#safe').textContent = 'Cancel';
    $('#safe').focus({ preventScroll: true });
    $('#count').hidden = false;
    $('#contacts').innerHTML = people.map(([n, r]) => `<li><b>${n[0]}</b><span><strong>${n}</strong><small>${r}</small></span><mark>Waiting</mark></li>`).join('');
    note.textContent = 'Demo, sped up. You have 10 seconds to cancel.';
    let s = 10;
    $('#countNum').textContent = s;
    const down = () => {
      $('#countNum').textContent = --s;
      if (s > 0) later(down, 450); else alertAll();
    };
    later(down, 900);
  }
  function alertAll() {
    $('#count').hidden = true;
    $('#safe').textContent = 'I’m safe';
    note.textContent = 'Demo. Each contact’s state shows as it changes.';
    const marks = $$('#contacts mark');
    const set = (i, t, c = '') => { marks[i].textContent = t; marks[i].className = c; };
    people.forEach((_, i) => { later(() => set(i, 'Sent'), 200 + i * 250); later(() => set(i, 'Delivered'), 1300 + i * 350); });
    later(() => set(0, 'Seen'), 2700);
    later(() => { set(0, 'I’m responding', 'ok'); note.textContent = 'Demo. Meera has tapped “I’m responding”.'; }, 3800);
    later(() => set(2, 'Seen'), 4300);
  }
  $('#safe').addEventListener('click', () => {
    const cancelled = !$('#count').hidden;
    timers.forEach(clearTimeout);
    timers = [];
    ui.hidden = true;
    hold.hidden = false;
    $('#sos').classList.remove('live');
    bloom(0);
    hold.focus({ preventScroll: true });
    note.textContent = cancelled ? 'Cancelled. Nobody was alerted.' : 'Everyone is told you’re safe, and location sharing stops.';
  });
  hold.addEventListener('pointerdown', press);
  ['pointerup', 'pointercancel', 'blur'].forEach(t => hold.addEventListener(t, release));
  hold.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(e); } });
  hold.addEventListener('keyup', release);
  hold.addEventListener('contextmenu', e => e.preventDefault());
}

/* ---------- Folders ---------- */
if ($('#folders')) {
  $('#folders').innerHTML = [
    ['Blood tests', 'sky', 4], ['Prescriptions', 'marigold', 58], ['Visits', 'leaf', 30], ['Scans', 'coral', 4],
    ['Vaccinations', 'sky', 58], ['Allergies', 'green', 30], ['Referrals', 'marigold', 4]
  ].map(([t, c, x], i) => `<div class="fold" style="--i:${i};--c:var(--${c});--x:${x}%"><b>${t}</b></div>`).join('');
}

/* ---------- Pricing. Edit plans here. ---------- */
if ($('#plans')) {
  const plans = {
    people: [
      { n: 'Free', for: 'Keep your records and connect', m: 0, y: 0, c: 'leaf', f: ['Full health timeline', 'Live alarms and emergency alert', '1 diet chart, 1 family member', '5 AI summaries a month', '1 GB storage'] },
      { n: 'Plus', for: 'Understand and plan your own care', m: 2, y: 20, c: 'marigold', f: ['50 AI summaries a month', 'Unlimited diet charts', 'Result charts and visit sheet', '3 family circle members', '10 GB storage'] },
      { n: 'Premium', for: 'Look after your whole family', m: 5, y: 50, c: 'coral', f: ['Up to 6 family profiles', '10 family circle members', 'Shared family calendar', 'Travel health summary', '150 AI summaries, 50 GB, shared'] }
    ],
    doctors: [
      { n: 'Free', for: 'Try it with your first patients', m: 0, y: 0, c: 'leaf', f: ['Verified profile', '30 active patients', 'Notes and signed prescriptions', '20 AI summaries a month'] },
      { n: 'Plus', for: 'Run your own practice', m: 19, y: 190, c: 'sky', f: ['Unlimited patients', '500 AI summaries a month', 'Booking and custom templates', '2 staff accounts'] },
      { n: 'Premium', for: 'Work as a clinic or hospital team', m: 29, y: 290, c: 'green', unit: 'per doctor', f: ['Unlimited staff and departments', '1,000 AI summaries per doctor', 'Team tasks', 'Full reports'] }
    ]
  };
  const reel = [...'0123456789'].map(d => `<span>${d}</span>`).join('');
  $('#plans').innerHTML = plans.people.map(() => `<article class="plan"><header><h3></h3><p></p>
    <p class="price"><b role="img"><span aria-hidden="true">$</span></b><span class="unit"></span></p></header><ul class="ticks"></ul></article>`).join('');
  let aud = 'people', yearly = false;
  function drawPlans() {
    $$('.plan').forEach((el, i) => {
      const p = plans[aud][i], v = String(yearly ? p.y : p.m), b = $('.price b', el);
      el.style.setProperty('--c', `var(--${p.c})`);
      $('h3', el).textContent = p.n;
      $('header p', el).textContent = p.for;
      b.setAttribute('aria-label', `$${v}`);
      while (b.children.length - 1 > v.length) b.lastChild.remove();
      while (b.children.length - 1 < v.length) b.insertAdjacentHTML('beforeend', `<span class="dig" aria-hidden="true"><span>${reel}</span></span>`);
      b.offsetWidth;                                            // let new digits roll from zero
      $$('.dig > span', b).forEach((s, k) => { s.style.transform = `translateY(-${v[k]}em)`; });
      $('.unit', el).innerHTML = p.m === 0 ? 'No card<br>needed' : `${p.unit ? p.unit + '<br>' : ''}a ${yearly ? 'year' : 'month'}`;
      $('.ticks', el).innerHTML = p.f.map(x => `<li>${x}</li>`).join('');
    });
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
}

/* Stagger */
$$('.tiles article').forEach((a, i) => a.style.setProperty('--n', i % 3));
$$('.never li').forEach((a, i) => a.style.setProperty('--n', i));

/* ---------- Scroll scenes ---------- */
if (motion) {
  const small = () => innerWidth <= 860;

  const sizers = [];                                          // things to measure again on resize

  /* 1. Hero: the logo tile opens like a portal into the next section */
  if ($('.hero-wrap')) {
    const wrap = $('.hero-wrap'), hero = $('.hero'), copy = $('.hero-copy'), portal = $('#portal'), glyph = $('svg', portal);
    const tiles = $$('#mosaic .t'), home = $('#mosaic [href="#mark"]').closest('.t');
    let stick = 0, cx = 0, cy = 0, r0 = 0, R = 0;
    const measure = () => {
      stick = Math.min(0, innerHeight - hero.offsetHeight);
      hero.style.top = stick + 'px';
      cx = home.offsetWidth / 2; cy = home.offsetHeight / 2; r0 = cx;
      for (let e = home; e && e !== hero; e = e.offsetParent) { cx += e.offsetLeft; cy += e.offsetTop; }
      R = Math.hypot(Math.max(cx, hero.offsetWidth - cx), Math.max(cy, hero.offsetHeight - cy)) + 4;
      glyph.style.cssText = `left:${cx}px;top:${cy}px;width:${r0 * 1.24}px;height:${r0 * 1.24}px`;
    };
    onFrame(() => {
      const p = clamp((stick - wrap.getBoundingClientRect().top) / (wrap.offsetHeight - hero.offsetHeight));
      const q = clamp((p - .04) / .5), open = q ** 2.4;
      portal.style.visibility = q > 0 ? 'visible' : 'hidden';
      hero.classList.toggle('open', q > 0);
      hero.classList.toggle('full', q === 1);
      if (q === hero.q) return;
      hero.q = q;
      const r = r0 + (R - r0) * open;
      portal.style.clipPath = `circle(${r}px at ${cx}px ${cy}px)`;
      glyph.style.transform = `translate(-50%, -50%) rotate(${q * -14}deg) scale(${1 + open * 16})`;
      glyph.style.opacity = clamp(1.25 - q * 1.35);
      copy.style.translate = `0 ${q * -90}px`;
      copy.style.opacity = clamp(1 - q * 1.7);
      tiles.forEach((t, i) => {
        if (t === home) return;
        const dx = t.dataset.x - home.dataset.x, dy = t.dataset.y - home.dataset.y;
        t.style.translate = q ? `${dx * q * 46}px ${dy * q * 70}px` : '';
        t.style.rotate = q ? `${(i % 2 ? 1 : -1) * q * (50 + i % 5 * 22)}deg` : '';
      });
    });

    sizers.push(() => { hero.q = -1; measure(); });

    /* 2. The marigold room cools down once you are inside */
    const why = $('.why');
    onFrame(H => why.classList.toggle('cool', why.getBoundingClientRect().top < -H * .3));

  }

  /* 3. Worries start scattered, then tidy themselves */
  if ($('.pills')) {
    const pills = $$('.pills li'), pillBox = $('.pills');
    const mess = [[-60, -70, -16], [260, -160, 12], [-330, 20, 9], [300, -30, -14], [-190, 120, 18], [340, 90, 7], [-380, 170, -11], [40, 220, 15], [290, 230, -19]];
    onFrame(H => {
      const m = (1 - clamp((H * .95 - pillBox.getBoundingClientRect().top) / (H * .62))) ** 2, k = Math.min(1, innerWidth / 1300);
      pills.forEach((p, i) => { const [x, y, r] = mess[i]; p.style.transform = m < .001 ? '' : `translate(${x * m * k}px, ${y * m * k}px) rotate(${r * m}deg)`; });
    });

  }

  /* 4. Dark sections grow from a card to full width */
  $$('.problem, .sos').forEach(s => onFrame(H => {
    const r = s.getBoundingClientRect();
    if (r.top > H || r.bottom < 0) return;
    const a = 1 - clamp((H - r.top) / (H * .75)), b = 1 - clamp(r.bottom / (H * .6)), m = Math.max(a, b);
    s.style.clipPath = m > .001 ? `inset(${b * 40}px ${m * 6}vw ${b * 10}px round ${m * 64}px)` : '';
  }));

  /* 5. Crossing bands: always moving, faster when you scroll */
  if ($('.bands')) {
    const bands = $$('.band').map((b, i) => {
      const ul = $('ul', b);
      for (let k = 0; k < 3; k++) { const c = ul.cloneNode(true); c.setAttribute('aria-hidden', 'true'); ul.after(c); }
      return { row: $('.band-in', b), ul, dir: i ? 1 : -1, x: 0 };
    });
    let rolling = false;
    const roll = () => {
      if (!rolling) return;
      bands.forEach(b => {
        const w = b.ul.offsetWidth;
        b.x = (b.x + b.dir * (1.3 + Math.abs(velocity) * .55)) % w;
        b.row.style.transform = `translateX(${b.dir > 0 ? b.x - w : b.x}px) skewX(${clamp(velocity * -.35, -14, 14)}deg)`;
      });
      requestAnimationFrame(roll);
    };
    new IntersectionObserver(([e]) => { const was = rolling; rolling = e.isIntersecting; if (rolling && !was) roll(); }).observe($('.bands'));

  }

  /* 6. Visit cards fall back in 3D as the next one covers them */
  const cards = $$('.card');
  onFrame(() => cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next) return;
    if (small()) { c.style.transform = c.style.filter = ''; return; }
    const over = clamp(1 - (next.offsetTop - c.offsetTop - 12) / (c.offsetHeight + 8));
    c.style.transform = over > 0 ? `perspective(1500px) rotateX(${over * -9}deg) scale(${1 - over * .08})` : '';
    c.style.filter = over > 0 ? `brightness(${1 - over * .16})` : '';
  }));

  /* 7. Features slide sideways while the page is pinned */
  if ($('.features')) {
    const feat = $('.features'), track = $('.track');
    let run = 0;
    const measureTrack = () => {
      run = small() ? 0 : Math.max(0, track.scrollWidth - innerWidth);
      feat.style.height = run ? `${run + innerHeight}px` : '';
    };
    onFrame(H => {
      if (!run) { track.style.transform = ''; return; }
      const p = clamp(-feat.getBoundingClientRect().top / (feat.offsetHeight - H));
      track.style.transform = `translateX(${-p * run}px) skewX(${clamp(velocity * -.09, -5, 5)}deg)`;
      $('#trackBar').style.transform = `scaleX(${p})`;
    });

    sizers.push(measureTrack);
  }

  const remeasure = () => { sizers.forEach(fn => fn()); tick(); };
  addEventListener('resize', remeasure);
  document.fonts?.ready.then(remeasure);
  remeasure();
}
