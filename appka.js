// Staff app extras (Jan 2026-11-29 „vylepšení aplikace 2–10“) — screens inside aplikace.html, server nw_appka.py (/api/appka/*).
// ⚠️ Nahlásit problém · 📸 Foto zakázky · 🌴 Volno (žádost + schválení) · 🧾 Můj výkaz · 🔎 Šarže · 🎤 Úkol pro Honzu · 📴 offline fronta.
// aplikace.html calls APPKA.routes[<hash>]() for these routes, APPKA.home() on Domů and APPKA.more() in Více.
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const ON = !/github\.io$/.test(location.hostname);
  let ST = null;                        // /api/appka/stav (role, counts)
  const api = async (path, body) => {
    const r = await fetch('/api/appka/' + path, body ? {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)}
      : {credentials: 'same-origin', cache: 'no-store'});
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok || j.chyba) throw new Error(j.chyba || ('chyba ' + r.status));
    return j;
  };
  const role = () => (typeof ME !== 'undefined' && ME.role) || '';
  const brig = () => role() === 'brigadnik';
  const box = () => $('#appka');
  const title = t => { $('#titul').textContent = t; };
  const fmtD = s => s ? s.slice(8, 10).replace(/^0/, '') + '. ' + s.slice(5, 7).replace(/^0/, '') + '.' : '';
  const say = (el, t, bad) => { el.innerHTML = `<div class="s" style="margin-top:8px;font-weight:700;color:${bad ? '#da1668' : '#4a7c2f'}">${esc(t)}</div>`; };
  async function stav(force) { if (!ST || force) { try { ST = await api('stav'); } catch (e) { ST = {}; } } return ST; }

  // photos: shrink on the phone (max 1600 px JPEG) — same as the team chat
  async function shrink(f) {
    const img = await createImageBitmap(f); const sc = Math.min(1, 1600 / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', 0.82);
  }
  function photoPicker(id) {
    const list = [];
    const html = `<div id="${id}-th" style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"></div>
      <label class="big b-l" style="display:block;text-align:center;cursor:pointer">📷 Vyfotit / přidat fotku<input id="${id}" type="file" accept="image/*" capture="environment" multiple hidden></label>`;
    const bind = () => {
      $('#' + id).onchange = async e => {
        for (const f of [...e.target.files].slice(0, 6 - list.length)) { try { list.push(await shrink(f)); } catch (x) {} }
        e.target.value = '';
        $('#' + id + '-th').innerHTML = list.map((s, i) => `<span style="position:relative"><img src="${s}" style="width:76px;height:76px;object-fit:cover;border-radius:10px"><b data-i="${i}" style="position:absolute;top:-6px;right:-6px;background:#da1668;color:#fff;border-radius:50%;width:22px;height:22px;text-align:center;line-height:22px;cursor:pointer">×</b></span>`).join('');
        $('#' + id + '-th').querySelectorAll('b').forEach(b => b.onclick = () => { list.splice(+b.dataset.i, 1); $('#' + id).onchange({target: {files: [], value: ''}}); });
      };
    };
    return {html, bind, list};
  }
  // order picker: search in active orders (Firmy dárky + objednávky, names only)
  async function orderPicker(id, optional) {
    let Z = [];
    try { Z = await api('zakazky'); } catch (e) {}
    const html = `<input id="${id}-q" class="find" type="search" placeholder="${optional ? 'Zakázka (nepovinné) — hledej firmu…' : 'Hledej zakázku / firmu…'}" autocomplete="off" style="margin:6px 0">
      <div id="${id}-l" class="list" style="max-height:240px;overflow:auto"></div><input type="hidden" id="${id}">`;
    const bind = () => {
      const draw = q => {
        q = (q || '').toLowerCase();
        const sel = $('#' + id).value;
        const l = Z.filter(z => !q || z.nazev.toLowerCase().includes(q)).slice(0, q ? 40 : 12);
        $('#' + id + '-l').innerHTML = l.map(z => `<div class="it" data-id="${esc(z.id)}" style="${z.id === sel ? 'background:#eef6e6' : ''}"><span class="i">${z.id === sel ? '✅' : '📦'}</span><div><div class="n">${esc(z.nazev)}</div><div class="p">${esc(z.sloupec)}${z.termin ? ' · termín ' + fmtD(z.termin) : ''}</div></div></div>`).join('')
          || `<div class="s" style="padding:8px">${Z.length ? 'Nic takového.' : 'Zakázky teď nejdou načíst.'}</div>`;
        $('#' + id + '-l').querySelectorAll('.it').forEach(it => it.onclick = () => {
          $('#' + id).value = $('#' + id).value === it.dataset.id ? '' : it.dataset.id;
          const z = Z.find(x => x.id === $('#' + id).value); $('#' + id + '-q').value = z ? z.nazev : ''; draw(z ? z.nazev : '');
        });
      };
      $('#' + id + '-q').oninput = e => { if (!e.target.value) $('#' + id).value = ''; draw(e.target.value); };
      draw('');
    };
    return {html, bind};
  }
  const chips = (name, opts, sel) => `<div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${Object.entries(opts).map(([k, v]) =>
    `<label style="cursor:pointer"><input type="radio" name="${name}" value="${k}" ${k === sel ? 'checked' : ''} hidden><span class="tag ch" style="display:inline-block;padding:8px 11px;font-size:14px">${v}</span></label>`).join('')}</div>`;
  const css = `<style>#appka input[type=radio]:checked+.ch{background:#5c381f;color:#fff}#appka textarea,#appka input[type=date],#appka input[type=time],#appka select{width:100%;box-sizing:border-box;font:16px Arial;padding:10px;border:1px solid #e5d6c6;border-radius:10px;margin:4px 0}
    #appka .row2{display:flex;gap:8px}#appka .row2>*{flex:1}#appka .lab{font-weight:700;color:#5c381f;margin-top:10px;font-size:14px}</style>`;

  // ── ⚠️ problem report ──
  const PT = {surovina: '🥜 Chybí surovina', obal: '📦 Obal', stitek: '🏷️ Štítek', stroj: '🛠️ Stroj', kvalita: '⚠️ Kvalita', jine: '❓ Jiné'};
  async function drawProblem() {
    title('⚠️ Nahlásit problém');
    box().innerHTML = css + '<div class="card"><div class="s">Načítám…</div></div>';
    const op = await orderPicker('pr-k', true), ph = photoPicker('pr-f');
    box().innerHTML = css + `<div class="card"><div class="h">Co se děje?</div>${chips('pr-t', PT, 'surovina')}
      <div class="lab">Popiš to</div><textarea id="pr-x" rows="3" placeholder="např. chybí kešu na 200 ks, došla etiketa 50 g…"></textarea>
      <div class="lab">Ke které zakázce? (zapíše se na kartu)</div>${op.html}${ph.html}
      <button class="big b-h" id="pr-go" style="margin-top:10px">Odeslat vedoucím</button><div id="pr-m"></div></div>
      ${(await stav()).vedouci ? `<button class="big b-l" onclick="go('problemy')">📋 Všechna hlášení${ST.problemy ? ' (' + ST.problemy + ' otevřených)' : ''}</button>`
        : `<button class="big b-l" onclick="go('problemy')">📋 Moje hlášení</button>`}`;
    op.bind(); ph.bind();
    $('#pr-go').onclick = async () => {
      const b = $('#pr-go'); b.disabled = true; b.textContent = 'Odesílám…';
      try {
        const r = await api('problem', {typ: document.querySelector('input[name=pr-t]:checked').value, text: $('#pr-x').value, karta: $('#pr-k').value, fotky: ph.list});
        box().innerHTML = css + `<div class="card"><div class="h">✅ Odesláno</div><div class="s">Vedoucím přišlo upozornění${r.na_karte ? ' a hlášení je i na kartě zakázky' : ''}. Až to vyřeší, dáme ti vědět.</div></div>
          <button class="big b-l" onclick="go('domu')">← Domů</button>`;
      } catch (e) { b.disabled = false; b.textContent = 'Odeslat vedoucím'; say($('#pr-m'), e.message, true); }
    };
  }
  async function drawProblemy() {
    title('📋 Hlášení problémů');
    const ved = (await stav(true)).vedouci;
    let l = []; try { l = await api('problemy'); } catch (e) { box().innerHTML = `<div class="card"><div class="s">${esc(e.message)}</div></div>`; return; }
    box().innerHTML = css + `<button class="big b-h" onclick="go('problem')">⚠️ Nahlásit nový</button>` + (l.map(p => `<div class="card" style="border-left:4px solid ${p.stav === 'otevreny' ? '#da1668' : '#6fa044'}">
      <div class="h">${esc(p.typ_nazev)} <span class="s" style="font-weight:400">· ${esc(p.kdo)} · ${fmtD(p.cas)} ${p.cas.slice(11, 16)}</span></div>
      ${p.karta_nazev ? `<div class="s">📦 ${esc(p.karta_nazev)}</div>` : ''}<div style="margin:6px 0">${esc(p.text)}</div>
      ${p.fotky.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${p.fotky.map(f => `<a href="/api/appka/foto/${f}" target="_blank"><img src="/api/appka/foto/${f}" style="width:84px;height:84px;object-fit:cover;border-radius:10px"></a>`).join('')}</div>` : ''}
      ${p.stav === 'otevreny' ? (ved ? `<textarea id="od-${p.id}" rows="2" placeholder="Odpověď (nepovinné) — např. kešu přijde zítra"></textarea><button class="big b-z" data-id="${p.id}">✅ Vyřešeno</button>` : '<div class="s">⏳ čeká na vedoucí</div>')
        : `<div class="s">✅ ${esc(p.vyresil)} ${fmtD(p.vyreseno)}${p.odpoved ? ' — ' + esc(p.odpoved) : ''}</div>`}</div>`).join('') || '<div class="card"><div class="s">Žádná hlášení za poslední 2 týdny 👍</div></div>');
    box().querySelectorAll('button[data-id]').forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { await api('problem/' + b.dataset.id, {stav: 'vyreseny', odpoved: $('#od-' + b.dataset.id).value}); drawProblemy(); } catch (e) { b.disabled = false; alert(e.message); }
    });
  }

  // ── 📸 photo of a finished order (before shipping) ──
  async function drawFoto() {
    title('📸 Foto hotové zakázky');
    box().innerHTML = css + '<div class="card"><div class="s">Načítám zakázky…</div></div>';
    const op = await orderPicker('fz-k'), ph = photoPicker('fz-f');
    box().innerHTML = css + `<div class="card"><div class="h">Vyfoť hotovou zakázku před expedicí</div><div class="s">Balík / paletu, štítky, obsah. Fotky se uloží na kartu zakázky — obchodník je pošle zákazníkovi a při reklamaci víme, jak to odešlo.</div>
      <div class="lab">Zakázka</div>${op.html}${ph.html}<div class="lab">Poznámka (nepovinné)</div><textarea id="fz-x" rows="2" placeholder="např. 3 palety, 120 krabic"></textarea>
      <button class="big b-h" id="fz-go" style="margin-top:10px">Uložit na kartu</button><div id="fz-m"></div></div>`;
    op.bind(); ph.bind();
    $('#fz-go').onclick = async () => {
      const b = $('#fz-go'); b.disabled = true; b.textContent = 'Nahrávám…';
      try {
        const r = await api('foto', {karta: $('#fz-k').value, fotky: ph.list, pozn: $('#fz-x').value});
        box().innerHTML = css + `<div class="card"><div class="h">✅ Uloženo</div><div class="s">${esc(r.zakazka)}${r.na_karte ? ' — fotky jsou na kartě.' : ' — uloženo, na kartu se teď nepodařilo (zkusíme znovu ručně).'}</div></div>
          <button class="big b-h" onclick="APPKA.routes.foto()">📸 Další zakázka</button><button class="big b-l" onclick="go('domu')">← Domů</button>`;
      } catch (e) { b.disabled = false; b.textContent = 'Uložit na kartu'; say($('#fz-m'), e.message, true); }
    };
  }

  // ── 🌴 leave request + approvals ──
  const ZT = {dovolena: '🌴 Dovolená', lekar: '🩺 Lékař', volno: '🕊️ Volno / neplacené', skoleni: '🎓 Školení'};
  const STAV = {ceka: '⏳ čeká', schvaleno: '✅ schváleno', zamitnuto: '❌ zamítnuto', zruseno: '↩ zrušeno'};
  const kdy = z => (z.od === z.do ? fmtD(z.od) : fmtD(z.od) + ' – ' + fmtD(z.do)) + (z.cas_od ? ` ${z.cas_od}–${z.cas_do}` : '');
  async function drawVolno() {
    title('🌴 Žádost o volno');
    const t = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    let l = []; try { l = await api('zadosti'); } catch (e) {}
    const st = await stav(true);
    const mine = l.filter(z => z.kdo === ME.jmeno);
    box().innerHTML = css + `${st.schvaluje ? `<button class="big b-z" onclick="go('zadosti')">✅ Ke schválení${st.zadosti ? ' (' + st.zadosti + ')' : ''}</button>` : ''}
      <div class="card"><div class="h">Nová žádost</div>${chips('zv-t', ZT, 'dovolena')}
      <div class="row2"><div><div class="lab">Od</div><input type="date" id="zv-od" value="${t}"></div><div><div class="lab">Do</div><input type="date" id="zv-do" value="${t}"></div></div>
      <div id="zv-cas" hidden><div class="row2"><div><div class="lab">Čas od</div><input type="time" id="zv-co"></div><div><div class="lab">do</div><input type="time" id="zv-cd"></div></div></div>
      <div class="lab">Poznámka (nepovinné)</div><textarea id="zv-x" rows="2"></textarea>
      <button class="big b-h" id="zv-go">Odeslat ke schválení</button><div id="zv-m"></div>
      <div class="s" style="margin-top:6px">Schválená žádost se sama zapíše do kalendáře (lékař je soukromý — ostatní vidí jen „nepřítomnost“) a dovolená i do píchačky.</div></div>
      <h2 class="sek">Moje žádosti</h2>${mine.map(z => `<div class="card"><div class="h">${esc(z.typ_nazev)} · ${kdy(z)}</div><div class="s">${STAV[z.stav] || z.stav}${z.vyridil ? ' · ' + esc(z.vyridil) : ''}${z.odpoved ? ' — ' + esc(z.odpoved) : ''}</div>
        ${z.stav === 'ceka' ? `<button class="big b-l" data-z="${z.id}">↩ Zrušit žádost</button>` : ''}</div>`).join('') || '<div class="card"><div class="s">Zatím žádné.</div></div>'}`;
    const tg = () => { $('#zv-cas').hidden = document.querySelector('input[name=zv-t]:checked').value !== 'lekar'; };
    document.querySelectorAll('input[name=zv-t]').forEach(r => r.onchange = tg);
    $('#zv-od').onchange = () => { if ($('#zv-do').value < $('#zv-od').value) $('#zv-do').value = $('#zv-od').value; };
    $('#zv-go').onclick = async () => {
      const b = $('#zv-go'); b.disabled = true;
      try {
        await api('zadost', {typ: document.querySelector('input[name=zv-t]:checked').value, od: $('#zv-od').value, do: $('#zv-do').value,
          cas_od: $('#zv-cas').hidden ? '' : $('#zv-co').value, cas_do: $('#zv-cas').hidden ? '' : $('#zv-cd').value, pozn: $('#zv-x').value});
        drawVolno();
      } catch (e) { b.disabled = false; say($('#zv-m'), e.message, true); }
    };
    box().querySelectorAll('button[data-z]').forEach(b => b.onclick = async () => { if (!confirm('Zrušit tuhle žádost?')) return; try { await api('zadost/' + b.dataset.z, {stav: 'zrusit'}); drawVolno(); } catch (e) { alert(e.message); } });
  }
  async function drawZadosti() {
    title('✅ Žádosti ke schválení');
    let l = []; try { l = await api('zadosti'); } catch (e) { box().innerHTML = `<div class="card"><div class="s">${esc(e.message)}</div></div>`; return; }
    const ceka = l.filter(z => z.stav === 'ceka'), hotove = l.filter(z => z.stav !== 'ceka').slice(0, 20);
    box().innerHTML = css + (ceka.map(z => `<div class="card" style="border-left:4px solid #f7ab31"><div class="h">${esc(z.kdo)} — ${esc(z.typ_nazev)}</div>
      <div class="s"><b>${kdy(z)}</b>${z.pozn ? ' · ' + esc(z.pozn) : ''} · podáno ${fmtD(z.cas)}</div>
      <textarea id="za-${z.id}" rows="1" placeholder="Odpověď (nepovinné)"></textarea>
      <div class="row2"><button class="big b-z" data-a="schvaleno" data-z="${z.id}">✅ Schválit</button><button class="big b-l" data-a="zamitnuto" data-z="${z.id}">❌ Zamítnout</button></div></div>`).join('')
      || '<div class="card"><div class="s">Nic nečeká 👍</div></div>')
      + (hotove.length ? `<h2 class="sek">Vyřízené</h2>` + hotove.map(z => `<div class="card"><div class="s"><b>${esc(z.kdo)}</b> · ${esc(z.typ_nazev)} · ${kdy(z)} · ${STAV[z.stav] || z.stav}${z.vyridil ? ' (' + esc(z.vyridil) + ')' : ''}</div></div>`).join('') : '');
    box().querySelectorAll('button[data-z]').forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { const r = await api('zadost/' + b.dataset.z, {stav: b.dataset.a, odpoved: $('#za-' + b.dataset.z).value});
        if (r.pich_dny) toastMsg(`Zapsáno do kalendáře a do píchačky (${r.pich_dny} dní).`); drawZadosti(); } catch (e) { b.disabled = false; alert(e.message); }
    });
  }
  const toastMsg = t => { try { window.toast ? toast({title: t}) : alert(t); } catch (e) { alert(t); } };

  // ── 🧾 monthly timesheet confirmation ──
  const TY = {work: '', holiday: '🌴 dovolená', sick: '🤒 nemoc', bank: '🎌 svátek', weekend: 'víkend'};
  const hm = m => m ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` : '';
  async function drawVykaz(mesic) {
    title('🧾 Můj výkaz');
    const d0 = new Date(); d0.setDate(1); d0.setMonth(d0.getMonth() - 1);
    mesic = mesic || d0.toISOString().slice(0, 7);
    const cur = new Date().toISOString().slice(0, 7);
    box().innerHTML = '<div class="card"><div class="s">Načítám…</div></div>';
    let v; try { v = await api('vykaz?mesic=' + mesic); } catch (e) { box().innerHTML = `<div class="card"><div class="s">${esc(e.message)}</div></div>`; return; }
    const shift = k => { const d = new Date(mesic + '-15'); d.setMonth(d.getMonth() + k); return d.toISOString().slice(0, 7); };
    const MN = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
    const mn = MN[+mesic.slice(5) - 1] + ' ' + mesic.slice(0, 4);
    box().innerHTML = css + `<div class="card"><div class="row2" style="align-items:center"><button class="big b-l" style="flex:0 0 52px" id="vk-p">‹</button>
        <div style="text-align:center"><div class="h">${mn}</div><div class="s"><b style="font-size:20px;color:#5c381f">${String(v.hodiny).replace('.', ',')} h</b> · ${v.odpracovano_dni} dní</div></div>
        <button class="big b-l" style="flex:0 0 52px" id="vk-n" ${mesic >= cur ? 'disabled' : ''}>›</button></div></div>
      <div class="card" style="padding:4px 10px">${v.dny.map(x => `<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px solid #f1e6da;font-size:14px">
        <b style="width:46px">${fmtD(x.datum)}</b><span style="flex:1">${x.od ? x.od + '–' + (x.do || '…') : ''} ${TY[x.typ] || ''}${x.pauzy ? ` <span class="s">pauzy ${x.pauzy} min</span>` : ''}${x.rucne ? ' ✍️' : ''}</span><b>${hm(x.min)}</b></div>`).join('') || '<div class="s" style="padding:10px">V tomhle měsíci nic zapsaného.</div>'}</div>
      ${mesic >= cur ? '<div class="card"><div class="s">Potvrdit jde až uzavřený měsíc (od 1. dalšího měsíce).</div></div>'
        : v.potvrzeno && !v.zmeneno_po_potvrzeni ? `<div class="card" style="border-left:4px solid #6fa044"><div class="h">✅ Potvrzeno</div><div class="s">${esc(v.potvrzeno.cas.replace('T', ' ').slice(0, 16))} · ${String(v.potvrzeno.hodiny).replace('.', ',')} h${v.potvrzeno.pozn ? ' · poznámka: ' + esc(v.potvrzeno.pozn) : ''}</div></div>`
        : `<div class="card">${v.zmeneno_po_potvrzeni ? '<div class="s" style="color:#da1668;font-weight:700">Hodiny se po tvém potvrzení změnily — zkontroluj a potvrď znovu.</div>' : ''}
          <div class="lab">Nesedí něco? Napiš to (jinak nech prázdné)</div><textarea id="vk-x" rows="2"></textarea>
          <button class="big b-z" id="vk-go">✅ Potvrzuji, že hodiny sedí</button><div id="vk-m"></div>
          <div class="s" style="margin-top:6px">Potvrzení se uloží s časem jako doklad pro mzdy. Když napíšeš poznámku, dostane ji Honza.</div></div>`}`;
    $('#vk-p').onclick = () => drawVykaz(shift(-1));
    $('#vk-n').onclick = () => drawVykaz(shift(1));
    const g = $('#vk-go');
    if (g) g.onclick = async () => { g.disabled = true; try { await api('vykaz', {mesic, pozn: $('#vk-x').value}); drawVykaz(mesic); } catch (e) { g.disabled = false; say($('#vk-m'), e.message, true); } };
  }

  // ── 🔎 lot lookup (type, scan QR / barcode from a photo) ──
  async function decode(file) {
    const bmp = await createImageBitmap(file);
    if ('BarcodeDetector' in window) {
      try { const r = await new BarcodeDetector().detect(bmp); if (r.length) return r[0].rawValue; } catch (e) {}
    }
    if (!window.jsQR) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = '/vendor/jsQR-1.4.0.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    const sc = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc);
    const cx = cv.getContext('2d', {willReadFrequently: true}); cx.drawImage(bmp, 0, 0, cv.width, cv.height);
    const q = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height);
    return q ? q.data : '';
  }
  function drawSarze(pre) {
    title('🔎 Šarže');
    box().innerHTML = css + `<div class="card"><div class="h">Dohledat šarži (LOT)</div>
      <div class="ask"><input id="sz-q" placeholder="např. E13260454D" value="${esc(pre || '')}" enterkeyhint="search" autocomplete="off" autocapitalize="characters"><button id="sz-go">→</button></div>
      <label class="big b-l" style="display:block;text-align:center;cursor:pointer">📷 Vyfotit kód na štítku<input id="sz-f" type="file" accept="image/*" capture="environment" hidden></label>
      <div class="s">Najde příjem (dodavatel, datum, DMT), míchání, kde byla surovina použitá, a skladové pohyby.</div></div><div id="sz-out"></div>`;
    const run = async () => {
      const q = $('#sz-q').value.trim(); if (q.length < 3) return;
      $('#sz-out').innerHTML = '<div class="card"><div class="s">Hledám…</div></div>';
      try {
        const r = await api('sarze?q=' + encodeURIComponent(q));
        const dmt = s => s ? `<b>DMT ${fmtD(s)}${s.slice(0, 4)}</b>` : '';
        $('#sz-out').innerHTML = (r.prijem.length ? '<h2 class="sek">📥 Příjem</h2>' + r.prijem.map(x => `<div class="card"><div class="h">${esc(x.nazev)} ${x.kod ? '<span class="s">(' + esc(x.kod) + ')</span>' : ''}</div>
            <div class="s">LOT <b>${esc(x.sarze)}</b> · ${dmt(x.dmt)} · ${esc(x.dodavatel)} · přijato ${fmtD(x.datum)}${x.datum ? x.datum.slice(0, 4) : ''}${x.mnozstvi ? ' · ' + x.mnozstvi + ' ' + (x.mj || 'kg') : ''}</div></div>`).join('') : '')
          + (r.michani.length ? '<h2 class="sek">🥣 Míchání (použito v)</h2>' + r.michani.map(x => `<div class="card"><div class="h">${esc(x.nazev)}</div>
            <div class="s">${fmtD(x.datum)}${x.datum ? x.datum.slice(0, 4) : ''} · šarže výrobku <b>${esc(x.sarze_vyrobku || '—')}</b>${x.dmt_vyrobku ? ' · DMT ' + fmtD(x.dmt_vyrobku) + x.dmt_vyrobku.slice(0, 4) : ''}${x.pro_koho ? ' · ' + esc(x.pro_koho) : ''}</div>
            <div class="s">${x.suroviny.map(s => esc(s.nazev) + ' ' + esc(s.sarze || '')).join(' · ')}</div></div>`).join('') : '')
          + (r.sklad.length ? '<h2 class="sek">📦 Sklad</h2>' + r.sklad.map(x => `<div class="card"><div class="s"><b>${esc(x.typ)} ${esc(x.cislo)}</b> · ${esc((x.cas || '').replace('T', ' ').slice(0, 16))}${x.ref ? ' · ' + esc(x.ref) : ''}</div>
            ${x.radky.map(l => `<div class="s">${esc(l.nazev || l.kod)} · ${l.mn} ${esc(l.mj || '')} · ${esc(l.sarze)}</div>`).join('')}</div>`).join('') : '')
          || '<div class="card"><div class="s">Tuhle šarži nikde nemáme. Zkontroluj, jestli je opsaná přesně (stačí i část).</div></div>';
      } catch (e) { $('#sz-out').innerHTML = `<div class="card"><div class="s">${esc(e.message)}</div></div>`; }
    };
    $('#sz-go').onclick = run;
    $('#sz-q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
    $('#sz-f').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try { const t = await decode(f); if (!t) return alert('Kód na fotce nevidím — zkus blíž a ostře, nebo šarži opiš.'); $('#sz-q').value = t.trim(); run(); } catch (x) { alert('Fotku se nepodařilo přečíst.'); }
    };
    if (pre) run();
  }

  // ── 🎤 dictated task for Jan -> Wolf board (ukol.py) ──
  function drawUkol() {
    title('🎤 Úkol pro mě');
    box().innerHTML = css + `<div class="card"><div class="h">Řekni, co mám udělat</div>
      <div class="s">Klepni do pole a na klávesnici zmáčkni 🎤 — nadiktuj třeba „zítra v deset zavolat Alze kvůli paletám“. Termín a čas poznám sám.</div>
      <textarea id="uk-x" rows="3" placeholder="zítra v 10 zavolat Alze…" autofocus></textarea>
      <button class="big b-h" id="uk-go">Zapsat na Wolf board</button><div id="uk-m"></div></div>`;
    $('#uk-go').onclick = async () => {
      const b = $('#uk-go'); b.disabled = true; b.textContent = 'Zapisuju…';
      try {
        const r = await api('ukol', {text: $('#uk-x').value});
        $('#uk-x').value = ''; b.disabled = false; b.textContent = 'Zapsat na Wolf board';
        say($('#uk-m'), `✅ Zapsáno: „${r.text}“${r.due ? ' · ' + fmtD(r.due) + r.due.slice(0, 4) : ' · bez termínu'}${r.cas ? ' v ' + r.cas : ''}`);
      } catch (e) { b.disabled = false; b.textContent = 'Zapsat na Wolf board'; say($('#uk-m'), e.message, true); }
    };
  }

  // ── offline banner: writes waiting on the phone (service worker queue) ──
  function offBar(n) {
    let b = document.getElementById('nw-off');
    if (!b) { b = document.createElement('div'); b.id = 'nw-off'; b.style.cssText = 'position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top) + 56px);z-index:9999;background:#5c381f;color:#fff;padding:8px 12px;border-radius:10px;font:600 13px Arial;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.25)'; document.body.appendChild(b); }
    const off = !navigator.onLine;
    b.hidden = !off && !n;
    b.textContent = off ? `📴 Bez signálu — ukazuju poslední stav${n ? `, ${n} změn čeká na odeslání` : ''}` : `⏫ Odesílám ${n} změn ze záznamu bez signálu…`;
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', e => { if (e.data && 'nwFronta' in e.data) offBar(e.data.nwFronta); });
    const flush = () => navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage({nwFlush: 1}));
    addEventListener('online', () => { offBar(0); flush(); });
    addEventListener('offline', () => offBar(0));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) flush(); });
    setTimeout(flush, 3000);
  }

  // ── entry points for aplikace.html ──
  const routes = {problem: drawProblem, problemy: drawProblemy, foto: drawFoto, volno: drawVolno, zadosti: drawZadosti, vykaz: () => drawVykaz(), sarze: () => drawSarze(), ukol: drawUkol};
  function more() {
    if (!ON) return '';
    const it = (r, i, n, p) => `<div class="it" onclick="go('${r}')"><span class="i">${i}</span><div><div class="n">${n}</div><div class="p">${p}</div></div></div>`;
    if (brig()) return it('vykaz', '🧾', 'Můj výkaz', 'hodiny za měsíc, potvrzení');
    return it('problem', '⚠️', 'Nahlásit problém', 'chybí surovina, obal, štítek… + fotka')
      + it('foto', '📸', 'Foto hotové zakázky', 'před expedicí — uloží se na kartu')
      + it('volno', '🌴', 'Žádost o volno', 'dovolená, lékař — schválení a kalendář')
      + it('vykaz', '🧾', 'Můj výkaz', 'hodiny za měsíc, potvrzení')
      + it('sarze', '🔎', 'Šarže', 'LOT → příjem, DMT, kde se použila')
      + (role() === 'admin' ? it('ukol', '🎤', 'Úkol pro mě', 'nadiktuj → Wolf board') : '');
  }
  async function home() {
    const el = document.getElementById('appka-home'); if (!el || !ON) return;
    if (brig()) { el.innerHTML = ''; return; }
    const st = await stav(true);
    const b = (r, t, n) => `<button class="big ${n ? 'b-h' : 'b-l'}" style="flex:1;min-width:46%;margin:0" onclick="go('${r}')">${t}${n ? ' (' + n + ')' : ''}</button>`;
    el.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0">${b('problem', '⚠️ Nahlásit problém')}${b('foto', '📸 Foto zakázky')}
      ${st.vedouci ? b('problemy', '📋 Hlášení', st.problemy) : ''}${st.schvaluje ? b('zadosti', '🌴 Žádosti', st.zadosti) : b('volno', '🌴 Volno')}
      ${role() === 'admin' ? b('ukol', '🎤 Úkol pro mě') : ''}</div>`;
  }
  window.APPKA = {routes, more, home, stav};
})();
