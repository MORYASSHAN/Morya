/* Tile wipe between pages. Loaded right after <div class="wipe">, so the
   screen is covered before anything else paints. The CSS clears it by itself. */
(() => {
  const el = document.querySelector('.wipe'), root = document.documentElement;
  const same = a => a.protocol === location.protocol && a.host === location.host, ready = new Set([location.pathname]);
  ['pointerover', 'focusin', 'touchstart'].forEach(t => addEventListener(t, e => {
    const a = e.target.closest?.('a[href]');
    if (!a || !same(a) || ready.has(a.pathname)) return;
    ready.add(a.pathname);
    document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: a.pathname }));
  }, { passive: true }));

  if (!root.classList.contains('motion')) return;
  const cols = innerWidth > 860 ? 8 : 4, rows = Math.max(3, Math.round(innerHeight / (innerWidth / cols)));
  const paint = ['marigold', 'coral', 'green', 'sky', 'leaf'];
  el.style.setProperty('--cols', cols);
  el.style.setProperty('--rows', rows);
  el.innerHTML = Array.from({ length: cols * rows }, (_, i) => {
    const x = i % cols, y = Math.floor(i / cols);
    return `<i class="k${(x * 3 + y) % 4}" style="--c:var(--${paint[(x * 2 + y * 3) % 5]});--o:${(x + y) / (cols + rows)}"></i>`;
  }).join('');

  addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || !same(a)) return;
    if (a.pathname === location.pathname && a.hash) return;      // jump on this page
    e.preventDefault();
    el.classList.add('cover');
    setTimeout(() => { location.href = a.href; }, 720);
  });
  /* back button: pages kept in memory must not stay covered */
  addEventListener('pageshow', e => { if (e.persisted) el.classList.remove('cover'); });
})();
