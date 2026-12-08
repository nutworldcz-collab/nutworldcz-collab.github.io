// Product search for expedice sheets (alza / vilgain / albi).
// Filters the order table and the summary by product code or name (accent-insensitive, all words must match)
// and shows totals for what was found. Re-applies itself after every re-render (sync, edits).
(function () {
  const PAGE = location.pathname.split('/').pop() || 'index';
  const SS_KEY = 'nw_exp_search_' + PAGE;
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[_\-\u2013\u2014]+/g, ' ');

  const css = document.createElement('style');
  css.textContent = `
.exp-search{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 14px;padding:10px 14px;
  background:var(--surface);border:1px solid var(--border);border-radius:var(--r,10px);}
.exp-search-box{position:relative;flex:1 1 280px;min-width:0;}
.exp-search input{width:100%;padding:9px 34px 9px 36px;border:1.5px solid var(--border);border-radius:99px;
  background:var(--surface2,#faf7f4);color:var(--fg);font:500 14px "Source Sans 3",Arial,sans-serif;outline:none;}
.exp-search input:focus{border-color:var(--brown,#83502e);}
.exp-search-ico{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-size:14px;pointer-events:none;}
.exp-search-x{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:none;background:none;
  color:var(--fg-muted);font-size:16px;cursor:pointer;padding:2px 6px;display:none;}
.exp-search-res{font:600 13px "Source Sans 3",Arial,sans-serif;color:var(--fg-muted);}
.exp-search-res b{color:var(--fg);}
.exp-search-res .r-rem{color:var(--amber,#f7ab31);}
.exp-search-res .r-none{color:var(--danger,#da1668);}`;
  document.head.appendChild(css);

  const bar = document.createElement('div');
  bar.className = 'exp-search';
  bar.innerHTML = '<div class="exp-search-box"><span class="exp-search-ico">🔎</span>' +
    '<input type="search" data-exp-search="1" placeholder="Hledat produkt — kód nebo název (např. 450W, tubus, mandle)…" autocomplete="off">' +
    '<button class="exp-search-x" type="button" title="Zrušit hledání">✕</button></div>' +
    '<div class="exp-search-res"></div>';
  const topbar = document.querySelector('.topbar');
  if (topbar) topbar.after(bar); else document.body.prepend(bar);
  const inp = bar.querySelector('input');
  const clr = bar.querySelector('.exp-search-x');
  const res = bar.querySelector('.exp-search-res');

  const words = () => norm(inp.value).split(/\s+/).filter(Boolean);
  const hit = (text, ws) => { const t = norm(text); return ws.every(w => t.includes(w)); };
  const sent = r => r.manualDone ? r.total : (r.shipments || []).reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const fmt = n => Number(n).toLocaleString('cs-CZ');

  function apply() {
    const ws = words();
    clr.style.display = ws.length ? 'block' : 'none';
    const rows = (typeof state !== 'undefined' && state && state.rows) || [];
    const show = new Set();
    rows.forEach(r => { if (!ws.length || hit(r.name + ' ' + (r.order || ''), ws)) show.add(String(r.id)); });

    const tbody = document.getElementById('tbody');
    if (tbody) {
      tbody.querySelectorAll('tr[data-id]').forEach(tr => { tr.style.display = show.has(tr.dataset.id) ? '' : 'none'; });
      tbody.querySelectorAll('tr.order-hdr').forEach(tr => {
        const ord = tr.dataset.order;
        const any = rows.some(r => ((r.order || '') === ord || (!r.order && ord === '—')) && show.has(String(r.id)));
        tr.style.display = any ? '' : 'none';
      });
    }
    document.querySelectorAll('#summaryBody .sum-row').forEach(el => {
      el.style.display = !ws.length || hit(el.textContent, ws) ? '' : 'none';
    });

    if (!ws.length) { res.textContent = ''; return; }
    const found = rows.filter(r => show.has(String(r.id)));
    if (!found.length) { res.innerHTML = '<span class="r-none">Nic nenalezeno</span>'; return; }
    const tot = found.reduce((s, r) => s + (Number(r.total) || 0), 0);
    const snt = found.reduce((s, r) => s + Math.min(sent(r), Number(r.total) || 0), 0);
    const ords = new Set(found.map(r => r.order || '—')).size;
    res.innerHTML = `<b>${found.length}</b> řádků v <b>${ords}</b> obj. · objednáno <b>${fmt(tot)} ks</b> · ` +
      `odesláno <b>${fmt(snt)}</b> · zbývá <b class="r-rem">${fmt(Math.max(tot - snt, 0))} ks</b>`;
  }

  inp.addEventListener('input', () => {
    try { sessionStorage.setItem(SS_KEY, inp.value); } catch (e) {}
    apply();
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Escape') { inp.value = ''; inp.dispatchEvent(new Event('input')); } });
  clr.addEventListener('click', () => { inp.value = ''; inp.dispatchEvent(new Event('input')); inp.focus(); });

  // Re-filter whenever the page re-renders its table or summary.
  let pending = false;
  const later = () => { if (pending) return; pending = true; requestAnimationFrame(() => { pending = false; apply(); }); };
  ['tbody', 'summaryBody'].forEach(id => {
    const el = document.getElementById(id);
    if (el) new MutationObserver(later).observe(el, { childList: true });
  });

  const q = new URLSearchParams(location.search).get('q');
  try { inp.value = q != null ? q : (sessionStorage.getItem(SS_KEY) || ''); } catch (e) { if (q) inp.value = q; }
  apply();
})();
