// 📟 „Pípni kdekoli“ (Jan 2026-12-01): a hardware barcode scanner (Zebra DataWedge keystroke, USB / Bluetooth gun)
// is a keyboard that types very fast and ends with Enter. When no field has the focus, the burst is caught here and
// the right screen opens. A focused field keeps working exactly as before (the page's own scan inputs).
// Loaded by nw-asistent.js on every internal page and by aplikace.html, which plugs in its own router
// (window.NW_SCAN_ROUTE) and hooks its page iframes (NWScan.hook). Pages inside the app's iframes are hooked by the app.
(function () {
  if (window.NWScan || window.top !== window) return;
  const S = {key: '', code: '', t: 0, n: 0, timer: null};
  const US = {Minus: '-_', Equal: '=+', Slash: '/?', Period: '.>', Comma: ',<', Semicolon: ';:', Quote: '\'"', BracketLeft: '[{', BracketRight: ']}',
    Backslash: '\\|', Backquote: '`~', Space: '  '};
  const SHIFT_DIGIT = ')!@#$%^&*(';
  // a scanner set to US layout on a computer with Czech layout types „ěščř…“ instead of digits -> rebuild from the physical keys
  function usChar(e) {
    const c = e.code || '';
    let m = c.match(/^Key([A-Z])$/); if (m) return e.shiftKey ? m[1] : m[1].toLowerCase();
    if ((m = c.match(/^Digit(\d)$/))) return e.shiftKey ? SHIFT_DIGIT[+m[1]] : m[1];
    if ((m = c.match(/^Numpad(\d)$/))) return m[1];
    return US[c] ? US[c][e.shiftKey ? 1 : 0] : '';
  }
  const focused = d => { const a = d && d.activeElement; return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); };
  const reset = () => { S.key = S.code = ''; S.n = 0; };
  function onKey(e, doc) {
    if (e.ctrlKey || e.metaKey || e.altKey || focused(doc) || focused(document)) return reset();
    if (e.key === 'Enter' || e.key === 'Tab') {
      if (S.key.length >= 4 && S.n >= 3 && performance.now() - S.t < 200) { e.preventDefault(); e.stopImmediatePropagation(); done(); }
      return reset();
    }
    if (!e.key || e.key.length !== 1) return;          // Shift, arrows…
    const now = performance.now();
    if (now - S.t > 60) reset(); else S.n++;
    S.t = now; S.key += e.key; S.code += usChar(e) || e.key;
    if (S.n >= 2) { e.preventDefault(); e.stopImmediatePropagation(); }   // a burst: '/' must not open the assistant etc.
    clearTimeout(S.timer);   // scanners without the Enter suffix
    S.timer = setTimeout(() => { if (S.key.length >= 6 && S.n >= 5) done(); reset(); }, 300);
  }
  const KNOWN = /^(https?:\/\/|P\d{6}-\d{2,3}$|[PB]\d{6}$|\d{8,14}$)/i;
  function done() {
    clearTimeout(S.timer);
    const k = S.key.trim(), c = S.code.trim(), ascii = s => /^[\x20-\x7e]+$/.test(s);
    const code = KNOWN.test(k) ? k : KNOWN.test(c) ? c : ascii(k) ? k : c;
    reset();
    if (code) (window.NW_SCAN_ROUTE || route)(code);
  }
  function say(t, c) {
    let el = document.getElementById('nw-scan-msg');
    if (!el) { el = document.createElement('div'); el.id = 'nw-scan-msg';
      el.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99999;background:#5c381f;color:#fff;padding:9px 14px;border-radius:10px;font:600 14px Arial,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);max-width:90vw';
      document.body.appendChild(el); }
    el.textContent = '📟 ' + t + (c ? ' — ' + (c.length > 50 ? c.slice(0, 50) + '…' : c) : ''); el.hidden = false;
    clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, 3500);
  }
  const ours = u => u.origin === location.origin || /(^|\.)nutworld\.cz$|sslip\.io$|nutworldcz-collab\.github\.io$/.test(u.hostname);
  // standalone pages: open the matching screen of the app (same tab, the app has the screens for it)
  function route(raw) {
    const c = raw.trim(), C = c.toUpperCase(), app = h => { location.href = '/aplikace.html#/' + h; };
    let m;
    if (/^https?:\/\//i.test(c)) {
      let u = null; try { u = new URL(c); } catch (e) {}
      if (!u || !ours(u)) return say('Tenhle odkaz není náš', c);
      say('Otevírám', c);
      location.href = u.pathname + u.search + u.hash; return;
    }
    if ((m = C.match(/^P\d{6}-\d{2,3}$/))) { say('Převzetí bedny', m[0]); return app('prevzit/' + m[0]); }
    if (/^[PB]\d{6}$/.test(C)) { say('Pytel / bedna', C); return app('pytel/' + C); }
    if (/^\d{8,14}$/.test(c)) { say('Hledám čárový kód', c); return window.NWAsistent ? window.NWAsistent.open(c) : app('domu'); }
    say('Hledám šarži', c); app('sarze/' + encodeURIComponent(c));
  }
  function hook(win, docFn) {
    try { if (win && !win._nwScan) { win._nwScan = 1; win.addEventListener('keydown', e => onKey(e, docFn()), true); } } catch (e) {}
  }
  addEventListener('keydown', e => onKey(e, document), true);
  window.NWScan = {hook, say};
})();
