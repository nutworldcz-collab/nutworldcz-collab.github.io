// 📜 Order history in vyroba.html: who ticked what and when (Honza 2026-12-19).
// Ticks come from the server log (/api/nastenky/vyroba-historie, only writes made on the tools server carry a name);
// handovers / dárkovna / shipped parts come from the expedice state (EXP.stav), which already stores who + when.
(function(){
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const CHIP={zadano:'📋 Zadáno do výroby',vyrabi:'⚙️ Vyrábí se',hotovo2:'✅ Hotovo',stitky:'🏷️ Štítky vytištěny',polepeno:'🛍️ Sáčky polepeny'};
  const jm=k=>String(k||'').split(' ')[0]?String(k):'—';
  const kdy=t=>{ const d=new Date(t); return isNaN(d)?esc(t):d.toLocaleString('cs-CZ',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}); };
  function findCard(id){
    const P=typeof parsedCards!=='undefined'?parsedCards:[], V=typeof VELCI_CARDS!=='undefined'?VELCI_CARDS:[];
    return P.find(c=>c.id===id)||V.find(c=>c.id===id)
      ||(typeof expHotovoCards==='function'?expHotovoCards().find(c=>c.id===id):null);
  }
  function compName(card,pi,ci){
    const p=card&&card.produkty&&card.produkty[pi]; if(!p) return `produkt ${+pi+1}`;
    if(ci==='dk') return `${p.nazev} — 🎁 zkompletováno`;
    const s=p.slozeni&&p.slozeni[ci]; let n=s?(s.nazev||s.kod||''):'';
    try{ const dk=s&&typeof getDarkyKod==='function'&&getDarkyKod(s); if(dk&&typeof DARKY_DATA!=='undefined'&&DARKY_DATA[dk]) n=DARKY_DATA[dk].nazev||dk; }catch(e){}
    return `${p.nazev}${n?' → '+n:''}${s&&s.gram?' '+s.gram:''}`;
  }
  function label(card,id,r){
    const on=!!r.v&&r.v!=='';
    let m;
    if((m=id.match(/^v__prog__.+_p(\d+)_c(\w+)$/))) return {co:compName(card,m[1],m[2]),akce:on?'✓ odškrtl(a)':'↩ zrušil(a) odškrtnutí',ok:on};
    if((m=id.match(/^v__firma__.+__(\w+)$/))){ if(/_kdy$/.test(m[1])) return null; return {co:CHIP[m[1]]||m[1],akce:on?'✓ zapnul(a)':'↩ vypnul(a)',ok:on}; }
    if(/^v__nab__/.test(id)) return {co:'📦 Zabaleno',akce:on?'✓ označil(a)':'↩ vrátil(a)',ok:on};
    if(/^v__nota__/.test(id)) return {co:'📝 Poznámka',akce:on?'upravil(a): '+esc(String(r.v).slice(0,120)):'smazal(a)',ok:true,raw:true};
    return null;
  }
  function expEvents(card){
    const out=[], st=(typeof EXP!=='undefined'&&EXP.stav)||{};
    Object.entries(st).forEach(([k,e])=>{
      const [cid,pi]=k.split('|'); if(cid!==card.id) return;
      const p=card.produkty&&card.produkty[pi], n=p?p.nazev:'produkt';
      if(e.predano) out.push({cas:e.predano.cas,kdo:e.predano.kdo,co:n,akce:'🎀 předáno dárkovně',ok:true});
      if(e.prevzato) out.push({cas:e.prevzato.cas,kdo:e.prevzato.kdo,co:n,akce:'✋ dárkovna převzala',ok:true});
      (e.odeslano||[]).forEach(x=>out.push({cas:x.cas||x.datum,kdo:x.kdo,co:n,akce:`🚚 odesláno ${x.ks} ks${x.datum?' ('+x.datum.split('-').reverse().slice(0,2).map(Number).join('. ')+'.)':''}`,ok:true}));
    });
    return out;
  }
  window.vyrobaHistorie=async function(cardId){
    const card=findCard(cardId)||{id:cardId,produkty:[]};
    document.getElementById('vh-modal')?.remove();
    const d=document.createElement('div'); d.id='vh-modal';
    d.innerHTML=`<div class="vh-box" role="dialog" aria-modal="true"><button class="vh-x" aria-label="Zavřít">✕</button>
      <div class="vh-h">📜 Historie zakázky</div><div class="vh-f">${esc(String(card.firma||'').replace(/<[^>]+>/g,''))}</div>
      <div class="vh-list">Načítám…</div></div>`;
    document.body.appendChild(d);
    const close=()=>d.remove();
    d.addEventListener('click',e=>{ if(e.target===d) close(); }); d.querySelector('.vh-x').onclick=close;
    let rows=[], warn='';
    if(location.hostname.endsWith('github.io')) warn='Na adrese GitHub se jména neukládají — historie je na nastroje.nutworld.cz.';
    else try{
      const r=await fetch(location.origin+'/api/nastenky/vyroba-historie?karta='+encodeURIComponent(cardId),{credentials:'same-origin'});
      const j=await r.json(); if(!r.ok) throw new Error(j.chyba||r.status);
      rows=(j.historie||[]).map(x=>{ const l=label(card,x.id,x); return l&&{cas:x.cas,kdo:x.kdo,...l}; }).filter(Boolean);
    }catch(e){ warn='Historii se nepodařilo načíst: '+esc(e.message); }
    rows=rows.concat(expEvents(card)).filter(x=>x.cas).sort((a,b)=>String(b.cas).localeCompare(String(a.cas)));
    d.querySelector('.vh-list').innerHTML=(warn?`<div class="vh-warn">${warn}</div>`:'')+(rows.length?rows.map(x=>
      `<div class="vh-row${x.ok?'':' vh-undo'}"><div class="vh-t">${kdy(x.cas)}</div><div><b>${esc(jm(x.kdo))}</b> ${x.raw?x.akce:esc(x.akce)}<div class="vh-co">${esc(x.co)}</div></div></div>`).join('')
      :'<div class="vh-empty">Zatím žádný záznam. Historie se zapisuje od 19. 12. 2026.</div>');
  };
  const css=document.createElement('style');
  css.textContent=`#vh-modal{position:fixed;inset:0;background:rgba(60,35,15,.45);display:flex;align-items:center;justify-content:center;z-index:9998;padding:16px}
.vh-box{position:relative;background:#fbf6ef;border-radius:18px;padding:20px 22px;max-width:560px;width:100%;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 12px 40px rgba(0,0,0,.25);color:#5c381f;font-family:'Source Sans 3',sans-serif;color-scheme:light}
.vh-x{position:absolute;top:10px;right:12px;border:none;background:none;font-size:18px;color:#83502e;cursor:pointer}
.vh-h{font-family:'Exo 2',sans-serif;font-weight:800;font-size:19px}.vh-f{font-weight:700;margin:2px 0 10px}
.vh-list{overflow:auto;font-size:14px}
.vh-row{display:grid;grid-template-columns:92px 1fr;gap:8px;padding:7px 0;border-bottom:1px solid #eadccb}
.vh-row.vh-undo{color:#9a8470}.vh-t{font-size:12px;color:#9a8470;padding-top:2px}.vh-co{font-size:12px;color:#83502e}
.vh-warn{background:#fff2cd;border:1.5px solid #f7ab31;border-radius:10px;padding:7px 10px;margin-bottom:8px;font-size:13px}
.vh-empty{color:#9a8470;padding:10px 0}`;
  document.head.appendChild(css);
})();
