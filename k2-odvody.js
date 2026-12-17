/* k2-odvody.js — objednavky.html: our breakdown + final booking in K2 (Honza 2026-12-16, NÁHLED).
   „vyrábět podle našeho rozkladu, finálně odvádět přes K2; u nás jen zakliknout hotovo“.
   Switch on: objednavky.html?k2=1 (remembered in this browser), off: ?k2=0. Only on the server address (data behind login).
   Data: /api/sklad/k2 (nw_sklad.py) <- k2_odvody.py every 10 min (K2 průvodky = odvod on the terminals) + K2 stock.
   Balírna rows: 🅺 badge = booked in K2 today vs ordered; our ✓ hotovo without a K2 booking -> ⚠.
   Dárkovna cards: booked into ROZ (finished gifts) + planned job cards in K2. Nothing is written to K2. */
(function () {
  const qs = new URLSearchParams(location.search);
  try {
    if (qs.get('k2') === '1') localStorage.setItem('nw_k2', '1');
    if (qs.get('k2') === '0') localStorage.removeItem('nw_k2');
  } catch (e) {}
  let on = false;
  try { on = localStorage.getItem('nw_k2') === '1'; } catch (e) {}
  if (!on || /github\.io$/.test(location.hostname)) return;

  let K = null, DEN = null, SKRYT = true;      // rows fully booked in K2 leave the list (Honza 2026-12-16 „může to rovnou zmizet“)
  try { SKRYT = localStorage.getItem('nw_k2_ukazat') !== '1'; } catch (e) {}
  window.k2Skryt = () => { SKRYT = !SKRYT; try { SKRYT ? localStorage.removeItem('nw_k2_ukazat') : localStorage.setItem('nw_k2_ukazat', '1'); } catch (e) {}
    lista(); badges(); bloky(); };
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const n = x => (Math.round((+x || 0) * 100) / 100).toString().replace('.', ',');
  const POSTUP_OD = '2027-01-02';
  const base = c => String(c || '').replace(/^SKX/i, '');

  const css = document.createElement('style');
  css.textContent = `.k2-badge{display:inline-block;margin-left:6px;border-radius:99px;padding:1px 8px;font:700 12px 'Exo 2',Arial,sans-serif;
    white-space:nowrap;cursor:help;vertical-align:1px;border:1.5px solid #d9c9b8;background:#f1e6da;color:#5c381f}
  .k2-badge.ok{background:#e7f2dd;border-color:#6fa044;color:#2d5a1b}.k2-badge.cast{background:#fff2cd;border-color:#f7ab31;color:#7a5200}
  .k2-badge.chyba{background:#fff2cd;border-color:#b45309;color:#7a3d00}
  .k2-pryc,.nv-blok .product-row.k2-pryc.k2-pryc,.variant-card.nv-blok.k2-pryc.k2-pryc{display:none !important}
  .dk-k2{margin:6px 0;padding:6px 10px;border-radius:10px;border:1.5px dashed #c8976a;background:#fbf6ef;font-size:13.5px;color:#5c381f}
  #k2-lista{position:sticky;top:0;z-index:50;background:#fff2cd;border-bottom:1.5px solid #f7ab31;padding:6px 14px;font:600 13px 'Source Sans 3',Arial,sans-serif;color:#5c381f}`;
  document.head.appendChild(css);

  function lista() {
    let l = document.getElementById('k2-lista');
    if (!l) { l = document.createElement('div'); l.id = 'k2-lista'; document.body.prepend(l); }
    const odv = K ? Object.values(K.odvody).reduce((a, x) => a + x.pruvodky.length, 0) : 0;
    const pl = K ? Object.values(K.plan).reduce((a, x) => a + x.pruvodky.length, 0) : 0;
    l.innerHTML = `🅺 <b>NÁHLED K2</b> · odvody z terminálů K2 ${K ? `od ${h((K.od || '').split('-').reverse().slice(0, 2).join('. '))}. <b>${odv}</b> průvodek · v K2 naplánováno ${pl} · data z ${h((K.cas || '').slice(11, 16))}` : 'načítám…'}
      · u nás „✓ hotovo“, finální odvod v K2
      · <a href="#" onclick="k2Skryt();return false" style="color:#83502e">${SKRYT ? `hotové v K2 schované (${document.querySelectorAll('.product-row.k2-pryc').length}) — ukázat` : 'hotové v K2 ukázané — schovat'}</a>
      · <a href="?k2=0" style="color:#83502e">vypnout náhled</a>`;
  }

  function pruv(L) {
    return L.slice(0, 6).map(p => `č. ${p.cislo} · ${n(p.ks)} ks · ${p.sklad} · ${p.kdo} · ${String(p.cas).slice(11, 16)}`).join('\n')
      + (L.length > 6 ? `\n… a dalších ${L.length - 6}` : '');
  }

  function dvojity(L) {        // double scan: same terminal + same warehouse + same qty within 2 min.
                               // Gifts are booked twice ON PURPOSE (balírna -> VYR, dárkovna -> ROZ; Honza 2026-12-17).
    const s = [...L].sort((a, b) => String(a.cas).localeCompare(String(b.cas)));
    for (let i = 1; i < s.length; i++) {
      const dt = Math.abs(new Date(s[i].cas) - new Date(s[i - 1].cas)) / 60000;
      if (s[i].ks === s[i - 1].ks && dt <= 2 && s[i].kdo === s[i - 1].kdo && s[i].sklad === s[i - 1].sklad) return s[i];
    }
    return null;
  }

  function badges() {
    if (!K) return;
    const darky = new Set((typeof SKLAD_HOT !== 'undefined' && SKLAD_HOT && SKLAD_HOT._darky) || []);
    document.querySelectorAll('.product-row[data-code]').forEach(row => {
      const code = row.dataset.code || '';
      if (code.startsWith('giftslozka_')) return;
      if (row.querySelector('.ing-src-code')) { darekBadge(row); return; }    // bag into a gift: K2 knows only the whole gift
      if (row.querySelector('.gift-badge') && !darky.has(code) && !darky.has(base(code)) && !code.includes('/')) return;
      const qty = +row.dataset.qty || 0, k = base(code);
      const o = K.odvody[k] || {ks: 0, pruvodky: []}, p = K.plan[k], s = K.stav[k] || {};
      const done = row.classList.contains('done');
      let b = row.querySelector('.k2-badge');
      if (!b) {
        b = document.createElement('span');
        b.onclick = e => e.stopPropagation();
        (row.querySelector('.prod-name') || row).appendChild(b);
      }
      const dv = dvojity(o.pruvodky);
      // what is still to make = orders NOT picked in K2 (picked ones are subtracted, ?k2=1) vs finished pieces lying in K2
      // (VYR balírna + EXP + ROZ gifts). Today's bookings alone mislead: most of them already left with picked orders.
      const sk = (s.VYR || 0) + (s.EXP || 0) + (s.ROZ || 0);
      let cls = '', txt;
      const posl = [...o.pruvodky].sort((a, b) => String(b.cas).localeCompare(String(a.cas)))[0];
      // from 2. 1. 2027 the order is: tick here first (who, batch, label), THEN book in K2 (Honza 2026-12-16). A K2 booking
      // without our tick is then a mistake -> stays visible. Until then the old bookings are not chased (would be a mess).
      if (POSTUP_OD <= new Date().toISOString().slice(0, 10) && sk >= qty && qty && o.ks > 0 && !done) { cls = 'cast'; txt = `🅺 odvedeno v K2 ${n(o.ks)} ks (${posl ? posl.kdo + ' ' + String(posl.cas).slice(11, 16) : ''}) — u nás neodškrtnuto ⚠`; }
      else if (sk >= qty && qty) { cls = 'ok'; txt = `🅺 skladem ${n(sk)} ✓ jen vychystat`; }
      else if (done) { cls = 'chyba'; txt = `🅺 ⚠ hotovo u nás, v K2 skladem ${n(sk)} z ${qty}`; }
      else if (sk > 0) { cls = 'cast'; txt = `🅺 skladem ${n(sk)} · vyrobit ${n(qty - sk)}`; }
      else txt = `🅺 vyrobit ${qty}` + (p ? ` · naplánováno ${n(p.ks)}` : '');
      if (dv) { cls = 'chyba'; txt += ' · 2× odvod?'; }
      kVyrobe(row, qty, done ? 0 : sk);
      const pryc = SKRYT && cls === 'ok';                    // fully booked in K2, nothing suspicious -> out of the list
      if (pryc !== row.classList.contains('k2-pryc')) { row.classList.toggle('k2-pryc', pryc); row.style.display = pryc ? 'none' : ''; }
      b.className = 'k2-badge ' + cls;
      b.textContent = txt;
      b.title = `K2 — ${k}\nHotové ve skladu K2: ${n(sk)} ks (VYR ${n(s.VYR || 0)} · EXP ${n(s.EXP || 0)} · ROZ ${n(s.ROZ || 0)})\nOdvedeno od ${K.od}: ${n(o.ks)} ks${o.pruvodky.length ? '\n' + pruv(o.pruvodky) : ''}`
        + (p ? `\nNaplánováno v K2: ${n(p.ks)} ks (${p.pruvodky.length} průvodek)` : '')
        + `\nSklad K2: ${['VYR', 'ROZ', 'EXP'].map(w => s[w] ? `${w} ${n(s[w])}` : '').filter(Boolean).join(' · ') || 'nic'}`
        + (dv ? `\n⚠ Stejné množství odvedené 2× během 2 minut (č. ${dv.cislo}) — zkontrolovat v K2` : '');
    });
  }

  // Honza 2026-12-16 „když je něco skladem, vyrobit jen zbytek“: the big number on the row = what is left to make
  function kVyrobe(row, qty, sk) {
    const qb = row.querySelector('.qty-badge'); if (!qb) return;
    if (!qb.dataset.k2o) qb.dataset.k2o = qb.innerHTML;
    const zb = Math.max(qty - sk, 0);
    if (sk > 0 && zb > 0) { qb.innerHTML = `${n(zb)}×<div style="font:600 11px 'Source Sans 3',Arial;opacity:.75;white-space:nowrap">z ${n(qty)}</div>`; qb.title = `Objednáno ${n(qty)}, v K2 hotových ${n(sk)} → vyrobit ${n(zb)}`; }
    else { qb.innerHTML = qb.dataset.k2o; qb.title = ''; }
  }

  // bag into a gift (Honza 2026-12-16 „K2 i u sáčku“): K2 has no bag, only the gift (odvod to ROZ) -> show the gift's state
  function darekBadge(row) {
    let need = 0, have = 0;
    const g = [...row.querySelectorAll('.ing-src-row')].map(r => {
      const kod = base((r.querySelector('.ing-src-code') || {}).textContent || '').trim(), q = parseFloat(r.querySelector('.ing-src-qty')?.textContent) || 0;
      const s = K.stav[kod] || {}, sk = (s.VYR || 0) + (s.EXP || 0) + (s.ROZ || 0);
      need += q; have += Math.min(sk, q);
      return {kod, q, sk, s};
    }).filter(x => x.kod);
    if (!g.length) return;
    const done = row.classList.contains('done');
    let b = row.querySelector('.k2-badge');
    if (!b) { b = document.createElement('span'); b.onclick = e => e.stopPropagation(); (row.querySelector('.prod-name') || row).appendChild(b); }
    const kody = g.map(x => x.kod).join(', ');
    let cls = '', txt;
    if (have >= need && need) { cls = 'ok'; txt = `🅺 dárek ${kody} skladem ✓ sáček netřeba`; }
    else if (have > 0) { cls = 'cast'; txt = `🅺 dárek ${kody}: skladem ${n(have)} z ${n(need)}`; }
    else txt = `🅺 dárek ${kody}: v K2 zatím nic`;
    if (done && have < need) txt += ' · odvede se až celý dárek';
    if (g.length === 1) kVyrobe(row, need, done ? 0 : have);
    const pryc = SKRYT && cls === 'ok';
    if (pryc !== row.classList.contains('k2-pryc')) { row.classList.toggle('k2-pryc', pryc); row.style.display = pryc ? 'none' : ''; }
    b.className = 'k2-badge ' + cls;
    b.dataset.need = need; b.dataset.have = have;
    b.textContent = txt;
    b.title = 'Sáček do dárku K2 samostatně neeviduje — v K2 se odvádí až hotový dárek (průvodka do ROZ).\n'
      + g.map(x => `${x.kod}: potřeba ${n(x.q)} ks · v K2 skladem ${n(x.sk)} (VYR ${n(x.s.VYR || 0)} · EXP ${n(x.s.EXP || 0)} · ROZ ${n(x.s.ROZ || 0)})`).join('\n');
  }

  function bloky() {          // card header of the „Druh“ view (rozklad-novy.js): booked in K2 for the whole card, no need to open it
    document.querySelectorAll('.nv-blok').forEach(c => {
      let q = 0, o = 0, chyba = 0;
      c.querySelectorAll('.product-row[data-code]').forEach(r => {
        const b = r.querySelector('.k2-badge'); if (!b || r.hidden) return;   // hidden by „Jen volné“ / done filter -> not in the sum
        if (b.dataset.need) { q += +b.dataset.need; o += +b.dataset.have; if (b.classList.contains('chyba')) chyba++; return; }   // gift bag
        const st = K.stav[base(r.dataset.code)] || {}, qty = +r.dataset.qty || 0, x = (st.VYR || 0) + (st.EXP || 0) + (st.ROZ || 0);
        q += qty; o += Math.min(x, qty); if (b.classList.contains('chyba')) chyba++;
      });
      const rows = [...c.querySelectorAll('.product-row[data-code]')];
      const prazdna = SKRYT && rows.length && rows.every(r => r.classList.contains('k2-pryc'));   // whole card booked in K2
      if (prazdna !== c.classList.contains('k2-pryc')) { c.classList.toggle('k2-pryc', prazdna); c.style.display = prazdna ? 'none' : ''; }
      let s = c.querySelector('.k2-sum');
      if (!q) { if (s) s.remove(); return; }
      if (!s) { s = document.createElement('span'); const pp = c.querySelector('.nv-pp'); if (!pp) return; pp.before(s); }
      s.className = 'k2-badge k2-sum ' + (chyba ? 'chyba' : o >= q ? 'ok' : o ? 'cast' : '');
      s.textContent = `🅺 ${n(o)}/${q}${o < q && o > 0 ? ` · vyrobit ${n(q - o)}` : ''}${chyba ? ' ⚠' : ''}`;
      s.title = `K2: hotových výrobků ve skladu K2 ${n(o)} z ${q} ks, které jsou v této kartě vidět (u sáčků do dárků se počítá hotový dárek)${chyba ? ` · ${chyba}× hotovo u nás bez odvodu v K2 nebo 2× odvod` : ''}`;
    });
  }

  function darkovna() {
    if (!K) return;
    document.querySelectorAll('#darkovna-view .dk-card[data-k2]').forEach(card => {
      const [kod, druh] = card.dataset.k2.split('|');
      let k = base(kod);
      if (druh) {                     // roll-up (4725 VÍCE DRUHŮ): the chosen kind = its own K2 code (4725/MAN …)
        const b = base(druh).split('/')[0];
        const v = Object.entries(K.rollup || {}).find(([c, d]) => base(c).startsWith(k + '/') && String(d) === b);
        if (v) k = base(v[0]);
      }
      const o = K.odvody[k] || {ks: 0, pruvodky: []}, p = K.plan[k], s = K.stav[k] || {};
      const roz = o.pruvodky.filter(x => x.sklad === 'ROZ').reduce((a, x) => a + x.ks, 0);
      const dv = dvojity(o.pruvodky);
      let el = card.querySelector('.dk-k2');
      if (!el) { el = document.createElement('div'); el.className = 'dk-k2'; (card.children[0] || card).after(el); }
      el.innerHTML = `🅺 <b>K2 ${h(k)}</b>: odvedeno od ${h(K.od)} <b>${n(o.ks)} ks</b>${roz && roz !== o.ks ? ` (do ROZ ${n(roz)})` : ''}`
        + (o.pruvodky.length ? ` <span style="color:#a07850">· ${o.pruvodky.slice(0, 3).map(x => `č. ${x.cislo} ${n(x.ks)} ks ${x.sklad} ${x.kdo}`).join(', ')}</span>` : '')
        + (p ? ` · naplánováno v K2 <b>${n(p.ks)}</b>` : '')
        + ` · sklad K2: ${['VYR', 'ROZ', 'EXP'].map(w => s[w] ? `${w} ${n(s[w])}` : '').filter(Boolean).join(' · ') || '0'}`
        + (dv ? ` · <b style="color:#b45309">⚠ 2× stejný odvod během 2 min — zkontrolovat</b>` : '');
      // finished gifts lying in K2 (ROZ dárkovna, EXP, VYR) cover the open orders first -> fold only the rest (Honza 2026-12-16)
      const zb = +card.dataset.zbyva || 0, sk = (s.VYR || 0) + (s.EXP || 0) + (s.ROZ || 0);
      let v = card.querySelector('.dk-k2v');
      if (!zb) { if (v) v.remove(); return; }
      if (!v) { v = document.createElement('div'); v.className = 'dk-k2v'; el.after(v); }
      const cele = sk >= zb;
      v.style.cssText = `border-radius:10px;padding:6px 12px;margin:6px 0;font:700 15px 'Source Sans 3',Arial,sans-serif;border:1.5px solid ${cele ? '#6fa044' : sk ? '#f7ab31' : '#d9c9b8'};background:${cele ? '#e7f2dd' : sk ? '#fff2cd' : '#f1e6da'};color:${cele ? '#2d5a1b' : '#5c381f'}`;
      v.textContent = cele ? `🅺 V K2 je hotových ${n(sk)} ks → NESKLÁDAT, jen vychystat (${zb} ks)`
        : sk ? `🅺 V K2 je hotových ${n(sk)} ks → poskládat už jen ${n(zb - sk)} z ${zb}`
        : `🅺 V K2 žádný hotový → poskládat ${zb} ks`;
      const pryc = SKRYT && cele;
      if (pryc !== card.classList.contains('k2-pryc')) card.classList.toggle('k2-pryc', pryc);
    });
  }

  let SOUHRN = null;
  function zalozky() {            // „CZ — 200 objednávek“ = all orders of 7 days → real state: how many still to do (not picked in K2)
    if (!SOUHRN) return;
    for (const [id, z, fl] of [['btn-cz', 'CZ', '🇨🇿'], ['btn-sk', 'SK', '🇸🇰']]) {
      const b = document.getElementById(id), x = SOUHRN[z]; if (!b || !x) continue;
      const t = `${fl} ${z} — ${x.k_vyrizeni} k vyřízení · ${x.vychystane} vychystáno v K2`;
      if (b.textContent !== t) { b.textContent = t; b.title = `Otevřené zaplacené / dobírka: ${x.k_vyrizeni} ještě bez výdejky v K2, ${x.vychystane} už vychystaných (čekají na odeslání). Nezaplacené převodem: ${x.nezaplacene}.`; }
    }
  }
  async function load() {
    try { const r = await fetch('/api/sklad/prednostne', {credentials: 'same-origin', cache: 'no-store'}); if (r.ok) SOUHRN = (await r.json()).souhrn || null; } catch (e) {}
    try {
      // the day picked in the page; „Vše (7 dní)“ -> from the oldest day shown (orders of 7 days vs K2 bookings of 7 days)
      const den = (typeof activeDate !== 'undefined' && activeDate && activeDate !== 'all') ? activeDate
        : (typeof rangeOd === 'function' ? rangeOd() : '');
      DEN = den;
      const r = await fetch('/api/sklad/k2' + (den ? '?od=' + encodeURIComponent(den) : ''), {credentials: 'same-origin', cache: 'no-store'});
      if (r.ok) K = await r.json();
    } catch (e) {}
    badges(); bloky(); darkovna(); lista(); zalozky();
  }
  lista();
  load();
  setInterval(() => { if (!document.hidden) load(); }, 120000);
  setInterval(() => { if (document.hidden) return;
    const d = (typeof activeDate !== 'undefined' && activeDate !== 'all') ? activeDate : (typeof rangeOd === 'function' ? rangeOd() : '');
    if (DEN !== null && d !== DEN) { DEN = d; load(); return; }      // another day picked -> bookings of that day
    badges(); bloky(); darkovna(); lista(); zalozky(); }, 4000);   // re-render of the page / ticks
})();
