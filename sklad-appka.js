// nw-hledej-fallback: the host page may not load nw-hledej.js
if (!window.nwHledej) { const f = v => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v)).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  window.nwHledej = (q, ...p) => { const w = (Array.isArray(q) ? q : [q]).flatMap(x => f(x).split(/[\s,;]+/).filter(Boolean)), h = p.map(f).join(' '); return w.every(x => h.includes(x)); }; }
// Warehouse screens of the staff app (Jan 2026-11-30): 📋 inventura mobilem · 📦 dochází obal · 💔 odpis s fotkou.
// Registers APPKA.routes.inventura / .dochazi / .odpis (aplikace.html#/inventura …), server nw_sklad.py → sklad_appka.py.
// SCHOVANÉ: until Jan says OK only admin sees it (window.NW_SKLAD_APPKA_VSEM = true opens it to everyone with the role).
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const fmt = (n, d = 3) => Number(n || 0).toLocaleString('cs-CZ', {maximumFractionDigits: d});
  const fd = d => d ? new Date(d).toLocaleDateString('cs-CZ') : '';
  const ft = t => t ? new Date(t).toLocaleString('cs-CZ', {day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit'}) : '';
  const api = async (path, body) => {
    const r = await fetch('/api/sklad/' + path, body ? {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)}
      : {credentials: 'same-origin', cache: 'no-store'});
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok || j.chyba) throw new Error(j.chyba || ('chyba ' + r.status));
    return j;
  };
  const role = () => (typeof ME !== 'undefined' && ME.role) || '';
  const box = () => $('#appka');
  const title = t => { $('#titul').textContent = t; };
  const say = (el, t, bad) => { el.innerHTML = `<div class="s" style="margin-top:8px;font-weight:700;color:${bad ? '#da1668' : '#4a7c2f'}">${esc(t)}</div>`; };
  const SKL = {SUROVINY: '🥜 Suroviny', OBALY: '📦 Obaly', HOTOVE: '✅ Hotové', FIRMY: '🏢 Firmy', KARANTENA: '⚠️ Karanténa', VZORKY: '🎁 Vzorky'};
  const css = `<style>#appka .lab{font-weight:700;color:#5c381f;margin-top:10px;font-size:14px}
    #appka input[type=text],#appka input[type=number],#appka input[type=date],#appka textarea,#appka select{width:100%;box-sizing:border-box;font:17px Arial;padding:11px;border:1px solid #e5d6c6;border-radius:10px;margin:4px 0;background:#fff;color:#1a0f06}
    #appka .row2{display:flex;gap:8px}#appka .row2>*{flex:1}
    #appka .it{border:1.5px solid #e5d6c6;border-radius:12px;padding:10px 12px;margin:6px 0;cursor:pointer;background:#fffaf4}
    #appka .it.on{border-color:#5c381f;background:#f1e6da}
    #appka .ch{display:inline-block;padding:8px 11px;font-size:14px;border-radius:99px;background:#f1e6da;color:#5c381f;font-weight:700;cursor:pointer;margin:3px 3px 0 0}
    #appka .ch.on{background:#5c381f;color:#fff}
    #appka table{width:100%;border-collapse:collapse;font-size:14px}#appka td,#appka th{padding:6px 4px;border-bottom:1px solid #eee;text-align:left}
    #appka .num{text-align:right;white-space:nowrap}#appka .minus{color:#b91c1c;font-weight:700}#appka .plus{color:#2d5a1b;font-weight:700}</style>`;
  const skryto = () => role() !== 'admin' && !window.NW_SKLAD_APPKA_VSEM;
  const pripravuje = t => { title(t); box().innerHTML = `<div class="card"><div class="h">Připravuje se</div><div class="s">Tuhle funkci teď zkouší Honza, brzy bude pro všechny. 🐿️</div></div>`; };

  // photo helpers
  async function shrink(f) {
    const img = await createImageBitmap(f); const sc = Math.min(1, 1600 / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', 0.82);
  }
  async function decode(file) {               // our QR (P…/B…) from a photo
    const bmp = await createImageBitmap(file);
    if ('BarcodeDetector' in window) { try { const r = await new BarcodeDetector().detect(bmp); if (r.length) return r[0].rawValue; } catch (e) {} }
    if (!window.jsQR) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = '/vendor/jsQR-1.4.0.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    // iPhone has no BarcodeDetector and jsQR is picky about QR size in the frame:
    // try several crops (whole, centre, left half, thirds) at several sizes
    const W = bmp.width, H = bmp.height, cv = document.createElement('canvas'), cx = cv.getContext('2d', {willReadFrequently: true});
    const crops = [[0, 0, 1, 1], [.2, .2, .6, .6], [.1, .1, .8, .8], [0, 0, .6, 1], [0, .15, .5, .7], [.3, .3, .4, .4]];
    for (const [x, y, w, h] of crops) for (const size of [1000, 700, 1400, 500]) {
      const sw = W * w, sh = H * h, sc = Math.min(1, size / Math.max(sw, sh));
      cv.width = Math.round(sw * sc); cv.height = Math.round(sh * sc);
      cx.drawImage(bmp, W * x, H * y, sw, sh, 0, 0, cv.width, cv.height);
      const q = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, {inversionAttempts: 'dontInvert'});
      if (q && q.data) return q.data;
    }
    return '';
  }

  // 📷 live camera QR (like the phone camera: many frames/s, centre crop in full resolution) -> onCode('P000123')
  function camScan(onCode, match, nadpis) {
    match = match || (t => { const m = t.toUpperCase().match(/[BP]\d{6}/); return m && m[0]; });
    const s = document.createElement('div');
    s.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:16px';
    s.innerHTML = `<div style="background:#fff;border-radius:16px;padding:14px;width:100%;max-width:420px;text-align:center;color:#3a2a1c">
      <b>${nadpis || '📷 Namiř na náš štítek'}</b>
      <div style="position:relative;border-radius:12px;overflow:hidden;background:#222;aspect-ratio:1/1;margin-top:8px">
        <video playsinline muted style="width:100%;height:100%;object-fit:cover"></video>
        <div style="position:absolute;inset:22%;border:3px solid #f7ab31;border-radius:12px"></div></div>
      <div class="s" data-st style="margin:8px 0">Spouštím kameru…</div>
      <div style="display:flex;gap:8px;margin-bottom:8px"><button class="big b-l" data-sw style="flex:1;margin:0">🔄 Jiná kamera</button>
        <label class="big b-l" style="flex:1;margin:0;display:flex;align-items:center;justify-content:center;cursor:pointer">📸 Vyfotit<input type="file" data-ph accept="image/*" capture="environment" hidden></label></div>
      <button class="big b-h" data-x style="width:100%">Zavřít</button></div>`;
    document.body.appendChild(s);
    let cam = null, done = false, raf = 0, n = 0;
    const st = s.querySelector('[data-st]'), v = s.querySelector('video');
    const stop = () => { done = true; cancelAnimationFrame(raf); cam && cam.stop(); s.remove(); };
    s.querySelector('[data-x]').onclick = stop;
    s.querySelector('[data-ph]').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; st.textContent = 'Čtu kód z fotky…';
      const t = await (window.NWKamera ? NWKamera.zFotky(f) : decode(f)).catch(() => ''), mm = t && match(t);
      if (mm) { stop(); onCode(mm); } else st.innerHTML = '<span style="color:#b91c1c">Na fotce kód nenacházím — vyfoť ho zblízka a ostře.</span>'; };
    const load = window.jsQR ? Promise.resolve() : new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = '/vendor/jsQR-1.4.0.js'; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc); });
    const kamN = window.NWKamera ? Promise.resolve() : new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = '/nw-kamera.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
    Promise.all([load, kamN]).then(() => { if (done) return;
      cam = NWKamera(v, {hd: true, sw: s.querySelector('[data-sw]'), onStart: () => { st.textContent = 'Hledám kód… přibliž štítek do rámečku'; },
        stav: (t, e) => { st.innerHTML = e ? `<span style="color:#b91c1c">${esc(t)}</span>` : esc(t); }});
      const cv = document.createElement('canvas'), cx = cv.getContext('2d', {willReadFrequently: true});
      const tick = () => { if (done) return;
        if (v.readyState >= 2 && v.videoWidth) {
          const W = v.videoWidth, H = v.videoHeight, m = Math.min(W, H);
          // alternate: centre crop (small QR) / bigger centre / whole frame
          const k = [0.5, 0.75, 1][n++ % 3], cw = m * k, sx = (W - cw) / 2, sy = (H - cw) / 2, sz = Math.min(640, cw);
          cv.width = cv.height = Math.round(sz); cx.drawImage(v, sx, sy, cw, cw, 0, 0, cv.width, cv.height);
          const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, {inversionAttempts: 'dontInvert'});
          const mm = r && r.data && match(r.data);
          if (mm) { if (navigator.vibrate) navigator.vibrate(60); stop(); onCode(mm); return; }
        }
        raf = requestAnimationFrame(tick); };
      tick();
    }).catch(() => { st.innerHTML = '<span style="color:#b91c1c">Kamera nejde spustit — ťukni 📸 Vyfotit, nebo napiš číslo ze štítku (P…).</span>'; });
  }

  // item picker: type code / name / P…, 📷 our label, 📸 supplier label -> onPick({sklad, kod, nazev, mj, sarze, dmt, jednotka, zdroj})
  function picker(id, onPick) {
    const html = `<div class="row2"><input type="text" id="${id}-q" placeholder="kód, název nebo P000123" autocomplete="off" enterkeyhint="search"><button class="big b-h" id="${id}-go" style="flex:0 0 64px;margin-top:4px">🔎</button></div>
      <div class="row2"><button class="big b-z" id="${id}-cam" type="button">📷 Náš štítek</button><input id="${id}-qr" type="file" accept="image/*" capture="environment" hidden>
      <label class="big b-z" style="cursor:pointer">📸 Etiketa dodavatele<input id="${id}-et" type="file" accept="image/*" capture="environment" hidden></label></div>
      <div id="${id}-o"></div>`;
    const bind = () => {
      const o = $('#' + id + '-o');
      const list = (pol, extra = {}) => {
        if (!pol.length) { o.innerHTML = '<div class="s" style="margin-top:6px">Nic nenalezeno.</div>'; return; }
        o.innerHTML = pol.map((p, i) => `<div class="it" data-i="${i}"><b>${esc(p.nazev)}</b> <span class="s">${esc(p.kod)} · ${esc(SKL[p.sklad] || p.sklad)}</span>
          ${p.sarze || p.dmt || p.jednotka ? `<div class="s">${p.jednotka ? esc(p.jednotka) + ' · ' : ''}${p.sarze ? 'šarže ' + esc(p.sarze) : ''}${p.dmt ? ' · DMT ' + fd(p.dmt) : ''}${p.shoda ? ' · ' + esc(p.shoda) : ''}</div>` : ''}</div>`).join('');
        o.querySelectorAll('.it').forEach(el => el.onclick = () => { o.querySelectorAll('.it').forEach(x => x.classList.remove('on')); el.classList.add('on'); onPick({...pol[+el.dataset.i], ...extra}); });
        if (pol.length === 1) o.querySelector('.it').click();
      };
      const hledej = async (q, zdroj) => {
        o.innerHTML = '<div class="s">Hledám…</div>';
        try { const r = await api('appka/najdi?q=' + encodeURIComponent(q));
          list(r.polozky.map(p => ({...p, jednotka: r.jednotka || '', misto: r.misto || ''})), {zdroj: r.jednotka ? (zdroj || 'qr') : 'rucne'}); }
        catch (e) { say(o, e.message, true); }
      };
      $('#' + id + '-go').onclick = () => hledej($('#' + id + '-q').value.trim());
      $('#' + id + '-q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); hledej(e.target.value.trim()); } };
      $('#' + id + '-cam').onclick = () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return $('#' + id + '-qr').click();   // no live camera -> photo
        camScan(code => { $('#' + id + '-q').value = code; hledej(code, 'qr'); });
      };
      $('#' + id + '-qr').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
        o.innerHTML = '<div class="s">Čtu kód…</div>'; const t = await decode(f).catch(() => '');
        const m = String(t).toUpperCase().match(/[BP]\d{6}/); if (!m) return say(o, 'QR kód se nepodařilo přečíst — vyfoť ho zblízka, nebo napiš číslo.', true);
        $('#' + id + '-q').value = m[0]; hledej(m[0], 'qr'); };
      $('#' + id + '-et').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
        o.innerHTML = '<div class="s">Čtu etiketu… (pár vteřin)</div>';
        try { const r = await api('appka/etiketa', {foto: await shrink(f)}), c = r.cteni;
          const pol = r.pytle.map(x => ({sklad: 'SUROVINY', kod: x.kod, nazev: x.nazev, mj: 'kg', sarze: x.sarze || c.sarze, dmt: x.dmt || c.dmt, jednotka: x.jednotka, shoda: x.shoda}));
          if (r.surovina && !pol.some(p => !p.jednotka && p.kod === r.surovina.kod)) pol.push({...r.surovina, sarze: c.sarze, dmt: c.dmt, jednotka: '', shoda: 'bez pytle'});
          o.innerHTML = `<div class="s" style="margin:6px 0">Na etiketě: <b>${esc(c.nazev || '?')}</b> · šarže <b>${esc(c.sarze || '—')}</b> · DMT <b>${fd(c.dmt) || '—'}</b>${c.hmotnost_kg ? ' · ' + fmt(c.hmotnost_kg) + ' kg' : ''}</div><div id="${id}-o2"></div>`;
          const o2 = $('#' + id + '-o2'); const keep = o;
          if (!pol.length) { o2.innerHTML = '<div class="s">Ve skladu jsem to nenašel — napiš kód nebo název ručně.</div>'; return; }
          o2.innerHTML = pol.map((p, i) => `<div class="it" data-i="${i}"><b>${esc(p.nazev)}</b> <span class="s">${esc(p.kod)}</span><div class="s">${p.jednotka ? esc(p.jednotka) + ' · ' : ''}šarže ${esc(p.sarze || '—')} · DMT ${fd(p.dmt) || '—'} · ${esc(p.shoda)}</div></div>`).join('');
          o2.querySelectorAll('.it').forEach(el => el.onclick = () => { o2.querySelectorAll('.it').forEach(x => x.classList.remove('on')); el.classList.add('on'); onPick({...pol[+el.dataset.i], zdroj: 'etiketa'}); });
          void keep;
        } catch (er) { say(o, er.message, true); } };
    };
    return {html, bind};
  }

  // ───────────── 📋 INVENTURA
  async function drawInventura(param) {
    if (skryto()) return pripravuje('📋 Inventura');
    if (param) return drawInvDetail(param);
    title('📋 Inventura');
    box().innerHTML = css + '<div class="card"><div class="s">Načítám…</div></div>';
    let r; try { r = await api('inventury'); } catch (e) { box().innerHTML = `<div class="card"><div class="s">${esc(e.message)}</div></div>`; return; }
    const ote = r.inventury.filter(i => i.stav === 'otevrena'), hot = r.inventury.filter(i => i.stav !== 'otevrena');
    box().innerHTML = css + `<div class="card"><div class="h">Probíhající inventury</div>
      ${ote.map(i => `<div class="it" onclick="location.hash='#/inventura/${esc(i.id)}'"><b>${esc(i.nazev)}</b> <span class="s">${esc(i.id)}</span>
        <div class="s">${i.zaznamu} záznamů · počítají ${esc(i.lidi.join(', ') || 'zatím nikdo')}</div></div>`).join('') || '<div class="s">Žádná inventura teď neběží.</div>'}
      ${r.smi_zalozit ? `<div class="lab">Nová inventura</div><input type="text" id="iv-n" placeholder="např. Inventura 31. 12. 2026"><button class="big b-h" id="iv-new">➕ Založit inventuru</button><div id="iv-m"></div>` : ''}</div>
      ${hot.length ? `<div class="card"><div class="h">Hotové</div>${hot.slice(0, 10).map(i => `<div class="it" onclick="location.hash='#/inventura/${esc(i.id)}'"><b>${esc(i.nazev)}</b> <span class="s">${i.stav === 'zapsana' ? '✅ zapsaná do skladu' : 'uzavřená bez zápisu'} · ${ft((i.uzavrel || {}).cas)}</span></div>`).join('')}</div>` : ''}`;
    const b = $('#iv-new'); if (b) b.onclick = async () => { b.disabled = true;
      try { const i = await api('inventura/nova', {nazev: $('#iv-n').value.trim()}); location.hash = '#/inventura/' + i.id; } catch (e) { b.disabled = false; say($('#iv-m'), e.message, true); } };
  }

  async function drawInvDetail(id) {
    title('📋 Inventura');
    let I; try { I = await api('inventura/detail?id=' + encodeURIComponent(id)); } catch (e) { box().innerHTML = `<div class="card"><div class="s">${esc(e.message)}</div></div>`; return; }
    const ot = I.stav === 'otevrena';
    let SEL = null;
    const pk = picker('iv', p => { SEL = p; form(); });
    box().innerHTML = css + `<div class="card"><div class="h">${esc(I.nazev)}</div><div class="s">${esc(I.id)} · ${I.zaznamu} záznamů · počítají ${esc(I.lidi.join(', ') || '—')}${ot ? '' : ' · <b>uzavřená</b>'}</div></div>
      ${ot ? `<div class="card"><div class="h">Co počítám?</div>${pk.html}<div id="iv-f"></div></div>` : ''}
      <div class="card"><div class="h">${I.smi_rozdily ? 'Všechny záznamy' : 'Moje záznamy'}</div><div id="iv-z"></div></div>
      ${I.smi_rozdily ? `<div class="card"><div class="h">Rozdíly proti evidenci</div><div class="s">Vidí jen vedoucí a Honza. Počítá se jen to, co někdo napočítal.</div><div id="iv-r"></div>
        ${ot ? `<button class="big b-h" id="iv-zap">✅ Uzavřít a zapsat do skladu</button><button class="big b-l" id="iv-uz">Uzavřít bez zápisu</button><div id="iv-um"></div>` : `<div class="s">Doklady: ${esc((I.doklady || []).join(', ') || '—')}</div>`}</div>` : ''}`;
    if (ot) pk.bind();
    function form() {
      const p = SEL;
      $('#iv-f').innerHTML = `<div class="lab">${esc(p.nazev)} <span class="s">${esc(p.kod)} · ${esc(SKL[p.sklad] || p.sklad)}${p.jednotka ? ' · ' + esc(p.jednotka) : ''}</span></div>
        <div class="row2"><div><div class="lab">Napočítáno (${esc(p.mj || 'ks')})</div><input type="number" id="iv-mn" inputmode="decimal" step="any" min="0"></div>
        ${p.sklad === 'SUROVINY' || p.sklad === 'HOTOVE' || p.sklad === 'FIRMY' ? `<div><div class="lab">DMT</div><input type="date" id="iv-dmt" value="${esc((p.dmt || '').slice(0, 10))}"></div>` : ''}</div>
        ${p.sklad === 'SUROVINY' || p.sklad === 'HOTOVE' || p.sklad === 'FIRMY' ? `<div class="lab">Šarže</div><input type="text" id="iv-s" value="${esc(p.sarze || '')}" autocapitalize="characters">` : ''}
        <button class="big b-h" id="iv-ok">✓ Zapsat</button><div id="iv-fm"></div>`;
      $('#iv-mn').focus();
      $('#iv-ok').onclick = async () => {
        const mn = $('#iv-mn').value; if (mn === '') return say($('#iv-fm'), 'Napiš, kolik je napočítáno.', true);
        $('#iv-ok').disabled = true;
        try { const r = await api('inventura/zapis', {inv: I.id, sklad: p.sklad, kod: p.kod, mn: +mn, jednotka: p.jednotka || '', zdroj: p.zdroj || 'rucne',
                sarze: ($('#iv-s') || {}).value || '', dmt: ($('#iv-dmt') || {}).value || ''});
          I = await api('inventura/detail?id=' + encodeURIComponent(id)); SEL = null; $('#iv-f').innerHTML = `<div class="s" style="font-weight:700;color:#4a7c2f;margin-top:8px">✓ Zapsáno: ${esc(r.zaznam.nazev)} ${fmt(r.zaznam.mn)} ${esc(r.zaznam.mj)} (máš ${r.mych} záznamů)</div>`;
          $('#iv-q').value = ''; $('#iv-o').innerHTML = ''; zaznamy();
        } catch (e) { $('#iv-ok').disabled = false; say($('#iv-fm'), e.message, true); }
      };
    }
    function zaznamy() {
      const dup = new Set(I.duplicity || []);
      $('#iv-z').innerHTML = (I.zaznamy || []).map(z => `<div class="it" style="cursor:default"><b>${esc(z.nazev)}</b> <b style="float:right">${fmt(z.mn)} ${esc(z.mj)}</b>
        <div class="s">${esc(z.kod)} · ${esc(SKL[z.sklad] || z.sklad)}${z.jednotka ? ' · ' + esc(z.jednotka) : ''}${z.sarze ? ' · šarže ' + esc(z.sarze) : ''}${z.dmt ? ' · DMT ' + fd(z.dmt) : ''} · ${esc(z.kdo)} ${ft(z.cas)}${dup.has(z.zid) ? ' · <b>přepočítáno později (nepočítá se)</b>' : ''}
        ${ot && (I.smi_rozdily || z.kdo === (ME || {}).jmeno) ? ` <a href="#" data-del="${z.zid}" style="color:#da1668">🗑 smazat</a>` : ''}</div></div>`).join('') || '<div class="s">Zatím nic.</div>';
      $('#iv-z').querySelectorAll('[data-del]').forEach(a => a.onclick = async e => { e.preventDefault(); if (!confirm('Smazat tenhle záznam?')) return;
        try { await api('inventura/smazat', {inv: I.id, zid: +a.dataset.del}); I = await api('inventura/detail?id=' + encodeURIComponent(id)); zaznamy(); } catch (er) { alert(er.message); } });
      if ($('#iv-r')) $('#iv-r').innerHTML = (I.souhrn || []).length ? `<table><tr><th>Položka</th><th class="num">Napočítáno</th><th class="num">Evidence</th><th class="num">Rozdíl</th></tr>` +
        I.souhrn.map(x => `<tr><td>${esc(x.nazev)}<br><span class="s">${esc(x.kod)} · ${esc(SKL[x.sklad] || x.sklad)}</span></td><td class="num">${fmt(x.napocitano)}</td><td class="num">${fmt(x.evidence)}</td>
          <td class="num ${x.rozdil < 0 ? 'minus' : x.rozdil > 0 ? 'plus' : ''}">${x.rozdil > 0 ? '+' : ''}${fmt(x.rozdil)}</td></tr>`).join('') + '</table>' : '<div class="s">Zatím nic napočítáno.</div>';
    }
    zaznamy();
    const z = $('#iv-zap'), u = $('#iv-uz');
    if (z) z.onclick = async () => {
      if (!confirm('Zapsat do skladu?\n\nU každé napočítané položky se stav skladu přepíše na napočítané množství (manko jde do odpisu, přebytek se přijme). Položky, které nikdo nepočítal, zůstanou beze změny.')) return;
      z.disabled = true; try { const r = await api('inventura/uzavrit', {id: I.id, zapsat: 1}); say($('#iv-um'), '✓ Zapsáno — doklady ' + (r.doklady.join(', ') || 'žádné (vše sedí)')); setTimeout(() => drawInvDetail(id), 1200); }
      catch (e) { z.disabled = false; say($('#iv-um'), e.message, true); } };
    if (u) u.onclick = async () => { if (!confirm('Uzavřít inventuru bez zápisu do skladu?')) return;
      try { await api('inventura/uzavrit', {id: I.id}); drawInvDetail(id); } catch (e) { say($('#iv-um'), e.message, true); } };
  }

  // ───────────── 📦 DOCHÁZÍ OBAL
  async function drawDochazi() {
    if (skryto()) return pripravuje('📦 Dochází obal');
    title('📦 Dochází obal');
    let zona = /darkovna/.test(role()) ? 'DARKOVNA' : 'BALIRNA';
    const draw = async () => {
      box().innerHTML = css + '<div class="card"><div class="s">Načítám…</div></div>';
      let r; try { r = await api('obal/dochazi?zona=' + zona); } catch (e) { box().innerHTML = `<div class="card"><div class="s">${esc(e.message)}</div></div>`; return; }
      const ote = new Set(r.otevrene.flatMap(x => x.kody));
      box().innerHTML = css + `<div class="card"><div class="h">Na které dílně?</div>
        <span class="ch ${zona === 'BALIRNA' ? 'on' : ''}" data-z="BALIRNA">🏭 Balírna</span><span class="ch ${zona === 'DARKOVNA' ? 'on' : ''}" data-z="DARKOVNA">🎁 Dárkovna</span>
        <div class="s" style="margin-top:8px">Ťukni na obal, který dochází — skladník ho dostane do fronty a přinese.</div>
        <input type="text" id="do-q" placeholder="hledat obal…"></div>
        <div class="card"><div id="do-l"></div></div>`;
      box().querySelectorAll('[data-z]').forEach(c => c.onclick = () => { zona = c.dataset.z; draw(); });
      const kresli = () => {
        const q = $('#do-q').value.trim().toLowerCase();
        const L = r.obaly.filter(o => nwHledej(q, o.nazev, o.kod));
        $('#do-l').innerHTML = L.map(o => `<div class="it" data-k="${esc(o.kod)}"><b>${esc(o.nazev)}</b> ${ote.has(o.kod) ? '<span class="ch on" style="padding:3px 9px">⏳ už nahlášeno</span>' : ''}
          <div class="s">${esc(o.kod)} · na dílně ${fmt(o.na_dilne, 0)} ks${o.min ? ` · minimum ${fmt(o.min, 0)}` : ''}${o.cil ? ` · doplnit do ${fmt(o.cil, 0)}` : ''}${o.na_dilne < (o.min || 0) ? ' · <b style="color:#b91c1c">pod minimem</b>' : ''}</div></div>`).join('') || '<div class="s">Nic.</div>';
        $('#do-l').querySelectorAll('[data-k]').forEach(el => el.onclick = () => vyber(r.obaly.find(o => o.kod === el.dataset.k), ote.has(el.dataset.k)));
      };
      $('#do-q').oninput = kresli; kresli();
    };
    const vyber = (o, uz) => {
      const s = document.createElement('div'); s.className = 'sheet';
      s.innerHTML = `<div class="in"><b style="font-size:17px">📦 ${esc(o.nazev)}</b><div class="s">${esc(o.kod)} · na dílně ${fmt(o.na_dilne, 0)} ks</div>
        ${uz ? '<div class="s" style="color:#8a5a00;font-weight:700;margin-top:6px">Už je nahlášeno — skladník ho má ve frontě.</div>' : ''}
        <div class="lab" style="font-weight:700;margin-top:10px">Kolik přinést (ks)</div><input type="number" id="do-ks" inputmode="numeric" min="1" value="${o.doplnit || ''}" style="width:100%;font-size:18px;padding:10px;border:1px solid #e5d6c6;border-radius:10px">
        <div class="lab" style="font-weight:700;margin-top:8px">Poznámka</div><input type="text" id="do-p" style="width:100%;font-size:16px;padding:10px;border:1px solid #e5d6c6;border-radius:10px">
        <button class="big b-h" id="do-ok">📤 Nahlásit skladníkovi</button><button class="big b-l" id="do-x">Zrušit</button><div id="do-m"></div></div>`;
      document.body.appendChild(s);
      s.querySelector('#do-x').onclick = () => s.remove();
      s.querySelector('#do-ok').onclick = async () => {
        try { const r = await api('obal/dochazi', {zona, kod: o.kod, ks: +s.querySelector('#do-ks').value || 0, pozn: s.querySelector('#do-p').value});
          say(s.querySelector('#do-m'), r.uz_je ? `Už nahlášeno (${r.id}).` : `✓ Nahlášeno — ${r.id}, ${r.ks} ks. Skladník to má ve frontě.`);
          setTimeout(() => { s.remove(); drawDochazi(); }, 1300);
        } catch (e) { say(s.querySelector('#do-m'), e.message, true); } };
    };
    draw();
  }

  // ───────────── 💔 ODPIS
  async function drawOdpis() {
    if (skryto()) return pripravuje('💔 Odpis');
    title('💔 Odpis');
    let SEL = null, FOTO = '', DUV = '';
    const DUV_T = {rozbite: '💥 Rozbité', vadne: '🐛 Vadné', prosle: '⌛ Prošlé', vzorek: '🎁 Vzorek', jine: '❓ Jiné'};
    const pk = picker('od', p => { SEL = p; $('#od-sel').innerHTML = `<b>${esc(p.nazev)}</b> <span class="s">${esc(p.kod)} · ${esc(SKL[p.sklad] || p.sklad)}${p.jednotka ? ' · ' + esc(p.jednotka) : ''}${p.sarze ? ' · šarže ' + esc(p.sarze) : ''}</span>`;
      $('#od-mj').textContent = p.mj || 'ks'; });
    box().innerHTML = css + `<div class="card"><div class="h">Co se odepisuje?</div>${pk.html}<div id="od-sel" style="margin-top:8px"></div>
      <div class="lab">Kolik (<span id="od-mj">ks</span>)</div><input type="number" id="od-mn" inputmode="decimal" step="any" min="0">
      <div class="lab">Proč?</div><div id="od-d">${Object.entries(DUV_T).map(([k, v]) => `<span class="ch" data-d="${k}">${v}</span>`).join('')}</div>
      <div class="lab">Poznámka</div><textarea id="od-p" rows="2" placeholder="co se stalo"></textarea>
      <div id="od-th"></div><label class="big b-l" style="display:block;box-sizing:border-box;text-align:center;cursor:pointer">📷 Vyfotit (povinné)<input id="od-f" type="file" accept="image/*" capture="environment" hidden></label>
      <button class="big b-h" id="od-ok">💔 Odepsat</button><div id="od-m"></div></div>
      <div class="card"><div class="h">Odpisy</div><div id="od-l"><div class="s">Načítám…</div></div></div>`;
    pk.bind();
    if (PRE) { $('#od-q').value = PRE; PRE = ''; $('#od-go').click(); }   // came from 🏷 pytel screen
    $('#od-d').querySelectorAll('[data-d]').forEach(c => c.onclick = () => { DUV = c.dataset.d; $('#od-d').querySelectorAll('.ch').forEach(x => x.classList.toggle('on', x === c)); });
    $('#od-f').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; FOTO = await shrink(f);
      $('#od-th').innerHTML = `<img src="${FOTO}" style="width:96px;height:96px;object-fit:cover;border-radius:10px;margin-top:8px">`; };
    $('#od-ok').onclick = async () => {
      const m = $('#od-m');
      if (!SEL) return say(m, 'Vyber, co se odepisuje.', true);
      if (!DUV) return say(m, 'Vyber důvod.', true);
      if (!FOTO) return say(m, 'Přidej fotku.', true);
      $('#od-ok').disabled = true;
      try { const r = await api('odpis', {sklad: SEL.sklad, kod: SEL.kod, jednotka: SEL.jednotka || '', mn: +$('#od-mn').value || 0, duvod: DUV, pozn: $('#od-p').value, foto: FOTO});
        say(m, r.odpis.stav === 'odepsano' ? `✓ Odepsáno — doklad ${r.odpis.doklad}.` : '✓ Odesláno skladníkovi ke schválení.');
        setTimeout(drawOdpis, 1500);
      } catch (e) { $('#od-ok').disabled = false; say(m, e.message, true); }
    };
    let L; try { L = await api('odpisy'); } catch (e) { $('#od-l').innerHTML = `<div class="s">${esc(e.message)}</div>`; return; }
    const ST = {ceka: '⏳ čeká', odepsano: '✅ odepsáno', zamitnuto: '✗ zamítnuto'};
    $('#od-l').innerHTML = L.odpisy.slice(0, 40).map(o => `<div class="it" style="cursor:default;display:flex;gap:10px">
        <a href="/api/sklad/odpis/foto?f=${esc(o.foto)}" target="_blank"><img src="/api/sklad/odpis/foto?f=${esc(o.foto)}" loading="lazy" style="width:64px;height:64px;object-fit:cover;border-radius:8px"></a>
        <div style="flex:1"><b>${esc(o.nazev)}</b> <b style="float:right">${fmt(o.mn)} ${esc(o.mj)}</b>
        <div class="s">${esc(L.duvody[o.duvod] || o.duvod)}${o.pozn ? ' · ' + esc(o.pozn) : ''} · ${esc(o.kdo)} ${ft(o.cas)} · ${ST[o.stav] || esc(o.stav)}${o.doklad ? ' · ' + esc(o.doklad) : ''}</div>
        ${o.stav === 'ceka' && L.smi_potvrdit ? `<div class="row2"><button class="big b-h" data-ok="${esc(o.id)}">✓ Odepsat</button><button class="big b-l" data-no="${esc(o.id)}">✗ Zamítnout</button></div>` : ''}</div></div>`).join('') || '<div class="s">Zatím žádné.</div>';
    $('#od-l').querySelectorAll('[data-ok],[data-no]').forEach(b => b.onclick = async () => {
      const no = !!b.dataset.no, id = b.dataset.ok || b.dataset.no;
      if (no && !confirm('Zamítnout odpis?')) return;
      try { await api('odpis/potvrdit', {id, zamitnout: no}); drawOdpis(); } catch (e) { alert(e.message); } });
  }

  // ───────────── 🏷 PYTEL / BEDNA — target of the QR on our labels (phone camera -> nastroje…/P/P000123 -> #/pytel/P000123)
  let PRE = '';
  async function drawPytel(id) {
    id = String(id || '').toUpperCase();
    title('🏷 ' + (id || 'Štítek'));                  // reading our QR works for everyone (Jan 2026-12-03); actions by role below
    box().innerHTML = css + '<div class="card"><div class="s">Načítám…</div></div>';
    let r; try { r = await api('appka/najdi?q=' + encodeURIComponent(id)); }
    catch (e) { box().innerHTML = css + `<div class="card"><div class="h">${esc(id)}</div><div class="s">${esc(e.message)}</div></div>`; return; }
    if (!r.jednotka || !r.polozky.length) { box().innerHTML = css + `<div class="card"><div class="h">${esc(id)}</div><div class="s">Tenhle štítek ve skladu nenacházím — je pytel/bedna prázdná nebo už vydaná?</div></div>`; return; }
    const cz = id.startsWith('B') ? 'Bedna' : 'Pytel';
    box().innerHTML = css + `<div class="card"><div class="h">${cz} ${esc(r.jednotka)}</div>
      <div class="s">📍 ${esc(r.misto || '—')}</div>
      ${r.polozky.map(p => `<div class="it" style="cursor:default"><b>${esc(p.nazev)}</b> <span class="s">${esc(p.kod)} · ${esc(SKL[p.sklad] || p.sklad)}</span>
        <div class="s">${p.sarze ? 'šarže ' + esc(p.sarze) : 'bez šarže'}${p.dmt ? ' · DMT ' + fd(p.dmt) : ''}</div></div>`).join('')}
      ${smiUlozit() && !skryto() ? '<div class="row2" style="margin-top:8px"><button class="big b-h" id="py-ul">📍 Uložit na místo</button></div>' : ''}
      ${!skryto() || smiDofasy() ? `<div class="row2" style="margin-top:8px">${!skryto() ? '<button class="big b-l" id="py-od">💔 Odepsat</button>' : ''}${smiDofasy() ? '<button class="big b-z" id="py-sk">🧺 Dofasy</button>' : ''}</div>` : ''}</div>`;
    const on = (sel, f) => { const b = $(sel); if (b) b.onclick = f; };
    on('#py-ul', () => { if (!UL.includes(r.jednotka)) UL.push(r.jednotka); location.hash = '#/ulozit'; });
    on('#py-od', () => { PRE = r.jednotka; location.hash = '#/odpis'; });
    on('#py-sk', () => { window.openPage ? openPage('dofasy.html') : (location.href = '/dofasy.html'); });   // inside the app shell, never a bare page
  }

  // ───────────── 📍 ULOŽIT NA MÍSTO — after goods-in: label on each sack, then scan sacks + scan the shelf (Jan 2026-12-03)
  let UL = [], MISTA_C = null;
  const smiDofasy = () => ['admin', 'vedeni', 'sklad'].includes(role());   // Jan 2026-12-03 vedení, 2026-12-05 + skladník
  const smiUlozit = () => ['admin', 'plny', 'vedeni', 'sklad', 'balirna_vedouci', 'darkovna_vedouci', 'doprava'].includes(role());
  async function drawUlozit() {
    title('📍 Uložit na místo');
    if (skryto()) return pripravuje('📍 Uložit na místo');
    if (!MISTA_C) { try { MISTA_C = (await api('mista')).mista || []; } catch (e) { MISTA_C = []; } }
    const info = {};
    const kresli = async () => {
      box().innerHTML = css + `<div class="card"><div class="h">1. Pípni pytle / bedny</div>
        <div class="s">Kolik chceš — kamera se po každém pytli otevře znovu, ukonči tlačítkem Zavřít.</div>
        <div class="row2" style="margin-top:6px"><button class="big b-h" id="ul-cam">📷 Pípnout pytel</button></div>
        <div class="row2"><input type="text" id="ul-q" placeholder="pípni čtečkou nebo napiš P000123" autocomplete="off" enterkeyhint="done"></div>
        <div id="ul-list">${UL.length ? UL.map(j => `<div class="it" style="cursor:default;display:flex;justify-content:space-between;gap:8px"><span><b>${esc(j)}</b> <span class="s" data-inf="${esc(j)}">${esc(info[j] || '…')}</span></span><button class="big b-l" data-del="${esc(j)}" style="flex:0 0 44px;padding:4px">✕</button></div>`).join('') : '<div class="s" style="margin-top:6px">Zatím nic.</div>'}</div></div>
        <div class="card"><div class="h">2. Pípni místo (regál)</div>
        <div class="row2" style="margin-top:6px"><button class="big b-z" id="ul-mcam" ${UL.length ? '' : 'disabled'}>📷 Pípnout regál</button></div>
        <div class="row2"><select id="ul-sel" ${UL.length ? '' : 'disabled'}><option value="">…nebo vyber místo</option>${MISTA_C.map(m => `<option value="${esc(m.kod)}">${esc(m.kod)} · ${esc(m.nazev || '')}</option>`).join('')}</select></div>
        <div id="ul-out"></div></div>`;
      const pridej = j => { j = String(j || '').toUpperCase().match(/[BP]\d{6}/); if (!j) return false; j = j[0];
        if (!UL.includes(j)) UL.push(j); return true; };
      $('#ul-cam').onclick = () => { const dal = () => camScan(j => { pridej(j); kresli().then(dal); }, null, `📷 Pytel ${UL.length + 1} — namiř na štítek`); dal(); };
      $('#ul-q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (pridej(e.target.value)) kresli(); } };
      box().querySelectorAll('[data-del]').forEach(b => b.onclick = () => { UL = UL.filter(x => x !== b.dataset.del); kresli(); });
      const uloz = async kod => {
        kod = String(kod || '').trim().toUpperCase();
        if (!kod || !UL.length) return;
        if (!MISTA_C.some(m => m.kod === kod)) { $('#ul-out').innerHTML = `<div class="s" style="color:#b91c1c">„${esc(kod)}“ není místo ve skladu.</div>`; return; }
        try {
          const r = await api('premistit', {jednotky: UL, misto: kod});
          if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
          const n = UL.length; UL = [];
          await kresli();
          $('#ul-out').innerHTML = `<div class="s" style="color:#3f6b25;font-weight:700;margin-top:8px">✓ ${n} ${n === 1 ? 'pytel' : n < 5 ? 'pytle' : 'pytlů'} → 📍 ${esc(kod)}${r.doklad ? ' (doklad ' + esc(r.doklad.cislo) + ')' : ' — už tam ležely'}</div>`;
        } catch (e) { $('#ul-out').innerHTML = `<div class="s" style="color:#b91c1c">${esc(e.message)}</div>`; }
      };
      $('#ul-mcam').onclick = () => camScan(uloz, t => { const k = t.trim().toUpperCase(); return MISTA_C.some(m => m.kod === k) ? k : null; }, '📷 Namiř na štítek regálu');
      $('#ul-sel').onchange = e => uloz(e.target.value);
      for (const j of UL) if (!info[j]) {        // show what each sack is (name + where it lies now)
        api('appka/najdi?q=' + encodeURIComponent(j)).then(r => {
          info[j] = (r.polozky || []).map(p => `${p.kod} ${p.nazev}`).join(', ') + (r.misto ? ` · teď 📍 ${r.misto}` : '');
        }).catch(e => { info[j] = '⚠️ ' + e.message; }).then(() => { const el = box().querySelector(`[data-inf="${j}"]`); if (el) el.textContent = info[j]; });
      }
    };
    await kresli();
  }

  // ───────────── 🔎 STAV OBJEDNÁVKY — quick field in the app, the page itself is stav-objednavky.html (opens inside the app)
  const smiStav = () => role() === 'admin' || (typeof can === 'function' && can('stav-objednavky.html'));
  const openStav = q => { const u = 'stav-objednavky.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    if (typeof openPage === 'function') openPage(u); else location.href = '/' + u; };
  function drawStav() {
    title('🔎 Stav objednávky');
    box().innerHTML = css + `<div class="card"><div class="h">Na co čeká objednávka?</div>
      <div class="row2"><input type="text" id="so-q" placeholder="číslo objednávky nebo firma" inputmode="search" enterkeyhint="search" autocomplete="off">
      <button class="big b-h" id="so-go" style="flex:0 0 64px;margin-top:4px">🔎</button></div>
      <div class="s" style="margin-top:6px">Stačí konec čísla (např. 4982). Ukáže každou položku: hotové / balírna / dárkovna / dofas / chybí surovina + co dál.</div></div>`;
    const go_ = () => { const v = $('#so-q').value.trim(); if (v) openStav(v); };
    $('#so-go').onclick = go_;
    $('#so-q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go_(); } };
    $('#so-q').focus();
  }

  const reg = () => {
    if (!window.APPKA) return false;
    // 📷 Načíst QR — everyone: our label on a sack / crate -> what it is, lot, DMT, place (Jan 2026-12-03)
    const drawQr = () => { title('📷 Načíst QR'); box().innerHTML = css + `<div class="card"><div class="h">Načti náš štítek na pytli / bedně</div>
      <div class="row2" style="margin-top:6px"><button class="big b-h" id="qr-go">📷 Spustit kameru</button></div>
      <div class="row2"><input type="text" id="qr-q" placeholder="pípni čtečkou nebo napiš P000123" autocomplete="off" enterkeyhint="go"></div></div>`;
      const otevri = j => { location.hash = '#/pytel/' + j; };
      $('#qr-go').onclick = () => camScan(otevri);
      $('#qr-q').onkeydown = e => {
        if (e.key !== 'Enter') return;
        const v = e.target.value.trim(), m = v.toUpperCase().match(/[BP]\d{6}/); if (!v) return;
        e.preventDefault();
        if (m) otevri(m[0]); else if (window.NW_SCAN_ROUTE) window.NW_SCAN_ROUTE(v);   // other codes (lot, EAN, link) like „pípni kdekoli“
      };
      // PC / scanner without touch (Honza 2026-12-29: camera popped up on the workshop PC) -> field ready for the USB scanner
      if (matchMedia('(pointer: coarse)').matches) camScan(otevri); else $('#qr-q').focus(); };
    const routes = {inventura: drawInventura, dochazi: drawDochazi, odpis: drawOdpis, pytel: drawPytel, stavobj: drawStav, ulozit: drawUlozit, qr: drawQr};
    if (window.APPKA.add) window.APPKA.add({routes,
      more: it => it('qr', '📷', 'Načíst QR', 'štítek na pytli / bedně → co to je, šarže, DMT, kde leží') +
        (smiStav() ? it('stavobj', '🔎', 'Stav objednávky', 'číslo objednávky → na co čeká, co dál') : '') +
        (smiUlozit() && !skryto() ? it('ulozit', '📍', 'Uložit na místo', 'pípni pytle z příjmu → pípni regál') : ''),
      home: b => (smiStav() ? b('stavobj', '🔎 Stav objednávky') : '') + (smiUlozit() && !skryto() ? b('ulozit', '📍 Uložit na místo') : '')});
    else Object.assign(window.APPKA.routes, routes);
    return true;
  };
  if (!reg()) document.addEventListener('DOMContentLoaded', reg);
})();
