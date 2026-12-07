// 🆕 Nový pohled výrobního rozkladu (Jan 2026-12-06: „princip stejný, jen přehlednější“).
// Same grouping as Druh: one kind = one block with every use (doypacks by weight, bags for gifts + which gifts), but:
// collapsible blocks (name without weight, summary „kam“), oldest first, done blocks down, „✓ Celé“, raw material on the
// balírna in the header (→ dofas), „Co dělám“ filter + workplace tiles remembered per person, 2 columns on a PC.
// Rows are the normal rows of the page (makeProductRow) → ticking, lots, hand-overs, labels, dofas work as before.
// Old view untouched: the „🆕 Nový pohled“ button switches (remembered per person on this device).
(function () {
  if (!document.getElementById('view-druh')) return;
  const me = () => { try { return localStorage.getItem('nw_me') || ''; } catch (e) { return ''; } };
  const get = (k, d) => { try { const v = localStorage.getItem('nw_nv_' + k + '|' + me()); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem('nw_nv_' + k + '|' + me(), JSON.stringify(v)); } catch (e) {} };
  const rep = () => { try { return REPORT; } catch (e) { return null; } };   // `let REPORT` of the page (not on window)
  const at = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const NV = window.NV = {on: get('on', false), p: [], g: [], misto: get('misto', 'vse'), open: new Set(get('open', [])),
                          dilna: null, dofas: {}};

  // ── styles (only inside the new view)
  const css = document.createElement('style');
  css.textContent = `
#view-novy.active{background:#6fa044;border-color:#6fa044;color:#fff}
.nv-bar{max-width:1400px;margin:8px auto 0;padding:0 16px}
.nv-mista{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:8px}
.nv-misto{background:var(--bg3);border:2px solid var(--border);border-radius:12px;padding:9px 12px;cursor:pointer;text-align:left;font:inherit;color:var(--fg)}
.nv-misto.on{border-color:var(--fg);box-shadow:0 0 0 3px rgba(92,56,31,.15)}
.nv-misto b{display:block;font-size:14px}.nv-misto span{font-size:12px;color:var(--fg2)}.nv-misto span i{font-style:normal;font-weight:800;color:var(--fg);font-size:15px}
.nv-co{display:flex;gap:6px;flex-wrap:wrap;align-items:center;background:var(--bg3);border:2px solid var(--border);border-radius:12px;padding:8px 10px}
.nv-co .l{font-weight:800;color:var(--fg);font-size:13px;margin-right:2px}
.nv-f{padding:7px 12px;border-radius:18px;background:var(--bg2);font-weight:700;font-size:13px;color:var(--fg);cursor:pointer;border:2px solid transparent;font-family:inherit}
.nv-f.on{background:#6fa044;color:#fff}.nv-f.g{background:var(--bg);border-color:var(--border);font-size:12px}.nv-f.g.on{background:#6fa044;border-color:#6fa044}
.nv-co .pam{font-size:11px;color:var(--fg2);margin-left:auto}
.nv-grid{display:grid;grid-template-columns:1fr;gap:10px;padding:4px 0 8px}
@media(min-width:1300px){.nv-grid{grid-template-columns:1fr 1fr;align-items:start}}
.nv-blok{border:1.5px solid var(--border);border-radius:12px;background:var(--bg3)}
.nv-blok.nv-hotovo{opacity:.65}
.nv-hlava{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 12px;background:var(--bg2);cursor:pointer;user-select:none}
.nv-blok.zav .nv-hlava{border-bottom:0}
.nv-nazev{font:800 16px 'Exo 2',sans-serif;color:var(--fg) !important}
.nv-ks{font-size:13px;color:var(--fg2)}.nv-ks b{color:var(--fg);font-size:15px}
.nv-st{font-size:12px;font-weight:800;background:#fde3ec;color:#b0124f;border-radius:10px;padding:2px 8px}
.nv-sk{font-size:12px;font-weight:700;border-radius:10px;padding:2px 8px;text-decoration:none;white-space:nowrap}
.nv-sk.ok{background:#e6f2dc;color:#3f6b22}.nv-sk.malo{background:#fff1d6;color:#8a5a00}
.nv-pp{margin-left:auto;font-size:12px;font-weight:800;color:var(--fg2);white-space:nowrap}
.nv-blok.nv-hotovo .nv-pp{color:#3f6b22}
.nv-tog{display:inline-block;transition:.15s;color:var(--fg2)}.nv-blok.zav .nv-tog{transform:rotate(-90deg)}
.nv-kam{flex-basis:100%;font-size:12.5px;color:var(--fg)}
.nv-kod{font-family:monospace;font-size:12px;font-weight:700;background:#fff;border:1px solid #c8976a;color:#5c381f;border-radius:5px;padding:0 6px;margin-left:4px;letter-spacing:0;text-transform:none;white-space:nowrap}
.nv-dkody{margin-top:3px;line-height:1.9}.nv-dkody .nv-kod{margin:0 2px 0 0;font-weight:600}
[data-nvk]{cursor:pointer}.nv-kod[data-nvk]:hover{background:#f7ab31;border-color:#f7ab31;color:#fff}
.prod-code[data-nvk]:hover,.prod-code-inline[data-nvk]:hover,.ing-src-code[data-nvk]:hover{color:#da1668;text-decoration:underline}
.nv-pn{position:absolute;max-height:calc(100vh - 16px);overflow:auto;z-index:9999;background:#fff;border:2px solid #c8976a;border-radius:12px;box-shadow:0 8px 28px rgba(60,30,10,.25);padding:12px 14px;font-size:13px;color:#3b2414}
.nv-pn .m{color:#8a6a50;font-size:12px}.nv-pn-x{position:absolute;top:6px;right:8px;border:0;background:none;font-size:15px;cursor:pointer;color:#8a6a50}
.nv-pn-top{display:flex;gap:10px;align-items:flex-start;padding-right:16px}.nv-pn-top img{width:96px;height:96px;object-fit:cover;border-radius:8px;border:1px solid #eadbc8;flex:none}
.nv-pn-n{font-weight:700;margin:4px 0 2px;line-height:1.25}.nv-pn-o{margin-top:8px;font-size:12px;line-height:1.4}
.nv-pn-l{margin-top:10px;display:flex;gap:8px;flex-wrap:wrap}.nv-pn-l a{background:#83502e;color:#fff;text-decoration:none;border-radius:8px;padding:5px 10px;font-weight:700;font-size:12px}
.nv-blok.zav .variant-items{display:none}
.nv-hledam .nv-blok.zav .variant-items{display:block}
.nv-blok .product-row[hidden],.nv-blok[hidden]{display:none !important}
.nv-blok .product-row:not([hidden]){display:flex !important;align-items:center;gap:8px;padding:9px 10px;cursor:pointer}
.nv-blok .product-row>.ing-name-wrap,.nv-blok .product-row>.prod-name{flex:1}
.nv-blok .done-check{opacity:1 !important;width:28px;height:28px;border:2.5px solid #c8976a;border-radius:7px;display:flex;align-items:center;justify-content:center;
  font-size:16px;color:transparent;background:var(--bg3)}
.nv-blok .product-row.done .done-check{background:#6fa044;border-color:#6fa044;color:#fff}
.nv-blok .product-row.nv-cast .done-check{background:#f7ab31;border-color:#f7ab31}
.nv-blok .qty-badge{font:800 18px 'Exo 2',sans-serif;text-align:right;min-width:46px;flex-shrink:0}
.nv-blok .ing-name-wrap,.nv-blok .prod-name{min-width:0}
.nv-blok .prod-name{font-size:14.5px}
.nv-blok .prod-code{font-size:11px;opacity:.6}
.nv-typ{font-size:12px;color:var(--fg2);font-weight:600}
.nv-g{color:var(--fg2)}
.nv-do{display:block;font-size:12px;color:var(--fg2);font-weight:400;margin-top:1px}
.nv-blok .ing-src-list,.nv-blok .gift-badge,.nv-blok .nh-old,.nv-blok .prod-code-inline{display:none}
.nv-orig{display:none}
.nv-dmt{display:inline-block;margin:3px 0 0 6px;font-size:11.5px;font-weight:700;border-radius:10px;padding:1px 8px;background:#e6f2dc;color:#3f6b22;white-space:nowrap}
.nv-dmt.brzy{background:#fff1d6;color:#8a5a00}.nv-dmt.pryc{background:#fde3ec;color:#b0124f}
.nv-dmt.sur{background:transparent;border:1.5px solid #6fa044;color:var(--fg)}.nv-dmt.sur.brzy{border-color:#f7ab31}.nv-dmt.sur.pryc{border-color:#da1668}
.nv-blok a.nv-hot{cursor:default;text-decoration:none}
.nv-blok .prod-name .sklad-badge{margin-top:3px}
.nv-blok .product-row.nv-open{background:var(--bg2)}
.nv-blok .product-row.nv-open .ing-src-list{display:flex}
.nv-vic{font-size:20px;color:var(--fg3);padding:0 4px}
.nv-skryt{display:none !important}
@media(max-width:700px){.nv-mista{grid-template-columns:1fr 1fr}.nv-blok .prod-code{display:none}.nv-blok .product-row{flex-wrap:wrap}}`;
  document.head.appendChild(css);

  // ── toggle button next to Druh / Výroba
  const btn = document.createElement('button');
  btn.className = 'view-btn'; btn.id = 'view-novy'; btn.type = 'button';
  btn.title = 'Nový přehlednější pohled (stejné sdružování výrobků). Znovu klik = zpět na původní.';
  document.getElementById('view-vyroba').after(btn);
  const label = () => { btn.textContent = NV.on ? '🆕 Nový pohled ✓' : '🆕 Nový pohled'; btn.classList.toggle('active', NV.on); };
  label();
  btn.onclick = () => { NV.on = !NV.on; put('on', NV.on); label(); const v = activeView === 'vyroba' ? 'vyroba' : 'druh'; bar(); setView(v, document.getElementById('view-' + v)); };

  // ── helpers
  const gramy = it => { const m = String(it.name || '').match(/(\d+(?:[.,]\d+)?)\s*(kg|g)\b/i); if (!m) return 0;
    const n = parseFloat(m[1].replace(',', '.')); return /kg/i.test(m[2]) ? Math.round(n * 1000) : Math.round(n); };
  const fG = g => !g ? '' : g >= 1000 ? (g / 1000).toLocaleString('cs-CZ') + ' kg' : g + ' g';
  const fKg = k => k >= 10 ? Math.round(k) + ' kg' : k.toLocaleString('cs-CZ', {maximumFractionDigits: 1}) + ' kg';
  const slozka = it => it.is_gift && !String(it.code).includes('/');            // bag for a combined gift
  const jmeno = L => druhNazev((L.find(x => !x.it.is_gift) || L[0]).it);
  function radekNazev(it, naz, sl) {
    if (sl) return `<b class="nv-g">${fG(gramy(it)) || ''}</b> <span class="nv-typ">sáček → do dárku</span>`;
    let r = String(it.name || '');
    if (r.toLowerCase().startsWith(naz.toLowerCase())) r = r.slice(naz.length);
    r = r.replace(/^[\s—–-]+/, '').replace(/Množství::?\s*/i, '').replace(/(\d)\s?(g|kg)\b/gi, (a, d, u) => d + ' ' + u.toLowerCase()).trim();
    if (it.is_gift) return `🎁 ${r || it.name}`;
    return `<b class="nv-g">${r || fG(gramy(it)) || it.name}</b>`;
  }

  // ── raw material lying on the balírna (Sklad balírny) — for the header and the dofas link
  function nactiDilnu() {
    if (NV.dilna !== null || typeof SKLAD_ON === 'undefined' || !SKLAD_ON) return;
    NV.dilna = false;
    fetch('/api/sklad/dilna?zona=BALIRNA', {credentials: 'same-origin'}).then(r => r.ok ? r.json() : null).then(d => {
      if (!d) return; const m = {};
      const lot = {};
      (d.polozky || []).filter(x => x.sklad !== 'OBALY' && x.mj === 'kg').forEach(x => { const k = String(x.kod).replace(/V$/i, ''); m[k] = (m[k] || 0) + (+x.mn || 0);
        (x.jednotky || []).forEach(u => { if (u.dmt && (!lot[k] || u.dmt < lot[k].dmt)) lot[k] = {dmt: u.dmt, sarze: u.sarze || '', mn: u.mn}; }); });   // FEFO: shortest DMT first
      NV.dilna = m; NV.lot = lot; skladHlavy(); dmtRadky();
    }).catch(() => {});
  }
  function skladHlavy() {
    if (!NV.dilna) return;
    document.querySelectorAll('.nv-blok .nv-sklad').forEach(el => {
      const ma = NV.dilna[el.dataset.k] || 0, tr = +el.dataset.kg || 0;
      if (!tr) { el.innerHTML = ''; return; }
      const dof = window.NWDofas && NWDofas.on ? ` → <a href="#" data-nvdof="${at(el.dataset.id)}">🥜 dofas</a>` : '';
      el.innerHTML = ma >= tr ? `<span class="nv-sk ok" title="Na balírně leží ${fKg(ma)}">📦 na balírně ${fKg(ma)} ✓</span>`
        : `<span class="nv-sk malo" title="Na balírně leží ${fKg(ma)}, potřeba ~${fKg(tr)}">📦 na balírně ${ma ? fKg(ma) : '0'} / ~${fKg(tr)}${dof}</span>`;
    });
  }

  // ── the new renderer (replaces renderSections only while NV.on)
  const _rs = window.renderSections;
  window.renderSections = function (shopKey) { return NV.on ? nvRender(shopKey) : _rs(shopKey); };
  function nvRender(shopKey) {
    const parents = REPORT[shopKey].rozklad || [], box = document.getElementById(`${shopKey}-sections`), gs = buildGiftSources(shopKey);
    let grand = 0;
    box.innerHTML = parents.map(p => {
      const items = [];
      p.groups.forEach(g => g.variants.forEach(v => v.items.forEach(it => { const q = getQty(it, activeDate); if (q > 0) items.push({it, q, g: g.group}); })));
      if (!items.length) return '';
      const tot = items.reduce((a, x) => a + x.q, 0); grand += tot;
      const dr = new Map();
      items.forEach(x => { const k = druhKlic(x.it); if (!dr.has(k)) dr.set(k, []); dr.get(k).push(x); });
      const bloky = [...dr.entries()].map(([k, L]) => ({k, L, q: L.reduce((a, x) => a + x.q, 0), g: L[0].g,
        st: Math.max(0, ...L.map(x => stariDny(x.it)))})).sort((a, b) => b.st - a.st || b.q - a.q);
      return `<div class="parent-section nv-sek" data-p="${at(p.parent)}">
        <div class="parent-header"><div class="parent-stripe" style="background:${p.color}"></div><span class="parent-emoji">${p.emoji}</span>
          <span class="parent-title" style="color:${p.color}">${p.parent}</span><span class="parent-total" style="color:${p.color}">${tot}<small>ks</small></span></div>
        <div class="group-block"><span class="group-sub-title" hidden>${at(p.parent)}</span>
          <div class="nv-grid">${bloky.map(b => blok(b, p, gs, shopKey)).join('')}</div></div></div>`;
    }).join('');
    const tEl = document.getElementById(`${shopKey}-total`);
    if (tEl) tEl.innerHTML = `Celkem položek k výrobě: <strong>${grand} ks</strong>`;
    nactiDilnu();
    return grand;
  }
  const _rpv = window.renderProcessView;
  window.renderProcessView = function (shopKey) { return NV.on ? nvProces(shopKey) : _rpv(shopKey); };
  function nvProces(shopKey) {
    const box = document.getElementById(`${shopKey}-sections`), gs = buildGiftSources(shopKey);
    const by = {}; PROCESS_GROUPS.forEach(pg => by[pg.label] = {});
    getAllItems(shopKey).forEach(it => { const pr = classifyProcess(it.name), pd = classifyProductGroup(it.name);
      (by[pr][pd] = by[pr][pd] || []).push({it, q: it.qty_active, g: pd}); });
    let grand = 0;
    box.innerHTML = PROCESS_GROUPS.map(pg => {
      const sub = Object.entries(by[pg.label] || {}).map(([pn, X]) => ({pn, X, q: X.reduce((a, x) => a + x.q, 0), st: Math.max(0, ...X.map(x => stariDny(x.it)))})).filter(x => x.q > 0).sort((a, b) => b.st - a.st || b.q - a.q);
      if (!sub.length) return '';
      const tot = sub.reduce((a, x) => a + x.q, 0); grand += tot;
      const P = {parent: pg.label, color: pg.color, emoji: pg.emoji};
      return `<div class="parent-section nv-sek" data-p="${at(pg.label)}">
        <div class="parent-header"><div class="parent-stripe" style="background:${pg.color}"></div><span class="parent-emoji">${pg.emoji}</span>
          <span class="parent-title" style="color:${pg.color}">${pg.label}</span><span class="parent-total" style="color:${pg.color}">${tot}<small>ks</small></span></div>` +
        sub.map(({pn, X, q}) => {
          const dr = new Map(); X.forEach(x => { const k = druhKlic(x.it); if (!dr.has(k)) dr.set(k, []); dr.get(k).push(x); });
          const bloky = [...dr.entries()].map(([k, L]) => ({k, L, q: L.reduce((a, x) => a + x.q, 0), g: pn,
            st: Math.max(0, ...L.map(x => stariDny(x.it)))})).sort((a, b) => b.st - a.st || b.q - a.q);
          return `<div class="group-block"><div class="group-subheader nv-podsk"><span class="group-sub-title">${at(pn)}</span>
            <span class="group-sub-total" style="color:${pg.color}">${q}<small>ks</small></span></div>
            <div class="nv-grid">${bloky.map(b => blok(b, P, gs, shopKey + '|v')).join('')}</div></div>`;
        }).join('') + '</div>';
    }).join('');
    const tEl = document.getElementById(`${shopKey}-total`);
    if (tEl) tEl.innerHTML = `Celkem položek k výrobě: <strong>${grand} ks</strong>`;
    nactiDilnu();
    return grand;
  }
  function blok(b, p, gs, shop) {
    // a bag for a combined gift = has gifts in darky_kombinovane; a bare code without them is a one-product gift (kelímek 3615)
    b.L.forEach(x => { x.src = slozka(x.it) ? (gs[`${x.it.code}:${gramy(x.it)}`] || []) : []; x.sl = x.src.length > 0; });
    const L = b.L.slice().sort((x, y) => (x.sl - y.sl) || (x.it.is_gift - y.it.is_gift) || gramy(y.it) - gramy(x.it) || y.q - x.q);
    const naz = jmeno(L), id = shop + '|' + p.parent + '|' + b.k;
    const kg = L.reduce((a, x) => a + x.q * gramy(x.it), 0) / 1000;
    const doy = [...new Set(L.filter(x => !x.it.is_gift).map(x => fG(gramy(x.it))).filter(Boolean))];
    const sac = L.filter(x => x.sl), sacG = [...new Set(sac.map(x => fG(gramy(x.it))).filter(Boolean))];
    const darky = new Set(sac.flatMap(x => x.src.map(s => s.code)));
    const jed = L.filter(x => x.it.is_gift && !x.sl).length;
    // codes always visible (Jan 2026-12-07): the main product number (89) + every gift code made from this kind
    const cist = c => String(c || '').replace(/^SKX/i, '');
    const motiv = c => /^\d+X\d\dX/i.test(c);           // 9604X01XHARA = a gift with a motif (kelímek…), not the product
    const vlastni = L.filter(x => !x.it.is_gift || x.sl).map(x => cist(x.it.code).split('/')[0]).filter(Boolean);
    const hlavni = [...new Set(vlastni.filter(c => !motiv(c)))];
    const darkyKody = [...new Set([...darky].map(cist).concat(L.filter(x => x.it.is_gift && !x.sl).map(x => cist(x.it.code)), vlastni.filter(motiv)).filter(Boolean))];
    const kam = [doy.length ? `⚖️ ${doy.join(' · ')}` : '', sac.length ? `🎁 sáčky ${sacG.join(' · ')} do ${darky.size || sac.length} ${(darky.size || sac.length) === 1 ? 'dárku' : 'dárků'}` : '',
                 jed ? `🎁 ${jed}× hotový dárek` : ''].filter(Boolean).join(' &nbsp;·&nbsp; ');
    NV.dofas[id] = {};
    L.forEach(x => { const c = kodVarianty(x.it); NV.dofas[id][c] = (NV.dofas[id][c] || 0) + x.q; });
    const rows = L.map(x => {
      let h = makeProductRow(x.it, x.q, p.color, gs);
      const src = x.src;
      const kam1 = src.length ? `<span class="nv-do">→ ${src.map(s => `${at(s.name)} <b>${s.qty}×</b>`).join(' · ')}</span>` : '';
      h = h.replace(`<span class="prod-name">${x.it.name}`, `<span class="prod-name" title="${at(x.it.name)}"><span class="nv-orig">${x.it.name}</span>${radekNazev(x.it, naz, x.sl)}${kam1}`);
      return h.replace(/<\/div>\s*$/, '<span class="nv-vic" title="Beru si / Zadat úkol">›</span></div>');
    }).join('');
    return `<div class="variant-card nv-blok${NV.open.has(id) ? '' : ' zav'}" data-nv="${at(id)}" data-p="${at(p.parent)}" data-g="${at(b.g)}">
      <div class="variant-header nv-hlava" style="border-left:4px solid ${p.color}">
        <span class="variant-title nv-nazev">${at(naz)}${hlavni.length ? ` ${hlavni.map(c => `<span class="nv-kod" data-nvk="${at(c)}" title="Hlavní kód produktu — klikni pro náhled">${at(c)}</span>`).join(' ')}` : ''}</span>
        <span class="nv-ks"><b>${b.q}</b> ks${kg >= 0.05 ? ' · ~' + fKg(kg) : ''}</span>
        ${b.st >= 3 ? `<span class="nv-st" title="Nejstarší objednávka čeká ${b.st} dní">🔴 ${b.st} dní</span>` : ''}
        <span class="nv-sklad" data-k="${at(b.k)}" data-kg="${kg}" data-id="${at(id)}"></span>
        <span class="nv-pp"></span>
        <button type="button" class="nh-cela" onclick="event.stopPropagation();celaKarta(this)" title="Odškrtnout celý blok najednou (znovu = vrátit)">✓ Celé</button>
        <span class="nv-tog">▾</span>
        <div class="nv-kam">${kam}${darkyKody.length ? `<div class="nv-dkody" title="Kódy dárků, do kterých se tenhle druh vyrábí">🎁 dárky: ${darkyKody.map(c => `<span class="nv-kod" data-nvk="${at(c)}" title="Klikni — co je to za dárek">${at(c)}</span>`).join(' ')}</div>` : ''}</div>
        <span class="variant-total" data-vtotal="${b.q}" hidden></span>
      </div>
      <div class="variant-items">${rows}</div></div>`;
  }

  // ── after every tick / sync: block progress, auto-open what is in progress, done blocks down, filters
  const _ads = window.applyDoneState;
  window.applyDoneState = function () { _ads.apply(this, arguments); if (NV.on) po(); };
  function po() {
    if (activeView !== 'druh' && activeView !== 'vyroba') { document.querySelectorAll('.nv-skryt').forEach(x => x.classList.remove('nv-skryt')); return; }
    document.querySelectorAll('.nv-blok').forEach(c => {
      const R = [...c.querySelectorAll('.product-row[data-code]')];
      R.forEach(r => r.classList.toggle('nv-cast', !r.classList.contains('done') && /◐/.test(r.title || '')));
      const n = R.length, d = R.filter(r => r.classList.contains('done')).length, cast = R.some(r => r.classList.contains('nv-cast'));
      c.querySelector('.nv-pp').textContent = d === n ? '✓ hotovo' : `${cast ? '◐ ' : ''}${d} / ${n} hotovo`;
      const hot = n > 0 && d === n, was = c.classList.contains('nv-hotovo');
      c.classList.toggle('nv-hotovo', hot);
      if (cast && !c.dataset.auto) { c.dataset.auto = 1; c.classList.remove('zav'); }
      if (hot && !was) c.parentElement.appendChild(c);                            // finished → to the end
      if (!hot && was) c.parentElement.prepend(c);
      c.classList.toggle('nv-prazdny', R.length > 0 && R.every(r => r.hidden));
    });
    skladHlavy(); filtr(); mista(); dmtRadky(); hotoveBadge();
  }

  // ── ⏳ DMT + lot of the last production right on the row (Jan 2026-12-06) — one request for all products, 2 min cache
  let LOTY = null, LOTY_T = 0;
  function dmtRadky() {
    if (typeof SKLAD_ON === 'undefined' || !SKLAD_ON) return;
    if (!LOTY || Date.now() - LOTY_T > 120000) {
      if (LOTY_T >= 0) { LOTY_T = -1; fetch('/api/sklad/posledni_vyroby', {credentials: 'same-origin'}).then(r => r.ok ? r.json() : {})
        .then(d => { LOTY = d || {}; LOTY_T = Date.now(); dmtRadky(); }).catch(() => { LOTY_T = Date.now(); }); }
      if (!LOTY) return;
    }
    const dnes = new Date(TODAY);
    document.querySelectorAll('.nv-blok .product-row[data-code]').forEach(r => {
      // the raw material lying on the balírna (FEFO) is what gets packed now → its DMT for every gramáž of the kind;
      // without it, the DMT of the last production of this exact product (Jan 2026-12-06: „DMT jen u jednoho, stejný druh“)
      const sk = r.closest('.nv-blok') && r.closest('.nv-blok').querySelector('.nv-sklad'), su = sk && NV.lot && NV.lot[sk.dataset.k];
      const k = String(r.dataset.vref || r.dataset.code || '').replace(/^SKX/i, ''), vy = LOTY[k] || LOTY[k.replace(/(\/\d+)G$/i, '$1')];
      // no own production of this gramáž → newest production of any gramáž of the same kind (same raw material)
      let dr = null;
      if (!su && !vy && r.closest('.nv-blok')) r.closest('.nv-blok').querySelectorAll('.product-row[data-code]').forEach(o => {
        const ok = String(o.dataset.vref || o.dataset.code || '').replace(/^SKX/i, ''), ox = LOTY[ok] || LOTY[ok.replace(/(\/\d+)G$/i, '$1')];
        if (ox && ox.dmt && (!dr || String(ox.cas) > String(dr.cas))) dr = Object.assign({kod: ok}, ox); });
      const x = su || vy || dr;
      let el = r.querySelector('.nv-dmt');
      if (!x || !x.dmt) { if (el) el.remove(); return; }
      if (!el) { el = document.createElement('span'); el.className = 'nv-dmt'; (r.querySelector('.prod-name') || r).appendChild(el); }
      const [y, m, d] = x.dmt.split('-'), dni = Math.round((new Date(x.dmt) - dnes) / 864e5);
      el.className = 'nv-dmt' + (su ? ' sur' : '') + (dni < 0 ? ' pryc' : dni < 60 ? ' brzy' : '');
      el.textContent = `⏳ DMT ${+d}. ${+m}. ${y}`;
      const c = String(x.cas || '').slice(0, 10).split('-');
      el.title = su ? `Surovina na balírně, bere se první (nejkratší DMT): šarže ${su.sarze || '?'} · ${String(su.mn).replace('.', ',')} kg${dni < 0 ? ' — PROŠLÉ' : dni < 60 ? ' — končí do ' + dni + ' dní' : ''}`
        : (dr ? `Stejný druh (${dr.kod}) — ` : '') + `Poslední výroba: šarže ${x.sarze}${c.length === 3 ? ' · ' + (+c[2]) + '. ' + (+c[1]) + '.' : ''} (${x.doklad}, ${x.ks} ks)${dni < 0 ? ' — PROŠLÉ' : dni < 60 ? ' — končí do ' + dni + ' dní' : ''}`;
    });
  }

  // ── 📦 finished stock badge in the new view: „vyrobit“ said nothing (everything listed is to be made) and led away
  //    to the warehouse page → hidden; stock shown as „hotové X“ without a link (Jan 2026-12-06)
  function hotoveBadge() {
    document.querySelectorAll('.nv-blok a.sklad-badge[href*="sklad.html?kod="]').forEach(b => {
      const m = b.textContent.match(/📦\s*(\d+)\s*(✓|· chybí (\d+))?/);
      if (!m || b.classList.contains('nic')) { b.style.display = 'none'; return; }
      b.removeAttribute('href'); b.removeAttribute('target'); b.classList.add('nv-hot');
      b.textContent = m[3] ? `📦 hotové ${m[1]} · vyrobit ${m[3]}` : `📦 hotové ${m[1]} ✓`;
    });
  }
  if (typeof window.skladBadges === 'function') { const _sb = window.skladBadges; window.skladBadges = function () { const r = _sb.apply(this, arguments); try { hotoveBadge(); } catch (e) {} return r; }; }

  // ── „Co dělám“ (kinds) + workplace tiles
  function filtr() {
    const misto = NV.misto;
    document.querySelectorAll('.tab-content').forEach(tab => {
      tab.querySelectorAll('.nv-sek').forEach(sec => {
        const p = sec.dataset.p, okP = !NV.p.length || NV.p.includes(p);
        const gs = NV.g.filter(x => x.startsWith(p + '|'));
        let vis = 0;
        sec.querySelectorAll('.nv-blok').forEach(c => {
          let ok = okP && (!gs.length || gs.includes(p + '|' + c.dataset.g)) && misto !== 'dar';
          if (ok && (misto === 'doy' || misto === 'sac')) {
            let any = 0;
            c.querySelectorAll('.product-row[data-code]').forEach(r => { const bag = !!r.querySelector('.gift-badge');
              const k = misto === 'doy' ? !bag : bag; r.classList.toggle('nv-skryt', !k); any += k; });
            ok = any > 0;
          } else c.querySelectorAll('.product-row.nv-skryt').forEach(r => r.classList.remove('nv-skryt'));
          c.classList.toggle('nv-skryt', !ok || c.classList.contains('nv-prazdny')); vis += ok;
        });
        sec.querySelectorAll('.nv-podsk').forEach(h => { const gb = h.closest('.group-block');
          gb.classList.toggle('nv-skryt', ![...gb.querySelectorAll('.nv-blok')].some(c => !c.classList.contains('nv-skryt'))); });
        sec.classList.toggle('nv-skryt', !vis);
      });
      tab.querySelectorAll('details.nh-fold').forEach(d => { d.classList.toggle('nv-skryt', misto === 'doy' || misto === 'sac'); if (misto === 'dar') d.open = true; });
      tab.querySelectorAll('[id$="-sections"]').forEach(s => s.classList.toggle('nv-skryt', misto === 'dar'));
    });
  }
  function mista() {
    const el = document.getElementById('nv-mista'); if (!el) return;
    const tab = document.querySelector('.tab-content.active'); if (!tab) return;
    let doy = 0, sac = 0, dar = 0;
    tab.querySelectorAll('.nv-blok .product-row[data-code]:not(.done)').forEach(r => { const q = +r.dataset.qty || 0; if (r.querySelector('.gift-badge')) sac += q; else doy += q; });
    tab.querySelectorAll('details.nh-fold .product-row[data-code]:not(.done)').forEach(r => { dar += +r.dataset.qty || 0; });
    const T = {vse: doy + sac + dar, doy, sac, dar};
    el.querySelectorAll('[data-m]').forEach(b => { b.classList.toggle('on', b.dataset.m === NV.misto); b.querySelector('i').textContent = (T[b.dataset.m] || 0).toLocaleString('cs-CZ'); });
  }
  const VK = () => activeView === 'vyroba' ? '_v' : '';                       // „Co dělám“ separately for Druh and Výroba
  const nactiCo = () => { NV.p = get('p' + VK(), []); NV.g = get('g' + VK(), []); };
  function seznamCo() {
    if (activeView === 'vyroba') {
      const it = getAllItems(REPORT.cs ? 'cs' : 'cz'), m = new Map();
      it.forEach(x => { const pr = classifyProcess(x.name), pd = classifyProductGroup(x.name); if (!m.has(pr)) m.set(pr, new Set()); m.get(pr).add(pd); });
      return PROCESS_GROUPS.filter(pg => m.has(pg.label)).map(pg => ({parent: pg.label, emoji: pg.emoji, groups: [...m.get(pg.label)].map(g => ({group: g, emoji: ''}))}));
    }
    const R = (rep() && (REPORT.cs || REPORT.cz)) || {};
    return (R.rozklad || []).filter(p => p.groups.some(g => g.variants.some(v => v.items.some(it => getQty(it, activeDate) > 0))))
      .map(p => ({parent: p.parent, emoji: p.emoji, groups: p.groups.filter(g => g.variants.some(v => v.items.some(it => getQty(it, activeDate) > 0))).map(g => ({group: g.group, emoji: g.emoji}))}));
  }
  function bar() {
    let el = document.getElementById('nv-bar');
    if (NV.on && activeView !== 'druh' && activeView !== 'vyroba') { if (el) el.remove(); return; }
    nactiCo();
    if (!NV.on) { if (el) el.remove(); document.querySelectorAll('.nv-skryt').forEach(x => x.classList.remove('nv-skryt')); return; }
    if (!el) { el = document.createElement('div'); el.id = 'nv-bar'; el.className = 'nv-bar'; document.querySelector('.tab-bar').before(el); }
    const P = seznamCo();
    const gr = NV.p.length ? P.filter(p => NV.p.includes(p.parent)).flatMap(p => p.groups.map(g => [p.parent, g.group, g.emoji])) : [];
    el.innerHTML = `<div class="nv-mista" id="nv-mista">
        <button type="button" class="nv-misto" data-m="vse"><b>📋 Vše</b><span><i></i> ks zbývá</span></button>
        <button type="button" class="nv-misto" data-m="doy"><b>⚖️ Navážit a balit</b><span><i></i> ks · doypacky</span></button>
        <button type="button" class="nv-misto" data-m="sac"><b>🛍️ Sáčky do dárků</b><span><i></i> ks · celofány</span></button>
        <button type="button" class="nv-misto" data-m="dar"><b>🎁 Kombinované dárky</b><span><i></i> ks · složky</span></button></div>
      <div class="nv-co"><span class="l">Co dělám:</span><button type="button" class="nv-f${NV.p.length ? '' : ' on'}" data-vse="1">Vše</button>
        ${P.map(p => `<button type="button" class="nv-f${NV.p.includes(p.parent) ? ' on' : ''}" data-p="${at(p.parent)}">${p.emoji} ${at(p.parent)}</button>`).join('')}
        ${gr.length ? '<span class="l" style="margin-left:6px">↳ jen:</span>' + gr.map(([pp, g, e]) => `<button type="button" class="nv-f g${NV.g.includes(pp + '|' + g) ? ' on' : ''}" data-g="${at(pp + '|' + g)}">${e || ''} ${at(g)}</button>`).join('') : ''}
        <span class="pam">✓ pamatuje se pro ${at(me().split(' ')[0] || 'tebe')}</span></div>`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { NV.misto = b.dataset.m; put('misto', NV.misto); filtr(); mista(); });
    el.querySelectorAll('[data-vse]').forEach(b => b.onclick = () => { NV.p = []; NV.g = []; put('p' + VK(), []); put('g' + VK(), []); bar(); filtr(); });
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const v = b.dataset.p; NV.p = NV.p.includes(v) ? NV.p.filter(x => x !== v) : [...NV.p, v];
      NV.g = NV.g.filter(x => NV.p.includes(x.split('|')[0])); put('p' + VK(), NV.p); put('g' + VK(), NV.g); bar(); filtr(); });
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const v = b.dataset.g; NV.g = NV.g.includes(v) ? NV.g.filter(x => x !== v) : [...NV.g, v]; put('g' + VK(), NV.g); bar(); filtr(); });
    mista();
  }

  // ── 👁 quick look of a code chip (Jan 2026-12-07): photo, name, e-shop CZ/SK, gift contents. Asked only on click
  // (server caches Shoptet a day) → the breakdown loads nothing extra. Without the server (GitHub) = e-shop search.
  const PN = new Map();
  function nahled(chip) {
    document.querySelectorAll('.nv-pn').forEach(x => x.remove());
    const kod = chip.dataset.nvk, box = document.createElement('div');
    box.className = 'nv-pn'; box.innerHTML = `<div class="m">⏳ Načítám ${at(kod)}…</div>`;
    document.body.appendChild(box);
    const r = chip.getBoundingClientRect(), W = Math.min(340, innerWidth - 16);
    box.style.width = W + 'px'; box.style.left = scrollX + Math.max(8, Math.min(r.left, innerWidth - W - 8)) + 'px';
    const place = () => { const h = box.offsetHeight, dole = r.bottom + 6 + h <= innerHeight - 8;
      box.style.top = scrollY + Math.max(8, dole || r.top - 6 - h < 8 ? Math.min(r.bottom + 6, innerHeight - h - 8) : r.top - 6 - h) + 'px'; };
    place();
    const hledat = `https://www.nutworld.cz/vyhledavani/?string=${encodeURIComponent(kod.split('/')[0])}`;
    const p = PN.get(kod) || fetch('/api/sklad/produkt_nahled?kod=' + encodeURIComponent(kod), {credentials: 'same-origin'})
      .then(x => x.ok ? x.json() : Promise.reject(x.status));
    PN.set(kod, p);
    p.then(d => {
      if (!box.isConnected) return;
      const cz = d.eshop.cz || {}, sk = d.eshop.sk || {}, foto = cz.foto || sk.foto;
      const odkaz = (e, v) => e.url ? `<a href="${at(e.url)}" target="_blank" rel="noopener">${v} na e-shopu${e.viditelny ? '' : ' (skrytý)'}</a>` : '';
      box.innerHTML = `<button class="nv-pn-x" title="Zavřít">✕</button>
        <div class="nv-pn-top">${foto ? `<img src="${at(foto)}" alt="" loading="lazy">` : ''}<div><span class="nv-kod">${at(d.kod)}</span>
          <div class="nv-pn-n">${at(cz.nazev || d.nazev)}</div>${d.darek && d.darek.obal ? `<div class="m">📦 ${at(d.darek.obal)}</div>` : ''}</div></div>
        ${d.darek && d.darek.obsah.length ? `<div class="nv-pn-o"><b>Obsah:</b> ${d.darek.obsah.map(o => `${at(o.nazev)}${o.gram ? ' ' + at(o.gram) + ' g' : ''}`).join(' · ')}</div>` : ''}
        <div class="nv-pn-l">${odkaz(cz, '🇨🇿')} ${odkaz(sk, '🇸🇰')}${!cz.url && !sk.url ? `<a href="${hledat}" target="_blank" rel="noopener">🔎 Hledat na e-shopu</a>` : ''}</div>`;
      place();
    }).catch(() => { PN.delete(kod); if (box.isConnected) box.innerHTML = `<button class="nv-pn-x">✕</button><div class="nv-pn-l"><a href="${hledat}" target="_blank" rel="noopener">🔎 ${at(kod)} na e-shopu</a></div>`; place(); });
    box.addEventListener('click', e => { if (e.target.closest('.nv-pn-x')) box.remove(); });
  }

  // code chips in every view (Nový pohled, Druh, Výroba): quick look instead of ticking the row
  document.addEventListener('click', e => {
    const kc = e.target.closest('[data-nvk]');
    if (kc) { e.preventDefault(); e.stopPropagation(); nahled(kc); return; }
    if (!e.target.closest('.nv-pn')) document.querySelectorAll('.nv-pn').forEach(x => x.remove());
  }, true);

  // ── clicks: header = open/close, row = details (the check box ticks as before), dofas link in the header
  document.addEventListener('click', e => {
    if (!NV.on) return;
    const dof = e.target.closest('[data-nvdof]');
    if (dof) { e.preventDefault(); e.stopPropagation(); const pol = NV.dofas[dof.dataset.nvdof] || {};
      const t = dof.closest('.nv-blok').querySelector('.nv-nazev').textContent;
      if (window.NWDofas) NWDofas.open({polozky: pol, titulek: `Dofas — ${t}`}); return; }
    const h = e.target.closest('.nv-hlava');
    if (h && !e.target.closest('button,a,input,select')) { const c = h.closest('.nv-blok'); c.classList.toggle('zav');
      const id = c.dataset.nv; if (c.classList.contains('zav')) NV.open.delete(id); else NV.open.add(id); put('open', [...NV.open].slice(-80)); return; }
    const row = e.target.closest('.nv-blok .product-row');
    if (!row || e.target.closest('.done-check, a, button, input, select, label, .vu-chips, .sklad-badge, .nh-kp')) return;
    e.stopPropagation(); e.preventDefault(); row.classList.toggle('nv-open');
  }, true);

  // ── search: open every block while searching
  const _as = window.applySearch;
  window.applySearch = function (raw) { document.body.classList.toggle('nv-hledam', !!String(raw || '').trim()); return _as.apply(this, arguments); };

  // ── tabs CZ / SK / Dohromady: tiles count the visible tab
  const _st = window.showTab;
  window.showTab = function () { const r = _st.apply(this, arguments); if (NV.on) mista(); return r; };

  // ── data arrive later (loadData) → draw the bar once there is a report; first paint in the new view
  const t0 = setInterval(() => { if (rep() && (REPORT.cs || REPORT.cz)) { clearInterval(t0); if (NV.on) { bar(); setView(activeView === 'vyroba' ? 'vyroba' : 'druh', document.getElementById('view-' + (activeView === 'vyroba' ? 'vyroba' : 'druh'))); } } }, 300);
  const _sv = window.setView;
  window.setView = function (view, b) { if (NV.on) { activeView = view; bar(); } return _sv.apply(this, arguments); };
})();
