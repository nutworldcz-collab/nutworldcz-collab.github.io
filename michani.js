/* 🥣 Míchání (Jan 2026-12-14) — mixing tasks + the actual mixing on denik-michani.html.
   Tasks: list of „polotovar:michani:<kod>“ tasks (NWUkoly), ➕ Zadat úkol (mix from our recipes, kg, who).
   Mixing: recipe rows → pick the sacks it is made from (📷 QR of our sack label from goods-in, 📸 photo of the supplier
   label, 🔎 search) → real weighed kg → ✅ Namícháno = PM document (raw materials written off from the chosen sacks first,
   FEFO for the rest) → mix lot + DMT, bucket, deník prefilled, task done with the real kg.
   📜 Archive = /api/sklad/michani (kg, raw lots + DMT, mix lot + DMT, who). Server only (needs login). */
(function () {
  if (/github\.io$/.test(location.hostname)) {
    window.NWMichani = { on: false, render(el) { if (el) el.innerHTML = '<p style="margin:10px 0;font-size:14px">🥣 Úkoly míchání, výběr pytlů a archiv šarží jsou na <a href="https://nastroje.nutworld.cz/denik-michani.html">nastroje.nutworld.cz</a> (po přihlášení).</p>'; }, archiv() {} };
    return;
  }
  const API = '/api/sklad/';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n, d = 2) => Number(n || 0).toLocaleString('cs-CZ', { maximumFractionDigits: d });
  const fdate = d => d ? new Date(d).toLocaleDateString('cs-CZ') : '—';
  const dmtSt = d => { if (!d) return ''; const n = (new Date(d) - new Date()) / 864e5; return n < 30 ? 'color:#b91c1c;font-weight:700' : n < 90 ? 'color:#b45309;font-weight:700' : ''; };
  async function get(p) { const r = await fetch(API + p, { credentials: 'same-origin' }); const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status); return j; }
  async function post(p, b, base = API) {
    const r = await fetch(base + p, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status); return j;
  }
  const js = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });

  const STYLE = `.nwmi{font-family:'Source Sans 3',Arial,sans-serif;color:#1a0f06;font-size:14px;background:#fff;border:2px solid #c8976a;border-radius:14px;padding:14px 16px;margin:14px 0}
  .nwmi h3{font-family:'Exo 2',sans-serif;font-size:15px;font-weight:800;color:#83502e;text-transform:uppercase;letter-spacing:1.1px;margin:14px 0 8px}
  .nwmi h3:first-child{margin-top:0}
  .nwmi .r{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin:6px 0}
  .nwmi label.l{display:block;font-size:11px;font-weight:700;color:#a07850;text-transform:uppercase;letter-spacing:1px;margin-bottom:3px}
  .nwmi input,.nwmi select{border:1.5px solid #d9c9b8;border-radius:8px;padding:8px 10px;font-size:15px;font-family:inherit;background:#fdfaf7;color:#1a0f06}
  .nwmi .b{background:#83502e;color:#fff;border:none;border-radius:9px;padding:9px 14px;font-size:14px;font-weight:800;font-family:'Exo 2',sans-serif;cursor:pointer}
  .nwmi .b.ok{background:#2d5a1b}.nwmi .b:disabled{background:#c8a88a;cursor:not-allowed}
  .nwmi .b.lite{background:#f1e6da;color:#5c381f;border:1.5px solid #c8976a;padding:6px 10px;font-size:13px}
  .nwmi .k{font-family:monospace;background:#f1e6da;padding:1px 6px;border-radius:4px;font-size:12px;color:#5c381f}
  .nwmi .k.j{background:#e7eefb;color:#1e3a6e}
  .nwmi .m{color:#a07850;font-size:12.5px}
  .nwmi .u{border:1.5px solid #e6d6c4;border-radius:10px;padding:8px 10px;margin:6px 0;background:#fdfaf7}
  .nwmi .sur{border-bottom:1px solid #efe5da;padding:8px 0}
  .nwmi .pyt{display:inline-flex;gap:6px;align-items:center;background:#edf7f0;border:1px solid #bfe0c6;border-radius:8px;padding:3px 8px;margin:3px 4px 0 0;font-size:13px}
  .nwmi .pyt button{background:none;border:none;color:#b91c1c;cursor:pointer;font-size:15px;padding:0 2px}
  .nwmi .vyb{display:flex;flex-direction:column;gap:4px;margin-top:6px}
  .nwmi .vyb button{text-align:left;background:#fff;border:1.5px solid #d9c9b8;border-radius:8px;padding:6px 9px;cursor:pointer;font-family:inherit;font-size:13.5px;color:#1a0f06}
  .nwmi .msg{padding:9px 12px;border-radius:8px;margin:8px 0;font-size:14px}
  .nwmi .msg.err{background:#fdf0f0;color:#b91c1c;border:1px solid #f3c4c4}.nwmi .msg.ok{background:#edf7f0;color:#2d5a1b;border:1px solid #bfe0c6}
  .nwmi .msg.warn{background:#fff8e6;color:#8a5a00;border:1px solid #f3d899}
  .nwmi table{width:100%;border-collapse:collapse;font-size:13px}.nwmi .tb{overflow-x:auto}
  .nwmi th{background:#f1e6da;color:#5c381f;font-size:11px;text-transform:uppercase;letter-spacing:.6px;padding:6px 8px;text-align:left}
  .nwmi td{padding:6px 8px;border-bottom:1px solid #efe5da;vertical-align:top}
  .nwmi-sheet{position:fixed;inset:0;background:rgba(40,25,12,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px;color-scheme:light}
  .nwmi-sheet .in{background:#fff;border-radius:14px;padding:14px;max-width:440px;width:100%;color:#1a0f06;font-family:'Source Sans 3',Arial,sans-serif}`;
  function css() { if (!document.getElementById('nwmi-css')) { const s = document.createElement('style'); s.id = 'nwmi-css'; s.textContent = STYLE; document.head.appendChild(s); } }

  // all mixes incl. firm ones (Alza, Vilgain, REKSEL… — /api/sklad/smesi), fallback smesi-data.js
  let LIST = null;
  const SM = () => LIST || window.NW_SMESI || [];
  // picker split into groups (Jan 2026-12-14): Klasické směsi, then each firm, new firms appear by themselves
  const sk = s => s.skupina || 'Klasické směsi';
  function opts() {
    const G = {}; SM().forEach(s => (G[sk(s)] = G[sk(s)] || []).push(s));
    const ord = Object.keys(G).sort((a, b) => (a === 'Klasické směsi' ? -1 : b === 'Klasické směsi' ? 1 : a === 'Ostatní firemní' ? 1 : b === 'Ostatní firemní' ? -1 : a.localeCompare(b, 'cs')));
    return ord.map(g => `<optgroup label="${esc(g === 'Klasické směsi' ? '🥜 Klasické směsi' : '🏢 ' + g)}">${G[g].map(s => `<option value="${esc(s.kod)}">${esc(s.nazev)}${/^\d/.test(s.kod) ? ' · ' + esc(s.kod) : ''}</option>`).join('')}</optgroup>`).join('');
  }
  const smes = kod => SM().find(s => String(s.kod) === String(kod));
  // recipe of a mix: from the task (server, nested mixes expanded) or smesi-data.js
  // task recipe (server vuk_recept) gives podil in %, smesi list too -> share 0–1 here
  const recept = (kod, kg, t) => (t && t.recept && t.recept.length) ? t.recept.map(x => ({ ...x, kod: String(x.kod), podil: x.podil / 100, kg: Math.round(x.podil / 100 * kg * 100) / 100 }))
    : ((smes(kod) || {}).slozeni || []).map(x => ({ kod: String(x.kod), nazev: x.nazev, podil: x.podil / 100, kg: Math.round(x.podil / 100 * kg * 100) / 100 }));

  // how-to per mix (Jan 2026-12-15): always for 1 kg and for 20 kg = 1 bucket
  const KBELIK = 20;
  function navod(rec, plan) {
    if (!rec || !rec.length) return '';
    const g = x => Math.round(x.podil * 1000), k = x => Math.round(x.podil * KBELIK * 100) / 100;
    const n = plan > 0 ? plan / KBELIK : 0;
    return `<div class="tb"><table><tr><th>Surovina</th><th>%</th><th>Na 1 kg</th><th>Na 20 kg = 1 kbelík</th></tr>
      ${rec.map(x => `<tr><td><span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}</td><td>${fmt(x.podil * 100, 1)} %</td><td><b>${fmt(g(x), 0)} g</b></td><td><b>${fmt(k(x))} kg</b></td></tr>`).join('')}
      <tr><td><b>Celkem</b></td><td>${fmt(rec.reduce((a, x) => a + x.podil * 100, 0), 1)} %</td><td><b>${fmt(rec.reduce((a, x) => a + g(x), 0), 0)} g</b></td><td><b>${fmt(rec.reduce((a, x) => a + k(x), 0))} kg</b></td></tr></table></div>`
      + (n ? `<p class="m">Plán ${fmt(plan, 1)} kg = <b>${Number.isInteger(n) ? n : fmt(n, 1)} ${n === 1 ? 'kbelík' : n < 5 && Number.isInteger(n) ? 'kbelíky' : 'kbelíků'}</b> po 20 kg${Number.isInteger(n) ? '' : ` (${Math.floor(n)}× celý + zbytek ${fmt(plan - Math.floor(n) * KBELIK, 1)} kg)`}.</p>` : '');
  }

  let root, UK = [], W = null;   // W = the mixing in progress {kod, nazev, kg, t, rec, pytle: {kod: [sack]}}
  const $ = k => root.querySelector(`[data-mi="${k}"]`);
  const msg = (k, cls, h) => { const e = $(k); if (e) e.innerHTML = `<div class="msg ${cls}">${h}</div>`; };

  // ---------- tasks
  const OPEN = t => window.NWUkoly && NWUkoly.OPEN(t.stav);
  function ukDraw() {
    const open = UK.filter(OPEN), dnes = new Date().toISOString().slice(0, 10);
    const hot = UK.filter(t => t.stav === 'hotovo' && (t.dokonceno || '') >= dnes);
    $('uk').innerHTML = (open.length ? open.map(t => `<div class="u"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
        <b>${esc(t.text || t.produkt)}</b><span>${t.osoba ? '👤 ' + esc(t.osoba.split(' ')[0]) : '🙋 volný'}</span></div>
        <div class="r" style="align-items:center">${NWUkoly.chips([t])}
        ${t.moje && ['bezi', 'pauza'].includes(t.stav) ? `<button class="b ok" data-start="${t.id}">🥣 Míchat podle úkolu</button>` : `<span class="m">Míchat půjde po převzetí (🙋 / ▶).</span>`}</div></div>`).join('')
      : '<p class="m">Žádný otevřený úkol na míchání.</p>')
      + (hot.length ? `<details><summary class="m">✅ Dnes hotovo (${hot.length})</summary>${hot.map(t => `<div class="m">${esc(t.text || t.produkt)} · ${fmt(t.ks_hotovo, 1)} kg ${esc(t.osoba || '')}</div>`).join('')}</details>` : '');
  }
  async function ukNacti() {
    if (!window.NWUkoly) { $('uk').innerHTML = '<p class="m">Úkoly nejsou načtené.</p>'; return; }
    const set = l => { UK = (l || []).filter(t => String(t.ref || '').startsWith('polotovar:michani:')); ukDraw(); };
    const l = await NWUkoly.sledovat('polotovar', set).catch(() => null);
    set(l);
    $('zadat').hidden = !NWUkoly.muzeZadat();
  }
  function zadatForm(pre = {}) {
    try { zadatForm_(pre && pre.kod ? pre : {}); } catch (e) { alert('Úkol nejde zadat: ' + e.message); }
  }
  function zadatForm_(pre) {
    const ov = document.createElement('div'); ov.className = 'nwmi-sheet';
    ov.innerHTML = `<div class="in nwmi" style="margin:0"><h3>➕ Úkol na míchání</h3>
      <label class="l">Směs (naše receptura)</label><select data-z="kod" style="width:100%"><option value="">— vyber směs —</option>${opts()}</select>
      <div class="r"><div><label class="l">Kolik kg</label><input data-z="kg" type="number" step="0.5" min="0.5" inputmode="decimal" style="width:110px"></div>
      <div style="flex:1"><label class="l">Kdo</label><select data-z="kdo" style="width:100%"><option value="">🙋 Volný — vezme si ho, kdo je píchnutý</option>${NWUkoly.lideDilna('balirna').map(p => `<option>${esc(p.jmeno)}</option>`).join('')}</select></div></div>
      <div data-z="rec" class="m"></div><div class="msg err" data-z="err" hidden></div>
      <div class="r" style="justify-content:flex-end"><button class="b lite" data-z="x">Zpět</button><button class="b ok" data-z="ok">Zadat úkol</button></div></div>`;
    document.body.appendChild(ov);
    const z = k => ov.querySelector(`[data-z="${k}"]`);
    const upd = () => { const kg = +String(z('kg').value).replace(',', '.') || 0, r = recept(z('kod').value, kg);
      z('rec').innerHTML = r.length ? (kg ? '🧮 Na ' + fmt(kg, 1) + ' kg: ' + r.map(x => `${esc(x.nazev)} <b>${fmt(x.kg)} kg</b>`).join(' · ') : '') + '<div style="margin-top:6px">📖 Návod</div>' + navod(r, kg) : ''; };
    z('kod').onchange = upd; z('kg').oninput = upd;
    if (pre.kod) { z('kod').value = pre.kod; if (pre.kg) z('kg').value = pre.kg; upd(); }
    z('x').onclick = () => ov.remove(); ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
    z('ok').onclick = async () => {
      const kod = z('kod').value, kg = +String(z('kg').value).replace(',', '.') || 0, kdo = z('kdo').value, s = smes(kod), err = z('err');
      if (!kod || !(kg > 0)) { err.hidden = false; err.textContent = 'Vyber směs a zadej kg.'; return; }
      try {
        await NWUkoly.vytvor({ zdroj: 'polotovar', dilna: 'balirna', ukon: 'Míchání', ks: Math.ceil(kg), ref: 'polotovar:michani:' + kod, kod,
          produkt: `${kod} ${s ? s.nazev : ''}`.trim(), gram: '', text: `Namíchat ${fmt(kg, 1)} kg ${s ? (s.skupina && s.skupina !== 'Klasické směsi' ? s.skupina + ' · ' : '') + s.nazev : kod} (počet = kg)`, volny: !kdo, osoba: kdo });
        ov.remove(); ukNacti();
      } catch (e) { err.hidden = false; err.textContent = e.message; }
    };
  }

  // ---------- mixing
  function start(kod, kg, t) {
    const s = smes(kod);
    W = { kod: String(kod), nazev: s ? s.nazev : (t && t.produkt) || '', kg: +kg || 0, t: t || null, rec: recept(kod, +kg || 0, t), pytle: {} };
    if (!W.rec.length) { msg('prace', 'err', `Směs ${esc(kod)} nemá recept ve smesi.csv — nejde namíchat.`); W = null; return; }
    praceDraw();
    $('prace').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const kody = () => W.rec.map(r => String(r.kod));
  function pridej(p) {
    if (!kody().includes(String(p.kod))) return `⚠️ Pytel ${p.jednotka} je ${p.kod} ${p.nazev || ''} — ta v receptu není.`;
    const L = W.pytle[p.kod] = W.pytle[p.kod] || [];
    if (!L.some(x => x.jednotka === p.jednotka)) L.push(p);
    return '';
  }
  // mixing without a task: planned kg → recipe kg per raw material, the how-to and the real-weight default
  function setPlan() {
    const i = root.querySelector('[data-a="plan"]'); if (!W || !i) return;
    const kg = +String(i.value).replace(',', '.') || 0;
    if (kg === W.kg) return;                     // Enter + blur both fire — redraw once
    W.kg = kg;
    W.rec = recept(W.kod, W.kg, W.t);
    praceDraw();
  }
  function praceDraw() {
    if (!W) { $('prace').innerHTML = ''; return; }
    $('prace').innerHTML = `<div class="u" style="background:#fff8e6;border-color:#f3d899">
      <b style="font-size:16px">🥣 ${esc(W.kod)} ${esc(W.nazev)}</b> <span class="m">${W.t ? 'podle úkolu · plán ' + fmt(W.kg, 1) + ' kg' : 'bez úkolu'}</span>
      ${W.t ? '' : `<div class="r"><div><label class="l">Kolik chci namíchat (kg)</label><input data-a="plan" type="number" step="0.5" min="0.5" inputmode="decimal" value="${W.kg || ''}" placeholder="např. 20" style="width:130px"></div>
        <button class="b lite" data-a="prepocet">🧮 Přepočítat</button>${window.NWUkoly && NWUkoly.muzeZadat() ? '<button class="b lite" data-a="ukol">➕ Zadat jako úkol</button>' : ''}</div>`}
      <details open style="margin:6px 0"><summary class="m">📖 Návod na 1 kg a na 20 kg (1 kbelík)</summary>${navod(W.rec, W.kg)}</details>
      <div class="r"><button class="b lite" data-a="qr">📷 Pípnout QR pytle</button><label class="b lite" style="cursor:pointer">📸 Fotka etikety<input type="file" accept="image/*" capture="environment" data-a="foto" hidden></label>
      <input data-a="ctecka" placeholder="nebo čtečka / opiš P000123" style="width:190px"></div><div data-mi="info"></div>
      ${W.rec.map(r => { const P = W.pytle[r.kod] || []; return `<div class="sur"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
        <span><span class="k">${esc(r.kod)}</span> <b>${esc(r.nazev)}</b> <span class="m">${fmt(r.podil * 100, 1)} %</span></span>
        <span>${W.kg ? '<b>' + fmt(r.podil * W.kg) + ' kg</b>' : ''} <button class="b lite" data-hledat="${esc(r.kod)}">🔎 Vybrat pytel</button></span></div>
        <div>${P.length ? P.map(p => `<span class="pyt"><span class="k j">${esc(p.jednotka)}</span> šarže ${esc(p.sarze || '—')} · DMT <span style="${dmtSt(p.dmt)}">${fdate(p.dmt)}</span> · ${fmt(p.kg)} kg<button data-pryc="${esc(r.kod)}|${esc(p.jednotka)}" title="Odebrat">×</button></span>`).join('')
          : '<span class="m">Nevybráno → vezme se nejstarší DMT ze skladu (FEFO).</span>'}</div><div data-vyb="${esc(r.kod)}"></div></div>`; }).join('')}
      <div class="r" style="margin-top:10px"><div><label class="l">Skutečná váha směsi (kg)</label><input data-a="kg" type="number" step="0.1" min="0.1" inputmode="decimal" value="${W.kg || ''}" style="width:130px;font-size:19px;font-weight:700"></div>
      <div><label class="l">Do kbelíku</label><input data-a="bedna" placeholder="nový / pípni B…" style="width:150px"></div>
      <button class="b lite" data-a="nahled">Náhled</button><button class="b ok" data-a="ok"${W.kg ? '' : ' disabled'}>✅ Namícháno</button><button class="b lite" data-a="zrusit">Zrušit</button></div>
      <div data-mi="zt" style="margin:2px 0"></div><p class="m">Zvaž hotovou směs, zapiš skutečnou váhu a dej ✅ Namícháno — suroviny se odepíšou podle ní, nejdřív z vybraných pytlů. Náhled jen ukáže, co se odepíše.</p><div data-mi="out"></div></div>`;
  }
  const body = ul => ({ kod: W.kod, kg: +String(root.querySelector('[data-a="kg"]').value).replace(',', '.') || 0,
    bedna: root.querySelector('[data-a="bedna"]').value.trim(), jednotky: Object.values(W.pytle).flat().map(p => p.jednotka), plan: W.kg || 0, ulozit: ul });
  function radky(r) {
    const R = (r.radky || []).filter(x => x.mn < 0);
    const vyb = new Set(Object.values(W.pytle).flat().map(p => p.jednotka));
    return `<div class="tb"><table><tr><th>Surovina</th><th>Kg</th><th>Pytel · šarže · DMT</th></tr>${R.map(x => `<tr><td><span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}</td>
      <td style="color:#b91c1c;font-weight:700">${fmt(-x.mn, 3)}</td><td>${x.jednotka ? `<span class="k j">${esc(x.jednotka)}</span>${vyb.has(x.jednotka) ? ' ✓' : ''} ` : ''}${esc(x.sarze || '')} · <span style="${dmtSt(x.dmt)}">${fdate(x.dmt)}</span>${x.chybi ? ' <b style="color:#b91c1c">chybí na skladě</b>' : ''}</td></tr>`).join('')}</table></div>`
      + ((r.chybi || []).length ? `<div class="msg warn">⚠️ Podle skladu chybí:<br>${r.chybi.map(esc).join('<br>')}</div>` : '')
      + (r.upozorneni || []).map(u => `<div class="msg warn">📍 ${esc(u)}</div>`).join('');
  }
  async function pipni(id) {
    id = String(id || '').toUpperCase().match(/[BP]\d{6}/); if (!id) return msg('info', 'warn', 'Tohle není kód našeho pytle (P000123).');
    try {
      const d = await get('jednotka?id=' + id[0]), o = (d.obsah || []).find(x => x.sklad === 'SUROVINY') || (d.obsah || [])[0];
      if (!o) return msg('info', 'warn', `Pytel ${esc(id[0])} je prázdný.`);
      const w = pridej({ jednotka: id[0], kod: String(o.kod), nazev: o.nazev, sarze: o.sarze, dmt: o.dmt, kg: o.mn });
      praceDraw(); if (w) msg('info', 'warn', esc(w)); else msg('info', 'ok', `✓ ${esc(id[0])} — ${esc(o.nazev)}`);
    } catch (e) { msg('info', 'err', esc(e.message)); }
  }
  function kamera() {
    const s = document.createElement('div'); s.className = 'nwmi-sheet';
    s.innerHTML = `<div class="in" style="text-align:center"><b>📷 Namiř na náš štítek na pytli</b>
      <div style="position:relative;border-radius:12px;overflow:hidden;background:#222;aspect-ratio:1/1;max-height:55vh;margin:8px auto"><video playsinline muted style="width:100%;height:100%;object-fit:cover"></video></div>
      <div data-s style="font-size:13px;margin-bottom:8px">Spouštím kameru… (můžeš pípat víc pytlů za sebou)</div><button class="b lite" data-x style="background:#f1e6da;border:1.5px solid #c8976a;border-radius:9px;padding:8px 16px">Hotovo</button></div>`;
    document.body.appendChild(s);
    let cam = null, done = false, raf = 0, last = '', lastT = 0, n = 0;
    const st = s.querySelector('[data-s]'), v = s.querySelector('video');
    s.querySelector('[data-x]').onclick = () => { done = true; cancelAnimationFrame(raf); cam && cam.stop(); s.remove(); };
    Promise.all([window.jsQR ? 0 : js('/vendor/jsQR-1.4.0.js'), window.NWKamera ? 0 : js('/nw-kamera.js')]).then(() => {
      if (done) return;
      cam = NWKamera(v, { hd: true, onStart: () => { st.textContent = 'Hledám kód…'; }, stav: t => { st.textContent = t; } });
      const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
      const tick = () => { if (done) return;
        if (v.readyState >= 2 && v.videoWidth) {
          const Wd = v.videoWidth, H = v.videoHeight, mn = Math.min(Wd, H), k = [0.5, 0.75, 1][n++ % 3], cw = mn * k, sz = Math.round(Math.min(640, cw));
          cv.width = cv.height = sz; cx.drawImage(v, (Wd - cw) / 2, (H - cw) / 2, cw, cw, 0, 0, sz, sz);
          const r = jsQR(cx.getImageData(0, 0, sz, sz).data, sz, sz, { inversionAttempts: 'dontInvert' }), m = r && r.data && r.data.toUpperCase().match(/[BP]\d{6}/);
          if (m && (m[0] !== last || Date.now() - lastT > 3000)) { last = m[0]; lastT = Date.now(); st.innerHTML = `✅ <b>${esc(m[0])}</b> — další…`; pipni(m[0]); } }
        raf = requestAnimationFrame(tick); };
      tick();
    }).catch(() => { st.innerHTML = '<span style="color:#b91c1c">Kamera nejde spustit — použij 📸 fotku etikety, čtečku nebo opiš kód.</span>'; });
  }
  async function zmensi(f) {
    const bmp = await createImageBitmap(f), sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', .85);
  }
  function nabidka(el, pytle, pozn) {
    el.innerHTML = (pozn ? `<div class="m">${pozn}</div>` : '') + (pytle.length ? `<div class="vyb">${pytle.map((p, i) => `<button data-i="${i}"><span class="k j">${esc(p.jednotka)}</span> <b>${esc(p.nazev)}</b>
      · šarže ${esc(p.sarze || '—')} · DMT <span style="${dmtSt(p.dmt)}">${fdate(p.dmt)}</span> · ${fmt(p.kg)} kg${p.misto ? ' · ' + esc(p.misto) : ''}${p.shoda ? ` <span class="m">(${esc(p.shoda)})</span>` : ''}</button>`).join('')}</div>`
      : '<div class="m">Na skladě žádný pytel nenacházím.</div>');
    el.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const w = pridej(pytle[+b.dataset.i]); praceDraw(); if (w) msg('info', 'warn', esc(w)); };
  }
  async function foto(f) {
    msg('info', 'warn', '📸 Čtu etiketu… (pár vteřin)');
    try {
      const r = await post('dofas/etiketa', { foto: await zmensi(f), kody: kody() }), c = r.cteni || {};
      $('info').innerHTML = '<div data-mi="fv"></div>';
      nabidka($('fv'), r.pytle || [], `Přečteno: ${esc(c.nazev || c.kod || '?')} · šarže ${esc(c.sarze || '—')} · DMT ${esc(c.dmt || '—')} — ťukni na pytel, ze kterého mícháš:`);
    } catch (e) { msg('info', 'err', esc(e.message)); }
  }
  async function hledat(kod) {
    const el = root.querySelector(`[data-vyb="${CSS.escape(kod)}"]`); el.innerHTML = '<span class="m">Hledám…</span>';
    try { const r = await get('pytle_suroviny?kod=' + encodeURIComponent(kod)); nabidka(el, r.pytle || [], 'Pytle na skladě (nejkratší DMT nahoře):'); }
    catch (e) { el.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
  }
  async function hotovo() {
    const ok = root.querySelector('[data-a="ok"]'); ok.disabled = true;
    try {
      const b = body(true); if (!(b.kg > 0)) throw new Error('Zadej skutečnou váhu směsi.');
      const r = await post('polotovary/namichat', b), t = W.t;
      let uk = '';
      if (t && t.moje && ['bezi', 'pauza'].includes(t.stav)) {
        try { await post('vukoly/' + t.id, { akce: 'hotovo', ks: b.kg, zbytek: '', bez_skladu: true }, '/api/nastenky/'); uk = ' · úkol ✅ hotovo'; } catch (e) { uk = ' · úkol se nepodařilo uzavřít: ' + e.message; }
      }
      const sur = radky(r), zt = ztrata(W.kg, b.kg);
      $('prace').innerHTML = `<div class="msg ok" style="font-size:15px">✅ Namícháno <b>${fmt(b.kg, 1)} kg ${esc(r.nazev || W.nazev)}</b> → kbelík <span class="k j">${esc(r.bedna)}</span> (doklad ${esc(r.doklad.cislo)})${esc(uk)}${zt ? '<br>' + zt : ''}<br>
        Šarže směsi <b>${esc(r.sarze_vyrobku)}</b> · min. trvanlivost do <b>${fdate(r.dmt)}</b> <span class="m">(= nejkratší DMT surovin; napiš na kbelík, když netiskneš)</span>
        <div class="r"><a class="b lite" style="text-decoration:none" href="/denik-michani.html?doklad=${encodeURIComponent(r.doklad.cislo)}">📒 Doplnit deník míchání</a>
        <a class="b lite" style="text-decoration:none" href="/sklad.html#polotovary" target="_blank">🖨 Štítek kbelíku (sklad)</a></div></div>${sur}`;
      W = null; NWUkoly && NWUkoly.refresh(); archiv(); potreba();
    } catch (e) { msg('out', 'err', esc(e.message)); ok.disabled = false; }
  }

  // loss = planned − real (Jan 2026-12-14 „ukazuj i ztrátu“); more than planned = shown as more
  function ztrata(plan, kg) {
    if (!(plan > 0) || !(kg > 0) || Math.abs(plan - kg) < 0.05) return '';
    const d = plan - kg, pct = Math.abs(d) / plan * 100;
    return d > 0 ? `<span style="color:${pct > 3 ? '#b91c1c' : '#8a5a00'};font-weight:700">📉 ztráta ${fmt(d, 1)} kg (${fmt(pct, 1)} %)</span> <span class="m">plán ${fmt(plan, 1)} kg</span>`
      : `<span class="m">o ${fmt(-d, 1)} kg víc než plán ${fmt(plan, 1)} kg</span>`;
  }

  // ---------- archive (PM documents: what, kg, raw lots + DMT, mix lot + DMT, who)
  let AR = null;
  async function archiv(el, dni = 60) {
    el = el || (root && $('arch')); if (!el) return;
    const own = root && el === $('arch');
    const od = own && $('aod').value ? $('aod').value : new Date(Date.now() - dni * 864e5).toISOString().slice(0, 10);
    const dO = own && $('ado').value ? '&do=' + $('ado').value : '';
    try {
      AR = await get('michani?od=' + od + dO);
      archivDraw(el, own ? $('aq').value : '', dni);
    } catch (e) { el.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
  }
  // search: mix (code/name), lot of the mix, lot or code of a raw material
  function archivDraw(el, q, dni) {
    q = String(q || '').trim().toLowerCase();
    const has = v => String(v || '').toLowerCase().includes(q);
    const L = (AR || []).filter(x => !q || has(x.kod) || has(x.nazev) || has(x.sarze) || has(x.cislo)
      || (x.suroviny || []).some(r => has(r.sarze) || has(r.kod) || has(r.nazev) || has(r.jednotka)));
    {
      el.innerHTML = L.length ? `<div class="tb"><table><tr><th>Kdy · kdo</th><th>Směs</th><th>Kg</th><th>Šarže · DMT směsi</th><th>Suroviny (šarže · DMT · kg)</th></tr>${L.map(x => `<tr>
        <td>${new Date(x.cas).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}<div class="m">${esc(x.kdo)}</div></td>
        <td><span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}<div class="m">${esc(x.cislo)}</div></td><td><b>${fmt(x.kg, 1)}</b>${x.plan ? `<div style="font-size:12px">${ztrata(x.plan, x.kg) || '<span class="m">= plán</span>'}</div>` : ''}</td>
        <td><b>${esc(x.sarze)}</b><div style="${dmtSt(x.dmt)}">${fdate(x.dmt)}</div></td>
        <td>${x.suroviny.map(s => `<div class="m"><span class="k">${esc(s.kod)}</span> ${esc(s.nazev)} · ${esc(s.sarze || '—')} · <span style="${dmtSt(s.dmt)}">${fdate(s.dmt)}</span> · ${fmt(s.kg, 2)} kg</div>`).join('')}</td></tr>`).join('')}</table></div>`
        : `<p class="m">${q ? 'Nic neodpovídá hledání.' : 'V tomto období se nic nemíchalo.'}</p>`;
    }
  }

  // ---------- 📋 how much of each mix is needed (server plan: open e-shop orders CZ+SK + firm orders − already mixed)
  let PL = null;
  async function potreba() {
    try { PL = (await get('polotovary')).plan; } catch (e) { msg('pot', 'err', esc(e.message)); return; }
    potrebaDraw();
  }
  function potrebaDraw() {
    if (!PL) return;
    const dni = +$('pobd').value, DO = new Date(Date.now() + dni * 864e5).toISOString().slice(0, 10);
    const v = d => d === 'bez termínu' || d <= DO;
    const R = (PL.smesi || []).map(x => {
      const firmy = Object.entries(x.firmy || {}).filter(([d]) => v(d)).reduce((a, [, n]) => a + n, 0);
      const pozdeji = Object.entries(x.firmy || {}).filter(([d]) => !v(d)).reduce((a, [, n]) => a + n, 0);
      const pot = x.eshop + firmy;
      return { ...x, firmyObd: firmy, pozdeji, pot, nam: Math.max(pot - x.na_sklade, 0) };
    }).filter(x => x.pot > 0 || x.pozdeji > 0).sort((a, b) => b.nam - a.nam || b.pot - a.pot);
    const tot = R.reduce((a, x) => a + x.nam, 0);
    $('pot').innerHTML = R.length ? `<div class="tb"><table><tr><th>Směs</th><th>E-shop</th><th>Firmy</th><th>Potřeba</th><th>Namícháno</th><th>Namíchat</th><th></th></tr>${R.map(x => `<tr>
      <td><span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}${x.zakazky.length ? `<div class="m">${x.zakazky.map(z => `🏢 ${esc(z.nazev)} · ${fmt(z.kg)} kg${z.termin ? ' · ' + fdate(z.termin) : ''}`).join('<br>')}</div>` : ''}</td>
      <td>${x.eshop ? fmt(x.eshop) + ' kg<div class="m">' + x.objednavek + ' obj.</div>' : ''}</td>
      <td>${x.firmyObd ? fmt(x.firmyObd) + ' kg' : ''}${x.pozdeji ? `<div class="m">+ ${fmt(x.pozdeji)} kg později</div>` : ''}</td>
      <td><b>${fmt(x.pot)} kg</b></td><td>${x.na_sklade ? fmt(x.na_sklade) + ' kg' : ''}</td>
      <td>${x.nam ? `<b style="color:#b91c1c">${fmt(x.nam)} kg</b><div class="m">${fmt(x.nam / KBELIK, 1)} kbelíku</div>` : '<span style="color:#2d5a1b">✓</span>'}</td>
      <td style="white-space:nowrap">${x.nam ? `<button class="b lite" data-pm="${esc(x.kod)}" data-kg="${Math.ceil(x.nam * 2) / 2}">🥣 Míchat</button>${window.NWUkoly && NWUkoly.muzeZadat() ? ` <button class="b lite" data-pu="${esc(x.kod)}" data-kg="${Math.ceil(x.nam)}">➕ Úkol</button>` : ''}` : ''}</td></tr>`).join('')}
      <tr><td colspan="5"><b>Celkem namíchat</b></td><td><b style="color:#b91c1c">${fmt(tot, 1)} kg</b></td><td></td></tr></table></div>`
      : '<p class="m">Na toto období se nic míchat nemusí.</p>';
  }

  function render(el) {
    css(); root = el; el.classList.add('nwmi');
    // opened from the production plan (Honza 2026-12-17: „šipkou vrátit zpět na stránku výroby, ať v tom není bordel“)
    // also from Objednávky / Stav objednávky (Honza 2026-12-17) — only known pages, never a free URL
    const ZP = { vyroba: ['/vyroba.html', 'výrobní plán'], objednavky: ['/objednavky.html', 'výrobní rozklad e-shopu'], stav: ['/stav-objednavky.html', 'stav objednávky'] };
    const zq = new URLSearchParams(location.search), zk = ZP[zq.get('zpet')], zo = /^\d{6,12}$/.test(zq.get('obj') || '') ? zq.get('obj') : '';
    const zpet = zk
      ? `<a href="${zk[0]}${zo ? '?q=' + zo : ''}" class="b lite" data-mi="zpet" style="display:inline-block;margin-bottom:10px;text-decoration:none">← Zpět na ${zk[1]}</a>` : '';
    el.innerHTML = zpet + `<h3>📋 Úkoly míchání</h3><div class="r"><button class="b lite" data-mi="zadat" hidden>➕ Zadat úkol</button>
      <select data-mi="sm" style="max-width:260px"><option value="">🥣 Míchat bez úkolu — vyber směs</option>${opts()}</select></div>
      <div data-mi="uk"><p class="m">Načítám…</p></div><div data-mi="prace"></div>
      <details data-mi="pd" open><summary><h3 style="display:inline">📋 Kolik které směsi je potřeba</h3></summary>
      <div class="r"><div><label class="l">Zakázky firem s termínem do</label><select data-mi="pobd"><option value="0">Dnes</option><option value="1">Zítra</option><option value="7" selected>Týden</option><option value="14">2 týdny</option><option value="31">Měsíc</option><option value="9999">Vše</option></select></div></div>
      <div data-mi="pot"><p class="m">Načítám…</p></div>
      <p class="m">Potřeba = otevřené objednávky e-shopu 🇨🇿+🇸🇰 (bez toho, co už leží hotové) + zakázky firem s termínem v období − co už je namícháno v kbelících.</p></details>
      <details data-mi="nd"><summary><h3 style="display:inline">📖 Návody směsí — 1 kg a 20 kg (kbelík)</h3></summary>
      <select data-mi="nsm" style="max-width:100%;margin:6px 0"><option value="">— vyber směs —</option>${opts()}</select><div data-mi="nout"></div></details>
      <details data-mi="ad"><summary><h3 style="display:inline">📜 Co se kdy míchalo — šarže a DMT</h3></summary>
      <div class="r"><div><label class="l">Od</label><input type="date" data-mi="aod"></div><div><label class="l">Do</label><input type="date" data-mi="ado"></div>
      <div style="flex:1;min-width:200px"><label class="l">Hledat (směs, šarže směsi nebo suroviny, pytel)</label><input data-mi="aq" placeholder="např. 161, Alza nebo P000418" style="width:100%"></div></div>
      <div data-mi="arch"></div></details>`;
    $('zadat').onclick = zadatForm;
    $('sm').onchange = e => { if (e.target.value) { start(e.target.value, 0, null); e.target.value = ''; } };
    $('nsm').onchange = e => { $('nout').innerHTML = e.target.value ? navod(recept(e.target.value, 0)) : ''; };
    $('ad').addEventListener('toggle', () => { if ($('ad').open && !AR) archiv(); });
    ['aod', 'ado'].forEach(k => $(k).addEventListener('change', () => archiv()));
    $('aq').addEventListener('input', () => archivDraw($('arch'), $('aq').value));
    $('pobd').onchange = potrebaDraw;
    potreba();
    el.addEventListener('click', e => {
      const s = e.target.closest('[data-start]'); if (s) { const t = UK.find(x => String(x.id) === s.dataset.start); if (t) start(t.kod || t.ref.split(':')[2], t.ks, t); return; }
      const pm = e.target.closest('[data-pm]'); if (pm) return start(pm.dataset.pm, +pm.dataset.kg || 0, null);
      const pu = e.target.closest('[data-pu]'); if (pu) return zadatForm({ kod: pu.dataset.pu, kg: pu.dataset.kg });
      const h = e.target.closest('[data-hledat]'); if (h) return hledat(h.dataset.hledat);
      const p = e.target.closest('[data-pryc]'); if (p) { const [k, j] = p.dataset.pryc.split('|'); W.pytle[k] = (W.pytle[k] || []).filter(x => x.jednotka !== j); return praceDraw(); }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'qr') kamera();
      if (a.dataset.a === 'zrusit') { W = null; praceDraw(); }
      if (a.dataset.a === 'ok') hotovo();
      if (a.dataset.a === 'prepocet') setPlan();
      if (a.dataset.a === 'ukol') zadatForm({ kod: W.kod, kg: W.kg || '' });
      if (a.dataset.a === 'nahled') (async () => { try { $('out').innerHTML = radky(await post('polotovary/namichat', body(false))); root.querySelector('[data-a="ok"]').disabled = false; } catch (er) { msg('out', 'err', esc(er.message)); } })();
    });
    el.addEventListener('change', e => { if (e.target.dataset.a === 'foto' && e.target.files[0]) { const f = e.target.files[0]; e.target.value = ''; foto(f); } });
    el.addEventListener('input', e => { if (['kg', 'bedna'].includes(e.target.dataset.a)) { const o = root.querySelector('[data-a="ok"]');
      if (o) o.disabled = !((+String(root.querySelector('[data-a="kg"]').value).replace(',', '.') || 0) > 0);
      if (e.target.dataset.a === 'kg' && W) $('zt').innerHTML = ztrata(W.kg, +String(e.target.value).replace(',', '.') || 0); } });
    el.addEventListener('change', e => { if (e.target.dataset.a === 'plan') setPlan(); });
    el.addEventListener('keydown', e => { if (e.target.dataset.a === 'plan' && e.key === 'Enter') { e.preventDefault(); setPlan(); } if (e.target.dataset.a === 'ctecka' && e.key === 'Enter') { e.preventDefault(); pipni(e.target.value); e.target.value = ''; } });
    ukNacti();
    const q = new URLSearchParams(location.search);
    get('smesi').then(L => { if (Array.isArray(L) && L.length) { LIST = L; const x = $('sm'); if (x) x.innerHTML = '<option value="">🥣 Míchat bez úkolu — vyber směs</option>' + opts();
      const y = $('nsm'); if (y) y.innerHTML = '<option value="">— vyber směs —</option>' + opts(); } }).catch(() => {})
      // ?michat= after the list is loaded (firm mixes come only from the server)
      .finally(() => { if (q.get('michat')) start(q.get('michat'), +q.get('kg') || 0, null); });
  }
  window.NWMichani = { on: true, render, archiv: el => { css(); el.classList.add('nwmi'); archiv(el, 365); } };
})();
