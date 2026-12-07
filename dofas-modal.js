// nw-hledej-fallback: the host page may not load nw-hledej.js
if (!window.nwHledej) { const f = v => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v)).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  window.nwHledej = (q, ...p) => { const w = (Array.isArray(q) ? q : [q]).flatMap(x => f(x).split(/[\s,;]+/).filter(Boolean)), h = p.map(f).join(' '); return w.every(x => h.includes(x)); }; }
/* dofas-modal.js — „🥜 Dofas“ window (raw materials → packing room) for objednavky.html and other pages.
   NWDofas.open({polozky: {kod: ks}, titulek, typ}) → server /api/sklad/dofas computes kg − what lies on the packing room;
   „📤 Odeslat skladníkovi“ → /api/sklad/dofas/pozadavek (with the worker number from the 🪪 card) → skladník's queue
   in the app (sklad.html#dofas), who scans the sacks there. Server only (sklad, Jan 2026-11-29). */
(() => {
  if (/github\.io$/.test(location.hostname)) { window.NWDofas = { on: false, open() {}, dilna() {}, archiv() {} }; return; }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n, d = 2) => Number(n || 0).toLocaleString('cs-CZ', { maximumFractionDigits: d });
  const fdate = d => d ? new Date(d).toLocaleDateString('cs-CZ') : '';
  const dmtCls = d => { if (!d) return ''; const x = (new Date(d) - new Date()) / 864e5; return x < 30 ? 'color:#b91c1c;font-weight:700' : x < 90 ? 'color:#b45309;font-weight:700' : ''; };
  let ac;
  const beep = ok => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = ok ? 880 : 180; o.type = ok ? 'sine' : 'square'; g.gain.value = .15; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + (ok ? .08 : .35)); } catch (e) {} };

  const css = document.createElement('style');
  css.textContent = `.nwdf-bg{position:fixed;inset:0;background:rgba(40,20,5,.45);z-index:9998;display:flex;align-items:flex-start;justify-content:center;padding:20px 10px;overflow:auto}
  .nwdf{background:#fff;border-radius:12px;max-width:980px;width:100%;font-family:'Source Sans 3',Arial,sans-serif;color:#1a0f06;box-shadow:0 10px 40px rgba(0,0,0,.3)}
  .nwdf-h{background:linear-gradient(135deg,#5c381f 0%,#83502e 55%,#a0622a 100%);color:#fff;border-radius:12px 12px 0 0;padding:14px 18px;display:flex;justify-content:space-between;gap:10px;align-items:center}
  .nwdf-h b{font-family:'Exo 2',sans-serif;font-size:19px}.nwdf-h button{background:rgba(255,255,255,.2);border:none;color:#fff;font-size:18px;border-radius:8px;padding:4px 10px;cursor:pointer}
  .nwdf-b{padding:14px 18px}.nwdf-row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:10px}
  .nwdf label{display:block;font-size:11px;font-weight:700;color:#a07850;text-transform:uppercase;letter-spacing:1px;margin-bottom:3px}
  .nwdf,.nwdf-bg{color-scheme:light}
  .nwdf input,.nwdf select{border:1.5px solid #d9c9b8;border-radius:8px;padding:8px 10px;font-size:15px;font-family:inherit;color:#1a0f06;background:#fff;-webkit-text-fill-color:#1a0f06}
  .nwdf .scan{font-size:19px;font-weight:700;width:220px;border-color:#c8976a}
  .nwdf-btn{background:#2d5a1b;color:#fff;border:none;border-radius:9px;padding:10px 16px;font-weight:800;font-family:'Exo 2',sans-serif;font-size:14px;cursor:pointer}
  .nwdf-btn:disabled{background:#c8a88a;cursor:not-allowed}
  .nwdf table{width:100%;border-collapse:collapse;font-size:13.5px}.nwdf th{background:#f1e6da;color:#5c381f;font-size:11px;text-transform:uppercase;padding:7px;text-align:left}
  .nwdf td{padding:6px 7px;border-bottom:1px solid #efe5da;vertical-align:top}.nwdf .num{text-align:right;white-space:nowrap}
  .nwdf .k{font-family:monospace;background:#f1e6da;padding:1px 5px;border-radius:4px;font-size:12px}.nwdf .j{background:#e7eefb;color:#1e3a6e}.nwdf .m{background:#edf7f0;color:#2d5a1b}
  .nwdf-msg{padding:9px 12px;border-radius:8px;margin:8px 0;font-size:14px}.nwdf-msg.ok{background:#edf7f0;color:#2d5a1b}.nwdf-msg.err{background:#fdf0f0;color:#b91c1c}.nwdf-msg.warn{background:#fff8e6;color:#8a5a00}
  .nwdf-muted{color:#a07850;font-size:12px}.nwdf tr.vz{background:#edf7f0}
  .nwdf-flash{animation:nwdfb .7s}@keyframes nwdfb{30%{background:#fbd0d0}}`;
  document.head.appendChild(css);

  let S = null, JA = null;
  fetch('/api/sklad/pracovnik', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(j => { JA = j && j.pracovnik; }).catch(() => {});
  async function open({ polozky, titulek = 'Dofas', odecist_hotove = true, typ = 'jednotlivy', kam = 'BALIRNA', bez_surovin = false }) {
    close();
    const bg = document.createElement('div'); bg.className = 'nwdf-bg';
    bg.innerHTML = `<div class="nwdf"><div class="nwdf-h"><b>🥜 ${esc(titulek)}</b><button title="Zavřít">✕</button></div><div class="nwdf-b"><p class="nwdf-muted">Počítám…</p></div></div>`;
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('.nwdf-h button')) close(); });
    document.body.appendChild(bg);
    S = { bg, data: null, polozky, titulek, odecist_hotove, typ, msg: '', prac: '', pozn: '', kam, bez_surovin, vse: null, vyb: null };
    await load();
  }
  // which products: all (default) or only ticked ones — Jan 2026-11-29 „dofasovat vše nebo jen některé produkty“
  const vsechnyVybrane = () => !S.vse || S.vyb.size === S.vse.length;
  const aktPolozky = () => vsechnyVybrane() ? S.polozky : Object.fromEntries(S.vse.filter(x => S.vyb.has(x.kod)).map(x => [x.kod, x.ks]));
  const aktOdecist = () => vsechnyVybrane() ? S.odecist_hotove : false;   // subset uses already-netted ks
  async function load() {
    const b = S.bg.querySelector('.nwdf-b');
    if (S.vse && !S.vyb.size) { S.data = { radky: [], vyrobit: [], bez_receptury: [], obaly: { BALIRNA: [], DARKOVNA: [] } }; return draw(); }
    try {
      const r = await fetch('/api/sklad/dofas', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ polozky: aktPolozky(), odecist_hotove: aktOdecist(), bez_surovin: S.bez_surovin }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status); S.data = j;
    } catch (e) { (b.querySelector('#nwdf-main') || b).innerHTML = `<div class="nwdf-msg err">${esc(e.message)}</div>`; return; }
    if (!S.vse) { S.vse = S.data.vyrobit.slice().sort((a, b) => a.nazev.localeCompare(b.nazev, 'cs')); S.vyb = new Set(S.vse.map(x => x.kod)); kresliVyber(); }
    draw();
  }
  let T;
  const prepocitej = () => { clearTimeout(T); infoVyber(); S.vyp = new Set(); T = setTimeout(load, 450); };
  function infoVyber() { const i = S.bg.querySelector('#nwdf-vinfo'); if (i) i.textContent = vsechnyVybrane() ? `vše (${S.vse.length})` : `vybráno ${S.vyb.size} z ${S.vse.length}`; }
  function kresliVyber() {
    const b = S.bg.querySelector('.nwdf-b');
    b.innerHTML = `<details id="nwdf-vyb" style="border:1.5px solid #e8d6c0;border-radius:10px;padding:8px 12px;margin-bottom:10px"${S.vse.length <= 8 ? ' open' : ''}>
      <summary style="cursor:pointer;font-weight:700;color:#5c381f">Které výrobky dofasovat: <span id="nwdf-vinfo"></span></summary>
      <div class="nwdf-row" style="margin:8px 0 6px"><input id="nwdf-vq" placeholder="hledat kód / název" style="width:220px">
        <button class="nwdf-btn" data-v="vse" style="background:#83502e">☑ Dofasovat vše</button><button class="nwdf-btn" data-v="nic" style="background:#a07850">☐ Nic</button>
        <span class="nwdf-muted">Zaškrtni jen to, co se teď bude dělat · „jen tento“ = dofas pro jeden výrobek</span></div>
      <div style="max-height:260px;overflow:auto"><table><tbody>${S.vse.map(x => `<tr data-k="${esc(x.kod)}" data-t="${esc((x.kod + ' ' + x.nazev).toLowerCase())}">
        <td style="width:26px"><input type="checkbox" checked></td><td><span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}</td><td class="num"><b>${x.ks}</b> ks</td>
        <td class="num"><a href="#" data-jen style="color:#83502e;font-size:12px">jen tento</a></td></tr>`).join('')}</tbody></table></div></details>
      <div id="nwdf-main"></div>`;
    infoVyber();
    const V = b.querySelector('#nwdf-vyb'), sync = () => V.querySelectorAll('tr[data-k]').forEach(tr => tr.querySelector('input').checked = S.vyb.has(tr.dataset.k));
    V.addEventListener('change', e => { const tr = e.target.closest('tr[data-k]'); if (!tr) return; e.target.checked ? S.vyb.add(tr.dataset.k) : S.vyb.delete(tr.dataset.k); prepocitej(); });
    V.addEventListener('click', e => {
      const v = e.target.closest('[data-v]'), j = e.target.closest('[data-jen]');
      if (v) { e.preventDefault(); const vid = [...V.querySelectorAll('tr[data-k]')].filter(tr => !tr.hidden).map(tr => tr.dataset.k);
        vid.forEach(k => v.dataset.v === 'vse' ? S.vyb.add(k) : S.vyb.delete(k)); sync(); prepocitej(); }
      if (j) { e.preventDefault(); S.vyb = new Set([j.closest('tr').dataset.k]); sync(); prepocitej(); }
    });
    V.querySelector('#nwdf-vq').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); V.querySelectorAll('tr[data-k]').forEach(tr => tr.hidden = q && !tr.dataset.t.includes(q)); });
  }
  function draw() {
    const d = S.data, R = d.radky.filter(r => r.potreba > 0).sort((a, b) => a.nazev.localeCompare(b.nazev, 'cs'));
    S.vyp = S.vyp || new Set();                       // raw materials unticked by hand (Jan 2026-11-29: tick each, then bulk)
    const fas = r => Math.max(r.potreba - r.na_balirne, 0), zap = r => !S.vyp.has(r.kod) && fas(r) > 0;
    const kg = R.filter(zap).reduce((a, r) => a + fas(r), 0), maly = S.typ !== 'hromadny', nZap = R.filter(zap).length, nFas = R.filter(r => fas(r) > 0).length;
    S.vypOb = S.vypOb || new Set();
    const O = [], zapO = () => false, nOb = 0;      // packaging is NOT issued per production — workshop stock, refilled in bulk (Jan 2026-11-29)
    const b = S.bg.querySelector('#nwdf-main') || S.bg.querySelector('.nwdf-b');
    b.innerHTML = `<p class="nwdf-muted" style="margin-bottom:8px">Vyrobit <b>${d.vyrobit.length}</b> výrobků (objednáno − hotové ve skladu) · surovin <b>${R.filter(r => fas(r) > 0).length}</b> · fasovat <b>${fmt(kg, 1)} kg</b>.
      Odešle se skladníkovi do aplikace, ten přinese pytle. Co už leží u nás, se odečítá samo (sloupec „Už na balírně“). <a href="/sklad.html#dofas" target="_blank" style="color:#83502e">Fronta dofasů →</a></p>
      ${d.bez_receptury.length ? `<div class="nwdf-msg warn">Bez receptury (suroviny nespočítám): ${d.bez_receptury.slice(0, 12).map(x => `<span class="k">${esc(x.kod)}</span> ${x.ks}×`).join(', ')}${d.bez_receptury.length > 12 ? ' …' : ''}</div>` : ''}
      <div class="nwdf-row"><div style="padding-bottom:8px;font-size:15px">👤 Fasuje: <b id="nwdf-ja">${esc(JA ? JA.jmeno : 'ty (přihlášený)')}</b>
          <a href="#" id="nwdf-jiny" style="color:#83502e;font-size:12px;margin-left:6px"${S.jiny ? ' hidden' : ''}>za někoho jiného</a></div>
        <div id="nwdf-jinybox"${S.jiny ? '' : ' hidden'}><label>Za koho — číslo pracovníka nebo jméno</label><input class="scan" id="nwdf-prac" autocomplete="off" placeholder="102" value="${esc(S.prac)}"></div>
        <div id="nwdf-jm" style="padding-bottom:10px;font-size:14px"></div>
        <div><label>Kam</label><select id="nwdf-kam"><option value="BALIRNA">🏭 Balírna</option><option value="DARKOVNA"${S.kam === 'DARKOVNA' ? ' selected' : ''}>🎁 Dárkovna</option></select></div>
        <div><label>Poznámka</label><input id="nwdf-pozn" placeholder="linka, spěchá…" style="width:170px" value="${esc(S.pozn)}"></div>
        <button class="nwdf-btn" id="nwdf-send" ${kg > 0 ? '' : 'disabled'}>📤 Odeslat skladníkovi (${nZap === nFas ? 'vše' : nZap + ' z ' + nFas} · ${fmt(kg, 1)} kg)</button></div>
      <div id="nwdf-msg">${S.msg}</div>
      <div class="nwdf-row" style="margin-bottom:4px"><span class="nwdf-muted">Zaškrtni, co se má fasovat:</span>
        <a href="#" data-vse="1" style="color:#83502e">☑ vše</a><a href="#" data-vse="0" style="color:#83502e">☐ nic</a>
        <input id="nwdf-sq" placeholder="🔍 hledat surovinu" style="width:200px;padding:5px 8px" value="${esc(S.sq || '')}"></div>
      <div style="overflow-x:auto;max-height:55vh"><table><thead><tr><th style="width:28px"></th><th>Surovina</th><th class="num">Potřeba kg</th><th class="num">Už na balírně</th><th class="num">Fasovat kg</th><th class="num">Ve skladu chybí</th></tr></thead><tbody>` +
      (R.map(r => `<tr data-sk="${esc(r.kod)}" data-t="${esc((r.kod + ' ' + r.nazev).toLowerCase())}" style="${zap(r) ? '' : 'opacity:.45'}"><td>${fas(r) > 0 ? `<input type="checkbox" ${zap(r) ? 'checked' : ''}>` : ''}</td><td><span class="k">${esc(r.kod)}</span> ${esc(r.nazev)}</td><td class="num">${fmt(r.potreba)}</td><td class="num">${r.na_balirne ? fmt(r.na_balirne) : '<span class="nwdf-muted">0</span>'}</td>
        <td class="num">${fas(r) > 0 ? '<b>' + fmt(fas(r)) + '</b>' : '<span style="color:#2d5a1b;font-weight:700">✓ stačí</span>'}</td>
        <td class="num" style="${r.chybi ? 'color:#b91c1c;font-weight:700' : ''}">${r.chybi ? fmt(r.chybi) : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="nwdf-muted">Nic není potřeba — všechno je vyrobené.</td></tr>') +
      `</tbody></table></div>
      <p class="nwdf-muted" style="margin-top:8px">📦 Obaly se tu nefasují — dílna má svou zásobu a doplňuje se hromadně: <a href="#" id="nwdf-obaly" style="color:#83502e">Obaly na dílně →</a></p>`;
    b.querySelector('#nwdf-obaly').onclick = e => { e.preventDefault(); dilna(S.kam); };
    b.querySelector('#nwdf-kam').onchange = () => { uloz(); };
    const uloz = () => { S.pozn = b.querySelector('#nwdf-pozn').value; S.kam = b.querySelector('#nwdf-kam').value; if (S.jiny) S.prac = b.querySelector('#nwdf-prac').value; };
    const filtrS = () => { const q = (b.querySelector('#nwdf-sq').value || '').trim().toLowerCase(); S.sq = q;
      b.querySelectorAll('tr[data-sk]').forEach(tr => tr.hidden = q && !tr.dataset.t.includes(q)); };
    b.querySelector('#nwdf-sq').addEventListener('input', filtrS); filtrS();
    b.querySelectorAll('tr[data-sk] input[type=checkbox]').forEach(c => c.onchange = () => { const k = c.closest('tr').dataset.sk;
      c.checked ? S.vyp.delete(k) : S.vyp.add(k); uloz(); draw(); });
    b.querySelectorAll('[data-vse]').forEach(a => a.onclick = e => { e.preventDefault();
      const vid = [...b.querySelectorAll('tr[data-sk]')].filter(tr => !tr.hidden).map(tr => tr.dataset.sk);
      vid.forEach(k => a.dataset.vse === '1' ? S.vyp.delete(k) : S.vyp.add(k)); uloz(); draw(); });
    const pr = b.querySelector('#nwdf-prac'), jm = b.querySelector('#nwdf-jm');
    b.querySelector('#nwdf-jiny').onclick = e => { e.preventDefault(); S.jiny = 1; e.target.hidden = true; b.querySelector('#nwdf-jinybox').hidden = false; pr.focus(); };
    let t; const hledej = async () => { const v = pr.value.trim(); if (!v) { jm.textContent = ''; return; }
      try { const r = await fetch('/api/sklad/pracovnik?q=' + encodeURIComponent(v), { credentials: 'same-origin' }).then(r => r.json());
        jm.innerHTML = r.pracovnik ? `✅ <b>${esc(r.pracovnik.jmeno)}</b>` : '<span style="color:#b91c1c">neznámé číslo</span>';
        if (r.pracovnik && /pk[\w-]{8}/.test(v)) pr.value = r.pracovnik.cislo || r.pracovnik.jmeno; } catch (e) {} };
    pr.addEventListener('input', () => { clearTimeout(t); t = setTimeout(hledej, 250); });
    pr.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); hledej(); } });
    if (pr.value) hledej();
    b.querySelector('#nwdf-send').onclick = odeslat;
  }
  async function odeslat() {
    const b = S.bg.querySelector('#nwdf-main') || S.bg.querySelector('.nwdf-b');
    S.prac = S.jiny ? b.querySelector('#nwdf-prac').value.trim() : ''; S.kam = b.querySelector('#nwdf-kam').value; S.pozn = b.querySelector('#nwdf-pozn').value.trim();
    try {
      const r = await fetch('/api/sklad/dofas/pozadavek', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ polozky: aktPolozky(), odecist_hotove: aktOdecist(), typ: S.typ,
          jen_suroviny: S.vyp && S.vyp.size ? S.data.radky.filter(r => !S.vyp.has(r.kod)).map(r => r.kod) : undefined,
          bez_surovin: S.bez_surovin || (S.vyp && S.data.radky.length && S.data.radky.every(r => S.vyp.has(r.kod))) || undefined,
          titulek: (S.titulek + (vsechnyVybrane() ? '' : ` — ${S.vyb.size} výrobků`)).slice(0, 80), pracovnik: S.prac, kam: S.kam, pozn: S.pozn }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status);
      beep(true); const kg = Object.values(j.pozadavek.chce).reduce((a, v) => a + v, 0);
      S.bg.querySelector('.nwdf-b').innerHTML = `<div class="nwdf-msg ok" style="font-size:16px">✓ Odesláno skladníkovi — <b>${esc(j.pozadavek.id)}</b>${j.pozadavek.pracovnik ? ' pro <b>' + esc(j.pozadavek.pracovnik.jmeno) + '</b>' : ''} · ${fmt(kg, 1)} kg.<br>
        <span class="nwdf-muted">Skladník to má v aplikaci; stav a kdo co fasoval: <a href="/sklad.html#dofas=${esc(j.pozadavek.id)}" target="_blank" style="color:#83502e">${esc(j.pozadavek.id)} →</a></span></div>
        <button class="nwdf-btn" id="nwdf-ok" style="margin-top:8px">Zavřít</button>`;
      S.bg.querySelector('#nwdf-ok').onclick = close;
    } catch (e) { beep(false); S.msg = `<div class="nwdf-msg err">${esc(e.message)}</div>`; draw(); }
  }

  // ---------- 📦 Sklad balírny / dárkovny: what lies on the workshop (left over after production) — Jan 2026-11-29
  async function dilna(zona = 'BALIRNA') {
    close();
    const bg = document.createElement('div'); bg.className = 'nwdf-bg';
    bg.innerHTML = `<div class="nwdf"><div class="nwdf-h"><b>📦 Sklad ${zona === 'DARKOVNA' ? 'dárkovny' : 'balírny'}</b><button title="Zavřít">✕</button></div><div class="nwdf-b"><p class="nwdf-muted">Načítám…</p></div></div>`;
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('.nwdf-h button')) close(); });
    document.body.appendChild(bg);
    S = { bg, dilna: zona, msg: '' };
    await loadDilna();
  }
  async function loadDilna() {
    const b = S.bg.querySelector('.nwdf-b'), zona = S.dilna;
    let d; try { const r = await fetch('/api/sklad/dilna?zona=' + zona, { credentials: 'same-origin' }); d = await r.json(); if (!r.ok) throw new Error(d.chyba || r.status); }
    catch (e) { b.innerHTML = `<div class="nwdf-msg err">${esc(e.message)}</div>`; return; }
    const P = d.polozky, kg = P.filter(x => x.mj === 'kg').reduce((a, x) => a + x.mn, 0);
    const radek = (x, i) => `<tr data-t="${esc((x.kod + ' ' + x.nazev).toLowerCase())}"><td><span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}</td><td class="num"><b>${fmt(x.mn)}</b> ${esc(x.mj)}</td>
        <td>${x.jednotky.map(u => `<div><span class="k j">${esc(u.jednotka)}</span> ${fmt(u.mn)} · šarže <b>${esc(u.sarze) || '<span style="color:#b91c1c">⚠ chybí</span>'}</b> · DMT <span style="${dmtCls(u.dmt)}">${fdate(u.dmt) || '<span style="color:#b91c1c">⚠ chybí</span>'}</span></div>`).join('')}</td>
        <td style="white-space:nowrap">${x.sklad === 'SUROVINY' ? `<input type="number" min="0" step="any" data-zb="${i}" placeholder="kg" style="width:80px;padding:5px"> <button class="nwdf-btn" data-zbok="${i}" style="padding:6px 10px">✓</button>` : ''}</td>
        <td style="white-space:nowrap"><select data-vm="${i}" style="padding:5px">${d.vratit_mista.map(m => `<option>${esc(m)}</option>`).join('')}</select> <button class="nwdf-btn" data-vr="${i}" style="padding:6px 10px;background:#83502e">↩</button></td></tr>`;
    const druhy = [...new Set(P.filter(x => x.sklad !== 'OBALY').map(x => x.druh))];
    const OB = d.obaly || [], ro = d.upravy ? '' : 'disabled';
    const obBlok = `<details id="nwdl-ob" ${S.obOpen || OB.some(o => o.doplnit) ? 'open' : ''} style="border:2px solid #f7ab31;border-radius:10px;padding:8px 12px;margin-bottom:12px;background:#fffaf0">
      <summary style="cursor:pointer;font-weight:800;color:#5c381f;font-family:'Exo 2',sans-serif">📦 Obaly na dílně — doplnění z hlavního skladu ${OB.filter(o => o.doplnit).length ? `<span style="color:#b91c1c">(${OB.filter(o => o.doplnit).length} pod minimem)</span>` : ''}</summary>
      <p class="nwdf-muted" style="margin:6px 0">Obaly se nefasují na každou výrobu: dílna má svou zásobu a doplňuje se hromadně. Minimum = kdy doplnit, cíl = na kolik. Výroba bere obaly nejdřív odsud.</p>
      <div style="overflow-x:auto;max-height:40vh"><table><thead><tr><th>Obal</th><th class="num">Na dílně</th><th class="num">Objednávky potřebují</th><th class="num">Minimum</th><th class="num">Cíl</th><th class="num">Doplnit ks</th><th class="num">Hl. sklad</th></tr></thead><tbody>` +
      (OB.map((o, i) => `<tr style="${o.doplnit ? 'background:#fdf0f0' : ''}"><td><span class="k">${esc(o.kod)}</span> ${esc(o.nazev)}${o.znamy ? '' : ' <span title="Bez položky skladu (Kmenová data)">❔</span>'}</td>
        <td class="num"><b>${fmt(o.na_dilne, 0)}</b></td><td class="num">${o.potreba ? fmt(o.potreba, 0) : ''}</td>
        <td class="num"><input type="number" min="0" data-omin="${i}" value="${o.min ?? ''}" ${ro} style="width:80px;padding:5px"></td>
        <td class="num"><input type="number" min="0" data-ocil="${i}" value="${o.cil ?? ''}" ${ro} style="width:80px;padding:5px"></td>
        <td class="num"><input type="number" min="0" data-odo="${i}" value="${o.doplnit || ''}" style="width:80px;padding:5px"></td>
        <td class="num" style="${o.skladem < (o.doplnit || 0) ? 'color:#b91c1c;font-weight:700' : ''}">${fmt(o.skladem, 0)}</td></tr>`).join('') || '<tr><td colspan="7" class="nwdf-muted">Žádné obaly.</td></tr>') +
      `</tbody></table></div>
      <div class="nwdf-row" style="margin-top:8px">${d.upravy ? '<button class="nwdf-btn" id="nwdl-ulozmin" style="background:#83502e">💾 Uložit minima</button>' : ''}
        <button class="nwdf-btn" id="nwdl-doplnit">📤 Poslat skladníkovi doplnění</button></div></details>`;
    b.innerHTML = obBlok + `<div class="nwdf-row" style="justify-content:space-between"><p class="nwdf-muted" style="margin:0">Co u nás leží (zbylo po výrobě) — <b>${P.length}</b> položek · <b>${fmt(kg, 1)} kg</b>.
        Než pošleš dofas, podívej se sem; dofas to odečítá sám. Výroba bere nejdřív odsud (nejkratší DMT první).</p>
        <select id="nwdl-z"><option value="BALIRNA">🏭 Balírna</option><option value="DARKOVNA"${zona === 'DARKOVNA' ? ' selected' : ''}>🎁 Dárkovna</option></select></div>
      <div class="nwdf-row"><input id="nwdl-q" placeholder="🔍 hledat surovinu, kód, šarži…" style="width:280px" value="${esc(S.q || '')}">
        <span class="nwdf-muted">${druhy.map(dr => `<a href="#nwdl-${esc(dr)}" data-skok="${esc(dr)}" style="color:#83502e;margin-right:8px">${esc(dr)} (${P.filter(x => x.druh === dr).length})</a>`).join('')}</span></div>
      <div class="nwdf-row"><a href="/sklad.html#polotovary" style="color:#83502e;font-weight:700">🧪 Polotovary — plán míchání směsí, namíchat, sáčky do dárků dopředu →</a></div>
      <div id="nwdl-msg">${S.msg}</div>
      <div id="nwdl-box" style="overflow-x:auto;max-height:62vh"><table><thead><tr><th>Položka</th><th class="num">Má být</th><th>Pytle (pytel · kg · šarže · DMT)</th><th>⚖ Zbylo skutečně</th><th>↩ Vrátit do skladu</th></tr></thead>` +
      (druhy.map(dr => `<tbody data-druh="${esc(dr)}"><tr class="nwdl-h"><td colspan="5" id="nwdl-${esc(dr)}" style="background:#f1e6da;font-weight:800;color:#5c381f;font-family:'Exo 2',sans-serif">${esc(dr)}</td></tr>` +
        P.map((x, i) => x.druh === dr && x.sklad !== 'OBALY' ? radek(x, i) : '').join('') + '</tbody>').join('') || '<tbody><tr><td colspan="5" class="nwdf-muted">Na dílně nic neleží.</td></tr></tbody>') + `</table></div>
      <p class="nwdf-muted" style="margin-top:8px">⚖ Zbylo = převážíš, co opravdu zbylo; rozdíl se odepíše jako ztráta (s tvým jménem). ↩ = celé pytle zpátky do skladu surovin (regál vyber). Šarže a DMT zůstávají u každého pytle.</p>`;
    const filtr = () => { const q = (b.querySelector('#nwdl-q').value || '').trim().toLowerCase(); S.q = q;
      b.querySelectorAll('#nwdl-box tbody[data-druh]').forEach(tb => { let n = 0;
        tb.querySelectorAll('tr[data-t]').forEach(tr => { const ok = nwHledej(q, tr.dataset.t, tr.textContent); tr.hidden = !ok; n += ok; });
        tb.hidden = !n; }); };
    b.querySelector('#nwdl-q').addEventListener('input', filtr); filtr();
    if (matchMedia('(min-width: 700px)').matches) b.querySelector('#nwdl-q').focus();
    b.querySelectorAll('[data-skok]').forEach(a => a.onclick = e => { e.preventDefault(); const t = b.querySelector(`tbody[data-druh="${CSS.escape(a.dataset.skok)}"]`); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    b.querySelector('#nwdl-z').onchange = e => { S.dilna = e.target.value; S.msg = ''; loadDilna(); };
    b.querySelector('#nwdl-ob').addEventListener('toggle', e => { S.obOpen = e.target.open; });
    if (b.querySelector('#nwdl-ulozmin')) b.querySelector('#nwdl-ulozmin').onclick = () => {
      const limity = {}; OB.forEach((o, i) => { limity[o.kod] = { min: +b.querySelector(`[data-omin="${i}"]`).value || 0, cil: +b.querySelector(`[data-ocil="${i}"]`).value || 0 }; });
      S.obOpen = true; post('/api/sklad/dilna/minimum', { zona: S.dilna, limity }, () => '✓ Minima uložena.'); };
    b.querySelector('#nwdl-doplnit').onclick = () => {
      const obaly = {}; OB.forEach((o, i) => { const v = +b.querySelector(`[data-odo="${i}"]`).value || 0; if (v > 0) obaly[o.kod] = v; });
      if (!Object.keys(obaly).length) return alert('Zadej, kolik kterého obalu doplnit.');
      S.obOpen = true;
      post('/api/sklad/dofas/pozadavek', { obaly, typ: 'obaly', kam: S.dilna, titulek: `Doplnění obalů — ${S.dilna === 'DARKOVNA' ? 'dárkovna' : 'balírna'}` },
        j => `✓ Doplnění odesláno skladníkovi — <b>${esc(j.pozadavek.id)}</b> (${Object.keys(obaly).length} obalů). Skladník to má v aplikaci.`); };
    const post = async (url, body, ok) => {
      try { const r = await fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status); beep(true); S.msg = `<div class="nwdf-msg ok">${ok(j)}</div>`; }
      catch (e) { beep(false); S.msg = `<div class="nwdf-msg err">${esc(e.message)}</div>`; }
      loadDilna();
    };
    b.querySelectorAll('[data-zbok]').forEach(btn => btn.onclick = () => {
      const x = P[btn.dataset.zbok], v = b.querySelector(`[data-zb="${btn.dataset.zbok}"]`).value;
      if (v === '') return;
      if (!confirm(`${x.nazev}: zbylo ${v} kg (evidence ${fmt(x.mn)} kg)? Rozdíl se odepíše.`)) return;
      post('/api/sklad/dilna/zbytek', { zona: S.dilna, kod: x.kod, kg: +v }, j => `✓ Uloženo${j.doklad ? ` — rozdíl ${fmt(j.rozdil)} kg, doklad <b>${esc(j.doklad.cislo)}</b>` : ' — sedí s evidencí'}.`);
    });
    b.querySelectorAll('[data-vr]').forEach(btn => btn.onclick = () => {
      const x = P[btn.dataset.vr], m = b.querySelector(`[data-vm="${btn.dataset.vr}"]`).value;
      if (!confirm(`Vrátit ${x.jednotky.length} pytl(e) ${x.nazev} (${fmt(x.mn)} ${x.mj}) na ${m}?`)) return;
      post('/api/sklad/premistit', { jednotky: x.jednotky.map(u => u.jednotka), misto: m, pozn: 'Vráceno z dílny' }, j => `✓ Vráceno ${j.presuny.length} pytlů na ${esc(m)}.`);
    });
  }

  // ---------- 📜 Archiv: every dofas, move, split, weighed rest, correction — who, when, what, lot (Jan 2026-11-29)
  const TYP_A = { dofas: '🥜 Dofas', MI: '📍 Přesun / rozdělení', IN: '⚖ Oprava / zbytek', 'PŘ': '🔀 Převod', OD: '🗑 Odpis' };
  async function archiv() {
    close();
    const bg = document.createElement('div'); bg.className = 'nwdf-bg';
    const d0 = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), d1 = new Date().toISOString().slice(0, 10);
    bg.innerHTML = `<div class="nwdf"><div class="nwdf-h"><b>📜 Archiv dofasů a převodů</b><button title="Zavřít">✕</button></div><div class="nwdf-b">
      <div class="nwdf-row"><div><label>Od</label><input type="date" id="nwa-od" value="${d0}"></div><div><label>Do</label><input type="date" id="nwa-do" value="${d1}"></div>
        <div><label>Hledat (jméno, surovina, šarže, pytel, DF…)</label><input id="nwa-q" style="width:260px"></div>
        <div><label>Druh</label><select id="nwa-t"><option value="">vše</option>${Object.entries(TYP_A).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
        <button class="nwdf-btn" id="nwa-tisk" style="background:#83502e">🖨 Tisk</button></div>
      <div id="nwa-out"><p class="nwdf-muted">Načítám…</p></div></div></div>`;
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('.nwdf-h button')) close(); });
    document.body.appendChild(bg);
    S = { bg, archiv: true, data: [] };
    const b = bg.querySelector('.nwdf-b'), nacti = async () => {
      try { const r = await fetch(`/api/sklad/archiv?od=${b.querySelector('#nwa-od').value}&do=${b.querySelector('#nwa-do').value}`, { credentials: 'same-origin' });
        const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status); S.data = j.zaznamy; kresli(); }
      catch (e) { b.querySelector('#nwa-out').innerHTML = `<div class="nwdf-msg err">${esc(e.message)}</div>`; } };
    const ft = t => new Date(t).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', year: '2-digit', hour: '2-digit', minute: '2-digit' });
    const sar = o => `${o.sarze ? 'šarže <b>' + esc(o.sarze) + '</b>' : '<span style="color:#b91c1c">bez šarže</span>'}${o.dmt ? ' · DMT ' + fdate(o.dmt) : ''}`;
    const kresli = () => {
      const q = b.querySelector('#nwa-q').value.trim().toLowerCase(), t = b.querySelector('#nwa-t').value;
      const Z = S.data.filter(x => (!t || x.druh === t) && nwHledej(q, x));
      b.querySelector('#nwa-out').innerHTML = `<p class="nwdf-muted">${Z.length} záznamů</p>` + (Z.map(x => {
        const hl = `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:baseline"><b style="font-family:'Exo 2'">${TYP_A[x.druh] || x.druh} ${esc(x.cislo)}</b>
          <span class="nwdf-muted">${ft(x.cas)} · ${esc(x.kdo)}</span>`;
        if (x.druh === 'dofas') return `<div style="border:1.5px solid #e8d6c0;border-radius:10px;padding:8px 12px;margin-bottom:8px">${hl}
            <span>pro <b>${esc(x.pro || x.kdo)}</b>${x.cislo_prac ? ' (č. ' + esc(x.cislo_prac) + ')' : ''} → ${x.kam === 'DARKOVNA' ? '🎁 dárkovna' : '🏭 balírna'}</span>
            <span class="k">${{ ceka: 'čeká', castecne: 'částečně', vydano: 'vydáno', zruseno: 'zrušeno' }[x.stav] || esc(x.stav)}</span>${x.titulek ? `<span class="nwdf-muted">${esc(x.titulek)}</span>` : ''}</div>
          <div style="font-size:13px;margin-top:4px">${x.radky.map(r => `<span class="k">${esc(r.kod)}</span> ${esc(r.nazev)} ${fmt(r.chce)} kg${r.vydano ? ` → vydáno <b>${fmt(r.vydano)}</b>` : ''}`).join(' · ')}</div>
          ${x.vydeje.map(v => `<div style="font-size:13px;margin-top:3px">📦 ${ft(v.cas)} vydal <b>${esc(v.kdo)}</b>${v.doklad ? ' (' + esc(v.doklad) + ')' : ''}: ${(v.obsah || []).map(o => `<span class="k j">${esc(o.jednotka || '')}</span> ${esc(o.kod)} ${fmt(o.mn)} ${esc(o.mj)} · ${sar(o)}`).join('; ') || v.jednotky.map(j => `<span class="k j">${esc(j)}</span>`).join(' ')}</div>`).join('')}</div>`;
        return `<div style="border:1.5px solid #efe5da;border-radius:10px;padding:8px 12px;margin-bottom:8px">${hl}${x.pozn ? `<span>${esc(x.pozn)}</span>` : ''}</div>
          ${(x.presuny || []).map(p => `<div style="font-size:13px"><span class="k j">${esc(p.jednotka)}</span> ${esc(p.z)} → <b>${esc(p.do)}</b></div>`).join('')}
          ${x.radky.filter(r => r.sklad !== 'ODPIS').map(r => `<div style="font-size:13px">${r.jednotka ? `<span class="k j">${esc(r.jednotka)}</span> ` : ''}<span class="k">${esc(r.kod)}</span> ${esc(r.nazev)} <b>${r.mn > 0 ? '+' : ''}${fmt(r.mn)} ${esc(r.mj)}</b> · ${sar(r)}</div>`).join('')}</div>`;
      }).join('') || '<p class="nwdf-muted">Nic.</p>');
    };
    ['#nwa-od', '#nwa-do'].forEach(i => b.querySelector(i).onchange = nacti);
    b.querySelector('#nwa-q').oninput = kresli; b.querySelector('#nwa-t').onchange = kresli;
    b.querySelector('#nwa-tisk').onclick = () => { const w = window.open('', '_blank'); w.document.write(`<html><head><meta charset="utf-8"><title>Archiv dofasů</title>
      <style>body{font-family:Arial,sans-serif;font-size:12px}.k{font-family:monospace;background:#eee;padding:0 3px}</style></head><body><h2>Archiv dofasů a převodů</h2>${b.querySelector('#nwa-out').innerHTML}</body></html>`); w.document.close(); w.print(); };
    nacti();
  }
  function close() { if (S && S.bg) S.bg.remove(); S = null; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S) close(); });
  window.NWDofas = { on: true, open, close, dilna, archiv };
})();
