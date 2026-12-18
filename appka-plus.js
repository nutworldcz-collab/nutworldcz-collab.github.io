// nw-hledej-fallback: the host page may not load nw-hledej.js
if (!window.nwHledej) { const f = v => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v)).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  window.nwHledej = (q, ...p) => { const w = (Array.isArray(q) ? q : [q]).flatMap(x => f(x).split(/[\s,;]+/).filter(Boolean)), h = p.map(f).join(' '); return w.every(x => h.includes(x)); }; }
// Staff app — second batch (Jan 2026-11-30): ✅ Kontroly (HACCP) · ↩️ Reklamace + asistent · 📺 Obrazovka dílny · 🎥 Návody přes QR · 🪪 Vizitka.
// Server appka_plus.py (/api/appka/*). Registers itself via APPKA.add() — needs appka.js loaded first.
// Hidden for everyone but Jan until he presses 🚀 (route #/plus).
(function () {
  if (!window.APPKA || !APPKA.add) return;
  const A = APPKA, $ = s => document.querySelector(s), esc = A.esc, api = A.api, css = A.css, box = A.box, title = A.title, say = A.say, fmtD = A.fmtD;
  let PL = null;                                         // /api/appka/plus
  let NK = null;                                         // supplier orders + shortages for the home tiles (only who may see them)
  const prep = async () => {
    const g = u => fetch('/api/appka/' + u, {credentials: 'same-origin', cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null);
    const [pl, nk, ch] = await Promise.all([api('plus').catch(() => null), g('nakup/souhrn'), g('chybi/souhrn')]);
    PL = pl || PL || {}; NK = nk ? {...nk, chybi: ch} : null;
    return PL;
  };
  const open = u => typeof openPage === 'function' ? openPage(u) : (location.href = '/' + u);
  const wait = t => { box().innerHTML = css + `<div class="card"><div class="s">${esc(t || 'Načítám…')}</div></div>`; };
  const err = e => { box().innerHTML = css + `<div class="card"><div class="h">⚠️</div><div class="s">${esc(e.message || e)}</div></div><button class="big b-l" onclick="go('domu')">← Domů</button>`; };
  const img = f => `<a href="/api/appka/foto/${esc(f)}" target="_blank"><img src="/api/appka/foto/${esc(f)}" style="width:84px;height:84px;object-fit:cover;border-radius:10px"></a>`;
  const extra = `<style>#appka .tog{display:flex;align-items:center;gap:10px;padding:12px;border:2px solid #e5d6c6;border-radius:12px;margin:6px 0;cursor:pointer;font-size:16px}
    #appka .tog.on{border-color:#6fa044;background:#eef6e6}#appka .tog b{font-size:22px}#appka input.num{width:100%;box-sizing:border-box;font:20px Arial;padding:10px;border:1px solid #e5d6c6;border-radius:10px}
    #appka .pill{display:inline-block;padding:2px 8px;border-radius:10px;font-size:12px;font-weight:700}#appka pre.dr{white-space:pre-wrap;font:15px Arial;margin:0}
    #appka .krok{display:flex;gap:10px;align-items:flex-start;margin:10px 0}#appka .krok .c{flex:0 0 34px;height:34px;border-radius:50%;background:#83502e;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center}</style>`;

  // ── ✅ HACCP checks ──
  const TYP = {denne: 'denně', tydne: 'týdně', mesicne: 'měsíčně', udalost: 'při každé události'};
  async function drawKontroly() {
    title('✅ Kontroly'); wait();
    let K; try { K = await api('kontroly'); } catch (e) { return err(e); }
    const moje = K.kontroly.filter(k => k.moje), jine = K.kontroly.filter(k => !k.moje);
    const card = k => {
      const st = k.typ === 'udalost' ? `<span class="pill" style="background:#f1e6da;color:#5c381f">${k.zaznamy.length}× dnes</span>`
        : k.hotovo ? '<span class="pill" style="background:#eef6e6;color:#4a7c2f">✅ hotovo</span>' : '<span class="pill" style="background:#fff5f7;color:#da1668">⏳ chybí</span>';
      const z = k.zaznamy[0];
      return `<div class="card click" data-k="${esc(k.id)}" style="border-left:4px solid ${k.typ === 'udalost' ? '#f7ab31' : k.hotovo ? '#6fa044' : '#da1668'}">
        <div class="h">${esc(k.nazev)} ${st}</div><div class="s">${TYP[k.typ]}${z ? ` · naposledy ${esc(z.kdo)} ${z.den !== K.den ? fmtD(z.den) + ' ' : ''}${esc(z.cas)}${z.v_norme ? '' : ' ⚠️ mimo normu'}` : ''}</div></div>`;
    };
    box().innerHTML = css + extra + (moje.length ? moje.map(card).join('') : '<div class="card"><div class="s">Pro tvoje pracoviště tu nic není.</div></div>')
      + (jine.length ? `<div class="lab" style="margin:14px 4px 4px">Ostatní pracoviště</div>` + jine.map(card).join('') : '')
      + (PL && PL.denik ? `<button class="big b-l" id="kt-denik">📒 Deník kontrol (tisk pro SZPI)</button>` : '');
    box().querySelectorAll('[data-k]').forEach(c => c.onclick = () => go('kontrola/' + c.dataset.k));
    if ($('#kt-denik')) $('#kt-denik').onclick = () => open('kontroly-tisk.html');
  }
  async function drawKontrola(id) {
    title('✅ Kontrola'); wait();
    let K; try { K = await api('kontroly'); } catch (e) { return err(e); }
    const k = K.kontroly.find(x => x.id === id); if (!k) return err('Tuhle kontrolu neznám.');
    const v = {}, ph = A.photoPicker('kz-f');
    const norma = p => p.min != null && p.max != null ? `norma ${p.min}–${p.max}${p.jedn ? ' ' + p.jedn : ''}` : p.max != null ? `max ${p.max}${p.jedn ? ' ' + p.jedn : ''}` : p.min != null ? `min ${p.min}${p.jedn ? ' ' + p.jedn : ''}` : '';
    const field = p => p.t === 'ano' ? `<div class="tog" data-a="${p.k}"><b>⬜</b><span>${esc(p.n)}</span></div>`
      : `<div class="lab">${esc(p.n)}${norma(p) ? ` <span class="s" style="font-weight:400">(${esc(norma(p))}${p.idealne ? ', ' + esc(p.idealne) : ''})</span>` : ''}</div>`
        + (p.t === 'cislo' ? `<input class="num" data-c="${p.k}" inputmode="decimal" autocomplete="off" style="transition:background .2s,border-color .2s"><div class="kz-msg" data-m="${p.k}" hidden></div>` : `<input class="num" data-t="${p.k}" autocomplete="off" style="font-size:17px">`);
    // Jan 2026-12-16: how to keep the limits, shown above the fields
    const rady = (k.rady || []).length ? `<div style="background:#fbf6ef;border:1.5px solid #f7ab31;border-radius:12px;padding:10px 12px;margin:8px 0;color:#5c381f;font-size:14px;line-height:1.4"><b>📏 Jak držet normu</b>${k.rady.map(r => `<div style="margin-top:4px">• ${esc(r)}</div>`).join('')}</div>` : '';
    box().innerHTML = css + extra + `<div class="card"><div class="h">${esc(k.nazev)}</div>${k.pokyn ? `<div class="s" style="margin:6px 0">${esc(k.pokyn)}</div>` : ''}${rady}
      ${k.pole.map(field).join('')}
      <div id="kz-nap" hidden><div class="lab" style="color:#c0392b">⚠️ Mimo normu — co jsi udělal(a)? (náprava)</div><textarea id="kz-n" rows="2" placeholder="např. vyvětráno, přeneseno, plochy znovu umyty, informován vedoucí"></textarea></div>
      <div class="lab">Poznámka (nepovinné)</div><textarea id="kz-p" rows="2"></textarea>${ph.html}
      <button class="big b-h" id="kz-go" style="margin-top:10px">Zapsat</button><div id="kz-m"></div><div class="s" style="margin-top:8px">Zdroj: ${esc(k.zdroj)}</div></div>
      ${k.zaznamy.length ? `<div class="card"><div class="h">Dnešní / poslední záznamy</div>${k.zaznamy.slice(0, 8).map(z => `<div class="s" style="margin:4px 0">${z.v_norme ? '✅' : '⚠️'} ${esc(z.kdo)} · ${z.den !== K.den ? fmtD(z.den) + ' ' : ''}${esc(z.cas)} — ${esc(Object.values(z.hodnoty).map(x => x === true ? 'ano' : x === false ? 'NE' : x).join(' · '))}${z.napraveno ? ' · náprava: ' + esc(z.napraveno) : ''}</div>`).join('')}</div>` : ''}
      <button class="big b-l" onclick="go('kontroly')">← Kontroly</button>`;
    ph.bind();
    const check = () => {
      let bad = false;
      k.pole.forEach(p => {
        if (p.t === 'ano' && v[p.k] !== true) bad = true;
        if (p.t !== 'cislo') return;
        const inp = box().querySelector(`[data-c="${p.k}"]`), msg = box().querySelector(`[data-m="${p.k}"]`);
        const raw = v[p.k] === undefined ? '' : String(v[p.k]).trim();
        const x = parseFloat(raw.replace(',', '.'));
        let st = '', txt = '';
        if (raw !== '' && !isNaN(x)) {
          const j = p.jedn ? ' ' + p.jedn : '';
          if (p.max != null && x > p.max) { st = 'bad'; txt = `⚠️ NAD NORMOU (max ${p.max}${j})` + (p.rada_max ? ' — ' + p.rada_max : ''); }
          else if (p.min != null && x < p.min) { st = 'bad'; txt = `⚠️ POD NORMOU (min ${p.min}${j})` + (p.rada_min ? ' — ' + p.rada_min : ''); }
          else { st = 'ok'; txt = '✅ V normě'; }
        }
        if (st === 'bad') bad = true;
        if (inp) {
          inp.style.background = st === 'bad' ? '#fde2e0' : st === 'ok' ? '#eaf4e1' : '';
          inp.style.borderColor = st === 'bad' ? '#c0392b' : st === 'ok' ? '#6fa044' : '';
          inp.style.color = st === 'bad' ? '#a3271b' : '';
          inp.style.borderWidth = st ? '2px' : '';
        }
        if (msg) {
          msg.hidden = !st; msg.textContent = txt;
          msg.style.cssText = st === 'bad' ? 'margin:6px 0 4px;padding:8px 10px;border-radius:10px;background:#c0392b;color:#fff;font-weight:600;font-size:14px;line-height:1.35'
            : 'margin:4px 0;color:#4f7a2c;font-weight:600;font-size:14px';
          if (!st) msg.hidden = true;
        }
      });
      const touched = Object.keys(v).length > 0;
      $('#kz-nap').hidden = !(bad && touched);
      return bad;
    };
    box().querySelectorAll('[data-a]').forEach(t => t.onclick = () => { const on = !t.classList.contains('on'); t.classList.toggle('on', on); t.querySelector('b').textContent = on ? '✅' : '⬜'; v[t.dataset.a] = on; check(); });
    box().querySelectorAll('[data-c],[data-t]').forEach(i => i.oninput = () => { v[i.dataset.c || i.dataset.t] = i.value; check(); });
    // Jan 2026-12-17: errors were small text under the button and got missed → big red banner + scroll
    const fail = t => {
      const m = $('#kz-m');
      m.innerHTML = `<div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:#c0392b;color:#fff;font-weight:700;font-size:15px;line-height:1.35">⚠️ Neuloženo: ${esc(t)}</div>`;
      m.scrollIntoView({behavior: 'smooth', block: 'center'});
    };
    $('#kz-go').onclick = async () => {
      const prazdne = k.pole.filter(p => p.t !== 'ano' && String(v[p.k] ?? '').trim() === '');
      if (prazdne.length) {
        prazdne.forEach(p => { const i = box().querySelector(`[data-c="${p.k}"],[data-t="${p.k}"]`); if (i) { i.style.background = '#fde2e0'; i.style.borderColor = '#c0392b'; i.style.borderWidth = '2px'; } });
        const i0 = box().querySelector(`[data-c="${prazdne[0].k}"],[data-t="${prazdne[0].k}"]`);
        fail('vyplň ' + prazdne.map(p => p.n).join(', ') + '.');
        if (i0) { i0.scrollIntoView({behavior: 'smooth', block: 'center'}); i0.focus(); }
        return;
      }
      if (check() && !$('#kz-n').value.trim()) {
        $('#kz-nap').hidden = false;
        fail('hodnota je mimo normu — napiš do červeného políčka, co jsi udělal(a) (náprava).');
        $('#kz-n').style.borderColor = '#c0392b'; $('#kz-n').focus();
        return;
      }
      const b = $('#kz-go'); b.disabled = true; b.textContent = 'Zapisuju…';
      k.pole.forEach(p => { if (p.t === 'ano' && v[p.k] === undefined) v[p.k] = false; });
      try {
        const r = await api('kontrola', {kontrola: k.id, hodnoty: v, pozn: $('#kz-p').value, napraveno: $('#kz-n').value, fotky: ph.list});
        box().innerHTML = css + `<div class="card"><div class="h">${r.v_norme ? '✅ Zapsáno' : '⚠️ Zapsáno — mimo normu'}</div><div class="s">${r.v_norme ? 'Díky!' : 'Kvalita a Honza dostali upozornění: ' + esc(r.mimo.join('; '))}</div></div>
          <button class="big b-h" onclick="go('kontroly')">✅ Další kontrola</button><button class="big b-l" onclick="go('domu')">← Domů</button>`;
        prep();
      } catch (e) { b.disabled = false; b.textContent = 'Zapsat'; fail(e.message || String(e)); if (/nápravu/.test(e.message)) { $('#kz-nap').hidden = false; $('#kz-n').focus(); } }
    };
  }

  // ── ↩️ complaints ──
  const RST = {nova: '🆕 nová', resi_se: '🔧 řeší se', ceka_zbozi: '📦 čeká na zboží', uznana: '✅ uznaná', zamitnuta: '❌ zamítnutá', vyrizena: '🏁 vyřízená'};
  const ZDROJ = {email: '✉️ e-mail', telefon: '📞 telefon', osobne: '🧑 osobně', balik: '📦 vrácený balík', chat: '💬 chat', web: '🌐 formulář na e-shopu'};
  const lhutaTag = r => r.zbyva_dni == null || ['vyrizena', 'zamitnuta', 'uznana'].includes(r.stav) ? ''
    : `<span class="pill" style="background:${r.zbyva_dni <= 5 ? '#fff5f7' : '#f1e6da'};color:${r.zbyva_dni <= 5 ? '#da1668' : '#5c381f'}">⏰ ${r.zbyva_dni} dní</span>`;
  async function drawReklamace(id) {
    if (id) return drawRekl(id);
    title('↩️ Reklamace'); wait();
    let L; try { L = await api('reklamace'); } catch (e) { return err(e); }
    box().innerHTML = css + extra + `<button class="big b-h" onclick="go('reklamace-nova')">↩️ Nová reklamace</button>`
      + (L.map(r => `<div class="card click" data-r="${esc(r.id)}" style="border-left:4px solid ${r.rozbor.kvalita_riziko ? '#da1668' : ['vyrizena', 'zamitnuta', 'uznana'].includes(r.stav) ? '#6fa044' : '#f7ab31'}">
        <div class="h">${esc(r.id)} ${r.rozbor.kvalita_riziko ? '⚠️' : ''} <span class="s" style="font-weight:400">· ${esc(r.stav_nazev)} · ${r.shop.toUpperCase()}${r.objednavka ? ' ' + esc(r.objednavka) : ''}${r.firma ? ' · ' + esc(r.firma) : ''}</span> ${lhutaTag(r)}</div>
        <div class="s">${esc((r.rozbor.shrnuti || r.text).slice(0, 160))}</div></div>`).join('') || '<div class="card"><div class="s">Žádné reklamace 👍</div></div>');
    box().querySelectorAll('[data-r]').forEach(c => c.onclick = () => go('reklamace/' + c.dataset.r));
  }
  async function drawReklNova() {
    title('↩️ Nová reklamace');
    const ph = A.photoPicker('rk-f');
    box().innerHTML = css + extra + `<div class="card"><div class="lab">Odkud</div>${A.chips('rk-s', {cz: '🇨🇿 e-shop CZ', sk: '🇸🇰 e-shop SK', b2b: '🏢 firma (B2B)'}, 'cz')}
      <div id="rk-o"><div class="lab">Číslo objednávky</div><input class="num" id="rk-c" inputmode="numeric" placeholder="např. 2026001234" autocomplete="off"></div>
      <div id="rk-b" hidden><div class="lab">Firma / zakázka</div><input class="num" id="rk-fi" placeholder="název firmy" autocomplete="off" style="font-size:17px"></div>
      <div class="lab">Jak přišla</div>${A.chips('rk-z', ZDROJ, 'email')}
      <div class="lab">Co zákazník píše (klidně vlož celý e-mail)</div><textarea id="rk-t" rows="6" placeholder="Vložte text e-mailu nebo popište, co se stalo…"></textarea>
      <div class="lab">Fotky (vada, obal se šarží a DMT, balík)</div>${ph.html}
      <button class="big b-h" id="rk-go" style="margin-top:10px">🤖 Uložit a nechat asistenta rozebrat</button><div id="rk-m"></div>
      <div class="s" style="margin-top:8px">Asistent dohledá objednávku, šarže a podobné reklamace a navrhne řešení + odpověď. Zákazníkovi nic sám neposílá.</div></div>`;
    ph.bind();
    box().querySelectorAll('input[name=rk-s]').forEach(i => i.onchange = () => { const b = i.value === 'b2b'; $('#rk-o').hidden = b; $('#rk-b').hidden = !b; });
    $('#rk-go').onclick = async () => {
      const b = $('#rk-go'); b.disabled = true; b.textContent = '🤖 Asistent rozebírá… (do minuty)';
      const s = document.querySelector('input[name=rk-s]:checked').value;
      try {
        const r = await api('reklamace', {shop: s === 'sk' ? 'sk' : 'cz', objednavka: s === 'b2b' ? '' : $('#rk-c').value, firma: s === 'b2b' ? $('#rk-fi').value : '',
          zdroj: document.querySelector('input[name=rk-z]:checked').value, text: $('#rk-t').value, fotky: ph.list});
        prep(); go('reklamace/' + r.id);
      } catch (e) { b.disabled = false; b.textContent = '🤖 Uložit a nechat asistenta rozebrat'; say($('#rk-m'), e.message, true); }
    };
  }
  async function drawRekl(id) {
    title('↩️ ' + id); wait();
    let r; try { r = await api('reklamace?id=' + encodeURIComponent(id)); } catch (e) { return err(e); }
    const rb = r.rozbor || {}, o = r.obj || {}, z = o._zakaznik;
    const li = a => (a || []).length ? '<ul style="margin:4px 0 0 18px;padding:0">' + a.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : '<div class="s">—</div>';
    box().innerHTML = css + extra + `<div class="card"><div class="h">${esc(r.id)} · ${esc(r.stav_nazev)} ${lhutaTag(r)}</div>
        <div class="s">${r.shop.toUpperCase()}${r.objednavka ? ' · obj. ' + esc(r.objednavka) : ''}${r.firma ? ' · ' + esc(r.firma) : ''} · ${esc(ZDROJ[r.zdroj] || r.zdroj)} · přijato ${fmtD(r.cas)} (${esc(r.kdo)}) · vyřídit do ${fmtD(r.lhuta)}</div>
        ${z ? `<div class="s" style="margin-top:4px">👤 ${esc(z.jmeno)} · ${esc(z.email)} · ${esc(z.telefon)}</div>` : ''}
        <div style="margin:8px 0;white-space:pre-wrap">${esc(r.text)}</div>${r.fotky.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${r.fotky.map(img).join('')}</div>` : ''}
        ${o.polozky ? `<div class="lab">Objednávka ${esc(o.cislo || '')} · ${fmtD(o.vytvorena)} · ${esc(o.stav || '')} · ${esc(o.doprava || '')}</div>${li(o.polozky.map(i => `${i.ks}× ${i.nazev}${i.varianta ? ' ' + i.varianta : ''} (${i.kod})`))}`
          : o.nenalezena ? '<div class="s" style="color:#da1668">Objednávku s tímto číslem jsem v e-shopu nenašel.</div>' : ''}</div>
      ${rb.chyba ? `<div class="card"><div class="s">${esc(rb.chyba)}</div></div>` : rb.shrnuti ? `<div class="card" style="border-left:4px solid ${rb.kvalita_riziko ? '#da1668' : '#83502e'}">
        <div class="h">🤖 Rozbor asistenta${rb.kvalita_riziko ? ' — ⚠️ KVALITA' : ''}</div><div style="margin:6px 0">${esc(rb.shrnuti)}</div>
        <div class="s"><b>Vada:</b> ${esc(rb.typ_vady)} · <b>${esc(rb.opravnenost)}</b> — ${esc(rb.opravnenost_proc)}</div>
        <div class="lab">Doporučené řešení</div><div>${esc(rb.doporucene_reseni)}</div>
        <div class="lab">Kroky pro tým</div>${li(rb.kroky)}
        ${(rb.chybi_doplnit || []).length ? `<div class="lab">Chybí / doplnit</div>${li(rb.chybi_doplnit)}` : ''}
        ${(rb.podobne || []).length ? `<div class="lab" style="color:#da1668">Podobné reklamace (90 dní)</div>${li(rb.podobne.map(p => `${p.id} ${fmtD(p.kdy)} · shoda ${p.shoda} · ${p.text}`))}` : ''}
        ${(rb.sarze_z_predavek || []).length ? `<div class="lab">Šarže z předávek</div>${li(rb.sarze_z_predavek.slice(0, 6).map(s => `${s.kod} · LOT ${s.sarze || '—'} · DMT ${s.dmt || '—'} · ${fmtD(s.kdy)}`))}` : ''}
        <div class="s" style="margin-top:6px">rozbor ${fmtD(rb.cas)} ${String(rb.cas || '').slice(11, 16)}</div></div>` : ''}
      ${r.muze_upravit ? `<div class="card"><div class="h">✉️ Odpověď zákazníkovi (koncept — pošli sám)</div><textarea id="rd-o" rows="9">${esc(r.odpoved || rb.odpoved_zakaznikovi || '')}</textarea>
        <div class="row2"><button class="big b-l" id="rd-cp">📋 Kopírovat</button>${z && z.email ? `<button class="big b-l" id="rd-ml">✉️ Otevřít v e-mailu</button>` : ''}</div>
        <div class="lab">Stav</div>${A.chips('rd-s', RST, r.stav)}
        <div class="lab">Řešení / důvod zamítnutí</div><textarea id="rd-r" rows="2" placeholder="např. posíláme nový balíček, vráceno 189 Kč…">${esc(r.reseni)}</textarea>
        <button class="big b-h" id="rd-go">💾 Uložit</button><div id="rd-m"></div></div>` : ''}
      <div class="card"><div class="h">📦 Doplnit fotky / poznámku</div><div class="s">Např. vrácený balík přišel — vyfoť obsah a šarži.</div><div id="rd-ph"></div>
        <textarea id="rd-n" rows="2" placeholder="poznámka"></textarea><button class="big b-l" id="rd-add">➕ Přidat</button><div id="rd-am"></div></div>
      <div class="card"><div class="h">Historie</div>${r.historie.map(h => `<div class="s">${fmtD(h.cas)} ${h.cas.slice(11, 16)} · ${esc(h.kdo)} — ${esc(h.co)}</div>`).join('')}</div>
      <div class="row2"><button class="big b-l" id="rd-ai">🤖 Rozebrat znovu</button><button class="big b-l" onclick="go('reklamace')">← Reklamace</button></div>`;
    const ph = A.photoPicker('rd-f'); $('#rd-ph').innerHTML = ph.html; ph.bind();
    if ($('#rd-cp')) $('#rd-cp').onclick = async () => { try { await navigator.clipboard.writeText($('#rd-o').value); $('#rd-cp').textContent = '✅ Zkopírováno'; } catch (e) { $('#rd-o').select(); document.execCommand('copy'); } };
    if ($('#rd-ml')) $('#rd-ml').onclick = () => { location.href = 'mailto:' + encodeURIComponent(z.email) + '?subject=' + encodeURIComponent((r.shop === 'sk' ? 'Reklamácia' : 'Reklamace') + (r.objednavka ? ' objednávky ' + r.objednavka : '')) + '&body=' + encodeURIComponent($('#rd-o').value); };
    if ($('#rd-go')) $('#rd-go').onclick = async () => {
      const b = $('#rd-go'); b.disabled = true;
      try { await api('reklamace/' + r.id, {stav: document.querySelector('input[name=rd-s]:checked').value, reseni: $('#rd-r').value, odpoved: $('#rd-o').value}); prep(); drawRekl(r.id); }
      catch (e) { b.disabled = false; say($('#rd-m'), e.message, true); }
    };
    $('#rd-add').onclick = async () => {
      if (!ph.list.length && !$('#rd-n').value.trim()) return say($('#rd-am'), 'Přidej fotku nebo poznámku.', true);
      const b = $('#rd-add'); b.disabled = true;
      try { await api('reklamace/' + r.id, {fotky: ph.list, poznamka: $('#rd-n').value}); drawRekl(r.id); } catch (e) { b.disabled = false; say($('#rd-am'), e.message, true); }
    };
    $('#rd-ai').onclick = async () => {
      const b = $('#rd-ai'); b.disabled = true; b.textContent = '🤖 Rozebírám…';
      try { await api('reklamace/' + r.id + '/rozbor', {}); drawRekl(r.id); } catch (e) { b.disabled = false; b.textContent = '🤖 Rozebrat znovu'; alert(e.message); }
    };
  }

  // ── 🎥 how-to guides ──
  async function drawNavody() {
    title('🎥 Návody'); wait();
    let L; try { L = await api('navody'); } catch (e) { return err(e); }
    box().innerHTML = css + extra + `<input id="nv-q" class="find" type="search" placeholder="Hledej návod (produkt, kód)…" style="margin:6px 0"><div id="nv-l"></div>
      ${PL && PL.navody_upravuje ? `<div class="card"><div class="h">➕ Nový návod</div><div class="s">Kód produktu / dárku (např. 3061) nebo vlastní (např. stul-3, kompletace-kazetka).</div>
        <input class="num" id="nv-k" autocomplete="off" style="font-size:17px"><button class="big b-h" id="nv-n" style="margin-top:8px">Vytvořit</button></div>` : ''}`;
    const draw = q => { q = (q || '').toLowerCase();
      $('#nv-l').innerHTML = L.filter(n => nwHledej(q, n.kod, n.nazev)).map(n => `<div class="card click" data-n="${esc(n.kod)}"><div class="h">${esc(n.nazev)}</div><div class="s">${esc(n.kod)} · ${n.kroku} kroků · ${fmtD(n.upraveno)}</div></div>`).join('')
        || '<div class="card"><div class="s">Zatím žádné návody.</div></div>';
      $('#nv-l').querySelectorAll('[data-n]').forEach(c => c.onclick = () => go('navod/' + encodeURIComponent(c.dataset.n))); };
    $('#nv-q').oninput = e => draw(e.target.value); draw('');
    if ($('#nv-n')) $('#nv-n').onclick = () => { const k = $('#nv-k').value.trim(); if (k) go('navod-upravit/' + encodeURIComponent(k)); };
  }
  async function drawNavod(kod) {
    kod = decodeURIComponent(kod || ''); if (!kod) return drawNavody();
    title('🎥 Návod'); wait();
    if (!PL) await prep();
    let n; try { n = await api('navod/' + encodeURIComponent(kod)); } catch (e) { return err(e); }
    // gift: standard procedure from our data (postupy_darku.py) — default until a leader writes the guide with photos
    const pinfo = n.postup ? `<div class="s">⏱ ${n.postup.ks_h ? String(n.postup.ks_h).replace('.', ',') + ' ks/h' : '—'}${n.postup.ks_h_zdroj ? ' (' + esc(n.postup.ks_h_zdroj) + ')' : ''}`
      + (n.postup.mereni ? ` · 📏 naměřeno ${String(n.postup.mereni.ks_h).replace('.', ',')} ks/h` : '') + `</div>`
      + (n.postup.overit || []).map(o => `<div class="s" style="color:#da1668">⚠️ OVĚŘIT: ${esc(o)}</div>`).join('') : '';
    const plink = n.postup ? `<button class="big b-l" onclick="open('postupy-darku.html?kod=${encodeURIComponent(kod)}','_blank')">📋 Všechny postupy dárků</button>` : '';
    if (n.novy && n.vychozi && n.vychozi.length) {
      box().innerHTML = css + extra + `<div class="card"><div class="h">${esc(n.nazev || kod)}</div><div class="s">${esc(kod)} · 📋 standardní postup z dat (bez fotek)</div>${pinfo}
        ${n.vychozi.map((k, i) => `<div class="krok"><div class="c">${i + 1}</div><div style="flex:1;font-size:17px">${esc(k.text)}</div></div>`).join('')}</div>
        ${PL && PL.navody_upravuje ? `<div class="row2"><button class="big b-h" onclick="go('navod-upravit/${encodeURIComponent(kod)}')">✏️ Doplnit fotky / upravit</button><button class="big b-l" id="nv-qr">🖨 QR na stůl</button></div>` : ''}${plink}`;
      if ($('#nv-qr')) $('#nv-qr').onclick = () => open('navod-qr.html?kod=' + encodeURIComponent(kod));
      return;
    }
    if (n.novy) {
      box().innerHTML = css + `<div class="card"><div class="h">${esc(n.nazev || kod)}</div><div class="s">K tomuhle zatím návod není.</div></div>`
        + (PL && PL.navody_upravuje ? `<button class="big b-h" onclick="go('navod-upravit/${encodeURIComponent(kod)}')">✏️ Napsat návod</button>` : '<div class="s" style="margin:8px">Zeptej se vedoucí.</div>');
      return;
    }
    box().innerHTML = css + extra + `<div class="card"><div class="h">${esc(n.nazev)}</div><div class="s">${esc(n.kod)} · upravil(a) ${esc(n.autor)} ${fmtD(n.upraveno)}</div>${pinfo}
      ${n.zmena ? '<div class="s" style="color:#da1668;font-weight:700">🔄 Složení dárku se od uložení návodu změnilo — zkontroluj kroky (vedoucí: ✏️ Upravit).</div>' : ''}
      ${n.kroky.map((k, i) => `<div class="krok"><div class="c">${i + 1}</div><div style="flex:1">${k.text ? `<div style="font-size:17px;margin-bottom:6px">${esc(k.text)}</div>` : ''}${k.foto ? `<img src="/api/appka/foto/${esc(k.foto)}" style="width:100%;border-radius:12px">` : ''}</div></div>`).join('')}</div>
      ${PL && PL.navody_upravuje ? `<div class="row2"><button class="big b-l" onclick="go('navod-upravit/${encodeURIComponent(n.kod)}')">✏️ Upravit</button><button class="big b-l" id="nv-qr">🖨 QR na stůl</button></div>` : ''}${plink}`;
    if ($('#nv-qr')) $('#nv-qr').onclick = () => open('navod-qr.html?kod=' + encodeURIComponent(n.kod));
  }
  async function drawNavodUpravit(kod) {
    kod = decodeURIComponent(kod || ''); if (!kod) return go('navody');   // no code -> list of guides, not a 400
    title('✏️ Návod'); wait();
    let n; try { n = await api('navod/' + encodeURIComponent(kod)); } catch (e) { return err(e); }
    // a gift without a guide starts from its standard procedure (postupy_darku.py) — the leader adds photos / fixes OVĚŘIT
    const K = n.kroky.length ? n.kroky.map(k => ({...k})) : (n.vychozi && n.vychozi.length ? n.vychozi.map(k => ({...k})) : [{text: '', foto: ''}]);
    const draw = () => {
      box().innerHTML = css + extra + `<div class="card"><div class="lab">Název</div><input class="num" id="ne-n" value="${esc(n.nazev || '')}" style="font-size:17px"><div class="s">kód ${esc(kod)}</div>
        ${K.map((k, i) => `<div class="krok"><div class="c">${i + 1}</div><div style="flex:1"><textarea data-i="${i}" rows="2" placeholder="Co udělat (krátce)">${esc(k.text)}</textarea>
          ${k.foto ? `<img src="${k.foto.startsWith('data:') ? k.foto : '/api/appka/foto/' + esc(k.foto)}" style="width:100%;border-radius:10px">` : ''}
          <div class="row2"><label class="big b-l" style="text-align:center;cursor:pointer;margin:4px 0">📷 ${k.foto ? 'Jiná fotka' : 'Fotka'}<input type="file" accept="image/*" capture="environment" data-f="${i}" hidden></label>
          <button class="big b-l" data-x="${i}" style="margin:4px 0">🗑 Krok</button></div></div></div>`).join('')}
        <button class="big b-l" id="ne-add">➕ Další krok</button><button class="big b-h" id="ne-go">💾 Uložit návod</button><div id="ne-m"></div></div>`;
      box().querySelectorAll('textarea[data-i]').forEach(t => t.oninput = () => { K[+t.dataset.i].text = t.value; });
      box().querySelectorAll('[data-f]').forEach(f => f.onchange = async e => { if (e.target.files[0]) { K[+f.dataset.f].foto = await A.shrink(e.target.files[0]); draw(); } });
      box().querySelectorAll('[data-x]').forEach(b => b.onclick = () => { K.splice(+b.dataset.x, 1); if (!K.length) K.push({text: '', foto: ''}); draw(); });
      $('#ne-n').oninput = e => { n.nazev = e.target.value; };
      $('#ne-add').onclick = () => { K.push({text: '', foto: ''}); draw(); };
      $('#ne-go').onclick = async () => {
        const b = $('#ne-go'); b.disabled = true; b.textContent = 'Ukládám…';
        try { await api('navod/' + encodeURIComponent(kod), {nazev: n.nazev, kroky: K}); go('navod/' + encodeURIComponent(kod)); }
        catch (e) { b.disabled = false; b.textContent = '💾 Uložit návod'; say($('#ne-m'), e.message, true); }
      };
    };
    draw();
  }

  // ── 🪪 business card ──
  const VF = {firma: 'Firma', ico: 'IČO', jmeno: 'Jméno', funkce: 'Funkce', email: 'E-mail', telefon: 'Telefon', web: 'Web', adresa: 'Adresa'};
  function drawVizitka() {
    title('🪪 Vizitka');
    box().innerHTML = css + extra + `<div class="card"><div class="h">Vyfoť vizitku</div><div class="s">Přečtu ji, ověřím firmu v ARES a v našem registru partnerů. Firma se zapíše do registru s tebou jako obchodníkem, kontakt na člověka zůstane jen na našem serveru.</div>
      <label class="big b-h" style="display:block;text-align:center;cursor:pointer;margin-top:10px">📷 Vyfotit vizitku<input id="vz-f" type="file" accept="image/*" capture="environment" hidden></label><div id="vz-m"></div></div>
      <button class="big b-l" onclick="go('kontakty')">📇 Moje kontakty z vizitek</button>`;
    $('#vz-f').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      say($('#vz-m'), '🤖 Čtu vizitku…');
      let foto, j; try { foto = await A.shrink(f); j = await api('vizitka', {foto}); } catch (x) { return say($('#vz-m'), x.message, true); }
      const reg = j.registr || {};
      box().innerHTML = css + extra + `<div class="card"><div class="h">Zkontroluj a ulož</div>
        ${j.ares ? `<div class="s" style="color:#4a7c2f">✅ ARES: ${esc(j.firma_ares)} · IČO ${esc(j.ico)}</div>` : '<div class="s">ARES: firmu jsem jednoznačně nenašel — zkontroluj název / IČO.</div>'}
        <div class="s" style="margin:4px 0;color:${reg.v_registru ? '#5c381f' : '#4a7c2f'}">${reg.v_registru ? `📋 Už je v registru: ${esc(reg.nazev)}${reg.rep ? ' · obchodník ' + esc(reg.rep) : ' · bez obchodníka → budeš to ty'}` : '🆕 V registru zatím není → založím ji'}</div>
        ${Object.entries(VF).map(([k, n]) => `<div class="lab">${n}</div><input class="num" data-v="${k}" value="${esc(k === 'firma' ? (j.firma_ares || j.firma) : k === 'adresa' ? (j.adresa_ares || j.adresa) : j[k])}" style="font-size:17px">`).join('')}
        <button class="big b-h" id="vz-go" style="margin-top:10px">💾 Uložit</button><div id="vz-m2"></div></div><button class="big b-l" onclick="go('vizitka')">↩ Znovu vyfotit</button>`;
      $('#vz-go').onclick = async () => {
        const d = {}; box().querySelectorAll('[data-v]').forEach(i => d[i.dataset.v] = i.value);
        const b = $('#vz-go'); b.disabled = true;
        try { const r = await api('vizitka/ulozit', d);
          box().innerHTML = css + `<div class="card"><div class="h">✅ Uloženo</div><div class="s">${esc(d.firma)} — ${esc(r.zapsano)} · obchodník ${esc(r.rep)}</div></div>
            <button class="big b-h" onclick="go('vizitka')">🪪 Další vizitka</button><button class="big b-l" onclick="openPage('partneri.html?q=${encodeURIComponent(d.ico || d.firma)}')">📋 Registr partnerů</button>`;
        } catch (x) { b.disabled = false; say($('#vz-m2'), x.message, true); }
      };
    };
  }
  async function drawKontakty() {
    title('📇 Kontakty z vizitek'); wait();
    let L; try { L = await api('kontakty'); } catch (e) { return err(e); }
    box().innerHTML = css + `<input id="kk-q" class="find" type="search" placeholder="Hledej firmu / jméno…" style="margin:6px 0"><div id="kk-l"></div>`;
    const draw = q => { q = (q || '').toLowerCase();
      $('#kk-l').innerHTML = L.filter(k => nwHledej(q, k.firma, k.jmeno)).map(k => `<div class="card"><div class="h">${esc(k.jmeno || '—')} <span class="s" style="font-weight:400">· ${esc(k.funkce)}</span></div>
        <div class="s">🏢 ${esc(k.firma)}${k.ico ? ' · IČO ' + esc(k.ico) : ''}</div>
        <div class="s">${k.email ? `<a href="mailto:${esc(k.email)}">${esc(k.email)}</a>` : ''} ${k.telefon ? ` · <a href="tel:${esc(k.telefon.replace(/\s/g, ''))}">${esc(k.telefon)}</a>` : ''}</div>
        <div class="s">${esc(k.kdo)} · ${fmtD(k.cas)}</div></div>`).join('') || '<div class="card"><div class="s">Zatím nic.</div></div>'; };
    $('#kk-q').oninput = e => draw(e.target.value); draw('');
  }

  // ── 📺 workshop screen + 🚀 launch (Jan) ──
  const MI = {BALIRNA: '🥜 Balírna', DARKOVNA: '🎁 Dárkovna', EXPEDICNI: '🗄 Expediční sklad', EXPEDICE: '🚚 Expedice'};
  function drawTv() {
    title('📺 Obrazovka dílny');
    box().innerHTML = css + `<div class="card"><div class="h">Otevři na televizi / tabletu v dílně</div><div class="s">Na zařízení se jednou přihlas, otevři odkaz a dej celou obrazovku. Obnovuje se samo každou minutu.</div></div>`
      + Object.entries(MI).map(([k, n]) => `<button class="big b-l" onclick="openPage('dilna-tv.html?misto=${k}')">${n}</button>`).join('');
  }
  async function drawPlus() {
    title('🚀 Nové funkce'); await prep();
    if (!PL.spusteno) return err('Jen Honza.');
    const D = {kontroly: 'Teplota skladu a balírny, deratizace, úklid, CCP 1/2, sanitace — podle HACCP plánu a SAN-01. Po 14:00 hlídá, co chybí.',
      reklamace: 'Zápis reklamace + asistent (objednávka, šarže, podobné reklamace, návrh řešení a odpovědi). Lhůta 30 dní.',
      tv: 'Velká obrazovka pro dílnu: termíny zakázek, bedny k převzetí, problémy, kontroly.',
      navody: 'Návody s fotkami po krocích, QR na stůl. Vidí i brigádníci.', vizitka: 'Obchodníci: vizitka fotkou → registr partnerů + kontakt.'};
    box().innerHTML = css + extra + `<div class="card"><div class="s">Do spuštění vidíš tyhle funkce jen ty (a upozornění chodí jen tobě). Spuštěním je uvidí role, pro které jsou.</div></div>`
      + Object.entries(PL.funkce || {}).map(([k, n]) => `<div class="card"><div class="h">${esc(n)} ${PL.spusteno[k] ? '<span class="pill" style="background:#eef6e6;color:#4a7c2f">ŽIVĚ</span>' : '<span class="pill" style="background:#f1e6da;color:#5c381f">schované</span>'}</div>
        <div class="s">${esc(D[k] || '')}</div><button class="big ${PL.spusteno[k] ? 'b-l' : 'b-h'}" data-f="${k}" data-z="${PL.spusteno[k] ? 0 : 1}">${PL.spusteno[k] ? '⏸ Schovat' : '🚀 Spustit pro všechny'}</button></div>`).join('');
    box().querySelectorAll('[data-f]').forEach(b => b.onclick = async () => {
      if (b.dataset.z === '1' && !confirm('Spustit „' + PL.funkce[b.dataset.f] + '“ pro všechny?')) return;
      b.disabled = true; try { await api('plus', {funkce: b.dataset.f, zapnuto: b.dataset.z === '1'}); drawPlus(); } catch (e) { b.disabled = false; alert(e.message); }
    });
  }

  // sklad-appka.js (documents-e5): inventura / odpis / dochází obal — tiles only for Jan until NW_SKLAD_APPKA_VSEM
  // Jan 2026-12-03: the skladník tries it out in December (trial data) -> role sklad sees it too
  const sk = () => !!(A.routes && A.routes.inventura) && (A.role() === 'admin' || A.role() === 'sklad' || window.NW_SKLAD_APPKA_VSEM === true);

  A.add({
    prep,
    routes: {kontroly: drawKontroly, kontrola: id => drawKontrola(id), reklamace: id => drawReklamace(id), 'reklamace-nova': drawReklNova,
      navody: drawNavody, navod: kod => drawNavod(kod), 'navod-upravit': kod => drawNavodUpravit(kod), vizitka: drawVizitka, kontakty: drawKontakty,
      tv: drawTv, plus: drawPlus},
    more(it) {
      const p = PL || {};
      return (p.kontroly ? it('kontroly', '✅', 'Kontroly (HACCP)', 'teplota, úklid, alergeny, etikety — zápis s časem') : '')
        + (p.reklamace ? it('reklamace', '↩️', 'Reklamace', 'zápis + asistent navrhne řešení a odpověď') : '')
        + (p.navody ? it('navody', '🎥', 'Návody', 'jak se co balí — po krocích s fotkami') : '')
        + (p.tv ? it('tv', '📺', 'Obrazovka dílny', 'televize / tablet v dílně') : '')
        + (p.vizitka ? it('vizitka', '🪪', 'Vizitka fotkou', 'firma do registru, kontakt k ní') : '')
        + (sk() ? it('inventura', '📋', 'Inventura', 'počítání skladu — kód, kusy, šarže, DMT') + it('odpis', '💔', 'Odpis', 'rozbité, vadné, prošlé — fotka + důvod')
          + it('dochazi', '📦', 'Dochází obal', 'jedním ťuknutím skladníkovi') : '')
        + (p.spusteno ? it('plus', '🚀', 'Nové funkce — spuštění', 'co je schované, co živě') : '');
    },
    home(b) {
      const p = PL || {};
      // Jan 2026-12-15: today's daily checks as a task card on top of the tiles (orange until all done)
      const kd = p.kontroly && p.kontroly_dnes && p.kontroly_dnes.length ? p.kontroly_dnes : null;
      const kdHotovo = kd && kd.every(x => x.hotovo);
      const karta = kd ? `<div class="card" style="order:-1;flex:1 1 100%;margin:0;border-left:5px solid ${kdHotovo ? '#6fa044' : '#f7ab31'}">
          <div class="h">${kdHotovo ? '✅ Dnešní kontroly hotové' : '📋 Dnešní úkol — kontroly'}</div>
          ${kd.map(x => `<button class="big ${x.hotovo ? 'b-l' : 'b-h'}" style="margin:6px 0 0" onclick="go('kontrola/${esc(x.id)}')">${x.hotovo ? '✅' : '⏳'} ${esc(x.nazev)}</button>`).join('')}</div>` : '';
      return karta + (p.kontroly && !kd ? b('kontroly', '✅ Kontroly', p.kontroly_chybi) : '') + (p.reklamace && p.rekl_vse ? b('reklamace', '↩️ Reklamace', p.reklamace_otevrene) : '')
        + (sk() ? b('dochazi', '📦 Dochází obal') : '')
        // Jan 2026-12-01: tiles for Objednávky u dodavatelů + Chybí do objednávek (pages open inside the app); number = needs attention
        + (NK ? b('s/nakup.html', '📋 Objednávky u dodavatelů', (NK.planovane || 0) + (NK.po_terminu || 0)) : '')
        + (NK && NK.chybi ? b('s/chybi.html', '❗ Chybí do objednávek', NK.chybi.ceka) : '');
    },
  });
  prep();
})();
