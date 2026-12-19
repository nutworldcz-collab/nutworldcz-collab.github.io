// 📋 Production tasks with timing (Jan 2026-11-28) — shared by vyroba.html and objednavky.html. Jan / team leads assign an
// item („👤 Zadat úkol“); anyone takes an item himself („🙋 Beru si“ = the time starts) and ends it („✅ Hotovo“) right on
// the page. Everyone has his own to-do list + month stats (floating „📋 Moje úkoly“) and the same in the app (#/ukoly).
// Data on the server (nw_nastenky /api/nastenky/vukoly). On GitHub Pages (no server) everything stays hidden.
(function () {
  const API = '/api/nastenky/vukoly';
  const S = { data: null, zdroj: null, onChange: null, timer: null, extra: {} };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtMin = m => { m = Math.round(m || 0); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  const num = (v, d = 1) => v == null ? '–' : Number(v).toLocaleString('cs-CZ', { maximumFractionDigits: d });
  const onServer = !/github\.io$/.test(location.hostname);

  const css = document.createElement('style');
  css.textContent = `
.vu-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.vu-chip{font:600 11.5px/1.3 "Source Sans 3",Arial,sans-serif;border-radius:999px;padding:2px 8px;background:#f1e6da;color:#5c381f;border:1px solid #e3cdb5;cursor:pointer;white-space:normal;max-width:100%}
.vu-chip.bezi{background:#e8f3df;color:#2d5a1b;border-color:#b9d8a0}
.vu-chip.pauza{background:#fff3cd;color:#8a6200;border-color:#f3d98a}
.vu-chip.ke_kontrole{background:#e8f0fb;color:#24508a;border-color:#b5cdee}
.vu-chip.hotovo{background:#dcfce7;color:#166534;border-color:#a7e3bb}
.vu-chip.warn{background:#fee2e2;color:#9b1c1c;border-color:#f5b5b5}
.vu-btn{font:700 11.5px/1 "Source Sans 3",Arial,sans-serif;border:1.5px solid #83502e;background:#fff;color:#83502e;border-radius:7px;padding:4px 8px;cursor:pointer;white-space:nowrap}
.vu-btn:hover{background:#83502e;color:#fff}
.vu-ov{position:fixed;inset:0;background:rgba(42,26,14,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}
.vu-dlg{background:#fffdf9;border-radius:14px;max-width:440px;width:100%;padding:18px 18px 14px;box-shadow:0 12px 40px rgba(0,0,0,.25);font:15px/1.45 "Source Sans 3",Arial,sans-serif;color:#2a1a0e;max-height:90vh;overflow:auto}
.vu-dlg h3{margin:0 0 4px;font:700 18px "Exo 2",Arial,sans-serif;color:#5c381f}
.vu-dlg .sub{color:#83502e;font-size:13px;margin-bottom:10px}
.vu-dlg label{display:block;font-weight:700;font-size:13px;color:#5c381f;margin:10px 0 3px}
.vu-dlg select,.vu-dlg input,.vu-dlg textarea{width:100%;box-sizing:border-box;font:15px "Source Sans 3",Arial,sans-serif;padding:8px 10px;border:1.5px solid #c8976a;border-radius:9px;background:#fff}
.vu-dlg .row{display:flex;gap:8px}.vu-dlg .row>div{flex:1;min-width:0}
.vu-dlg .akce{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}
.vu-dlg .ok{background:#83502e;color:#fff;border:0;border-radius:9px;padding:9px 16px;font-weight:700;cursor:pointer}
.vu-dlg .zp{background:#f1e6da;color:#5c381f;border:0;border-radius:9px;padding:9px 14px;font-weight:700;cursor:pointer}
.vu-dlg .del{background:#fff;color:#9b1c1c;border:1.5px solid #f5b5b5;border-radius:9px;padding:8px 12px;font-weight:700;cursor:pointer}
.vu-dlg .err{color:#9b1c1c;font-size:13px;margin-top:8px}
.vu-dlg .ukol{background:#f1e6da;border-radius:9px;padding:8px 10px;margin:6px 0;font-size:14px}
.vu-dlg select,.vu-dlg input,.vu-dlg textarea,.vu-dlg button,.vu-moje select,.vu-moje input{pointer-events:auto!important;opacity:1!important}
.vu-dlg,.vu-moje{color-scheme:light}
.vu-dlg select,.vu-dlg input,.vu-dlg textarea,.vu-moje select,.vu-moje input{color:#2a1a0e!important;background:#fff;-webkit-text-fill-color:#2a1a0e}
.vu-btn.go{background:#83502e;color:#fff}.vu-btn.ok2{border-color:#4a7c2f;color:#2d5a1b}.vu-btn.ok2:hover{background:#4a7c2f;color:#fff}
.vu-fab{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:9990;background:#83502e;color:#fff;border:0;border-radius:999px;
  padding:11px 16px;font:700 14px "Source Sans 3",Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}
.vu-fab b{background:#f7ab31;color:#2a1a0e;border-radius:999px;padding:0 7px;margin-left:6px}
.vu-fab.bezi{background:#4a7c2f}
.vu-moje{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:70px;z-index:9991;width:min(420px,calc(100vw - 32px));max-height:75vh;overflow:auto;background:#fffdf9;
  border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.28);padding:14px;font:14px/1.45 "Source Sans 3",Arial,sans-serif;color:#2a1a0e}
.vu-moje h4{margin:0 0 8px;font:700 16px "Exo 2",Arial,sans-serif;color:#5c381f}
.vu-moje .u{background:#f1e6da;border-radius:10px;padding:8px 10px;margin-bottom:8px}.vu-moje .u.bezi{outline:2px solid #6fa044}
.vu-moje .s{color:#83502e;font-size:12.5px}
.vu-moje table{width:100%;border-collapse:collapse;font-size:12.5px}.vu-moje td{padding:4px 2px;border-bottom:1px solid #eadccd;vertical-align:top}`;
  document.head.appendChild(css);

  // 👆 touch mode for tablets / touch PCs in production (Jan 2026-11-29: „větší políčka dofas, beru…“, ovládání rukou).
  // On by itself on a touch screen; the 👆 button switches it per device (a per-device preference → localStorage).
  const dotykCss = document.createElement('style');
  dotykCss.textContent = `.nw-dotyk .vu-btn{font-size:17px;padding:12px 16px;min-height:48px;border-radius:11px;margin:3px 2px}
.nw-dotyk .vu-chip{font-size:15px;padding:7px 12px}
.nw-dotyk .sklad-badge{font-size:16px;padding:10px 14px;border-radius:12px;margin:4px 3px;display:inline-block;min-height:44px;line-height:24px}
.nw-dotyk .darek-all,.nw-dotyk .view-btn{font-size:16px;padding:12px 16px;min-height:48px;border-radius:11px}
.nw-dotyk input[type=checkbox]{width:28px;height:28px;min-width:28px}
.nw-dotyk .vu-dlg .ok,.nw-dotyk .vu-dlg .zp,.nw-dotyk .vu-dlg .del{font-size:18px;padding:14px 20px;min-height:52px}
.nw-dotyk .vu-dlg input,.nw-dotyk .vu-dlg select{font-size:19px;padding:12px}
.nw-dotyk .vu-fab{font-size:18px;padding:15px 20px}
.nw-dotyk .nwdf-btn{font-size:18px;padding:14px 20px;min-height:52px}
.nw-dotyk .nwdf input,.nw-dotyk .nwdf select{font-size:19px;padding:11px 12px}
.nw-dotyk .nwdf td{padding:11px 8px;font-size:15.5px}
.nw-dotyk .nwdf a[data-vse],.nw-dotyk .nwdf a[data-jen],.nw-dotyk .nwdf a[data-skok]{display:inline-block;padding:10px 12px;font-size:16px}
.vu-dotyk{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:9989;border:2px solid #c8976a;background:#fff;color:#5c381f;
  border-radius:999px;padding:8px 13px;font:700 14px "Source Sans 3",Arial,sans-serif;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.15)}
.nw-dotyk .vu-dotyk{background:#83502e;color:#fff;border-color:#83502e;font-size:16px;padding:11px 16px}
@media print{.vu-dotyk{display:none}}`;
  document.head.appendChild(dotykCss);
  const dotykUlozeny = () => { try { return localStorage.getItem('nw_dotyk'); } catch (e) { return null; } };
  const dotykNastav = on => { document.documentElement.classList.toggle('nw-dotyk', on); const b = document.querySelector('.vu-dotyk');
    if (b) b.textContent = on ? '👆 Velká tlačítka: ZAP' : '👆 Velká tlačítka'; };
  dotykNastav(dotykUlozeny() ? dotykUlozeny() === '1' : matchMedia('(any-pointer: coarse)').matches);
  const dotykStart = () => { if (document.querySelector('.vu-dotyk')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vu-dotyk'; b.title = 'Velká tlačítka pro tablet / dotykový počítač';
    b.onclick = () => { const on = !document.documentElement.classList.contains('nw-dotyk'); try { localStorage.setItem('nw_dotyk', on ? '1' : '0'); } catch (e) {} dotykNastav(on); };
    document.body.appendChild(b); dotykNastav(document.documentElement.classList.contains('nw-dotyk')); };
  document.body ? dotykStart() : document.addEventListener('DOMContentLoaded', dotykStart);

  async function api(path, body) {
    const r = await fetch(path, body ? { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : { credentials: 'same-origin', cache: 'no-store' });
    let j = {}; try { j = await r.json(); } catch (e) { }
    if (!r.ok) throw new Error(j.chyba || ('chyba ' + r.status));
    return j;
  }

  async function load(zdroj, onChange) {
    if (!onServer) return null;
    S.zdroj = zdroj; if (onChange) S.onChange = onChange;
    try { S.data = await api(API + '?zdroj=' + encodeURIComponent(zdroj)); } catch (e) { S.data = null; }
    if (!S.data || !S.data.smi) return S.data;
    drawMoje();
    if (!S.timer) S.timer = setInterval(async () => {
      if (document.hidden) return;
      const old = JSON.stringify(S.data && S.data.ukoly);
      try { S.data = await api(API + '?zdroj=' + encodeURIComponent(S.zdroj)); } catch (e) { return; }
      if (JSON.stringify(S.data.ukoly) !== old && S.onChange) S.onChange();
      drawMoje(); extraNacti();
    }, 30000);
    return S.data;
  }
  const on = () => !!(S.data && S.data.smi);
  const OPEN = s => ['zadano', 'bezi', 'pauza', 'ke_kontrole'].includes(s);
  const byRef = (ref, odDne) => on() ? S.data.ukoly.filter(t => t.ref === ref && (OPEN(t.stav) || !odDne || (t.dokonceno || '') >= odDne)) : [];
  const hotKs = l => l.filter(t => t.stav === 'hotovo').reduce((a, t) => a + (t.ks_hotovo || 0), 0);
  // the item is done when it has tasks and all of them are done
  // with the needed pieces known: done when the confirmed pieces cover them (60/100 = not done, Jan 2026-11-28)
  const refDone = (ref, odDne, need) => { const l = byRef(ref, odDne); if (!l.length) return false;
    return need ? hotKs(l) >= need : l.every(t => t.stav === 'hotovo' || t.stav === 'predano') && l.some(t => t.stav === 'hotovo'); };

  function chip(t) {
    const kdo = esc((t.osoba || '').split(' ')[0]);
    let cls = t.stav, txt;
    if (t.stav === 'zadano' && !t.osoba) txt = `🙋 volný · ${esc(t.ukon)} ${t.ks} ks · vezme si, kdo je píchnutý`;
    else if (t.stav === 'zadano') txt = `👤 ${kdo} · ${esc(t.ukon)} ${t.ks} ks · ⏳ čeká`;
    else if (t.stav === 'bezi') txt = `▶ ${kdo} · ${esc(t.ukon)} · běží ${fmtMin(t.minuty)}`;
    else if (t.stav === 'pauza') txt = `⏸ ${kdo} · ${esc(t.ukon)} · ${fmtMin(t.minuty)}`;
    else if (t.stav === 'predano') txt = `↪ ${kdo} · ${esc(t.ukon)} · předáno po ${fmtMin(t.minuty)}`;
    else if (t.stav === 'ke_kontrole') txt = `🔎 ${kdo} · ${esc(t.ukon)} ${t.ks_hotovo} ks · ${fmtMin(t.minuty)} · čeká na potvrzení vedoucího`;
    else txt = `✅ ${kdo} · ${esc(t.ukon)} ${t.ks_hotovo} ks · ${fmtMin(t.minuty)}` + (t.ks_h ? ` · ${num(t.ks_h)} ks/h · ${num(t.min_ks, 2)} min/ks` : '');
    if (t.varovani) { cls = 'warn'; txt = '⚠️ ' + txt + ' · zapomenuté zastavení'; }
    return `<span class="vu-chip ${cls}" data-vu="${esc(t.id)}" title="${esc(t.text || '')}">${txt}</span>`;
  }
  // my own task: ▶ / ⏸ and ✅ right next to it
  const ovl = t => t.stav === 'ke_kontrole' ? '' : (t.stav === 'bezi' ? `<button type="button" class="vu-btn" data-vu-act="pauza" data-id="${t.id}">⏸ Pauza</button>`
    : `<button type="button" class="vu-btn go" data-vu-act="start" data-id="${t.id}">▶ ${t.minuty ? 'Pokračuju' : 'Začínám'}</button>`)
    + ` <button type="button" class="vu-btn ok2" data-vu-act="hotovo" data-id="${t.id}">✅ Hotovo</button>` + stBtn(t);
  // 🏷 labeling task of a company order -> print its labels from the archive (Jan 2026-12-07)
  // only management prints for now (Jan 2026-12-07); `statistiky` = role admin / vedeni on the server
  const stBtn = t => t.ukon === 'Etiketování' && S.data && S.data.statistiky ? ` <button type="button" class="vu-btn" data-vu-act="stitky" data-id="${t.id}">🖨 Štítky</button>` : '';
  // team lead: the worker's „done“ on a company order waits for him (Jan 2026-11-28)
  const kontrola = t => t.stav === 'ke_kontrole' && S.data.muze_zadat
    ? ` <button type="button" class="vu-btn ok2" data-vu-act="potvrdit" data-id="${t.id}">✔ Potvrdit</button> <button type="button" class="vu-btn" data-vu-act="vratit" data-id="${t.id}">↩ Vrátit</button>` : '';
  // team lead: hand an unfinished task to someone else
  const predat = t => S.data.muze_zadat && ['zadano', 'bezi', 'pauza'].includes(t.stav) && !t.moje
    ? ` <button type="button" class="vu-btn" data-vu-act="predat" data-id="${t.id}">↪ Předat</button>` : '';
  function predatDlg(t) {
    const lide = lideDilna(t.dilna || 'balirna').filter(p => p.jmeno !== t.osoba).map(p => `<option>${esc(p.jmeno)}</option>`).join('');
    const ov = overlay(`<h3>${t.osoba ? '↪ Předat úkol' : '👤 Přidělit volný úkol'}</h3><div class="sub">${esc(t.ukon)} · ${esc(t.produkt || t.text)} · ${t.ks} ks${t.osoba ? ' · teď ' + esc(t.osoba) : ''}${t.minuty ? ' · ' + fmtMin(t.minuty) + ' h' : ''}</div>
      ${t.minuty ? `<label>Kolik kusů už ${esc(t.osoba.split(' ')[0])} udělal(a)?</label><input type="number" min="0" max="${t.ks}" inputmode="numeric" data-f="ks" value="0">
      <div class="sub" style="margin-top:4px">Jeho čas zůstane jemu, nový člověk dostane zbytek.</div>` : ''}
      <label>Komu</label><div class="row" style="align-items:center"><div><select data-f="osoba"><option value="">— vyber —</option>${lide}</select></div>
        <button type="button" class="zp" data-qr style="flex:0 0 auto">📷 QR</button></div>
      <div class="err" hidden></div><div class="akce"><button class="zp" type="button" data-x>Zpět</button><button class="ok" type="button">↪ Předat</button></div>`);
    const f = k => ov.querySelector(`[data-f="${k}"]`), err = ov.querySelector('.err');
    ov.querySelector('[data-x]').onclick = () => ov.remove();
    ov.querySelector('[data-qr]').onclick = async () => { const kod = await scan(); if (!kod) return;
      try { const j = await api('/api/nastenky/qr/kdo?k=' + encodeURIComponent(kod)); if (!j.ucet) throw new Error(j.jmeno + ' nemá účet v aplikaci'); f('osoba').value = j.ucet; if (f('osoba').value !== j.ucet) throw new Error(j.ucet + ' tuhle práci nedělá — sklad a doprava jen Ostatní práce.'); }
      catch (e) { err.hidden = false; err.textContent = e.message; } };
    ov.querySelector('.ok').onclick = async () => {
      if (!f('osoba').value) { err.hidden = false; err.textContent = 'Vyber, komu to předáš.'; return; }
      try { await api(`${API}/${t.id}`, { akce: 'predat', osoba: f('osoba').value, ks: f('ks') ? +f('ks').value : 0 }); ov.remove(); await refresh(); }
      catch (e) { err.hidden = false; err.textContent = e.message; }
    };
  }
  // chips + button for one item; opts = what the task is about (see assign)
  function html(ref, opts, odDne) {
    if (!on()) return '';
    const l = byRef(ref, odDne);
    const eshop = opts && opts.zdroj === 'eshop';
    const cizi = l.some(t => OPEN(t.stav) && !t.moje), moje = l.filter(t => t.moje && OPEN(t.stav));
    const need = +(opts && opts.ks) || 0, hot = hotKs(l), zbyva = need ? need - hot - l.filter(t => OPEN(t.stav)).reduce((a, t) => a + (t.stav === 'ke_kontrole' ? t.ks_hotovo : t.ks), 0) : 1;
    if (opts) opts.zbyva = Math.max(0, zbyva);
    let btn = '';
    if (need && hot > 0 && hot < need) btn += `<span class="vu-chip">📦 ${hot}/${need} ks hotovo</span> `;
    // anyone takes an item himself (the pieces nobody does yet); an e-shop item only one person at a time
    if (!refDone(ref, odDne, need) && zbyva > 0 && !moje.length && !(eshop && cizi)) btn += `<button type="button" class="vu-btn" data-vu-sam="${esc(ref)}">🙋 Beru si${need && zbyva < need ? ` zbytek ${zbyva} ks` : ''}</button>`;
    if (S.data.muze_zadat) btn += ` <button type="button" class="vu-btn" data-vu-new="${esc(ref)}">👤 Zadat úkol</button>`;
    return `<div class="vu-chips" data-vu-ref="${esc(ref)}">${l.map(t => chip(t) + (t.moje && OPEN(t.stav) ? ovl(t) : '') + kontrola(t) + predat(t)).join('')}${btn}</div>`;
  }

  function overlay(inner) {
    const ov = document.createElement('div'); ov.className = 'vu-ov';
    ov.innerHTML = `<div class="vu-dlg" role="dialog" aria-modal="true">${inner}</div>`;
    ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
    return ov;
  }
  function ukonOptions(dilna, sel) {
    const u = S.data.ukony || {};
    return ['balirna', 'darkovna', 'ostatni'].filter(d => (u[d] || []).length).map(d => `<optgroup label="${({ balirna: 'Balírna', darkovna: 'Dárkovna', ostatni: 'Ostatní práce' })[d]}">` +
      (u[d] || []).map(x => `<option value="${d}|${esc(x)}"${(d === dilna && x === sel) ? ' selected' : ''}>${esc(x)}</option>`).join('') + '</optgroup>').join('');
  }

  // o = {zdroj, ref, karta, firma, produkt, kod, obal, gram, ks, dilna, ukon}
  function assign(o) {
    const text0 = o.text || `Udělej ${o.ks} ks ${o.produkt}${o.gram ? ' ' + o.gram : ''}${o.obal ? ' · ' + o.obal : ''}`;
    const lideOpt = d => lideDilna(d).map(p => `<option>${esc(p.jmeno)}</option>`).join('');
    const lide = lideOpt(o.dilna || 'balirna');
    const ov = overlay(`<h3>👤 Zadat úkol</h3><div class="sub">${esc(o.firma || '')}</div>
      <label>Co udělat</label><textarea rows="2" data-f="text">${esc(text0)}</textarea>
      <div class="row"><div><label>Úkon</label><select data-f="ukon">${ukonOptions(o.dilna || 'balirna', o.ukon || (o.dilna === 'darkovna' ? 'Kompletace' : 'Balení'))}</select></div>
      <div style="flex:.6"><label>Kusů</label><input type="number" min="1" inputmode="numeric" data-f="ks" value="${esc(o.ks || '')}"></div></div>
      <label>Kdo</label><div class="row" style="align-items:center"><div><select data-f="osoba"><option value="">— vyber —</option><option value="__volny"${o.volny ? ' selected' : ''}>🙋 Volný — vezme si ho, kdo je píchnutý</option>${lide}</select></div>
        <button type="button" class="zp" data-qr style="flex:0 0 auto;white-space:nowrap">📷 Načíst QR</button></div>
      <div class="sub" data-kdo hidden style="margin-top:6px"></div>
      <div class="err" hidden></div>
      <div class="akce"><button class="zp" type="button">Zpět</button><button class="ok" type="button">Zadat</button></div>`);
    const f = k => ov.querySelector(`[data-f="${k}"]`);
    ov.querySelector('.zp:not([data-qr])').onclick = () => ov.remove();
    f('ukon').addEventListener('change', () => {              // other workshop chosen -> other people
      const os = f('osoba'), was = os.value, d = String(f('ukon').value).split('|')[0];
      os.innerHTML = `<option value="">— vyber —</option><option value="__volny">🙋 Volný — vezme si ho, kdo je píchnutý</option>${lideOpt(d)}`;
      if ([...os.options].some(x => x.value === was)) os.value = was; });
    try { const p = JSON.parse(sessionStorage.getItem('nw_vu_osoba') || 'null');   // card scanned in the app a moment ago
      if (p && Date.now() - p.t < 30 * 60e3) f('osoba').value = p.j; } catch (e) { }
    ov.querySelector('[data-qr]').onclick = async () => {      // 🪪 the worker's card instead of the list (Jan 2026-11-28)
      const kod = await scan(); if (!kod) return;
      const info = ov.querySelector('[data-kdo]'), err = ov.querySelector('.err'); err.hidden = true;
      try {
        const j = await api('/api/nastenky/qr/kdo?k=' + encodeURIComponent(kod));
        if (!j.ucet) throw new Error(`${j.jmeno} zatím nemá účet v aplikaci — řekni Honzovi, ať ho založí.`);
        f('osoba').value = j.ucet; if (f('osoba').value !== j.ucet) throw new Error(j.ucet + ' tuhle práci nedělá — sklad a doprava jen Ostatní práce.');
        const roz = j.ukoly.filter(t => OPEN(t.stav));
        info.hidden = false;
        info.innerHTML = `✅ <b>${esc(j.ucet)}</b>` + (roz.length ? ` · rozdělané: ${roz.map(t => `${esc(t.ukon)} ${t.ks} ks ${esc(t.produkt)} (${t.stav === 'bezi' ? '▶ běží' : t.stav === 'pauza' ? '⏸' : '⏳'})`).join(', ')}` : ' · teď nemá žádný úkol');
      } catch (e) { err.hidden = false; err.textContent = e.message; }
    };
    ov.querySelector('.ok').onclick = async () => {
      const [dilna, ukon] = f('ukon').value.split('|');
      const err = ov.querySelector('.err');
      if (!f('osoba').value) { err.hidden = false; err.textContent = 'Vyber, kdo to udělá (nebo 🙋 Volný).'; return; }
      if (!(+f('ks').value > 0)) { err.hidden = false; err.textContent = 'Zadej počet.'; return; }
      const volny = f('osoba').value === '__volny';
      try {
        await api(API, { ...o, text: f('text').value, ukon, dilna, ks: +f('ks').value, osoba: volny ? '' : f('osoba').value, volny });
        if (o.onDone) o.onDone();
        ov.remove(); await refresh();
      } catch (e) { err.hidden = false; err.textContent = e.message; }
    };
  }
  function claim(o) {
    const ov = overlay(`<h3>🙋 Beru si</h3>${o.firma ? `<div class="sub" style="margin:0">${esc(o.firma)}</div>` : ''}<div class="sub">${esc(o.produkt)}${o.gram && !String(o.produkt).replace(/\s/g, '').includes(o.gram) ? ' · ' + esc(o.gram) : ''}</div>
      <div class="row"><div><label>Úkon</label><select data-f="ukon">${ukonOptions(o.dilna || 'balirna', o.ukon || 'Balení')}</select></div>
      <div style="flex:.6"><label>${o.ukon === 'Míchání' ? 'Kg' : 'Kusů'}</label><input type="number" min="1" inputmode="numeric" data-f="ks" value="${esc(o.zbyva || o.ks || '')}"></div></div>
      <div class="sub" style="margin-top:8px">Čas běží od teď. Až budeš mít hotovo, klikni ✅ Hotovo — tady, v „📋 Moje úkoly“ vpravo dole nebo v aplikaci.</div>
      <div class="err" hidden></div>
      <div class="akce"><button class="zp" type="button">Zpět</button><button class="ok" type="button">🙋 Beru si a začínám</button></div>`);
    const f = k => ov.querySelector(`[data-f="${k}"]`);
    ov.querySelector('.zp').onclick = () => ov.remove();
    ov.querySelector('.ok').onclick = async () => {
      const [dilna, ukon] = f('ukon').value.split('|');
      try { await api(API, { ...o, zdroj: o.zdroj || 'eshop', ukon, dilna, ks: +f('ks').value, osoba: S.data.ja, start: true }); ov.remove(); await refresh();
        document.dispatchEvent(new CustomEvent('nw-ukol-beru', { detail: { ref: o.ref, ks: +f('ks').value, ukon, dilna } })); }   // page may offer labels (2026-12-19)
      catch (e) { const er = ov.querySelector('.err'); er.hidden = false; er.textContent = e.message; }
    };
  }
  // mixing task (Jan 2026-12-14): recipe with kg for the worker; amounts in kg, real weighed kg at the end
  const recept = t => !(t.recept && t.recept.length) ? '' : `<div style="margin:8px 0;background:#fff8e1;border:1.5px solid #f7ab31;border-radius:9px;padding:8px 10px">
      <div style="font-weight:700;color:#5c381f;margin-bottom:4px">🥣 Recept — co dát do směsi</div>${t.recept.map(r => `<div style="display:flex;gap:8px;padding:3px 0;border-bottom:1px dashed #f0dfc0"><span style="flex:1">${esc(r.nazev)} <span style="color:#9a7b64;font-size:12px">kód ${esc(r.kod)}</span></span><span style="color:#9a7b64">${num(r.podil, 1)} %</span><b style="min-width:70px;text-align:right">${r.kg != null ? num(r.kg, 2) + ' kg' : ''}</b></div>`).join('')}</div>`;
  const jed = t => t.jednotka || 'ks';
  // a click on a chip: detail + what this person may do
  function detail(id) {
    const t = vse().find(x => x.id === id); if (!t) return;
    const ved = S.data.muze_zadat, ja = t.moje;
    const b = [];
    if (!t.osoba && t.stav === 'zadano') { ov0(t); return; }
    if (ja && !['hotovo', 'ke_kontrole'].includes(t.stav)) b.push(t.stav === 'bezi' ? ['pauza', '⏸ Pauza'] : ['start', '▶ Začínám']);
    if ((ja || ved) && !['hotovo', 'ke_kontrole'].includes(t.stav)) b.push(['hotovo', '✅ Hotovo']);
    if (ved && t.stav === 'ke_kontrole') { b.push(['vratit', '↩ Vrátit']); b.push(['potvrdit', '✔ Potvrdit']); }
    if ((ved || ja) && ['zadano', 'bezi', 'pauza'].includes(t.stav)) b.push(['predat', '↪ Předat']);   // own task too (Jan 2026-12-11)
    if ((ja || ved) && t.stav === 'hotovo') b.push(['znovu', '↩ Není hotovo']);
    if (S.data.oprava_casu && (t.varovani || t.stav === 'hotovo')) b.push(['oprava', '✏️ Opravit čas']);   // Jan + vedoucí balírny only
    const del = ved || (ja && t.zdroj === 'eshop') ? `<button class="del" type="button" data-a="zrusit">Zrušit úkol</button>` : '';
    const ov = overlay(`<h3>${esc(t.ukon)} · ${t.stav === 'hotovo' ? t.ks_hotovo : t.ks} ${jed(t)}</h3><div class="sub">${esc(t.firma || '')}</div>
      <div class="ukol">${esc(t.text || t.produkt)}</div>${recept(t)}
      <div>👤 <b>${esc(t.osoba)}</b> · zadal(a) ${esc(t.zadal)}</div>
      <div>⏱ ${fmtMin(t.minuty)} h${t.ks_h ? ` · <b>${num(t.ks_h)} ks/h</b> · ${num(t.min_ks, 2)} min/ks` : ''}${t.varovani ? ' · <span style="color:#9b1c1c">⚠️ zapomenuté zastavení — do průměrů se nepočítá, dokud Honza neopraví čas</span>' : ''}</div>
      <div class="err" hidden></div>
      <div class="akce">${del}<button class="zp" type="button">Zavřít</button>${b.map(([a, l]) => `<button class="ok" type="button" data-a="${a}">${l}</button>`).join('')}</div>`);
    ov.querySelector('.zp').onclick = () => ov.remove();
    ov.querySelectorAll('[data-a]').forEach(x => x.onclick = async () => {
      const a = x.dataset.a, body = { akce: a };
      if (a === 'hotovo' || a === 'potvrdit' || a === 'predat') { ov.remove(); return a === 'predat' ? predatDlg(t) : hotovo(t, a === 'potvrdit'); }
      if (a === 'oprava') {        // ask the real number first (minutes / pieces actually done)
        const i = document.createElement('input'); i.type = 'number'; i.min = a === 'oprava' ? 1 : 0; i.inputMode = 'numeric';
        i.placeholder = a === 'oprava' ? 'Kolik minut to opravdu trvalo' : 'Kolik kusů je hotových';
        i.value = a === 'oprava' ? (Math.round(t.minuty) || '') : t.ks;
        const lab = document.createElement('label'); lab.textContent = a === 'oprava' ? 'Minut celkem' : 'Hotových kusů';
        const box = ov.querySelector('.akce'); box.before(lab, i); box.innerHTML = '';
        const ok = document.createElement('button'); ok.className = 'ok'; ok.textContent = a === 'oprava' ? 'Uložit čas' : '✅ Hotovo';
        box.appendChild(ok); i.focus();
        ok.onclick = async () => { try { await api(`${API}/${t.id}`, a === 'oprava' ? { akce: a, minuty: +i.value } : { akce: a, ks: +i.value }); ov.remove(); await refresh(); } catch (e) { const er = ov.querySelector('.err'); er.hidden = false; er.textContent = e.message; } };
        return;
      }
      if (a === 'zrusit' && !x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Opravdu zrušit?'; return; }
      try { await api(`${API}/${t.id}`, body); ov.remove(); await refresh(); }
      catch (e) { const er = ov.querySelector('.err'); er.hidden = false; er.textContent = e.message; }
    });
  }
  // 🙋 a free task (Jan 2026-12-07): the lead entered it without a name; whoever is clocked in takes it, time runs from then
  function ov0(t) {
    const ved = S.data && S.data.muze_zadat;
    const ov = overlay(`<h3>🙋 Volný úkol · ${esc(t.ukon)}</h3><div class="sub">zadal(a) ${esc(t.zadal || '')}${t.firma ? ' · ' + esc(t.firma) : ''}</div>
      <div class="ukol">${esc(t.text || t.produkt)}</div>
      <label>Kolik si bereš? (celkem ${t.ks})</label><input type="number" min="1" max="${t.ks}" inputmode="numeric" data-f="ks" value="${t.ks}">
      <div class="sub" style="margin-top:6px">Čas běží od převzetí. Když si vezmeš jen část, zbytek zůstane volný pro ostatní. Vzít si ho může jen ten, kdo je píchnutý.</div>
      ${S.pich ? `<div class="err">${esc(S.pich)}</div>` : '<div class="err" hidden></div>'}
      <div class="akce">${ved ? '<button class="del" type="button" data-a="zrusit">Zrušit úkol</button><button class="zp" type="button" data-a="predat">👤 Přidělit</button>' : ''}<button class="zp" type="button" data-x>Zpět</button><button class="ok" type="button">🙋 Beru si a začínám</button></div>`);
    const err = ov.querySelector('.err'), i = ov.querySelector('[data-f="ks"]');
    ov.querySelector('[data-x]').onclick = () => ov.remove();
    const pr = ov.querySelector('[data-a="predat"]'); if (pr) pr.onclick = () => { ov.remove(); predatDlg({ ...t, osoba: '' }); };
    const zr = ov.querySelector('[data-a="zrusit"]'); if (zr) zr.onclick = async () => {
      if (!zr.dataset.sure) { zr.dataset.sure = 1; zr.textContent = 'Opravdu zrušit?'; return; }
      try { await api(`${API}/${t.id}`, { akce: 'zrusit' }); ov.remove(); await refresh(); } catch (e) { err.hidden = false; err.textContent = e.message; } };
    ov.querySelector('.ok').onclick = async () => {
      try { await api(`${API}/${t.id}`, { akce: 'vzit', ks: +i.value || t.ks }); ov.remove(); await refresh(); }
      catch (e) { err.hidden = false; err.textContent = e.message; }
    };
  }
  // 🖨 labels of the order: archive entries of the card (or the firm), 70×50 straight onto the Avery 3669 sheet
  async function stitkyDlg(t) {
    if (!(S.data && S.data.statistiky)) return alert('Štítky zatím tiskne jen vedení.');
    const nrm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const firma = nrm((t.firma || '').split(' — ')[0]), vel = (t.gram || '').replace('×', 'x');
    const ov = overlay(`<h3>🖨 Štítky · ${esc(t.firma || '')}</h3><div class="sub">${esc(t.text || t.produkt)}</div><div data-l>Hledám v archivu štítků…</div>
      <div class="err" hidden></div><div class="akce"><a class="zp" style="text-decoration:none;display:inline-block;padding:9px 14px;border-radius:10px" href="/stitky-objednat.html" target="_blank">🏷 Objednat štítky</a><button class="zp" type="button" data-x>Zavřít</button></div>`);
    ov.querySelector('[data-x]').onclick = () => ov.remove();
    const box = ov.querySelector('[data-l]'), err = ov.querySelector('.err');
    let A = [];
    try { const r = await fetch('/api/stitky-archiv', { credentials: 'same-origin' }); if (!r.ok) throw new Error('archiv štítků ' + r.status); A = await r.json(); }
    catch (e) { box.innerHTML = ''; err.hidden = false; err.textContent = 'Archiv štítků teď nejde načíst (' + e.message + ').'; return; }
    const L = A.filter(x => (t.karta && x.trello_id === t.karta) || (firma.length > 2 && nrm(x.card).startsWith(firma)))
      .sort((a, b) => (b.size === vel) - (a.size === vel) || String(b.ts).localeCompare(String(a.ts))).slice(0, 12);
    if (!L.length) { box.innerHTML = `<div class="sub" style="margin:8px 0">Pro tuhle zakázku v archivu žádný štítek není — objednej ho (tlačítko dole), automat ho vytvoří do 5 minut.</div>`; return; }
    box.innerHTML = L.map((x, i) => `<div style="border:1.5px solid ${x.size === vel ? '#6fa044' : '#e6d6c4'};border-radius:10px;padding:7px 9px;margin:6px 0">
        <b>${esc(String(x.size || '').replace('x', '×'))}</b>${x.size === vel ? ' ✅ velikost z úkolu' : ''} · <span class="sub">${esc(String(x.ts || '').slice(0, 10))} · ${esc(x.card || '')}</span>
        <div style="margin-top:5px;display:flex;gap:6px;flex-wrap:wrap">${(x.pdfs || []).map(p => `<a class="vu-btn" style="text-decoration:none" href="/api/stitky-pdf/${encodeURIComponent(p.file)}" target="_blank">📄 PDF ${esc(String(p.lang).toUpperCase())}</a>`
          + (x.size === '70x50' ? ` <button type="button" class="vu-btn go" data-arch="${esc(p.file)}">🖨 Arch 3669 (Ricoh)</button>` : '')).join('')}</div></div>`).join('');
    box.onclick = async e => {
      const b = e.target.closest('[data-arch]'); if (!b) return;
      const ks = prompt('Kolik štítků vytisknout na arch Avery 3669 (15 na arch)?', t.ks || 15); if (!ks) return;
      const start = prompt('Od kterého štítku na archu začít? (1 = nový arch)', '1'); if (!start) return;
      b.disabled = true;
      try { const r = await fetch('/api/sklad/archiv/arch', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file: b.dataset.arch, arch: '3669', kusu: +ks, start: +start }) });
        const j = await r.json().catch(() => ({})); if (!r.ok || j.chyba) throw new Error(j.chyba || 'chyba ' + r.status);
        b.textContent = `✅ ${j.kusu} ks → ${j.tiskarna || 'Ricoh'}`; }
      catch (e2) { b.disabled = false; err.hidden = false; err.textContent = e2.message; }
    };
  }
  // camera -> worker card code (jsQR self-hosted, same as the píchačka); resolves the code or null
  function scan() {
    return new Promise(resolve => {
      const ov = overlay(`<h3>📷 Kartička pracovníka</h3><div class="sub">Namiř kameru na QR na kartičce</div>
        <div style="position:relative;border-radius:12px;overflow:hidden;background:#222;aspect-ratio:1/1;max-height:50vh;margin:0 auto">
          <video playsinline muted style="width:100%;height:100%;object-fit:cover"></video>
          <div style="position:absolute;inset:18%;border:3px solid #f7ab31;border-radius:12px"></div></div>
        <div class="sub" data-st style="margin-top:8px">Spouštím kameru…</div>
        <div class="akce"><button type="button" data-sw>🔄 Jiná kamera</button><label style="cursor:pointer"><button type="button" onclick="this.nextElementSibling.click()">📸 Vyfotit</button><input type="file" data-ph accept="image/*" capture="environment" hidden></label>
          <button class="zp" type="button">Zrušit</button></div>`);
      ov.style.zIndex = 10000;
      let cam = null, done = false, raf = 0;
      const end = v => { if (done) return; done = true; cancelAnimationFrame(raf); cam && cam.stop(); ov.remove(); resolve(v); };
      ov.querySelector('.zp').onclick = () => end(null);
      ov.addEventListener('click', e => { if (e.target === ov) end(null); });
      const st = ov.querySelector('[data-st]'), v = ov.querySelector('video');
      const load = window.jsQR ? Promise.resolve() : new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = '/vendor/jsQR-1.4.0.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
      ov.querySelector('[data-ph]').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f || !window.NWKamera) return; st.textContent = 'Čtu kód z fotky…';
        const t = await NWKamera.zFotky(f).catch(() => ''), m = String(t).match(/(pk[\w-]{8,20})/);
        if (m) end(m[1]); else st.innerHTML = '<span style="color:#9b1c1c">Na fotce kartičku nenacházím — vyfoť QR zblízka.</span>'; };
      const kamN = window.NWKamera ? Promise.resolve() : new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = '/nw-kamera.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
      Promise.all([load, kamN]).then(() => { if (done) return;
        cam = NWKamera(v, { sw: ov.querySelector('[data-sw]'), onStart: () => { st.textContent = 'Hledám QR kód…'; },
          stav: (t, e) => { st.innerHTML = e ? '<span style="color:#9b1c1c">' + t.replace(/[<>&]/g, '') + '</span>' : t.replace(/[<>&]/g, ''); } });
        const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
        const tick = () => { if (done) return;
          if (v.readyState >= 2 && v.videoWidth) { const w = 480, h = Math.round(w * v.videoHeight / v.videoWidth) || 480; cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h);
            const r = jsQR(cx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
            if (r && r.data) { const m = r.data.match(/(pk[\w-]{8,20})/); if (m) return end(m[1]); st.textContent = 'Tohle není kartička pracovníka.'; } }
          raf = requestAnimationFrame(tick); };
        tick();
      }).catch(() => { st.innerHTML = '<span style="color:#9b1c1c">Kamera nejde spustit — ťukni 📸 Vyfotit, nebo vyber člověka ze seznamu.</span>'; });
    });
  }

  async function refresh() {
    try { S.data = await api(API + '?zdroj=' + encodeURIComponent(S.zdroj)); } catch (e) { }
    if (S.onChange) S.onChange();
    drawMoje(); extraNacti();
  }
  // every task this page knows (main list, mine, free, watched extra sources)
  const vse = () => [...(S.moje || []), ...(S.volne || []), ...(S.data ? S.data.ukoly : []), ...Object.values(S.extra).flatMap(x => x.list)];
  // a second kind of tasks on the same page (polotovary in objednavky/vyroba windows) without replacing the page's own list
  async function extraNacti(only) {
    for (const [z, x] of Object.entries(S.extra)) {
      if (only && z !== only) continue;
      try { x.list = (await api(API + '?zdroj=' + encodeURIComponent(z))).ukoly || []; } catch (e) { continue; }
      if (x.cb) x.cb(x.list);
    }
  }
  async function sledovat(zdroj, cb) {
    if (!S.data) await load(zdroj);
    if (!on()) return [];
    S.extra[zdroj] = { list: [], cb };
    await extraNacti(zdroj);
    return S.extra[zdroj].list;
  }
  // chips + my buttons for a list of tasks (polotovary, other work)
  const chips = l => l.map(t => chip(t) + (t.moje && OPEN(t.stav) ? ovl(t) : stBtn(t)) + kontrola(t) + predat(t)).join(' ');

  // ✅ Hotovo of my task: confirm the pieces actually done
  function hotovo(t, potvrdit) {
    const ov = overlay(`<h3>${potvrdit ? '✔ Potvrdit práci' : '✅ Hotovo'}</h3><div class="sub">${esc(t.ukon)} · ${esc(t.produkt)}${potvrdit ? ` · ${esc(t.osoba)} · ${fmtMin(t.minuty)} h` : ''}</div>
      ${jed(t) === 'kg' ? `<label>Kolik kg směsi jsi opravdu namíchal(a)? Zvaž hotovou směs.</label><input type="number" min="0" step="0.1" inputmode="decimal" data-f="ks" value="${potvrdit ? t.ks_hotovo : t.ks}">
      <div class="sub" style="margin-top:4px">Suroviny se odepíšou podle téhle skutečné váhy (zadáno ${num(t.ks, 1)} kg).</div>${recept(t)}`
      : `<label>Kolik kusů je opravdu hotových?</label><input type="number" min="0" inputmode="numeric" data-f="ks" value="${potvrdit ? t.ks_hotovo : t.ks}">`}
      ${potvrdit || jed(t) === 'kg' ? '' : `<div data-zb hidden style="margin-top:8px;background:#fff8ec;border:1.5px dashed #f7ab31;border-radius:9px;padding:8px 10px">
        <div style="font-weight:700;color:#5c381f;margin-bottom:4px">Zbývá <span data-zbn></span> ks — co s nimi?</div>
        <label style="font-weight:400;margin:4px 0;display:flex;gap:6px;align-items:center"><input type="radio" name="zb" value="moje" checked style="width:auto"> Dodělám později (zůstane mi jako úkol)</label>
        <label style="font-weight:400;margin:4px 0;display:flex;gap:6px;align-items:center"><input type="radio" name="zb" value="uvolnit" style="width:auto"> Uvolnit zbytek (vezme si ho někdo jiný)</label></div>`}
      ${!potvrdit && t.zdroj === 'vyroba' && !S.data.muze_zadat ? '<div class="sub" style="margin-top:8px">Vedoucí to ještě zkontroluje a potvrdí — pak se položka odškrtne.</div>' : ''}
      <div class="err" hidden></div><div class="akce"><button class="zp" type="button">Zpět</button><button class="ok" type="button">${potvrdit ? '✔ Potvrdit' : '✅ Hotovo'}</button></div>`);
    const i = ov.querySelector('[data-f="ks"]'); i.focus(); i.select();
    const zb = ov.querySelector('[data-zb]');
    const upd = () => { if (!zb) return; const r = t.ks - (+i.value || 0); zb.hidden = !(r > 0); ov.querySelector('[data-zbn]').textContent = r; };
    i.addEventListener('input', upd); upd();
    ov.querySelector('.zp').onclick = () => ov.remove();
    ov.querySelector('.ok').onclick = async () => {
      const z = ov.querySelector('input[name="zb"]:checked');
      try { const j = await api(`${API}/${t.id}`, { akce: potvrdit ? 'potvrdit' : 'hotovo', ks: +i.value, zbytek: z && !zb.hidden ? z.value : '' }); ov.remove(); await refresh();
        if (j && j.sklad) alert(j.sklad);
        // the page that owns the row (objednavky.html) finishes it: lot / production + hand-over window (Jan 2026-12-08)
        if (!potvrdit) document.dispatchEvent(new CustomEvent('nw-ukol-hotovo', { detail: { ref: t.ref, ks: +i.value } })); }
      catch (e) { const er = ov.querySelector('.err'); er.hidden = false; er.textContent = e.message; }
    };
  }
  async function act(id, a) {
    const t = vse().find(x => x.id === id); if (!t) return;
    if (a === 'vzit') return ov0(t);
    if (a === 'stitky') return stitkyDlg(t);
    if (a === 'hotovo') return hotovo(t);
    if (a === 'potvrdit') return hotovo(t, true);
    if (a === 'predat') return predatDlg(t);
    try { await api(`${API}/${id}`, { akce: a }); await refresh(); } catch (e) { alert(e.message); }
  }

  // 📋 my to-do list + my month stats, floating on the page (every logged-in person with the feature)
  let fab = null, panel = null;
  async function drawMoje() {
    if (!on()) return;
    let j; try { j = await api(API + '?moje=1'); } catch (e) { return; }
    S.moje = j.ukoly; S.volne = j.volne || []; S.pich = j.pichnuty_chyba || '';
    const live = j.ukoly.filter(t => OPEN(t.stav)), run = live.find(t => t.stav === 'bezi');
    if (!fab) { fab = document.createElement('button'); fab.className = 'vu-fab'; fab.type = 'button'; document.body.appendChild(fab);
      fab.onclick = () => { if (panel) { panel.remove(); panel = null; } else { panel = document.createElement('div'); panel.className = 'vu-moje'; document.body.appendChild(panel); fillPanel(); } }; }
    fab.classList.toggle('bezi', !!run);
    const kk = S.data.muze_zadat ? S.data.ukoly.filter(t => t.stav === 'ke_kontrole').length : 0;
    fab.innerHTML = `📋 Moje úkoly${live.length ? `<b>${live.length}</b>` : ''}${run ? ` · ▶ ${fmtMin(run.minuty)}` : ''}${kk ? ` · 🔎 ${kk}` : ''}${S.volne.length ? ` · 🙋 ${S.volne.length} volné` : ''}`;
    if (panel) fillPanel();
  }
  async function fillPanel() {
    const live = (S.moje || []).filter(t => OPEN(t.stav)), done = (S.moje || []).filter(t => t.stav === 'hotovo');
    panel.innerHTML = `<h4>📋 Moje úkoly</h4>` + (live.length ? live.map(t => `<div class="u ${t.stav}">
        <div style="display:flex;justify-content:space-between;gap:6px"><b>${esc(t.ukon)} · ${esc(t.produkt)}</b><b style="white-space:nowrap">${t.ks} ks</b></div>
        <div class="s">${[t.firma, t.zadal !== t.osoba ? 'zadal(a) ' + (t.zadal || '').split(' ')[0] : ''].filter(Boolean).map(esc).join(' · ')}</div>
        <div class="s">${t.stav === 'bezi' ? '▶ běží' : t.stav === 'pauza' ? '⏸ pauza' : t.stav === 'ke_kontrole' ? '🔎 hotovo, čeká na potvrzení vedoucího' : '⏳ nezačato'}${t.minuty ? ' · ' + fmtMin(t.minuty) + ' h' : ''}</div>
        <div style="margin-top:5px">${ovl(t)}</div></div>`).join('')
      : '<div class="s" style="margin-bottom:8px">Teď nemáš žádný úkol. Vezmi si položku tlačítkem 🙋 Beru si.</div>')
      + ((S.volne || []).length ? `<div class="s" style="margin:8px 0 4px;font-weight:700">🙋 Volné úkoly (${S.volne.length}) — vezmi si, čas běží od převzetí</div>`
        + (S.pich ? `<div class="s" style="color:#9b1c1c;margin-bottom:4px">${esc(S.pich)}</div>` : '')
        + S.volne.map(t => `<div class="u zadano"><div style="display:flex;justify-content:space-between;gap:6px"><b>${esc(t.ukon)} · ${esc(t.produkt || t.text)}</b><b style="white-space:nowrap">${t.ks} ks</b></div>
          <div class="s">${[t.text && t.text !== t.produkt ? t.text : '', 'zadal(a) ' + (t.zadal || '').split(' ')[0]].filter(Boolean).map(esc).join(' · ')}</div>
          <div style="margin-top:5px"><button type="button" class="vu-btn go" data-vu-act="vzit" data-id="${t.id}">🙋 Beru si</button></div></div>`).join('') : '')
      + (done.length ? `<div class="s" style="margin:6px 0 2px;font-weight:700">Hotovo za týden</div><table>${done.slice(0, 15).map(t => `<tr><td>✅ ${esc(t.ukon)} · ${esc(t.produkt)}</td><td>${t.ks_hotovo} ks</td><td>${fmtMin(t.minuty)}</td><td>${t.ks_h ? num(t.ks_h) + ' ks/h' : ''}</td></tr>`).join('')}</table>` : '')
      + (S.data.muze_zadat && S.data.ukoly.some(t => t.stav === 'ke_kontrole') ? `<div class="s" style="margin:10px 0 4px;font-weight:700">🔎 Ke kontrole (${S.data.ukoly.filter(t => t.stav === 'ke_kontrole').length})</div>`
        + S.data.ukoly.filter(t => t.stav === 'ke_kontrole').map(t => `<div class="u"><b>${esc(t.osoba)}</b> · ${esc(t.ukon)} · ${esc(t.produkt)} · ${t.ks_hotovo} ks · ${fmtMin(t.minuty)} h<div class="s">${esc(t.firma || '')}</div><div style="margin-top:5px">${kontrola(t)}</div></div>`).join('') : '')
      + '<div data-souhrn></div>';
    let j; try { j = await api(API + '/souhrn'); } catch (e) { return; }
    const el = panel && panel.querySelector('[data-souhrn]'); if (!el || !j.radky.length) return;
    el.innerHTML = `<div class="s" style="margin:10px 0 2px;font-weight:700">Můj výkon tento měsíc · úkolů ${j.ukolu} · ${fmtMin(j.minut_celkem)} h</div><table>
      <tr><td class="s">Práce</td><td class="s">ks/h</td><td class="s">min/ks</td><td class="s">tým ks/h</td></tr>
      ${j.radky.map(r => `<tr><td><b>${esc(r.klic)}</b><br><span class="s">${r.ks} ks · ${fmtMin(r.min)} h</span></td><td><b>${num(r.ks_h)}</b></td><td>${num(r.min_ks, 2)}</td><td>${num(r.tym_ks_h)}</td></tr>`).join('')}</table>
      <div class="s" style="margin-top:4px">Tým = průměr všech za stejnou práci (úkon, obal, gramáž), bez jmen.</div>`;
  }

  // one delegated click handler; pages register what each ref is about via NWUkoly.meta[ref]
  const meta = {};
  document.addEventListener('click', e => {
    const n = e.target.closest('[data-vu-new],[data-vu-sam],[data-vu],[data-vu-act]');
    if (!n || !on()) return;
    e.stopPropagation(); e.preventDefault();
    if (n.dataset.vuAct) act(n.dataset.id, n.dataset.vuAct);
    else if (n.dataset.vuNew) assign(meta[n.dataset.vuNew] || { ref: n.dataset.vuNew });
    else if (n.dataset.vuSam) claim(meta[n.dataset.vuSam] || { ref: n.dataset.vuSam });
    else detail(n.dataset.vu);
  }, true);

  // 🙋 take the item right from a blocked tick (objednavky.html: no tick without a task, Jan 2026-12-07)
  const beru = ref => { const o = meta[ref]; if (o) claim({ ...o, zbyva: o.zbyva || o.ks }); };
  const zadat = o => on() && S.data.muze_zadat ? assign(o) : alert('Úkoly zadává Honza nebo vedoucí.');
  const muzeZadat = () => on() && !!S.data.muze_zadat;
  const lide = () => (S.data && S.data.lide) || [];
  // Jan 2026-12-15: mixing + packing (balírna, dárkovna) only leads of both workshops, workers and temp workers;
  // warehouse / transport only for „ostatní“ work (dofas, write-offs, stocking…)
  const PROD_ROLE = ['vyroba', 'darkovna', 'brigadnik', 'balirna_vedouci', 'darkovna_vedouci'];
  const lideDilna = d => lide().filter(p => !p.role || d === 'ostatni' || PROD_ROLE.includes(p.role));
  const vytvor = async o => { const j = await api(API, o); await refresh(); return j; };
  window.NWUkoly = { load, on, byRef, refDone, html, meta, refresh, fmtMin, num, scan, beru, zadat, muzeZadat, sledovat, chips, OPEN, lide, lideDilna, vytvor, esc };
})();
