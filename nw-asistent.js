// nw-asistent.js — search + AI assistant on every internal tools page (Jan 2026-11-29: „všude vyhledávače, AI našeptávač“).
// One widget for all pages: floating 🐿️ button (bottom right), shortcut Ctrl/⌘+K or "/", and an inline bar wherever a page
// has <div data-nw-asistent></div> (Wolf board, sklad, objednávky…). Typing = instant search of the tools the role may open
// (stranky-data.js + roles from /api/asistent/stav); Enter = the AI assistant (nw_asistent.py) with the current page as context.
// Server only (nastroje.*) — on GitHub Pages and inside the app iframe it stays hidden (the app shell has its own copy).
(function () {
  if (window.NWAsistent) return;
  const ON = /^https?:$/.test(location.protocol) && !/github\.io$/.test(location.hostname)
    && !['localhost', '127.0.0.1'].includes(location.hostname);
  const PAGE = (location.pathname.replace(/^\//, '') || 'index.html');
  const IN_FRAME = window.top !== window;
  // A tool page that ended up on its own in the installed app (session expiry → login → next=page, a link, a notification)
  // has no menu and no way back (Jan 2026-12-04) → put it back inside the app shell, same page, same #.
  const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (ON && STANDALONE && !IN_FRAME && PAGE !== 'aplikace.html' && /\.html$/.test(PAGE)) {
    location.replace(PAGE === 'index.html' ? '/aplikace.html'
      : '/aplikace.html#/s/' + PAGE + location.search + location.hash);
    return;
  }
  // 📟 hardware scanner anywhere (nw-scan.js), also on the home page; the app loads it itself
  if (ON && !IN_FRAME && !window.NWScan && !document.querySelector('script[src*="nw-scan.js"]')) {
    const sc = document.createElement('script'); sc.src = '/nw-scan.js'; sc.defer = true; document.head.appendChild(sc);
  }
  if (!ON || IN_FRAME || PAGE === 'index.html') return;   // home page has the big assistant already

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let STRANKY = window.NW_STRANKY || null, ALLOWED = null, HIST = [], BUSY = false, PANEL = null;
  const open = u => (window.NWAsistentOpenLink ? window.NWAsistentOpenLink(u) : (location.href = u));

  const css = `
  .nwa-fab{position:fixed;right:16px;bottom:16px;z-index:99990;border:none;border-radius:28px;padding:12px 16px;background:linear-gradient(135deg,#5c381f,#83502e);
    color:#fff;font:800 14px 'Exo 2','Source Sans 3',Arial,sans-serif;box-shadow:0 6px 18px rgba(92,56,31,.35);cursor:pointer;display:flex;gap:6px;align-items:center}
  .nwa-fab small{opacity:.6;font-weight:600}
  .nwa-bar{display:flex;gap:8px;align-items:center;background:#fff;border:2px solid #c8976a;border-radius:12px;padding:8px 12px;cursor:text;
    font:600 15px 'Source Sans 3',Arial,sans-serif;color:#a07850;margin:10px 0}
  .nwa-bar:hover{border-color:#83502e}
  .nwa-ov{position:fixed;inset:0;background:rgba(40,24,12,.35);z-index:99991;display:flex;justify-content:center;align-items:flex-start;padding:7vh 12px 12px}
  .nwa-box{width:min(720px,100%);max-height:84vh;display:flex;flex-direction:column;background:#fff;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.3);overflow:hidden;
    font-family:'Source Sans 3',Arial,sans-serif;color:#1a0f06}
  .nwa-in{display:flex;gap:8px;padding:14px;border-bottom:1px solid #efe5da;align-items:center}
  .nwa-in input{flex:1;border:2px solid #c8976a;border-radius:10px;padding:11px 13px;font-size:17px;font-family:inherit;outline:none}
  .nwa-in input:focus{border-color:#83502e}
  .nwa-in button{border:none;border-radius:10px;padding:11px 14px;background:#83502e;color:#fff;font:800 14px 'Exo 2',Arial,sans-serif;cursor:pointer}
  .nwa-in button.x{background:#f1e6da;color:#5c381f}
  .nwa-body{overflow:auto;padding:6px 14px 14px}
  .nwa-sec{font-size:11px;font-weight:800;color:#a07850;letter-spacing:1px;text-transform:uppercase;margin:10px 0 4px}
  .nwa-hit{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:9px;cursor:pointer;text-decoration:none;color:inherit}
  .nwa-hit:hover,.nwa-hit.sel{background:#f1e6da}
  .nwa-hit .i{font-size:20px;width:26px;text-align:center}.nwa-hit b{display:block;font-size:14.5px;color:#5c381f}.nwa-hit span{font-size:12px;color:#8a6a4a}
  .nwa-q{margin-top:12px;font-weight:700;color:#5c381f}
  .nwa-a{background:#fdfaf7;border:1px solid #efe5da;border-radius:10px;padding:10px 12px;margin-top:6px;font-size:14.5px;line-height:1.45}
  .nwa-a p{margin:4px 0}.nwa-a ul{margin:4px 0 4px 18px}.nwa-a table{border-collapse:collapse;margin:6px 0;font-size:13px}.nwa-a td,.nwa-a th{border:1px solid #e6d8c8;padding:3px 7px}
  .nwa-a.err{background:#fdf0f0;color:#b91c1c}.nwa-a.wait{color:#a07850}
  .nwa-akce{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .nwa-akce a{background:#f7ab31;color:#5c381f;text-decoration:none;font-weight:800;font-size:13px;border-radius:8px;padding:7px 11px}
  .nwa-foot{font-size:11.5px;color:#a07850;padding:8px 14px;border-top:1px solid #efe5da;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .nwa-tip{border:1px solid #e6d8c8;background:#fff;border-radius:14px;padding:4px 10px;font-size:12.5px;cursor:pointer;margin:3px 4px 0 0;color:#5c381f}
  @media (max-width:640px){.nwa-ov{padding:0;align-items:flex-end}.nwa-box{max-height:92vh;border-radius:16px 16px 0 0}.nwa-fab small{display:none}}
  @media print{.nwa-fab,.nwa-bar{display:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function md(t) {
    const inl = x => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const out = []; let tbl = null, ul = null;
    const flush = () => {
      if (tbl) { out.push('<table>' + tbl.map((r, i) => '<tr>' + r.map(c => i ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`).join('') + '</tr>').join('') + '</table>'); tbl = null; }
      if (ul) { out.push('<ul>' + ul.map(x => `<li>${inl(x)}</li>`).join('') + '</ul>'); ul = null; }
    };
    String(t || '').split('\n').forEach(line => {
      const l = line.trim();
      if (/^\|.*\|$/.test(l)) { if (/^\|[\s:|-]+\|$/.test(l)) return; if (ul) flush(); (tbl = tbl || []).push(l.slice(1, -1).split('|').map(c => c.trim())); return; }
      if (/^[-*•] /.test(l)) { if (tbl) flush(); (ul = ul || []).push(l.slice(2)); return; }
      flush(); if (l) out.push('<p>' + inl(l.replace(/^#+\s*/, '')) + '</p>');
    });
    flush(); return out.join('');
  }

  async function nactiData() {
    if (!STRANKY) {
      await new Promise(res => { const s = document.createElement('script'); s.src = '/stranky-data.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
      STRANKY = window.NW_STRANKY || [];
    }
    if (ALLOWED === null) {
      try {
        const j = await (await fetch('/api/asistent/stav', { credentials: 'same-origin' })).json();
        const s = j.stranky || ['*'];
        const deny = new Set(s.filter(x => x.startsWith('!')).map(x => x.slice(1)));
        ALLOWED = p => !deny.has(p) && (s.includes('*') || s.includes(p));
      } catch (e) { ALLOWED = () => true; }
    }
  }

  function hledej(q) {
    const f = fold(q).trim(); if (!f) return [];
    const words = f.split(/\s+/);
    return (STRANKY || []).filter(p => p.soubor && !String(p.soubor).startsWith('soukrome/') && ALLOWED(p.soubor))
      .map(p => { const t = fold(`${p.nazev} ${p.popis || ''} ${p.soubor} ${p.skupina || ''}`);
        const sc = words.every(w => t.includes(w)) ? (fold(p.nazev).startsWith(words[0]) ? 3 : fold(p.nazev).includes(words[0]) ? 2 : 1) : 0;
        return [sc, p]; })
      .filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 6).map(x => x[1]);
  }

  function kresli(pending, err) {
    if (!PANEL) return;
    const q = PANEL.querySelector('input').value, hits = hledej(q);
    let h = '';
    if (hits.length) h += '<div class="nwa-sec">Nástroje</div>' + hits.map((p, i) => `<a class="nwa-hit${i === 0 && !HIST.length ? ' sel' : ''}" data-u="/${esc(p.soubor)}"><span class="i">${esc(p.ikona || '📄')}</span><div><b>${esc(p.nazev)}</b><span>${esc(p.popis || '')}</span></div></a>`).join('');
    if (!q && !HIST.length && !pending) {
      h += '<div class="nwa-sec">Zeptej se asistenta (Enter)</div>' + ['Kolik máme kešu a kde leží?', 'Co je se zakázkou Alza?', 'Jaké alergeny mají mandle v čokoládě 200 g?', 'Jak udělám nabídku pro firmu?', 'Co mám po termínu?']
        .map(t => `<button class="nwa-tip" type="button">${esc(t)}</button>`).join('');
    }
    h += HIST.map(x => `<div class="nwa-q">${esc(x.q)}</div><div class="nwa-a">${md(x.a)}</div>` +
      (x.akce && x.akce.length ? `<div class="nwa-akce">${x.akce.map(a => `<a data-u="${esc(a.url)}">${esc(a.ikona || '➡️')} ${esc(a.nazev)}</a>`).join('')}</div>` : '')).join('');
    if (pending) h += `<div class="nwa-q">${esc(pending)}</div><div class="nwa-a wait">🐿️ Hledám v našich datech…</div>`;
    if (err) h += `<div class="nwa-a err">${esc(err)}</div>`;
    PANEL.querySelector('.nwa-body').innerHTML = h;
  }

  async function ask(text) {
    text = String(text || '').trim(); if (!text || BUSY) return;
    BUSY = true; PANEL.querySelector('input').value = ''; kresli(text);
    try {
      const r = await fetch('/api/asistent/dotaz', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, stranka: PAGE, historie: HIST.slice(-4).map(x => ({ q: x.q, a: x.a })) }) });
      const j = await r.json().catch(() => ({ chyba: 'Asistent teď neodpověděl.' }));
      if (!r.ok || j.chyba) throw new Error(j.chyba || ('chyba ' + r.status));
      HIST.push({ q: text, a: j.odpoved, akce: j.akce || [] }); kresli();
    } catch (e) { kresli(null, e.message); }
    finally { BUSY = false; PANEL && PANEL.querySelector('input').focus(); }
  }

  async function otevrit(text) {
    if (PANEL) { PANEL.querySelector('input').focus(); return; }
    await nactiData();
    PANEL = document.createElement('div'); PANEL.className = 'nwa-ov';
    PANEL.innerHTML = `<div class="nwa-box" role="dialog" aria-label="Hledat a zeptat se">
      <div class="nwa-in"><input type="search" placeholder="Hledej nástroj, nebo se zeptej (Enter)…" autocomplete="off"><button type="button" class="go">Zeptat se</button><button type="button" class="x" title="Zavřít (Esc)">✕</button></div>
      <div class="nwa-body"></div>
      <div class="nwa-foot"><span>🐿️ Odpovídá jen z našich dat (ceny podle role, štítky, sklad, zakázky, nástěnky). Ctrl+K kdekoli.</span><a href="#" class="nova" style="color:#83502e;font-weight:700">Nová otázka</a></div></div>`;
    document.body.appendChild(PANEL);
    const inp = PANEL.querySelector('input');
    const zavri = () => { PANEL.remove(); PANEL = null; };
    PANEL.addEventListener('click', e => {
      if (e.target === PANEL || e.target.closest('.x')) return zavri();
      const a = e.target.closest('[data-u]'); if (a) { e.preventDefault(); zavri(); open(a.dataset.u); return; }
      if (e.target.closest('.nwa-tip')) return ask(e.target.textContent);
      if (e.target.closest('.go')) return ask(inp.value);
      if (e.target.closest('.nova')) { e.preventDefault(); HIST = []; kresli(); inp.focus(); }
    });
    inp.addEventListener('input', () => kresli());
    inp.addEventListener('keydown', e => {
      if (e.key === 'Escape') return zavri();
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ask(inp.value); }
      if (e.key === 'ArrowDown') { const s = PANEL.querySelector('.nwa-hit'); if (s) { e.preventDefault(); zavri(); open(s.dataset.u); } }
    });
    if (text) inp.value = text;
    kresli(); inp.focus();
    if (text) ask(text);
  }

  window.NWAsistent = { open: otevrit, ask: t => otevrit(t) };

  function mount() {
    if (!document.querySelector('.nwa-fab')) {
      const b = document.createElement('button'); b.className = 'nwa-fab'; b.type = 'button';
      b.innerHTML = '🐿️ Zeptej se <small>Ctrl+K</small>'; b.onclick = () => otevrit();
      document.body.appendChild(b);
    }
    document.querySelectorAll('[data-nw-asistent]:not([data-hotovo])').forEach(el => {
      el.dataset.hotovo = 1;
      el.innerHTML = `<div class="nwa-bar">🔍 <span>${esc(el.dataset.nwAsistent || 'Hledej nástroj, produkt, zakázku, sklad… nebo se zeptej asistenta')}</span></div>`;
      el.firstChild.onclick = () => otevrit();
    });
  }
  document.addEventListener('keydown', e => {
    if (!ALLOWED) return;
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); otevrit(); }
    else if (e.key === '/' && !typing && !PANEL) { e.preventDefault(); otevrit(); }
  });
  // only for signed-in staff: no answer from /api/asistent/stav (public page, logged out) = no widget at all
  fetch('/api/asistent/stav', { credentials: 'same-origin', redirect: 'manual' }).then(r => r.ok ? r.json() : null).then(j => {
    if (!j || !j.ok) return;
    const s = j.stranky || ['*'], deny = new Set(s.filter(x => x.startsWith('!')).map(x => x.slice(1)));
    ALLOWED = p => !deny.has(p) && (s.includes('*') || s.includes(p));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  }).catch(() => {});
})();
