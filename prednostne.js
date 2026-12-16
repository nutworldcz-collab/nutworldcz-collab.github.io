/* prednostne.js — objednavky.html: ⚡ orders to do FIRST (Honza 2026-12-16).
   „v rozkladu to musí jasně vytáhnout objednávky, které je potřeba udělat přednostně“.
   Data: /api/sklad/prednostne (nw_sklad.py) <- k2_objednavky.py every 30 min: paid / COD orders without a K2 výdejka
   after 2 working days + why (not in K2, no reservation, material missing, finished goods on EXP = just pick).
   Only on the server address (behind login). No customer data — order number, date, items. Read only. */
(function () {
  if (/github\.io$/.test(location.hostname)) return;
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const css = document.createElement('style');
  css.textContent = `#nw-prednostne{margin:10px 14px;border:2px solid #f7ab31;background:#fff2cd;border-radius:18px;padding:10px 16px;
      font:15px/1.35 'Source Sans 3',Arial,sans-serif;color:#5c381f}
    #nw-prednostne h3{margin:0 0 6px;font:700 17px 'Exo 2',Arial,sans-serif;color:#5c381f}
    #nw-prednostne .po{padding:7px 0;border-top:1px dashed #c8976a}
    #nw-prednostne .po:first-of-type{border-top:0}
    #nw-prednostne .cis{font:700 15px 'Exo 2',Arial,sans-serif;color:#83502e;text-decoration:none}
    #nw-prednostne .dny{display:inline-block;margin-left:6px;border-radius:99px;padding:0 8px;background:#83502e;color:#fff;font-size:12.5px;font-weight:700}
    #nw-prednostne .proc{color:#7a3d00;font-size:13.5px}
    #nw-prednostne .pol{font-size:14px}
    #nw-prednostne .dalsi{margin-top:6px;font-size:13px;color:#83502e}`;
  document.head.appendChild(css);

  function kam() { return document.getElementById('date-bar'); }      // right under the day pills, above the breakdown

  function render(d) {
    let box = document.getElementById('nw-prednostne');
    const P = (d && d.prednostne) || [];
    if (!P.length) { if (box) box.remove(); return; }
    if (!box) {
      const a = kam(); if (!a) return;
      box = document.createElement('div'); box.id = 'nw-prednostne'; a.after(box);
    }
    const dat = s => `${+s.slice(8, 10)}. ${+s.slice(5, 7)}.`;
    box.innerHTML = `<h3>⚡ Udělat přednostně (${P.length}) — zaplacené / dobírka, ${h(d.prah_dni)}+ prac. dny a v K2 stále bez výdejky</h3>`
      + P.map(r => `<div class="po">
          <a class="cis" href="/stav-objednavky.html?q=${encodeURIComponent(r.cislo)}" title="Stav objednávky: položky, K2, kde co je, 🏭 zpět do výroby">${r.zeme === 'SK' ? '🇸🇰' : '🇨🇿'} ${h(r.cislo)}</a>
          <span class="dny">${dat(r.vytvoreno)} · ${h(r.dni)} prac. d.</span> <span style="font-size:13px">${h(r.doprava)}</span>
          <div class="pol">${r.polozky.map(p => `${h(p.ks)}× ${h(p.nazev)}`).join(' · ')}</div>
          <div class="proc">${(r.proc || []).map(h).join(' · ')}</div></div>`).join('')
      + `<div class="dalsi">Ve výrobním rozkladu jsou u svého dne (i starší než 7 dní). `
      + `Dál: vychystané v K2, ale neodeslané ${(d.zaseknute || []).length} · osobní odběr přes týden ${(d.odber || []).length} · kontrola z ${h(String(d.cas || '').slice(11, 16))}</div>`;
  }

  async function load() {
    try {
      const r = await fetch('/api/sklad/prednostne', {credentials: 'same-origin', cache: 'no-store'});
      if (r.ok) render(await r.json());
    } catch (e) {}
  }
  const start = () => { load(); setInterval(() => { if (!document.hidden) load(); }, 10 * 60000); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
