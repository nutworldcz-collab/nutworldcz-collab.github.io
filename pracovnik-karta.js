/* pracovnik-karta.js — „🪪 Kdo je u stolu“: a worker scans their card (QR / number) on a shared device (balírna tablet,
   skladník's phone); from then on that device knows who works there and dofas / tasks carry the person automatically.
   It is NOT a login (no extra rights — the device stays logged in as before); the card only says who stands there.
   Per-device convenience → localStorage; ends at midnight or with „Odejít“. Server only (Jan 2026-11-29). */
(() => {
  if (/github\.io$/.test(location.hostname)) { window.NWKarta = { get: () => null, on: false }; return; }
  const KEY = 'nw_karta_u_stolu';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dnes = () => new Date().toISOString().slice(0, 10);
  function get() {
    try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); return x && x.den === dnes() ? x : null; } catch (e) { return null; }
  }
  function set(p) {
    try { p ? localStorage.setItem(KEY, JSON.stringify({ ...p, den: dnes() })) : localStorage.removeItem(KEY); } catch (e) {}
    draw(); window.dispatchEvent(new CustomEvent('nw-karta', { detail: get() }));
  }
  async function najdi(v) {
    const r = await fetch('/api/sklad/pracovnik?q=' + encodeURIComponent(v), { credentials: 'same-origin' });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.chyba || r.status); return j.pracovnik;
  }
  const css = document.createElement('style');
  css.textContent = `.nwk-b{position:fixed;left:12px;bottom:12px;z-index:9990;background:#fff;border:2px solid #c8976a;border-radius:22px;padding:6px 12px;
    font:600 14px 'Source Sans 3',Arial,sans-serif;color:#5c381f;box-shadow:0 3px 12px rgba(0,0,0,.15);cursor:pointer;display:flex;gap:8px;align-items:center}
    .nwk-b.on{background:#edf7f0;border-color:#2d5a1b;color:#2d5a1b}.nwk-b button{border:none;background:#f1e6da;color:#5c381f;border-radius:12px;padding:2px 8px;font:inherit;font-size:12px;cursor:pointer}
    .nwk-m{position:fixed;inset:0;background:rgba(40,20,5,.45);z-index:9999;display:flex;align-items:center;justify-content:center}
    .nwk-m>div{background:#fff;border-radius:12px;padding:18px 20px;max-width:380px;width:92%;font-family:'Source Sans 3',Arial,sans-serif}
    .nwk-m input{width:100%;font-size:22px;font-weight:700;border:2px solid #c8976a;border-radius:9px;padding:10px;margin:10px 0;box-sizing:border-box}
    @media print{.nwk-b{display:none}}`;
  document.head.appendChild(css);
  const b = document.createElement('div'); b.className = 'nwk-b';
  function draw() {
    const p = get();
    b.classList.toggle('on', !!p);
    b.innerHTML = p ? `👤 U stolu: <b>${esc(p.jmeno)}</b>${p.cislo ? ' · č. ' + esc(p.cislo) : ''} <button title="Odejít (další pípne svou kartičku)">Odejít</button>`
      : '🪪 Pípni kartičku';
  }
  b.addEventListener('click', e => { if (e.target.closest('button')) { set(null); return; } if (!get()) otevri(); });
  function otevri() {
    const m = document.createElement('div'); m.className = 'nwk-m';
    m.innerHTML = `<div><b style="font-family:'Exo 2',sans-serif;font-size:18px;color:#5c381f">🪪 Kdo je u stolu?</b>
      <div style="font-size:13px;color:#a07850;margin-top:4px">Pípni svou kartičku (nebo napiš číslo z ní). Dofasy a úkoly z tohoto zařízení se pak samy zapíšou na tebe — do půlnoci nebo do „Odejít“.</div>
      <input autocomplete="off" placeholder="101"><div class="nwk-e" style="color:#b91c1c;font-size:14px;min-height:18px"></div></div>`;
    document.body.appendChild(m);
    const i = m.querySelector('input'); i.focus();
    m.addEventListener('click', e => { if (e.target === m) m.remove(); });
    i.addEventListener('keydown', async e => {
      if (e.key === 'Escape') m.remove();
      if (e.key !== 'Enter') return; e.preventDefault();
      try { const p = await najdi(i.value.trim()); if (!p) throw new Error('Neznámá kartička / číslo.'); set(p); m.remove(); }
      catch (err) { m.querySelector('.nwk-e').textContent = err.message; i.select(); }
    });
  }
  const start = () => { if (!document.body.contains(b)) document.body.appendChild(b); draw(); };
  document.body ? start() : document.addEventListener('DOMContentLoaded', start);
  window.NWKarta = { on: true, get, set, otevri };
})();
