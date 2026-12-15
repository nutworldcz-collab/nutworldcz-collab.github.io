/* 🧪 Polotovary (Jan 2026-12-07) — mixes mixed ahead + bags for gift boxes filled ahead.
   Raw materials are written off ONCE (when mixing / filling); packing or the finished gift then takes from the bucket / crate.
   One module for sklad.html (panel), objednavky.html and vyroba.html (window): NWPolotovary.render(el) / NWPolotovary.open().
   API /api/sklad/polotovary* (nw_sklad.py). Works only on the server (needs login). */
(function () {
  if (/github\.io$/.test(location.hostname)) { window.NWPolotovary = { on: false, open() { location.href = 'https://nastroje.nutworld.cz/sklad.html#polotovary'; }, render() {} }; return; }
  const API = '/api/sklad/';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n, d = 2) => Number(n || 0).toLocaleString('cs-CZ', { maximumFractionDigits: d });
  const fdate = d => d ? new Date(d).toLocaleDateString('cs-CZ') : '';
  const dmtSt = d => { if (!d) return ''; const n = (new Date(d) - new Date()) / 864e5; return n < 30 ? 'color:#b91c1c;font-weight:700' : n < 90 ? 'color:#b45309;font-weight:700' : ''; };
  const hledej = (q, ...t) => window.nwHledej ? nwHledej(q, ...t) : t.join(' ').toLowerCase().includes(q.toLowerCase());
  async function get(p) { const r = await fetch(API + p, { credentials: 'same-origin' }); const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status); return j; }
  async function post(p, b) {
    const r = await fetch(API + p, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    const j = await r.json(); if (!r.ok) throw new Error(j.chyba || r.status); return j;
  }
  const CSS = `.nwpt{font-family:'Source Sans 3',Arial,sans-serif;color:#1a0f06;font-size:14px}
  .nwpt h3{font-family:'Exo 2',sans-serif;font-size:15px;font-weight:800;color:#83502e;text-transform:uppercase;letter-spacing:1.1px;margin:18px 0 10px}
  .nwpt h3:first-of-type{margin-top:4px}
  .nwpt .r{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:10px}
  .nwpt label.l{display:block;font-size:11px;font-weight:700;color:#a07850;text-transform:uppercase;letter-spacing:1px;margin-bottom:3px}
  .nwpt input,.nwpt select{border:1.5px solid #d9c9b8;border-radius:8px;padding:8px 10px;font-size:15px;font-family:inherit;background:#fdfaf7}
  .nwpt .big{font-size:19px;font-weight:700}
  .nwpt .b{background:#83502e;color:#fff;border:none;border-radius:9px;padding:9px 15px;font-size:14px;font-weight:800;font-family:'Exo 2',sans-serif;cursor:pointer}
  .nwpt .b.ok{background:#2d5a1b}.nwpt .b:disabled{background:#c8a88a;cursor:not-allowed}
  .nwpt .b.lite{background:#f1e6da;color:#5c381f;border:1.5px solid #c8976a;padding:6px 11px;font-size:13px}
  .nwpt .tb{overflow-x:auto}.nwpt table{width:100%;border-collapse:collapse;font-size:13.5px}
  .nwpt th{background:#f1e6da;color:#5c381f;font-weight:800;font-size:11px;text-transform:uppercase;letter-spacing:.6px;padding:7px 8px;text-align:left;white-space:nowrap}
  .nwpt td{padding:7px 8px;border-bottom:1px solid #efe5da;vertical-align:top}.nwpt .n{text-align:right;white-space:nowrap}
  .nwpt .k{font-family:monospace;background:#f1e6da;padding:1px 6px;border-radius:4px;font-size:12px;color:#5c381f}
  .nwpt .k.j{background:#e7eefb;color:#1e3a6e}
  .nwpt .m{color:#a07850;font-size:12px}.nwpt .minus{color:#b91c1c;font-weight:700}.nwpt .plus{color:#2d5a1b;font-weight:700}
  .nwpt .msg{padding:9px 13px;border-radius:8px;margin:8px 0;font-size:14px}
  .nwpt .msg.err{background:#fdf0f0;color:#b91c1c;border:1px solid #f3c4c4}.nwpt .msg.ok{background:#edf7f0;color:#2d5a1b;border:1px solid #bfe0c6}
  .nwpt .msg.warn{background:#fff8e6;color:#8a5a00;border:1px solid #f3d899}
  .nwpt details summary{cursor:pointer}
  .nwpt-bg{position:fixed;inset:0;background:rgba(40,25,12,.55);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:20px 10px;overflow:auto;color-scheme:light}
  .nwpt-box{background:#fff;border-radius:14px;max-width:1100px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.35)}
  .nwpt-hd{background:linear-gradient(135deg,#5c381f 0%,#83502e 55%,#a0622a 100%);color:#fff;border-radius:14px 14px 0 0;padding:14px 20px;display:flex;justify-content:space-between;align-items:center}
  .nwpt-hd b{font-family:'Exo 2',sans-serif;font-size:19px}.nwpt-hd button{background:none;border:none;color:#fff;font-size:24px;cursor:pointer}
  .nwpt-in{padding:14px 20px 20px}`;
  function css() { if (!document.getElementById('nwpt-css')) { const s = document.createElement('style'); s.id = 'nwpt-css'; s.textContent = CSS; document.head.appendChild(s); } }

  // what gets written off — one row per item, the sacks / buckets it comes from listed in it (2 sacks = still one row)
  function radky(R) {
    const g = [];
    for (const r of R) {
      let x = g.find(y => y.sklad === r.sklad && y.kod === r.kod && Math.sign(y.mn) === Math.sign(r.mn));
      if (!x) { x = { sklad: r.sklad, kod: r.kod, nazev: r.nazev, mj: r.mj, mn: 0, z: [] }; g.push(x); }
      x.mn += r.mn; x.z.push(r);
    }
    const ikona = { SUROVINY: '🥜', OBALY: '📦', POLOTOVARY: '🧪' };
    return `<div class="tb"><table><thead><tr><th></th><th>Položka</th><th class="n">Množství</th><th>Odkud / kam (pytel · místo · šarže · DMT)</th></tr></thead><tbody>` +
      g.map(x => `<tr><td>${ikona[x.sklad] || ''}</td><td><span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}${x.z.length > 1 ? ` <span class="m">(${x.z.length} pytle)</span>` : ''}</td>
        <td class="n ${x.mn < 0 ? 'minus' : 'plus'}">${x.mn > 0 ? '+' : ''}${fmt(x.mn, 3)} ${esc(x.mj)}</td>
        <td>${x.z.map(r => `<div class="m">${/^[BP]\d{6}$/.test(r.jednotka) ? `<span class="k j">${esc(r.jednotka)}</span>` : esc(r.jednotka || '')}${x.z.length > 1 ? ' ' + fmt(Math.abs(r.mn), 3) + ' ' + esc(r.mj) : ''} · ${esc(r.misto || '')}${r.sarze ? ' · ' + esc(r.sarze) : ''}${r.dmt ? ' · DMT ' + fdate(r.dmt) : ''}${r.chybi ? ' <b style="color:#b91c1c">chybí ve skladu</b>' : ''}</div>`).join('')}</td></tr>`).join('') +
      '</tbody></table></div>';
  }
  function upoz(r) {
    return (r.chybi && r.chybi.length ? `<div class="msg warn">⚠️ Podle skladu chybí:<br>${r.chybi.map(esc).join('<br>')}</div>` : '') +
      (r.upozorneni && r.upozorneni.length ? `<div class="msg warn">📍 ${r.upozorneni.map(esc).join('<br>📍 ')}${r.upozorneni.some(u => /pytel/i.test(u)) ? '<br><span class="m">Pytel nejdřív vydej na balírnu (dofas), jinak se bere rovnou ze skladu.</span>' : ''}</div>` : '');
  }
  function sarze(r) {
    return `<div class="msg ok" style="font-size:16px">Šarže <b>${esc(r.sarze_vyrobku)}</b> · min. trvanlivost do <b>${r.dmt ? fdate(r.dmt) : '—'}</b> <span class="m">(napiš na kbelík / bednu, když netiskneš)</span></div>`;
  }
  // QR label of a bucket / crate (browser print, 50×30 or A4) — same as sklad.html
  async function tisk(id) {
    const s = await get('stitek?id=' + encodeURIComponent(id));
    if (!window.QRCode) await new Promise((ok, ko) => { const x = document.createElement('script'); x.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; x.onload = ok; x.onerror = ko; document.head.appendChild(x); });
    const d = document.createElement('div'); new QRCode(d, { text: s.id, width: 160, height: 160 });
    const img = (d.querySelector('canvas') || {}).toDataURL ? d.querySelector('canvas').toDataURL() : (d.querySelector('img') || {}).src;
    const rows = [...(s.radky || []), s.sarze ? 'Šarže: ' + s.sarze : '', s.dmt ? 'DMT: ' + fdate(s.dmt) : ''].filter(Boolean);
    const w = window.open('', '_blank');
    w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(s.id)}</title><style>@page{size:50mm 30mm;margin:0}body{margin:0;font-family:Arial}
      .st{width:50mm;height:30mm;padding:1.5mm;display:flex;gap:2mm;align-items:center;box-sizing:border-box;overflow:hidden}.st img{width:24mm;height:24mm}
      b{font-size:13pt;display:block}div div{font-size:7.5pt;line-height:1.15}</style><div class="st"><img src="${img}"><div><b>${esc(s.id)}</b>${rows.map(r => `<div>${esc(r)}</div>`).join('')}</div></div><script>setTimeout(()=>print(),300)<\/script>`);
    w.document.close();
  }

  function render(el, opt = {}) {
    css();
    el.classList.add('nwpt');
    el.innerHTML = `<p class="m" style="margin-bottom:8px">Polotovar = směs namíchaná dopředu nebo sáčky do dárků naplněné dopředu. Suroviny se odepíšou <b>jednou</b> — při namíchání / naplnění. Kdo pak balí směs nebo skládá dárek, bere z kbelíku / bedny; suroviny se podruhé neodepisují.</p>
      <div data-x="uk"></div>
      <div data-x="dop"></div>
      <h3>📋 Kolik které směsi namíchat</h3>
      <div class="r"><div><label class="l">Období</label><select data-x="obd"><option value="0">Dnes</option><option value="1">Do zítřka</option><option value="7" selected>Týden</option><option value="14">2 týdny</option><option value="9999">Vše</option></select></div>
        <div><label class="l">Hledat</label><input data-x="q" placeholder="směs"></div>
        <label class="m" style="align-self:center"><input type="checkbox" data-x="dny"> rozpis po dnech</label><span class="m" data-x="cas" style="align-self:center"></span></div>
      <div class="tb"><table><thead data-x="th"></thead><tbody data-x="tb"></tbody></table></div>
      <p class="m" style="margin-top:5px">Potřeba = otevřené objednávky e-shopu 🇨🇿+🇸🇰 (bez toho, co už leží hotové) + zakázky firem s termínem v období (karty, kde se už kompletuje, ne) − co už je namícháno.</p>
      <div data-x="mix"></div>
      <h3>🛍 Sáčky do dárků dopředu</h3>
      <div class="r"><div><label class="l">Sáček (kód/gramy)</label><input data-x="skod" class="big" placeholder="např. 89/80" style="width:190px"></div>
        <div><label class="l">Kusů</label><input data-x="sks" type="number" min="1" value="1" class="big" style="width:100px"></div>
        <div><label class="l">Do bedny</label><input data-x="sbed" placeholder="nová / pípni B…" style="width:150px"></div>
        <div><label class="l">Obal sáčku</label><select data-x="sobal" style="max-width:320px"><option value="">— zadej sáček —</option></select></div>
        <button class="b ok" data-x="sok" disabled>✓ Naplněno</button></div>
      <div data-x="sout"></div>
      <h3>🧺 Polotovary na skladě</h3>
      <div class="tb"><table><thead><tr><th>Bedna / kbelík</th><th>Polotovar</th><th class="n">Zbývá</th><th>Šarže</th><th>DMT</th><th>Kde</th><th></th></tr></thead><tbody data-x="st"></tbody></table></div>
      <div data-x="stout"></div>
      <details data-x="hist"><summary><h3 style="display:inline">📜 Co se kdy míchalo</h3> <span class="m">(dohledání: šarže a DMT každé suroviny)</span></summary>
        <div class="r"><div><label class="l">Od</label><input type="date" data-x="hod"></div><div><label class="l">Do</label><input type="date" data-x="hdo"></div>
          <div><label class="l">Hledat (směs, šarže suroviny)</label><input data-x="hq" placeholder="např. 161 nebo P000418"></div></div>
        <div class="tb"><table><thead><tr><th>Kdy</th><th>Směs</th><th class="n">Kg</th><th>Šarže směsi</th><th>DMT směsi</th><th>Suroviny (šarže · DMT)</th><th>Kdo</th><th></th></tr></thead><tbody data-x="htb"></tbody></table></div>
        <div data-x="hout"></div>
        <p class="m">DMT směsi = nejkratší DMT ze surovin. 🔍 = kam šarže šla dál (výroba, dárky).</p></details>`;
    const $ = k => el.querySelector(`[data-x="${k}"]`);
    let PT = null;
    const msg = (k, cls, h) => { $(k).innerHTML = `<div class="msg ${cls}">${h}</div>`; };
    async function load() {
      try { PT = await get('polotovary'); } catch (e) { msg('mix', 'err', esc(e.message)); return; }
      $('cas').textContent = PT.plan.objednavky_cas ? 'objednávky ' + new Date(PT.plan.objednavky_cas).toLocaleString('cs-CZ') : '';
      plan(); stav(); dopredu(); if (typeof ukDraw === 'function' && UK) ukDraw();
    }
    // 📦 Dárkovna dopředu (Jan 2026-12-07 „komponenty dopředu šikovně“): month plan from vyroba_abc_report.py —
    // boxes to fold / ribbons to tie in the quieter months before the gifts are made; suggestion = this month's plan,
    // at most what the next 3 months need minus what is already folded
    function dopredu() {
      const D = PT.dopredu || {}, el_ = $('dop');
      if (!D.poskladat) { el_.innerHTML = ''; return; }
      const MES = ['', 'leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
      const m = new Date().getMonth() + 1, nx = i => (m - 1 + i) % 12 + 1;
      const plan_ = D.poskladat[m] || {}, slo = Object.fromEntries((PT.krabice || []).map(k => [k.klic, k.slozeno || 0]));
      const potr = b => [0, 1, 2, 3].reduce((a, i) => a + ((D.potreba[nx(i)] || {})[b] || 0), 0);
      const keys = [...new Set([...Object.keys(plan_), ...Object.keys(D.potreba[m] || {}), ...Object.keys(D.potreba[nx(1)] || {})])]
        .filter(b => (plan_[b] || 0) >= 10 || potr(b) >= 10).sort((a, b) => (plan_[b] || 0) - (plan_[a] || 0) || potr(b) - potr(a));
      const navrh = b => Math.max(0, Math.min(plan_[b] || 0, potr(b) - (slo[b] || 0)));
      const r10 = x => Math.ceil(x / 10) * 10;
      const ml = (D.masle_uvazat || {})[m] || 0, mlP = [0, 1, 2, 3].reduce((a, i) => a + ((D.masle_potreba || {})[nx(i)] || 0), 0);
      const jt = (D.juta_nastrihat || {})[m] || 0, jtP = [0, 1, 2, 3].reduce((a, i) => a + ((D.juta_potreba || {})[nx(i)] || 0), 0);
      el_.innerHTML = `<h3>📦 Dárkovna dopředu — ${MES[m]}</h3>
        <p class="m">Krabice a mašle se chystají v klidnějších měsících dopředu (plán výroby z prodejů za 12 měsíců). Návrh = plán na tento měsíc, nejvýš co je potřeba na 3 měsíce dopředu, minus už složené.</p>
        <div class="tb"><table><thead><tr><th>Co</th><th class="n">Plán ${MES[m]}</th><th class="n">Potřeba ${MES[m]} – ${MES[nx(3)]}</th><th class="n">Složeno</th><th class="n">Navrhuji</th><th></th></tr></thead><tbody>` +
        keys.map(b => { const nv = navrh(b);
          return `<tr><td>📦 ${esc(D.nazvy[b] || b)}</td><td class="n">${fmt(plan_[b] || 0, 0)}</td><td class="n">${fmt(potr(b), 0)}</td><td class="n">${fmt(slo[b] || 0, 0)}</td>
          <td class="n ${nv ? 'minus' : 'plus'}"><b>${nv ? fmt(r10(nv), 0) : '✓'}</b></td>
          <td>${nv && ukZadat() ? `<button class="b lite" data-dk="${esc(b)}" data-mn="${r10(nv)}">📋 Úkol</button>` : ''}${ukChips('polotovar:krabice:' + b)}</td></tr>`; }).join('') +
        (ml || mlP ? `<tr><td>🎀 Mašličky</td><td class="n">${fmt(ml, 0)}</td><td class="n">${fmt(mlP, 0)}</td><td class="n m">—</td><td class="n"><b>${ml ? fmt(r10(ml), 0) : '✓'}</b></td>
          <td>${ml && ukZadat() ? `<button class="b lite" data-dm="${r10(ml)}">📋 Úkol</button>` : ''}</td></tr>` : '') +
        (jt || jtP ? `<tr><td>🧵 Jutový provázek — nastříhat na délku</td><td class="n">${fmt(jt, 0)}</td><td class="n">${fmt(jtP, 0)}</td><td class="n m">—</td><td class="n"><b>${jt ? fmt(r10(jt), 0) : '✓'}</b></td>
          <td>${jt && ukZadat() ? `<button class="b lite" data-dj="${r10(jt)}">📋 Úkol</button>` : ''}</td></tr>` : '') +
        (keys.length || ml ? '' : `<tr><td colspan="6" class="m">V ${MES[m]} se dopředu nic nechystá.</td></tr>`) +
        `</tbody></table></div><p class="m">Celý plán po měsících: plán výroby (Jan) · přepočet z prodejů ${D.vytvoreno ? fdate(D.vytvoreno) : ''}.</p>`;
    }
    $('dop').addEventListener('click', e => {
      const b = e.target.closest('[data-dk]'); if (b) ukForm('krabice', { kod: b.dataset.dk, mn: b.dataset.mn });
      const r = e.target.closest('[data-dm]'); if (r) ukForm('vazani', { kod: 'mašličky na dárky', mn: r.dataset.dm });
      const j = e.target.closest('[data-dj]'); if (j) ukForm('vazani', { kod: 'jutový provázek nastříhat na délku krabic', mn: j.dataset.dj });
    });
    function doData() { const d = new Date(); d.setDate(d.getDate() + Math.min(+$('obd').value, 3650)); return d.toISOString().slice(0, 10); }
    function plan() {
      if (!PT) return;
      const DO = doData(), q = $('q').value.trim(), poDnech = $('dny').checked;
      const v = d => d === 'bez termínu' || d <= DO;
      const rows = PT.plan.smesi.map(x => {
        const firmy = Object.entries(x.firmy).filter(([d]) => v(d)).reduce((a, [, n]) => a + n, 0);
        const pozdeji = Object.entries(x.firmy).filter(([d]) => !v(d)).reduce((a, [, n]) => a + n, 0);
        const potreba = x.eshop + firmy;
        return { ...x, firmyObd: firmy, pozdeji, potreba, namichat: Math.max(potreba - x.na_sklade, 0) };
      }).filter(x => (x.potreba > 0 || x.na_sklade > 0) && (!q || hledej(q, x.kod, x.nazev)));
      const dny = poDnech ? [...new Set(rows.flatMap(x => [...Object.keys(x.eshop_dny), ...Object.keys(x.firmy).filter(v)]))].sort() : [];
      $('th').innerHTML = `<tr><th>Směs</th>${poDnech ? dny.map(d => `<th class="n">${d === 'bez termínu' ? 'bez termínu' : fdate(d).replace(/ \d{4}$/, '')}</th>`).join('') : '<th class="n">E-shop</th><th class="n">Firmy</th>'}<th class="n">Potřeba</th><th class="n">Namícháno</th><th class="n">Namíchat</th><th></th></tr>`;
      const tot = rows.reduce((a, x) => a + x.namichat, 0);
      $('tb').innerHTML = rows.map(x => {
        const den = d => (x.eshop_dny[d] || 0) + (x.firmy[d] || 0);
        return `<tr><td style="min-width:220px"><span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}
          <details><summary class="m">recept${x.zakazky.length ? ' · zakázky' : ''}</summary>
          ${x.recept.map(r => `<div class="m"><span class="k">${esc(r.kod)}</span> ${esc(r.nazev)} · ${fmt(r.podil * 100, 1)} %${x.namichat ? ' → <b>' + fmt(r.podil * x.namichat, 2) + ' kg</b>' : ''}</div>`).join('')}
          ${x.zakazky.map(z => `<div class="m">🏢 ${esc(z.nazev)} · ${fmt(z.kg)} kg · ${esc(z.sloupec)}</div>`).join('')}</details></td>
          ${poDnech ? dny.map(d => `<td class="n">${den(d) ? fmt(den(d)) : ''}</td>`).join('')
                    : `<td class="n">${x.eshop ? fmt(x.eshop) + ' kg<br><span class="m">' + x.objednavek + ' obj.</span>' : ''}</td><td class="n">${x.firmyObd ? fmt(x.firmyObd) + ' kg' : ''}${x.pozdeji ? '<br><span class="m">+ ' + fmt(x.pozdeji) + ' později</span>' : ''}</td>`}
          <td class="n"><b>${fmt(x.potreba)}</b></td><td class="n">${x.na_sklade ? fmt(x.na_sklade) : ''}</td>
          <td class="n ${x.namichat ? 'minus' : 'plus'}">${x.namichat ? fmt(x.namichat) + ' kg' : '✓'}</td>
          <td style="white-space:nowrap"><button class="b lite" data-mix="${esc(x.kod)}" data-kg="${x.namichat ? Math.ceil(x.namichat * 2) / 2 : ''}">🥣 Namíchat</button>${ukZadat() ? ` <button class="b lite" data-ukmix="${esc(x.kod)}" data-kg="${x.namichat ? Math.ceil(x.namichat) : ''}" title="Zadat míchání jako úkol (volný nebo konkrétnímu člověku)">📋 Úkol</button>` : ''}${ukChips('polotovar:michani:' + x.kod)}</td></tr>`;
      }).join('') + (rows.length ? `<tr><td colspan="${poDnech ? dny.length + 3 : 5}" class="n"><b>Celkem namíchat</b></td><td class="n minus"><b>${fmt(tot, 1)} kg</b></td><td></td></tr>`
                                 : '<tr><td colspan="7" class="m">Na toto období se nic míchat nemusí.</td></tr>');
    }
    ['obd', 'dny'].forEach(k => $(k).addEventListener('change', plan));
    $('q').addEventListener('input', plan);
    $('tb').addEventListener('click', e => { const b = e.target.closest('[data-mix]'); if (b) formMix(b.dataset.mix, b.dataset.kg);
      const u = e.target.closest('[data-ukmix]'); if (u) ukMix(u.dataset.ukmix, u.dataset.kg); });
    // ---------- 📋 polotovary as tasks (Jan 2026-12-07): the lead enters a task (free = whoever is clocked in takes it,
    // time runs from then); who works on what is visible here; „✓ Namícháno / Naplněno“ finishes my running task
    let UK = [];
    const ukOn = () => !!(window.NWUkoly && NWUkoly.on());
    const ukZadat = () => ukOn() && NWUkoly.muzeZadat();
    const ukOpen = ref => UK.filter(t => t.ref === ref && NWUkoly.OPEN(t.stav));
    const ukChips = ref => ukOn() && ukOpen(ref).length ? `<div style="margin-top:4px">${NWUkoly.chips(ukOpen(ref))}</div>` : '';
    const zad = o => NWUkoly.zadat({ zdroj: 'polotovar', volny: true, onDone: ukNacti, ...o });
    const ukMix = (kod, kg) => ukForm('michani', { kod, mn: kg });
    // ➕ task form (Jan 2026-12-07): type → product / grams / bag / box → amount; „Co na to bude potřeba“ is computed
    // live by the warehouse (preview, nothing written); ✅ Hotovo of the task then stocks the polotovar
    const TYPY = { michani: ['🥣 Míchání', 'balirna', 'Míchání'], sacky: ['🛍 Sáčky do zásoby', 'balirna', 'Plnění sáčků do zásoby'],
      krabice: ['📦 Skládání krabic', 'darkovna', 'Skládání krabic do zásoby'], vlozky: ['🧩 Vložky do krabic', 'darkovna', 'Skládání vložek do krabic'],
      vazani: ['🎀 Vázání', 'darkovna', 'Vázání'], etiket: ['🏷 Etiketování (firma)', 'balirna', 'Etiketování'], ostatni: ['🧹 Ostatní práce', 'ostatni', ''] };
    const STITKY = ['70×50', '105×148', '74×105', '69×75', '90×50', '45×20', 'jiný (napíšu do textu)'];
    const OSTATNI = ['Příjem zboží', 'Dofas', 'Úklid', 'Inventura', 'Tisk štítků', 'Expedice', 'Porada'];
    function ukForm(typ, pre = {}) {
      const ov = document.createElement('div'); ov.className = 'vu-ov';
      ov.innerHTML = `<div class="vu-dlg nwpt" style="max-width:680px" role="dialog" aria-modal="true"><h3>➕ Zadat úkol</h3>
        <div class="r" data-f="typy" style="margin:6px 0 4px">${Object.entries(TYPY).map(([k, v]) => `<button type="button" class="b ${k === typ ? 'ok' : 'lite'}" data-t="${k}">${v[0]}</button>`).join('')}</div>
        <div class="r" data-f="pole" style="align-items:flex-end"></div>
        <label class="l" style="margin-top:8px">Co udělat (text úkolu)</label><textarea data-f="text" rows="2" style="width:100%;box-sizing:border-box"></textarea>
        <div class="r" style="align-items:flex-end"><div style="flex:1"><label class="l">Kdo</label><select data-f="kdo" style="width:100%"><option value="">🙋 Volný — vezme si ho, kdo je píchnutý</option>${NWUkoly.lideDilna(TYPY[typ][1]).map(p => `<option>${esc(p.jmeno)}</option>`).join('')}</select></div></div>
        <div data-f="potreba" style="margin-top:8px"></div>
        <div class="msg err" data-f="err" hidden></div>
        <div class="r" style="justify-content:flex-end;margin-top:10px"><button type="button" class="b lite" data-f="zpet">Zpět</button><button type="button" class="b ok" data-f="ok">Zadat úkol</button></div></div>`;
      document.body.appendChild(ov);
      const f = k => ov.querySelector(`[data-f="${k}"]`), x = k => ov.querySelector(`[data-x2="${k}"]`);
      ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
      f('zpet').onclick = () => ov.remove();
      f('typy').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { ov.remove(); ukForm(b.dataset.t, {}); } };
      const sel = (k, opts, v) => `<select data-x2="${k}">${opts.map(([a, b]) => `<option value="${esc(a)}"${String(a) === String(v ?? '') ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
      const fld = (lab, html, w) => `<div${w ? ` style="flex:${w}"` : ''}><label class="l">${lab}</label>${html}</div>`;
      const num = (k, v, step = 1) => `<input data-x2="${k}" type="number" min="${step}" step="${step}" inputmode="decimal" value="${esc(v ?? '')}" class="big" style="width:110px">`;
      const krab = (PT.krabice || []).map(k => [k.klic, `${k.nazev}${k.dily.length > 1 ? ' + víko' : ''}${k.slozeno ? ` · složeno ${k.slozeno} ks` : ''}`]);
      f('pole').innerHTML = {
        michani: fld('Směs', sel('kod', [['', '— vyber směs —'], ...Object.entries(PT.smesi).map(([k, n]) => [k, `${k} ${n}`])], pre.kod), 2) + fld('Kg', num('mn', pre.mn, 0.5)),
        sacky: fld('Produkt (kód)', `<input data-x2="kod" value="${esc(pre.kod || '')}" placeholder="např. 89" class="big" style="width:110px">`) + fld('Gramáž (g)', num('g', pre.g)) +
          fld('Typ sáčku', `<select data-x2="obal" style="max-width:260px"><option value="">— zadej produkt a gramáž —</option></select>`, 2) + fld('Kusů', num('mn', pre.mn)),
        krabice: fld('Typ krabice', sel('kod', [['', '— vyber krabici —'], ...krab], pre.kod), 2) + fld('Kusů', num('mn', pre.mn)),
        vlozky: fld('Do jakých krabic', sel('kod', [['', '— vyber krabici —'], ...krab], pre.kod), 2) + fld('Kusů', num('mn', pre.mn)),
        vazani: fld('Co (mašle / stužka / na co)', `<input data-x2="kod" value="${esc(pre.kod || '')}" placeholder="např. mašle na kelímky" style="width:100%">`, 2) + fld('Kusů', num('mn', pre.mn)),
        ostatni: fld('Práce', sel('kod', OSTATNI.map(u => [u, u]), pre.kod), 2) + fld('Počet (h / ks)', num('mn', pre.mn || 1)),
        etiket: fld('Firma (zakázka)', `<input data-x2="firma" list="nwpt-firmy" value="${esc(pre.firma || '')}" placeholder="např. REDA" style="width:100%"><datalist id="nwpt-firmy">${(PT.zakazky || []).map(z => `<option value="${esc(z.firma)}">${esc(z.nazev)}</option>`).join('')}</datalist>`, 2)
          + fld('Doypack / co etiketovat', `<input data-x2="kod" value="${esc(pre.kod || '')}" placeholder="např. doypack Mandle 500 g" style="width:100%">`, 2)
          + fld('Velikost štítku', sel('stitek', STITKY.map(x => [x, x]), pre.stitek || '70×50')) + fld('Kusů', num('mn', pre.mn)),
      }[typ];
      let tTouched = false; f('text').oninput = () => { tTouched = true; };
      let pT, sObK = '';
      const val = k => (x(k) || {}).value || '';
      // task fields from the form
      function data() {
        const kod = val('kod').trim(), mn = +String(val('mn')).replace(',', '.') || 0, [, dilna, ukon] = TYPY[typ];
        const o = { zdroj: typ === 'ostatni' ? 'prace' : 'polotovar', dilna, ukon: typ === 'ostatni' ? kod : ukon, ks: Math.ceil(mn) };
        const kn = (PT.krabice || []).find(k => k.klic === kod);
        if (typ === 'michani') Object.assign(o, { ref: 'polotovar:michani:' + kod, kod, produkt: `${kod} ${PT.smesi[kod] || ''}`.trim(), gram: '', text: `Namíchat ${fmt(mn, 1)} kg ${kod} ${PT.smesi[kod] || ''} (počet = kg)` });
        if (typ === 'sacky') { const g = +val('g') || 0, key = kod && g ? `${kod}/${g}` : '', ob = x('obal');
          Object.assign(o, { ref: 'polotovar:sacky:' + key, kod: key, gram: g ? g + ' g' : '', obal: val('obal'), produkt: `Sáčky ${key}`,
            text: `Naplnit ${mn || '?'} ks sáčků ${key}${ob && ob.selectedIndex >= 0 && val('obal') ? ' · ' + ob.options[ob.selectedIndex].text.split(' — ')[0] : ''} do zásoby` }); }
        if (typ === 'krabice') Object.assign(o, { ref: 'polotovar:krabice:' + kod, kod, produkt: kn ? kn.nazev : kod, text: `Poskládat ${mn || '?'}× ${kn ? kn.nazev : ''}${kn && kn.dily.length > 1 ? ' + víko' : ''} do zásoby` });
        if (typ === 'vlozky') Object.assign(o, { ref: 'polotovar:vlozky:' + kod, kod, produkt: kn ? 'Vložky · ' + kn.nazev : 'Vložky', text: `Vložit vložky do ${mn || '?'}× ${kn ? kn.nazev : ''}` });
        if (typ === 'vazani') Object.assign(o, { ref: 'polotovar:vazani:' + kod.toLowerCase().replace(/[^a-z0-9]+/g, '-'), produkt: kod || 'Vázání', text: `Uvázat ${mn || '?'}× ${kod}` });
        if (typ === 'ostatni') Object.assign(o, { ref: 'prace:' + Date.now().toString(36), produkt: kod, text: kod });
        if (typ === 'etiket') { const fi = val('firma').trim(), z = (PT.zakazky || []).find(q => q.firma.toLowerCase() === fi.toLowerCase()), st = val('stitek');
          Object.assign(o, { zdroj: 'vyroba', karta: z ? z.karta : '', firma: z ? z.nazev : fi, obal: kod, produkt: kod, gram: st.startsWith('jiný') ? '' : st,
            ref: `vyroba:${z ? z.karta : fi.toLowerCase().replace(/[^a-z0-9]+/g, '-')}:etiket:${kod.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            text: `Etiketovat ${mn || '?'} ks ${kod || '…'} · štítek ${st.startsWith('jiný') ? '…' : st} — ${fi || 'firma?'}` }); }
        return { o, mn, kod };
      }
      async function prepocti() {
        const { o, mn, kod } = data();
        if (!tTouched) f('text').value = o.text || '';
        if (typ === 'sacky') {                                          // bag type: exact variants only (same as „✓ Naplněno“)
          const key = o.kod, s_ = x('obal');
          if (key !== sObK) { sObK = key; s_.innerHTML = '<option value="">…</option>';
            if (!key) s_.innerHTML = '<option value="">— zadej produkt a gramáž —</option>';
            else try { const d = await post('obaly_radku', { sacky: [key] }), V = (d.sacky || {})[key] || [], ok = V.filter(v => !v.nejasne);
              s_.innerHTML = (ok.length === 1 ? '' : `<option value="">${ok.length ? '— vyber sáček —' : 'podle váhy (celofán)'}</option>`)
                + ok.map(v => `<option value="${esc(v.obaly.map(q => q.kod + ':' + q.ks).join('|'))}">${esc(v.obaly.map(q => q.nazev).join(' + '))} — ${esc(v.darky.slice(0, 4).join(', '))}${v.darky.length > 4 ? '…' : ''}</option>`).join('');
            } catch (e) { s_.innerHTML = '<option value="">—</option>'; }
            return prepocti(); }
        }
        const box = f('potreba');
        const kam = { michani: ['namichat', { kod, kg: mn }], sacky: ['sacky', { kod: o.kod, ks: mn, obal: val('obal') }], krabice: ['krabice', { klic: kod, ks: mn }] }[typ];
        if (!kam) { box.innerHTML = typ === 'ostatni' ? '' : typ === 'etiket' ? '<p class="m">Úkol k zakázce firmy — měří se čas; hotovo potvrdí vedoucí. Štítky tiskni jako vždy (Objednat štítky / archiv štítků).</p>' : '<p class="m">Jen čas — nic se neodepisuje ani nenaskladňuje.</p>'; return; }
        if (!kod || !mn || (typ === 'sacky' && !o.kod)) { box.innerHTML = '<p class="m">Vyplň a hned uvidíš, co na to bude potřeba.</p>'; return; }
        box.innerHTML = '<p class="m">Počítám…</p>';
        try { const r = await post('polotovary/' + kam[0], { ...kam[1], ulozit: false });
          box.innerHTML = `<b>🧮 Co na to bude potřeba</b> <span class="m">(odepíše se až po ✅ Hotovo; ${typ === 'krabice' ? 'složené krabice' : typ === 'michani' ? 'směs' : 'sáčky'} se naskladní do polotovarů)</span>` + upoz(r) + radky(r.radky);
        } catch (e) { box.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
      }
      f('pole').addEventListener('input', () => { clearTimeout(pT); pT = setTimeout(prepocti, 350); });
      f('pole').addEventListener('change', () => { clearTimeout(pT); pT = setTimeout(prepocti, 50); });
      prepocti();
      f('ok').onclick = async () => {
        const { o, mn, kod } = data(), err = f('err'); err.hidden = true;
        const chyba = typ === 'etiket' && !val('firma').trim() ? 'Vyplň firmu.' : !kod ? 'Vyplň, co se má udělat.' : !(mn > 0) ? 'Zadej množství.' : typ === 'sacky' && !o.kod ? 'Zadej produkt a gramáž.' : '';
        if (chyba) { err.hidden = false; err.textContent = chyba; return; }
        const kdo = f('kdo').value;
        try { await NWUkoly.vytvor({ ...o, text: f('text').value || o.text, volny: !kdo, osoba: kdo }); ov.remove(); ukNacti(); }
        catch (e) { err.hidden = false; err.textContent = e.message; }
      };
    }
    function ukDraw() {
      if (!ukOn()) { $('uk').innerHTML = ''; return; }
      const open = UK.filter(t => NWUkoly.OPEN(t.stav)), dnes = new Date().toISOString().slice(0, 10);
      const hot = UK.filter(t => t.stav === 'hotovo' && (t.dokonceno || '') >= dnes);
      const grp = d => open.filter(t => (t.dilna || 'balirna') === d);
      const blok = (d, tit) => grp(d).length ? `<div style="margin:4px 0"><b>${tit}</b><div style="display:flex;flex-direction:column;gap:4px;margin-top:3px">${grp(d).map(t => `<div>${esc(t.text || t.produkt)} ${NWUkoly.chips([t])}</div>`).join('')}</div></div>` : '';
      const slozene = (PT && PT.krabice || []).filter(k => k.slozeno);
      $('uk').innerHTML = `<h3>👷 Úkoly na polotovary — kdo na čem dělá</h3>
        ${ukZadat() ? `<div class="r" style="align-items:center"><span class="m">➕ Zadat:</span>${Object.entries(TYPY).map(([k, v]) => `<button class="b lite" data-ukt="${k}">${v[0]}</button>`).join('')}</div>` : ''}
        ${open.length ? blok('balirna', '🏭 Balírna') + blok('darkovna', '🎁 Dárkovna') + blok('ostatni', '🧹 Ostatní') : '<p class="m">Žádný otevřený úkol na polotovary.</p>'}
        ${slozene.length ? `<p class="m" style="margin-top:4px">📦 Složené krabice v zásobě: ${slozene.map(k => `<b>${esc(k.nazev)} ${k.slozeno} ks</b>`).join(' · ')}</p>` : ''}
        ${hot.length ? `<details><summary class="m">✅ Dnes hotovo (${hot.length})</summary>${hot.map(t => `<div class="m">${esc(t.text || t.produkt)} ${NWUkoly.chips([t])}</div>`).join('')}</details>` : ''}`;
    }
    $('uk').addEventListener('click', e => { const b = e.target.closest('[data-ukt]'); if (!b) return;
      ukForm(b.dataset.ukt, b.dataset.ukt === 'sacky' && $('skod').value.trim() ? (k => ({ kod: k[0], g: k[1], mn: +$('sks').value || '' }))($('skod').value.trim().split('/')) : {}); });
    async function ukNacti() {
      if (!window.NWUkoly) return;
      const L = { polotovar: [], prace: [], vyroba: [] }, set = () => { const n = JSON.stringify(UK.map(t => t.id + t.stav)); UK = [...L.polotovar, ...L.prace, ...L.vyroba.filter(t => t.ukon === 'Etiketování')]; ukDraw(); plan();
        if (n !== JSON.stringify(UK.map(t => t.id + t.stav)) && UK.length) load(); };   // a task done -> stock changed
      for (const z of ['polotovar', 'prace', 'vyroba']) {
        const l = await NWUkoly.sledovat(z, x => { L[z] = x; set(); }).catch(() => null);
        if (l) L[z] = l;
      }
      set();
    }
    // my running/paused task for this ref -> done with the real amount (merges „✓ Namícháno“ with ✅ Hotovo)
    async function ukHotovo(ref, ks) {
      const t = ukOpen(ref).find(x => x.moje && ['bezi', 'pauza'].includes(x.stav)); if (!t) return '';
      try { const r = await fetch('/api/nastenky/vukoly/' + t.id, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ akce: 'hotovo', ks: Math.max(1, Math.round(ks)), zbytek: '', bez_skladu: true }) });
        if (!r.ok) return ''; NWUkoly.refresh(); return ` · úkol ✅ hotovo (${NWUkoly.fmtMin(t.minuty)} h)`;
      } catch (e) { return ''; }
    }
    function formMix(kod, kg) {
      $('mix').innerHTML = `<div class="msg warn"><b>🥣 Namíchat ${esc(kod)} ${esc(PT.smesi[kod] || '')}</b>
        <div class="r" style="margin-top:8px"><div><label class="l">Kg</label><input data-x="mkg" type="number" step="0.1" min="0.1" value="${esc(kg || '')}" class="big" style="width:110px"></div>
        <div><label class="l">Do kbelíku</label><input data-x="mbed" placeholder="nový / pípni B…" style="width:150px"></div>
        <button class="b lite" data-x="mnah">Náhled</button> <button class="b ok" data-x="mok" disabled>✓ Namícháno</button></div><div data-x="mout"></div></div>`;
      $('mix').scrollIntoView({ behavior: 'smooth', block: 'center' });
      const body = ul => ({ kod, kg: +$('mkg').value, bedna: $('mbed').value.trim(), ulozit: ul });
      $('mnah').onclick = async () => {
        try { const r = await post('polotovary/namichat', body(false)); $('mout').innerHTML = upoz(r) + radky(r.radky); $('mok').disabled = false; }
        catch (e) { msg('mout', 'err', esc(e.message)); }
      };
      $('mkg').addEventListener('input', () => { $('mok').disabled = true; });
      $('mok').onclick = async () => {
        $('mok').disabled = true;
        try { const kg_ = body(false).kg, r = await post('polotovary/namichat', body(true));
          msg('mix', 'ok', `✓ Namícháno ${fmt(kg_)} kg ${esc(r.nazev)} → kbelík <span class="k j">${esc(r.bedna)}</span> (doklad ${esc(r.doklad.cislo)}). Složky odepsané.
            <button class="b lite" data-x="mtisk">🖨 Štítek kbelíku</button> <a class="b lite" style="text-decoration:none" href="/denik-michani.html?doklad=${encodeURIComponent(r.doklad.cislo)}" target="_blank">📒 Zapsat do deníku míchání</a>` + sarze(r));
          $('mtisk').onclick = () => tisk(r.bedna); load();
          ukHotovo('polotovar:michani:' + kod, kg_).then(x => { if (x) $('mix').querySelector('.msg').insertAdjacentHTML('beforeend', esc(x)); });
        } catch (e) { msg('mout', 'err', esc(e.message)); $('mok').disabled = false; }
      };
      if (kg) $('mnah').click(); else $('mkg').focus();
    }
    // bags ahead
    let sT, sPosl = null;
    // 📦 packaging of the bag: only exact variants from the gifts (Jan 2026-12-07 „100 % správně“), several → must choose
    let sObKod = '';
    async function obalyS(kod) {
      if (kod === sObKod) return; sObKod = kod;
      const sel = $('sobal'); sel.innerHTML = '<option value="">…</option>';
      if (!/\/\d/.test(kod)) { sel.innerHTML = '<option value="">— zadej sáček —</option>'; return; }
      try { const d = await post('obaly_radku', { sacky: [kod] }), V = (d.sacky || {})[kod] || [];
        const ok = V.filter(v => !v.nejasne), nej = V.filter(v => v.nejasne);
        const opt = v => `<option value="${esc(v.obaly.map(o => o.kod + ':' + o.ks).join('|'))}">${esc(v.obaly.map(o => o.nazev).join(' + '))} — ${esc(v.darky.slice(0, 5).join(', '))}${v.darky.length > 5 ? '…' : ''}</option>`;
        sel.innerHTML = (ok.length === 1 ? '' : '<option value="">— vyber obal —</option>') + ok.map(opt).join('')
          + (nej.length ? `<option value="" disabled>❓ neurčeno: ${esc(nej.flatMap(v => v.darky).slice(0, 6).join(', '))}</option>` : '');
      } catch (e) { sel.innerHTML = '<option value="">—</option>'; }
    }
    async function nahledS() {
      const kod = $('skod').value.trim(), ks = +$('sks').value;
      await obalyS(kod);
      $('sok').disabled = true; sPosl = null;
      if (!kod || !ks) { $('sout').innerHTML = ''; return; }
      try { const r = await post('polotovary/sacky', { kod, ks, bedna: $('sbed').value.trim(), obal: $('sobal').value, ulozit: false });
        sPosl = { kod, ks }; $('sout').innerHTML = `<b>🛍 ${esc(r.nazev)} × ${ks}</b>` + upoz(r) + radky(r.radky); $('sok').disabled = false;
      } catch (e) { msg('sout', 'err', esc(e.message)); }
    }
    ['skod', 'sks', 'sbed'].forEach(k => $(k).addEventListener('input', () => { clearTimeout(sT); sT = setTimeout(nahledS, 350); }));
    $('sobal').addEventListener('change', nahledS);
    $('sok').onclick = async () => {
      if (!sPosl) return; $('sok').disabled = true;
      try { const r = await post('polotovary/sacky', { ...sPosl, bedna: $('sbed').value.trim(), obal: $('sobal').value, ulozit: true });
        msg('sout', 'ok', `✓ ${sPosl.ks} ks ${esc(r.nazev)} v bedně <span class="k j">${esc(r.bedna)}</span> (doklad ${esc(r.doklad.cislo)}). Suroviny a sáčky odepsané — dárek je podruhé neodepíše.
          <button class="b lite" data-x="stisk">🖨 Štítek bedny</button>` + sarze(r));
        $('stisk').onclick = () => tisk(r.bedna);
        ukHotovo('polotovar:sacky:' + sPosl.kod, sPosl.ks).then(x => { if (x) $('sout').querySelector('.msg').insertAdjacentHTML('beforeend', esc(x)); });
        $('skod').value = ''; $('sks').value = 1; $('sbed').value = ''; sPosl = null; load();
      } catch (e) { msg('sout', 'err', esc(e.message)); $('sok').disabled = false; }
    };
    if (opt.smes) $('q').value = opt.smes;
    if (opt.sacek) { $('skod').value = opt.sacek; if (opt.ks) $('sks').value = opt.ks; nahledS(); }
    // stock
    function stav() {
      $('st').innerHTML = PT.stav.map(x => `<tr><td><span class="k j">${esc(x.jednotka)}</span></td><td>${x.typ === 'smes' ? '🥣' : x.typ === 'krabice' ? '📦' : '🛍'} <span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}</td>
        <td class="n"><b>${fmt(x.mn)} ${esc(x.mj)}</b></td><td>${esc(x.sarze)}</td><td style="${dmtSt(x.dmt)}">${fdate(x.dmt)}</td><td>${esc(x.misto)}</td>
        <td style="white-space:nowrap">${x.zona !== 'DARKOVNA' && x.typ === 'sacek' ? `<button class="b lite" data-vzit="${esc(x.jednotka)}" data-mn="${x.mn}" data-mj="${esc(x.mj)}">🎁 Do dárkovny</button> ` : ''}<button class="b lite" data-opr="${esc(x.jednotka)}" data-mn="${x.mn}" data-mj="${esc(x.mj)}">⚖ Přepočítat</button> <button class="b lite" data-tisk="${esc(x.jednotka)}">🖨</button>${x.typ === 'smes' && x.doklad ? ` <a class="b lite" style="text-decoration:none" title="Deník míchání (HACCP) předvyplněný z tohoto namíchání" href="/denik-michani.html?doklad=${encodeURIComponent(x.doklad)}" target="_blank">📒</a>` : ''}</td></tr>`).join('')
        || '<tr><td colspan="7" class="m">Žádné polotovary — namíchej směs nebo naplň sáčky dopředu.</td></tr>';
    }
    $('st').addEventListener('click', async e => {
      const v = e.target.closest('[data-vzit]'), o = e.target.closest('[data-opr]'), t = e.target.closest('[data-tisk]');
      try {
        if (t) return tisk(t.dataset.tisk);
        if (v) {
          const n = prompt(`Kolik ${v.dataset.mj} z ${v.dataset.vzit} vzít do dárkovny? (je tam ${v.dataset.mn})`, v.dataset.mn); if (!n) return;
          const r = await post('polotovary/vzit', { jednotka: v.dataset.vzit, mn: +n.replace(',', '.'), kam: 'DARKOVNA' });
          msg('stout', 'ok', `✓ ${esc(n)} ${esc(v.dataset.mj)} do dárkovny v bedně <span class="k j">${esc(r.bedna)}</span> (doklad ${esc(r.doklad.cislo)}). Odepíše se až s hotovým dárkem.`);
        } else if (o) {
          const n = prompt(`Kolik ${o.dataset.mj} je v ${o.dataset.opr} doopravdy? (evidence ${o.dataset.mn})`, o.dataset.mn); if (n == null || n === '') return;
          const r = await post('polotovary/oprava', { jednotka: o.dataset.opr, mn: +n.replace(',', '.') });
          msg('stout', 'ok', r.nic ? 'Sedí, nic se nemění.' : `✓ Opraveno (doklad ${esc(r.doklad)}, rozdíl ${fmt(r.rozdil, 3)} → odpis).`);
        } else return;
        load();
      } catch (err) { msg('stout', 'err', esc(err.message)); }
    });
    // 📜 mixing history (PM documents) — lazy, only when opened
    let HI = null;
    async function hist() {
      try { HI = await get('michani?od=' + encodeURIComponent($('hod').value) + '&do=' + encodeURIComponent($('hdo').value)); } catch (e) { msg('hout', 'err', esc(e.message)); return; }
      histR();
    }
    function histR() {
      const q = $('hq').value.trim().toLowerCase();
      const R = (HI || []).filter(x => !q || hledej(q, x.kod, x.nazev) || (x.sarze || '').toLowerCase().includes(q)
        || x.suroviny.some(r => (r.sarze || '').toLowerCase().includes(q) || hledej(q, r.kod, r.nazev)));
      $('htb').innerHTML = R.map(x => `<tr><td style="white-space:nowrap">${esc(new Date(x.cas).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}<br><span class="m">${esc(x.cislo)}</span></td>
        <td><span class="k">${esc(x.kod)}</span> ${esc(x.nazev)}</td><td class="n">${fmt(x.kg)}</td><td><b>${esc(x.sarze)}</b></td><td style="${dmtSt(x.dmt)}"><b>${fdate(x.dmt)}</b></td>
        <td>${x.suroviny.map(r => `<div class="m"><span class="k">${esc(r.kod)}</span> ${esc(r.nazev)} · ${fmt(r.kg, 2)} kg · šarže <b>${esc(r.sarze || '—')}</b> · DMT ${r.dmt ? fdate(r.dmt) : '—'}${r.dmt && r.dmt === x.dmt ? ' ⬅ nejkratší' : ''}</div>`).join('')}</td>
        <td>${esc(x.kdo || '')}</td><td style="white-space:nowrap"><button class="b lite" data-hs="${esc(x.sarze)}" title="Kam šarže směsi šla dál">🔍</button> <a class="b lite" style="text-decoration:none" href="/denik-michani.html?doklad=${encodeURIComponent(x.cislo)}" target="_blank" title="Deník míchání">📒</a></td></tr>`).join('')
        || '<tr><td colspan="8" class="m">V tomto období se nic nemíchalo.</td></tr>';
    }
    $('hist').addEventListener('toggle', () => { if ($('hist').open && !HI) hist(); });
    ['hod', 'hdo'].forEach(k => $(k).addEventListener('change', hist));
    $('hq').addEventListener('input', histR);
    $('htb').addEventListener('click', async e => {
      const b = e.target.closest('[data-hs]'); if (!b) return;
      try { const D = await get('sarze?q=' + encodeURIComponent(b.dataset.hs));
        msg('hout', 'ok', `<b>🔍 Šarže ${esc(b.dataset.hs)}</b>` + (D.map(d => `<div class="m" style="margin-left:${(d.uroven || 0) * 14}px">${'↳ '.repeat(d.uroven ? 1 : 0)}${esc(d.typ)} ${esc(d.cislo)} · ${esc(new Date(d.cas).toLocaleDateString('cs-CZ'))}${d.ref ? ' · ' + esc(d.ref) : ''}: `
          + d.radky.map(r => `${r.mn > 0 ? '+' : ''}${fmt(r.mn, 3)} ${esc(r.mj || '')} <span class="k">${esc(r.kod)}</span> ${esc(r.nazev || '')} (${esc(r.sarze || '')})`).join(' · ') + '</div>').join('') || '<div class="m">Zatím nikam dál nešla.</div>'));
      } catch (err) { msg('hout', 'err', esc(err.message)); }
    });
    if (opt.historie) { $('hist').open = true; }
    load(); ukNacti();
    return { reload: load };
  }

  function open(opt = {}) {
    css();
    const bg = document.createElement('div'); bg.className = 'nwpt-bg';
    bg.innerHTML = `<div class="nwpt-box"><div class="nwpt-hd"><b>🧪 Polotovary — směsi a sáčky dopředu</b><button title="Zavřít">✕</button></div><div class="nwpt-in"></div></div>`;
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.querySelector('.nwpt-hd button').onclick = close;
    bg.addEventListener('click', e => { if (e.target === bg) close(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    render(bg.querySelector('.nwpt-in'), opt);
  }
  window.NWPolotovary = { on: true, open, render };
})();
