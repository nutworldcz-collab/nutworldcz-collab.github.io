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
  const NV = window.NV = {on: get('on', false), p: get('p', []), g: get('g', []), misto: get('misto', 'vse'), open: new Set(get('open', [])),
                          dilna: null, dofas: {}};

  // ── styles (only inside the new view)
  const css = document.createElement('style');
  css.textContent = `
#view-novy.active{background:#6fa044;border-color:#6fa044;color:#fff}
.nv-bar{max-width:1400px;margin:8px auto 0;padding:0 16px}
.nv-mista{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:8px}
.nv-misto{background:#fff;border:2px solid #e3cdb5;border-radius:12px;padding:9px 12px;cursor:pointer;text-align:left;font:inherit;color:#3e2c1c}
.nv-misto.on{border-color:#5c381f;box-shadow:0 0 0 3px rgba(92,56,31,.15)}
.nv-misto b{display:block;font-size:14px}.nv-misto span{font-size:12px;color:#8a6040}.nv-misto span i{font-style:normal;font-weight:800;color:#3e2c1c;font-size:15px}
.nv-co{display:flex;gap:6px;flex-wrap:wrap;align-items:center;background:#fff;border:2px solid #e3cdb5;border-radius:12px;padding:8px 10px}
.nv-co .l{font-weight:800;color:#5c381f;font-size:13px;margin-right:2px}
.nv-f{padding:7px 12px;border-radius:18px;background:#f1e6da;font-weight:700;font-size:13px;color:#5c381f;cursor:pointer;border:2px solid transparent;font-family:inherit}
.nv-f.on{background:#6fa044;color:#fff}.nv-f.g{background:#faf4ee;border-color:#e3cdb5;font-size:12px}.nv-f.g.on{background:#6fa044;border-color:#6fa044}
.nv-co .pam{font-size:11px;color:#8a6040;margin-left:auto}
.nv-grid{display:grid;grid-template-columns:1fr;gap:10px;padding:4px 0 8px}
@media(min-width:1300px){.nv-grid{grid-template-columns:1fr 1fr;align-items:start}}
.nv-blok{border:1.5px solid #e3cdb5;border-radius:12px;background:#fff}
.nv-blok.nv-hotovo{opacity:.65}
.nv-hlava{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 12px;background:#f1e6da;cursor:pointer;user-select:none}
.nv-blok.zav .nv-hlava{border-bottom:0}
.nv-nazev{font:800 16px 'Exo 2',sans-serif;color:#5c381f !important}
.nv-ks{font-size:13px;color:#8a6040}.nv-ks b{color:#3e2c1c;font-size:15px}
.nv-st{font-size:12px;font-weight:800;background:#fde3ec;color:#b0124f;border-radius:10px;padding:2px 8px}
.nv-sk{font-size:12px;font-weight:700;border-radius:10px;padding:2px 8px;text-decoration:none;white-space:nowrap}
.nv-sk.ok{background:#e6f2dc;color:#3f6b22}.nv-sk.malo{background:#fff1d6;color:#8a5a00}
.nv-pp{margin-left:auto;font-size:12px;font-weight:800;color:#83502e;white-space:nowrap}
.nv-blok.nv-hotovo .nv-pp{color:#3f6b22}
.nv-tog{display:inline-block;transition:.15s;color:#83502e}.nv-blok.zav .nv-tog{transform:rotate(-90deg)}
.nv-kam{flex-basis:100%;font-size:12.5px;color:#5c381f}
.nv-blok.zav .variant-items{display:none}
.nv-hledam .nv-blok.zav .variant-items{display:block}
.nv-blok .product-row{display:flex !important;align-items:center;gap:8px;padding:9px 10px;cursor:pointer}
.nv-blok .product-row>.ing-name-wrap,.nv-blok .product-row>.prod-name{flex:1}
.nv-blok .done-check{opacity:1 !important;width:28px;height:28px;border:2.5px solid #c8976a;border-radius:7px;display:flex;align-items:center;justify-content:center;
  font-size:16px;color:transparent;background:#fff}
.nv-blok .product-row.done .done-check{background:#6fa044;border-color:#6fa044;color:#fff}
.nv-blok .product-row.nv-cast .done-check{background:#f7ab31;border-color:#f7ab31}
.nv-blok .qty-badge{font:800 18px 'Exo 2',sans-serif;text-align:right;min-width:46px;flex-shrink:0}
.nv-blok .ing-name-wrap,.nv-blok .prod-name{min-width:0}
.nv-blok .prod-name{font-size:14.5px}
.nv-blok .prod-code{font-size:11px;opacity:.6}
.nv-typ{font-size:12px;color:#8a6040;font-weight:600}
.nv-g{color:#83502e}
.nv-do{display:block;font-size:12px;color:#8a6040;font-weight:400;margin-top:1px}
.nv-blok .ing-src-list,.nv-blok .gift-badge,.nv-blok .nh-old,.nv-blok .prod-code-inline{display:none}
.nv-blok .product-row:not(.nv-open) .sklad-badge,.nv-blok .product-row:not(.nv-open) .vu-chips{display:none}
.nv-blok .product-row.nv-open{background:#fbf6f0}
.nv-blok .product-row.nv-open .ing-src-list{display:flex}
.nv-vic{font-size:20px;color:#c8976a;padding:0 4px}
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
  btn.onclick = () => { NV.on = !NV.on; put('on', NV.on); label(); bar(); setView('druh', document.getElementById('view-druh')); };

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
      (d.polozky || []).filter(x => x.sklad !== 'OBALY' && x.mj === 'kg').forEach(x => { const k = String(x.kod).replace(/V$/i, ''); m[k] = (m[k] || 0) + (+x.mn || 0); });
      NV.dilna = m; skladHlavy();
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
        st: activeDate === 'all' ? Math.max(...L.map(x => stariDny(x.it))) : 0})).sort((a, b) => b.st - a.st || b.q - a.q);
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
    const kam = [doy.length ? `⚖️ ${doy.join(' · ')}` : '', sac.length ? `🎁 sáčky ${sacG.join(' · ')} do ${darky.size || sac.length} ${(darky.size || sac.length) === 1 ? 'dárku' : 'dárků'}` : '',
                 jed ? `🎁 ${jed}× hotový dárek` : ''].filter(Boolean).join(' &nbsp;·&nbsp; ');
    NV.dofas[id] = {};
    L.forEach(x => { const c = kodVarianty(x.it); NV.dofas[id][c] = (NV.dofas[id][c] || 0) + x.q; });
    const rows = L.map(x => {
      let h = makeProductRow(x.it, x.q, p.color, gs);
      const src = x.src;
      const kam1 = src.length ? `<span class="nv-do">→ ${src.map(s => `${at(s.name)} <b>${s.qty}×</b>`).join(' · ')}</span>` : '';
      h = h.replace(`<span class="prod-name">${x.it.name}`, `<span class="prod-name" title="${at(x.it.name)}">${radekNazev(x.it, naz, x.sl)}${kam1}`);
      return h.replace(/<\/div>\s*$/, '<span class="nv-vic" title="Další: Beru si, úkol, štítek, sklad, dofas">›</span></div>');
    }).join('');
    return `<div class="variant-card nv-blok${NV.open.has(id) ? '' : ' zav'}" data-nv="${at(id)}" data-p="${at(p.parent)}" data-g="${at(b.g)}">
      <div class="variant-header nv-hlava" style="border-left:4px solid ${p.color}">
        <span class="variant-title nv-nazev">${at(naz)}</span>
        <span class="nv-ks"><b>${b.q}</b> ks${kg >= 0.05 ? ' · ~' + fKg(kg) : ''}</span>
        ${b.st >= 3 ? `<span class="nv-st" title="Nejstarší objednávka čeká ${b.st} dní">🔴 ${b.st} dní</span>` : ''}
        <span class="nv-sklad" data-k="${at(b.k)}" data-kg="${kg}" data-id="${at(id)}"></span>
        <span class="nv-pp"></span>
        <button type="button" class="nh-cela" onclick="event.stopPropagation();celaKarta(this)" title="Odškrtnout celý blok najednou (znovu = vrátit)">✓ Celé</button>
        <span class="nv-tog">▾</span>
        <div class="nv-kam">${kam}</div>
        <span class="variant-total" data-vtotal="${b.q}" hidden></span>
      </div>
      <div class="variant-items">${rows}</div></div>`;
  }

  // ── after every tick / sync: block progress, auto-open what is in progress, done blocks down, filters
  const _ads = window.applyDoneState;
  window.applyDoneState = function () { _ads.apply(this, arguments); if (NV.on) po(); };
  function po() {
    if (activeView !== 'druh') { document.querySelectorAll('.nv-skryt').forEach(x => x.classList.remove('nv-skryt')); return; }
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
    skladHlavy(); filtr(); mista();
  }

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
  function bar() {
    let el = document.getElementById('nv-bar');
    if (!NV.on) { if (el) el.remove(); document.querySelectorAll('.nv-skryt').forEach(x => x.classList.remove('nv-skryt')); return; }
    if (!el) { el = document.createElement('div'); el.id = 'nv-bar'; el.className = 'nv-bar'; document.querySelector('.tab-bar').before(el); }
    const R = (rep() && (REPORT.cs || REPORT.cz)) || {}, P = (R.rozklad || []).filter(p => p.groups.some(g => g.variants.some(v => v.items.some(it => getQty(it, activeDate) > 0))));
    const gr = NV.p.length ? P.filter(p => NV.p.includes(p.parent)).flatMap(p => p.groups.filter(g => g.variants.some(v => v.items.some(it => getQty(it, activeDate) > 0))).map(g => [p.parent, g.group, g.emoji])) : [];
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
    el.querySelectorAll('[data-vse]').forEach(b => b.onclick = () => { NV.p = []; NV.g = []; put('p', []); put('g', []); bar(); filtr(); });
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const v = b.dataset.p; NV.p = NV.p.includes(v) ? NV.p.filter(x => x !== v) : [...NV.p, v];
      NV.g = NV.g.filter(x => NV.p.includes(x.split('|')[0])); put('p', NV.p); put('g', NV.g); bar(); filtr(); });
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const v = b.dataset.g; NV.g = NV.g.includes(v) ? NV.g.filter(x => x !== v) : [...NV.g, v]; put('g', NV.g); bar(); filtr(); });
    mista();
  }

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
  const t0 = setInterval(() => { if (rep() && (REPORT.cs || REPORT.cz)) { clearInterval(t0); if (NV.on) { bar(); setView('druh', document.getElementById('view-druh')); } } }, 300);
  const _sv = window.setView;
  window.setView = function (view, b) { const r = _sv.apply(this, arguments); if (NV.on) { bar(); if (view !== 'druh') { const el = document.getElementById('nv-bar'); if (el) el.classList.add('nv-skryt'); } } return r; };
})();
