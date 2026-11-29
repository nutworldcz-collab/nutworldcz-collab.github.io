/* dofas-modal.js — „🥜 Dofas“ window (raw materials → packing room) for objednavky.html and other pages.
   NWDofas.open({polozky: {kod: ks}, titulek}) → server /api/sklad/dofas computes kg − what lies on the packing room
   → whole sacks FEFO; scan sacks → /api/sklad/premistit. Server only (sklad, Jan 2026-11-29). */
(() => {
  if (/github\.io$/.test(location.hostname)) { window.NWDofas = { on: false, open() {} }; return; }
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
  .nwdf input,.nwdf select{border:1.5px solid #d9c9b8;border-radius:8px;padding:8px 10px;font-size:15px;font-family:inherit}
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

  let S = null;
  async function open({ polozky, titulek = 'Dofas', odecist_hotove = true }) {
    close();
    const bg = document.createElement('div'); bg.className = 'nwdf-bg';
    bg.innerHTML = `<div class="nwdf"><div class="nwdf-h"><b>🥜 ${esc(titulek)}</b><button title="Zavřít">✕</button></div><div class="nwdf-b"><p class="nwdf-muted">Počítám…</p></div></div>`;
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('.nwdf-h button')) close(); });
    document.body.appendChild(bg);
    S = { bg, vz: new Set(), data: null, polozky, titulek, odecist_hotove, msg: '' };
    await load();
  }
  async function load() {
    try {
      const r = await fetch('/api/sklad/dofas', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ polozky: S.polozky, odecist_hotove: S.odecist_hotove }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status); S.data = j;
    } catch (e) { S.bg.querySelector('.nwdf-b').innerHTML = `<div class="nwdf-msg err">${esc(e.message)}</div>`; return; }
    draw();
  }
  const navrh = () => new Set(S.data.radky.flatMap(r => r.pytle.map(p => p.jednotka)));
  function draw() {
    const d = S.data, R = d.radky.filter(r => r.potreba > 0).sort((a, b) => (b.pytle.length > 0) - (a.pytle.length > 0) || a.nazev.localeCompare(b.nazev, 'cs'));
    const pytlu = R.reduce((a, r) => a + r.pytle.length, 0), kg = R.reduce((a, r) => a + r.potreba, 0);
    const b = S.bg.querySelector('.nwdf-b');
    b.innerHTML = `<p class="nwdf-muted" style="margin-bottom:8px">Vyrobit <b>${d.vyrobit.length}</b> výrobků (objednáno − hotové ve skladu) · surovin <b>${R.length}</b> · <b>${fmt(kg, 1)} kg</b> · vydat <b>${pytlu}</b> pytlů.
      Pytel se jen přesune na balírnu, odepíše se až při výrobě. <a href="/sklad.html" target="_blank" style="color:#83502e">Sklad →</a></p>
      ${d.bez_receptury.length ? `<div class="nwdf-msg warn">Bez receptury (suroviny nespočítám): ${d.bez_receptury.slice(0, 12).map(x => `<span class="k">${esc(x.kod)}</span> ${x.ks}×`).join(', ')}${d.bez_receptury.length > 12 ? ' …' : ''}</div>` : ''}
      <div class="nwdf-row"><div><label>Pípni pytel</label><input class="scan" id="nwdf-scan" autocomplete="off" placeholder="P000045"></div>
        <div><label>Kam</label><select id="nwdf-kam"><option value="BALIRNA">🏭 Balírna</option><option value="DARKOVNA">🎁 Dárkovna</option></select></div>
        <div><label>Pro koho</label><input id="nwdf-pro" placeholder="balířka / linka" style="width:160px" value="${esc(S.pro || '')}"></div>
        <button class="nwdf-btn" id="nwdf-vydat" ${S.vz.size ? '' : 'disabled'}>✓ Vydat napípané (${S.vz.size}/${pytlu})</button></div>
      <div id="nwdf-msg">${S.msg}</div>
      <div style="overflow-x:auto"><table><thead><tr><th>Surovina</th><th class="num">Potřeba kg</th><th class="num">Na balírně</th><th>Pytle (kde · pytel · kg · šarže · DMT)</th><th class="num">Chybí kg</th></tr></thead><tbody>` +
      (R.map(r => `<tr><td><span class="k">${esc(r.kod)}</span> ${esc(r.nazev)}</td><td class="num"><b>${fmt(r.potreba)}</b></td><td class="num">${r.na_balirne ? fmt(r.na_balirne) : '<span class="nwdf-muted">0</span>'}</td>
        <td>${r.pytle.map(p => `<div${S.vz.has(p.jednotka) ? ' style="background:#edf7f0;border-radius:6px"' : ''}>${S.vz.has(p.jednotka) ? '✅' : '☐'} <span class="k m">${esc(p.misto)}</span> <span class="k j">${esc(p.jednotka)}</span> <b>${fmt(p.kg)} kg</b> <span class="nwdf-muted">${esc(p.sarze)}</span> <span style="${dmtCls(p.dmt)}">${fdate(p.dmt)}</span></div>`).join('')
          || (r.chybi ? '' : '<span style="color:#2d5a1b;font-weight:700">✓ stačí, co je na balírně</span>')}</td>
        <td class="num" style="${r.chybi ? 'color:#b91c1c;font-weight:700' : ''}">${r.chybi ? fmt(r.chybi) : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="nwdf-muted">Nic není potřeba — všechno je vyrobené.</td></tr>') +
      `</tbody></table></div>`;
    const s = b.querySelector('#nwdf-scan'); if (matchMedia('(min-width: 700px)').matches) s.focus();
    s.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return; e.preventDefault(); const j = s.value.trim().toUpperCase(); s.value = '';
      if (!/^P\d{6}$/.test(j)) { beep(false); S.msg = `<div class="nwdf-msg err">„${esc(j)}“ není pytel (P……).</div>`; flash(); return draw(); }
      if (!navrh().has(j) && !confirm(`Pytel ${j} není v návrhu (jiný pytel / delší DMT). Přesto vydat?`)) { beep(false); return; }
      S.vz.add(j); S.msg = ''; beep(true); S.pro = b.querySelector('#nwdf-pro').value; draw();
    });
    b.querySelector('#nwdf-vydat').onclick = vydat;
  }
  function flash() { const n = S.bg.querySelector('.nwdf'); n.classList.remove('nwdf-flash'); void n.offsetWidth; n.classList.add('nwdf-flash'); }
  async function vydat() {
    const b = S.bg.querySelector('.nwdf-b'), kam = b.querySelector('#nwdf-kam').value, pro = b.querySelector('#nwdf-pro').value.trim();
    S.pro = pro;
    try {
      const r = await fetch('/api/sklad/premistit', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jednotky: [...S.vz], misto: kam, pozn: 'Dofas' + (pro ? ' pro ' + pro : '') + ' · ' + S.titulek.slice(0, 40) }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status);
      beep(true); S.msg = `<div class="nwdf-msg ok">✓ Vydáno ${j.presuny.length} pytlů${j.doklad ? ' — doklad <b>' + esc(j.doklad.cislo) + '</b>' : ''}.</div>`; S.vz.clear(); await load();
    } catch (e) { S.msg = `<div class="nwdf-msg err">${esc(e.message)}</div>`; draw(); }
  }
  function close() { if (S && S.bg) S.bg.remove(); S = null; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S) close(); });
  window.NWDofas = { on: true, open, close };
})();
