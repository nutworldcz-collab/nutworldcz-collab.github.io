/* vyroba-expedice.js — 🛒 Velcí odběratelé (Alza, Vilgain, Albi from K2), 🎀 hand-off Balírna → Dárkovna,
   🚚 Expedice (shipped pieces) inside vyroba.html (Honza 2026-12-17).
   Server: nw_sklad /api/sklad/velci (expedice_vyroba.py), /api/sklad/expedice (hand-offs + shipments, shared for all).
   Uses the globals of vyroba.html (parsedCards, allCards, allLists, progress, isDone, pKey, render, process, vzEsc…).
   Before the launch only Honza sees it (server decides); the Trello card moves only after the launch. */
let VELCI_INFO=null, VELCI_CARDS=[], VELCI_MODE=false, VELCI_ODB='vse';
let EXP={spusteno:false,smi:false,smi_odeslat:false,stav:{}};
let expFilter='ready';
const EXP_SERVER=!/github\.io$/.test(location.hostname);
const VELCI_UKAZKA=new URLSearchParams(location.search).get('velci')==='ukazka';
const VELCI_RE=/\b(alza|vilgain|albi)\b/i;

/* ── data ── */
async function expLoad(){
  if(!EXP_SERVER) return;
  try{
    const [v,e]=await Promise.all([
      fetch('/api/sklad/velci'+(VELCI_UKAZKA?'?ukazka=1':''),{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null),
      fetch('/api/sklad/expedice',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null)]);
    if(v) VELCI_INFO=v;
    if(e) EXP=e;
  }catch(err){}
  expUi();
}
async function expPost(body){
  const r=await fetch('/api/sklad/expedice',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(j.chyba||('HTTP '+r.status));
  EXP.stav=j.stav||EXP.stav;
  return j;
}
function expE(cid,pi){ return (EXP.stav||{})[cid+'|'+pi]||{}; }
function expOdeslano(cid,pi){ return (expE(cid,pi).odeslano||[]).reduce((s,x)=>s+(+x.ks||0),0); }

/* big-customer cards -> plan cards; paired with their Trello card by the K2 document number (EDI/2026/NN) */
function velciCards(){
  if(!VELCI_INFO||!VELCI_INFO.karty) return [];
  const pc=(typeof parseCard==='function')?allCards.map(c=>({raw:c,p:null})):[];
  return VELCI_INFO.karty.map(k=>{
    const keys=[k.cislo,k.objednavka].filter(x=>x&&String(x).length>=5);
    const hit=pc.find(x=>{ const t=(x.raw.name||'')+' '+(x.raw.desc||''); return keys.some(q=>t.includes(q)); });
    const p=hit?parseCard(hit.raw):null;
    return {id:k.id,velky:k.velky,odberatel:k.odberatel,cislo:k.cislo,objednavka:k.objednavka,k2:k.vydejka==='ano'?'výdejka':'',
      idList:'VELCI_'+k.velky,firma:`🛒 ${vzEsc(k.odberatel)} · ${vzEsc(k.cislo)}${k.objednavka?' · obj. '+vzEsc(k.objednavka):''}`,
      termin:p?p.termin:'',terminZdroj:p?p.terminZdroj:'',url:hit?hit.raw.url:'',trelloId:hit?hit.raw.id:'',
      produkty:(k.produkty||[]).map(x=>({...x,slozeni:(x.slozeni||[]).map(c=>({...c})),
        obal:(x.obaly||[]).length?'Obal z kusovníku K2: '+x.obaly.map(o=>String(o.nazev).replace(/, /g,' ')+(o.ks!==1?' '+o.ks+'×':'')).join(', '):''})),
      personalizace:'',interni:k.popis?vzEsc(k.popis):'',doplneno:false,
      volnyText:(k.vymena?'↔ Doklad patří k Alza objednávce s reklamací (výměna) — ověř, jestli se má vyrábět. ':'')+
        (hit?'':'Karta na nástěnce s číslem '+vzEsc(k.cislo)+' nenalezena — termín doplň na kartu. ')+
        ((k.produkty||[]).some(x=>!x.kusovnik)?'⚠️ U některé položky chybí v K2 kusovník — složení doplň v K2.':''),
      ukazka:!!k.ukazka};
  });
}
/* cards already in „Hotovo – čeká na zabalení“ (the plan does not load finished columns) — Expedice still needs them */
function expHotovoCards(){
  if(typeof allLists==='undefined') return [];
  const ids=new Set(allLists.filter(l=>/^hotovo\s*-\s*čeká/i.test(l.name)).map(l=>l.id));
  return allCards.filter(c=>ids.has(c.idList)).map(parseCard);
}
function velciPairedTrello(){ return new Set(VELCI_CARDS.map(c=>c.trelloId).filter(Boolean)); }

/* hook from process(): which cards the plan shows in the current mode */
function expCards(base){
  VELCI_CARDS=velciCards();
  if(VELCI_MODE) return VELCI_CARDS.filter(c=>VELCI_ODB==='vse'||c.velky===VELCI_ODB);
  const pair=velciPairedTrello();
  return base.filter(c=>!pair.has(c.id));
}
function expLists(lists){
  if(!VELCI_MODE) return lists;
  const seen=[...new Set(VELCI_CARDS.map(c=>c.velky))];
  return seen.map(v=>({id:'VELCI_'+v,name:'🛒 '+(VELCI_CARDS.find(c=>c.velky===v)||{}).odberatel}));
}

/* ── state of one product ── */
function expIsGift(card,prod){
  if(prod.darek!==undefined) return !!prod.darek;
  if(card.eshop) return prod.slozeni.some(c=>getDarkyKod(c));
  return !prod.slozeni.every(c=>!getDarkyKod(c)&&/doypack/i.test(c.obal||''));
}
function expReady(card,pi){
  const prod=card.produkty[pi]; if(!prod||prod.isSluzba) return true;
  if(expIsGift(card,prod)) return !!progress[pKey(card.id,pi,'dk')];
  return prod.slozeni.length>0&&prod.slozeni.every((_,ci)=>isDone(card.id,pi,ci));
}
const expKdy=c=>c?new Date(c).toLocaleString('cs-CZ',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}):'';
const expJm=s=>String(s||'').split(' ')[0];

/* ── 🎀 strip under each gift product in Firmy (balírna hands over, dárkovna takes over) ── */
function expFlowHtml(card,pi){
  if(!EXP.smi) return '';
  const prod=card.produkty[pi]; if(!prod||prod.isSluzba||!prod.ks) return '';
  const e=expE(card.id,pi), od=expOdeslano(card.id,pi), gift=expIsGift(card,prod), komplet=!!progress[pKey(card.id,pi,'dk')];
  const st=(t,cls)=>`<span class="exp-st ${cls||''}">${t}</span>`, arr='<span class="exp-arr">→</span>';
  let h='<div class="exp-flow">';
  const hotB=prod.slozeni.length&&prod.slozeni.every((_,ci)=>isDone(card.id,pi,ci));
  h+=st(hotB?'✓ Balírna':'Balírna',hotB?'done':'now');
  if(gift){
    h+=arr;
    if(komplet) h+=st('🎁 Zkompletováno','done');
    else if(e.prevzato) h+=st(`✋ Dárkovna převzala · ${vzEsc(expJm(e.prevzato.kdo))} ${expKdy(e.prevzato.cas)}`,'now');
    else if(hotB) h+=st('🎀 U dárkovny — sáčky hotové','now');
    else h+=st('🎀 Dárkovna','');
  }
  if(!card.eshop){
    h+=arr+st(od>=prod.ks?`🚚 Odesláno ${od}/${prod.ks}`:od?`🚚 Odesláno ${od}/${prod.ks}`:'🚚 Expedice',od>=prod.ks?'done':od?'now':'');
  } else h+=arr+st('výdejka K2 = hotovo','');
  return h+'</div>';
}
async function expAkce(cid,pi,akce,extra){
  const card=parsedCards.find(c=>c.id===cid)||VELCI_CARDS.find(c=>c.id===cid)||expHotovoCards().find(c=>c.id===cid), prod=card&&card.produkty[pi];
  try{ await expPost({akce,karta:cid,pi,nazev:prod?prod.nazev:'',firma:card?String(card.firma).replace(/<[^>]+>/g,''):'',...(extra||{})}); }
  catch(e){ alert('Nepovedlo se: '+e.message); return; }
  const y=window.scrollY; render(); window.scrollTo(0,y);
  if(card) expSyncColumn(card);
}

/* ── 🎀 Dárkovna: who handed over / took over + ✋ Převzít ── */
function expDkHtml(card,pi){
  if(!EXP.smi) return '';
  const e=expE(card.id,pi), komplet=!!progress[pKey(card.id,pi,'dk')];
  if(komplet) return '';
  if(e.prevzato) return `<div class="exp-dk">✋ Převzala <b>${vzEsc(e.prevzato.kdo)}</b> ${expKdy(e.prevzato.cas)} <button class="exp-btn gh" onclick="expAkce('${card.id}',${pi},'zrusit_prevzit')">↩</button></div>`;
  return `<div class="exp-dk" style="font-size:13px">Pracuješ na tom? <button class="exp-btn gh" onclick="expAkce('${card.id}',${pi},'prevzit')">✋ Převzít</button> <span style="color:#a07850">(nepovinné — ostatní uvidí, že to máš)</span></div>`;
}

/* ── 🚚 Expedice view ── */
function expSetFilter(f){ expFilter=f; render(); }
function renderExpedice(cards){
  const mc=document.getElementById('main-content');
  const today=new Date().toISOString().slice(0,10);
  const items=[];
  cards.filter(c=>!c.eshop).forEach(card=>card.produkty.forEach((prod,pi)=>{
    if(prod.isSluzba||!prod.ks) return;
    const od=expOdeslano(card.id,pi), rdy=expReady(card,pi);
    items.push({card,prod,pi,od,rem:Math.max(prod.ks-od,0),rdy});
  }));
  const F={ready:i=>i.rem>0&&i.rdy, vyroba:i=>i.rem>0&&!i.rdy, hotovo:i=>i.rem<=0, vse:()=>true};
  const n=k=>items.filter(F[k]).length;
  let h=`<div class="empty-state" style="padding:10px 14px;text-align:left;font-size:13px;color:#5c381f;margin-bottom:10px">
    🚚 <b>Expedice</b> — zapiš skutečně odeslané kusy (jde i po částech). Připraveno = balírna odškrtla, dárek zkompletovala dárkovna.
    ${EXP.spusteno?'':' <b>Náhled — vidí jen Honza.</b>'}${EXP.smi_odeslat?'':' <i>(Odeslané zapisuje expedice.)</i>'}
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${[['ready','📦 K odeslání'],['vyroba','⏳ Ještě se vyrábí'],['hotovo','✅ Odesláno vše'],['vse','Vše']].map(([k,l])=>
      `<button class="view-btn${expFilter===k?' active':''}" onclick="expSetFilter('${k}')">${l} (${n(k)})</button>`).join('')}</div></div>`;
  const L=items.filter(F[expFilter]);
  if(!L.length){ mc.innerHTML=h+'<div class="empty-state">Nic v tomto výběru.</div>'; return; }
  const byCard=new Map(); L.forEach(i=>{ if(!byCard.has(i.card.id)) byCard.set(i.card.id,[]); byCard.get(i.card.id).push(i); });
  [...byCard.values()].sort((a,b)=>terminSort(a[0].card.termin,b[0].card.termin)).forEach(g=>{
    const c=g[0].card;
    h+=`<div class="icard exp-card"><div class="ihdr"><div class="iname-wrap"><div class="iname">${c.firma}</div>
      <div class="ikod">${c.termin?terminBadge(c.termin):'bez termínu'}${c.url?` · <a href="${c.url}" target="_blank" rel="noopener" style="color:#83502e">karta ↗</a>`:''}</div></div></div>
      <table class="exp-tab"><tr><th>Produkt</th><th>Objednáno</th><th>Připraveno</th><th>Odesláno</th><th>Zbývá</th>${EXP.smi_odeslat?'<th>Odeslat</th>':''}</tr>`+
      g.map(i=>{ const e=expE(c.id,i.pi);
        const hist=(e.odeslano||[]).map(x=>`<span class="exp-chip" title="${vzEsc(x.kdo)} ${expKdy(x.cas)}">${x.datum.split('-').reverse().slice(0,2).map(Number).join('. ')}. · ${x.ks} ks${EXP.smi_odeslat?` <a href="#" onclick="event.preventDefault();expStorno('${c.id}',${i.pi},'${x.id}')" title="Smazat záznam">✕</a>`:''}</span>`).join(' ');
        const pct=Math.min(100,Math.round(i.od/i.prod.ks*100));
        return `<tr><td><b>${vzEsc(i.prod.nazev)}</b>${i.prod.kod?` <span class="smes-comp-kod">${vzEsc(i.prod.kod)}</span>`:''}${expIsGift(c,i.prod)?' <span title="dárek — kompletuje dárkovna">🎀</span>':''}</td>
          <td>${i.prod.ks}</td><td style="white-space:nowrap">${i.rdy?'<span style="color:#2d5a1b;font-weight:700">✓ ano</span>':'<span style="color:#b45309">⏳ vyrábí se</span>'}</td>
          <td><b>${i.od}</b><div class="exp-bar"><i style="width:${pct}%"></i></div>${hist}</td><td><b>${i.rem}</b></td>
          ${EXP.smi_odeslat?`<td style="white-space:nowrap">${i.rem>0?`<input type="number" min="1" class="exp-inp" id="ex-${c.id}-${i.pi}" value="${i.rdy?i.rem:''}" placeholder="ks"> <input type="date" class="exp-inp d" id="exd-${c.id}-${i.pi}" value="${today}"> <button class="exp-btn ok" onclick="expOdeslat('${c.id}',${i.pi})">🚚 Odesláno</button>`:'✓'}</td>`:''}</tr>`;
      }).join('')+'</table></div>';
  });
  mc.innerHTML=h;
}
async function expOdeslat(cid,pi){
  const ks=parseInt(document.getElementById(`ex-${cid}-${pi}`).value,10), datum=document.getElementById(`exd-${cid}-${pi}`).value;
  if(!(ks>0)){ alert('Zadej počet odeslaných kusů.'); return; }
  await expAkce(cid,pi,'odeslat',{ks,datum});
}
async function expStorno(cid,pi,id){
  if(!confirm('Smazat tento záznam o odeslání?')) return;
  await expAkce(cid,pi,'storno',{id});
}

/* ── 🛒 summary of big customers: orders, packaging, raw materials per order + total, labels ── */
function velciSouhrnEl(cards){
  if(!VELCI_MODE) return null;
  const el=document.createElement('div'); el.className='icard velci-sum';
  const S=(VELCI_INFO&&VELCI_INFO.sklad)||{};
  const odbs=[...new Set(VELCI_CARDS.map(c=>c.velky))];
  let h=`<div class="velci-h" style="margin-top:0">🛒 Velcí odběratelé — objednávky z K2${odbs.length?' · '+odbs.map(v=>(VELCI_CARDS.find(c=>c.velky===v)||{}).odberatel).join(', '):''}</div>`;
  if(!cards.length){ el.innerHTML=h+`<div class="empty-state" style="margin-top:8px">Žádná otevřená objednávka velkých odběratelů z K2${VELCI_INFO&&VELCI_INFO.od?' (nové od '+VELCI_INFO.od.split('-').reverse().map(Number).join('. ')+')':''}.${EXP_SERVER&&!VELCI_UKAZKA?' Ukázka se staršími: <a href="?velci=ukazka">?velci=ukazka</a>':''}</div>`; return el; }
  // orders
  h+=`<div class="velci-h">📋 Objednávky</div><table class="exp-tab"><tr><th>Doklad K2</th><th>Položek</th><th>Objednáno</th><th>Připraveno</th><th>Odesláno</th><th>Zbývá</th><th>Termín</th></tr>`;
  const rem={}, obaly={}, sur={}, stit={};
  cards.forEach(c=>{
    let obj=0,rdy=0,od=0;
    c.produkty.forEach((p,pi)=>{ if(p.isSluzba) return;
      const o=expOdeslano(c.id,pi), r=Math.max(p.ks-o,0);
      obj+=p.ks; od+=Math.min(o,p.ks); if(expReady(c,pi)) rdy+=p.ks;
      (p.obaly||[]).forEach(x=>{ const k=x.kod; if(!obaly[k]) obaly[k]={nazev:x.nazev,ks:0}; obaly[k].ks+=x.ks*r; });
      p.slozeni.forEach(s=>{ const g=parseFloat(s.gram)||0; if(!g) return; const k=s.kod||s.nazev;
        if(!sur[k]) sur[k]={nazev:s.nazev,kod:s.kod,po:{},kg:0}; const kg=g*r/1000; sur[k].kg+=kg; sur[k].po[c.id]=(sur[k].po[c.id]||0)+kg; });
      if(p.kod){ if(!stit[p.kod]) stit[p.kod]={nazev:p.nazev,ks:0}; stit[p.kod].ks+=r; }
    });
    rem[c.id]=obj-od;
    h+=`<tr><td><b>${vzEsc(c.cislo)}</b>${c.objednavka?`<div class="sub">${vzEsc(c.odberatel)} ${vzEsc(c.objednavka)}</div>`:''}${c.ukazka?' <span class="exp-chip">ukázka</span>':''}</td><td>${c.produkty.length}</td><td>${obj}</td><td>${rdy}</td><td>${od}</td><td><b>${obj-od}</b></td><td>${c.termin?terminBadge(c.termin):'—'}</td></tr>`;
  });
  h+='</table>';
  // packaging
  const ob=Object.entries(obaly).filter(([,v])=>v.ks>0).sort((a,b)=>b[1].ks-a[1].ks);
  h+=`<details open><summary class="velci-h">📦 Obalový materiál — co ještě potřebujeme (zbývající kusy, kusovník K2)</summary>`+(ob.length?`<table class="exp-tab"><tr><th>Obal</th><th>Kód K2</th><th>Potřeba</th><th>Sklad K2</th><th></th></tr>`+
    ob.map(([k,v])=>{ const s=S[k]; const chybi=s!=null&&s<v.ks; return `<tr><td>${vzEsc(v.nazev)}</td><td class="sub">${vzEsc(k)}</td><td><b>${Math.ceil(v.ks)} ks</b></td><td>${s!=null?Math.round(s)+' ks':'—'}</td><td>${chybi?`<b style="color:#b45309">chybí ${Math.ceil(v.ks-s)}</b>`:s!=null?'✓':''}</td></tr>`; }).join('')+'</table>':'<div class="sub">Nic nezbývá.</div>')+'</details>';
  // raw materials / mixes per order + total
  const sl=Object.values(sur).filter(v=>v.kg>0.0005).sort((a,b)=>b.kg-a.kg);
  const per=cards.length<=8;
  h+=`<details open><summary class="velci-h">🥣 Suroviny a směsi — na zakázku a celkem (kg, zbývá vyrobit)</summary>`+(sl.length?`<table class="exp-tab"><tr><th>Surovina / směs</th>${per?cards.map(c=>`<th>${vzEsc(c.cislo)}</th>`).join(''):''}<th>Celkem</th><th>Sklad K2</th></tr>`+
    sl.map(v=>{ const s=S[v.kod]; const smes=window.NW_S&&v.kod&&NW_S.get(v.kod);
      return `<tr><td>${vzEsc(v.nazev)} <span class="smes-comp-kod">${vzEsc(v.kod||'')}</span>${smes?' <span class="smes-badge">směs</span>':''}</td>${per?cards.map(c=>`<td>${v.po[c.id]?fmtKg(v.po[c.id]):''}</td>`).join(''):''}
        <td><b>${fmtKg(v.kg)}</b>${smes?` <span class="sub">~${Math.ceil(v.kg/20)} kbelíků</span>`:''}</td><td>${s!=null?fmtKg(s):'—'}${s!=null&&s<v.kg?` <b style="color:#b45309">chybí ${fmtKg(v.kg-s)}</b>`:''}</td></tr>`; }).join('')+'</table>':'<div class="sub">Nic nezbývá.</div>')+'</details>';
  // labels
  const st=Object.entries(stit).filter(([,v])=>v.ks>0);
  if(st.length) h+=`<div class="velci-h">🏷 Štítky — 1 na kus (zbývá)</div><div class="velci-chips">`+st.map(([k,v])=>`<span class="exp-chip"><b>${vzEsc(k)}</b> ${v.ks} ks</span>`).join(' ')+`</div>`;
  el.innerHTML=h; return el;
}
function velciOdb(k){ VELCI_ODB=k; process(); }
function velciMode(on){
  VELCI_MODE=!!on; VELCI_ODB='vse'; activeLists=new Set(['ALL']);
  try{ localStorage.setItem('nw_vyroba_velci',VELCI_MODE?'1':''); }catch(e){}
  expUi(); process();
}

/* ── Trello column follows the work (after the launch only; forward only) ── */
const EXP_RANK={'Firma + informace':0,'Je zadáno v k2':1,'Připravují se komponenty - Balírna':2,'Kompletuje se dárek - Dárkovna':3,'Hotovo - čeká na zabalení':4,'Firmy 2026':5};
function expTarget(card){
  const ps=card.produkty.map((p,pi)=>({p,pi})).filter(x=>!x.p.isSluzba&&x.p.ks);
  if(!ps.length) return null;
  if(ps.every(x=>expOdeslano(card.id,x.pi)>=x.p.ks)) return 'Firmy 2026';
  if(ps.every(x=>expReady(card,x.pi))) return 'Hotovo - čeká na zabalení';
  const gifts=ps.filter(x=>expIsGift(card,x.p));
  const bagsDone=x=>x.p.slozeni.length&&x.p.slozeni.every((_,ci)=>isDone(card.id,x.pi,ci));
  if(gifts.length&&gifts.every(x=>bagsDone(x)||expE(card.id,x.pi).prevzato||progress[pKey(card.id,x.pi,'dk')])) return 'Kompletuje se dárek - Dárkovna';
  if(ps.some(x=>x.p.slozeni.some((_,ci)=>isDone(card.id,x.pi,ci)))) return 'Připravují se komponenty - Balírna';
  return null;
}
const EXP_MAIL={'Připravují se komponenty - Balírna':1,'Kompletuje se dárek - Dárkovna':1,'Hotovo - čeká na zabalení':1};
const EXP_ASKED=new Set();   // card|target already offered in this page session
async function expSyncColumn(card){
  if(!card||card.eshop||!EXP.smi) return;   // before the launch only Honza (admin)
  const tid=card.trelloId||(card.velky?'':card.id); if(!tid) return;
  const raw=allCards.find(c=>c.id===tid); if(!raw) return;
  const cur=(allLists.find(l=>l.id===raw.idList)||{}).name;
  const tgt=expTarget(card); if(!tgt||!(cur in EXP_RANK)||EXP_RANK[tgt]<=EXP_RANK[cur]) return;
  if(EXP_ASKED.has(tid+'|'+tgt)) return;
  EXP_ASKED.add(tid+'|'+tgt);
  expMoveDialog(card,tid,raw,cur,tgt);
}
function expMoveDialog(card,tid,raw,cur,tgt){
  document.getElementById('exp-move')?.remove();
  const firma=String(card.firma||'').replace(/<[^>]+>/g,'');
  const opts=Object.keys(EXP_RANK).filter(n=>EXP_RANK[n]>EXP_RANK[cur]&&allLists.some(l=>l.name===n));
  const why={'Připravují se komponenty - Balírna':'Balírna začala dělat sáčky.',
    'Kompletuje se dárek - Dárkovna':'Všechny sáčky do dárků jsou hotové — dárkovna může kompletovat.',
    'Hotovo - čeká na zabalení':'Vše je vyrobené — čeká na zabalení a odeslání.',
    'Firmy 2026':'Vše je odeslané.'}[tgt]||'';
  const mail=n=>(!card.velky&&EXP_MAIL[n])?' <span class="exp-mv-mail">✉️ zákazník dostane e-mail</span>':'';
  const d=document.createElement('div'); d.id='exp-move';
  d.innerHTML=`<div class="exp-mv-box" role="dialog" aria-modal="true">
    <div class="exp-mv-h">✅ Hotovo — posunout kartu?</div>
    <div class="exp-mv-f">${vzEsc(firma)}</div>
    <div class="exp-mv-t">${vzEsc(why)}<br><span class="sub">Teď je ve sloupci „${vzEsc(cur)}“.</span></div>
    <button class="exp-mv-go" data-l="${vzEsc(tgt)}">➡️ Posunout do „${vzEsc(tgt)}“${mail(tgt)}</button>
    ${opts.filter(n=>n!==tgt).length?`<div class="exp-mv-o">nebo jinam: ${opts.filter(n=>n!==tgt).map(n=>`<button class="exp-mv-alt" data-l="${vzEsc(n)}">${vzEsc(n)}${mail(n)}</button>`).join('')}</div>`:''}
    <button class="exp-mv-no">Teď ne — nechat, kde je</button>
    ${EXP.spusteno?'':'<div class="sub" style="margin-top:8px">Náhled — okno vidí jen Honza. Posun je skutečný.</div>'}
  </div>`;
  document.body.appendChild(d);
  const close=()=>d.remove();
  d.addEventListener('click',e=>{ if(e.target===d) close(); });
  d.querySelector('.exp-mv-no').onclick=close;
  d.querySelectorAll('[data-l]').forEach(b=>b.onclick=async()=>{
    d.querySelectorAll('button').forEach(x=>x.disabled=true);
    await expMoveTo(tid,raw,b.dataset.l); close();
  });
}
async function expMoveTo(tid,raw,name){
  const dest=allLists.find(l=>l.name===name); if(!dest){ expToast('Sloupec „'+name+'“ nenalezen.'); return; }
  try{
    const r=await fetch(`https://api.trello.com/1/cards/${tid}?key=${KEY}&token=${TOKEN}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({idList:dest.id})});
    if(!r.ok) throw new Error('HTTP '+r.status);
    raw.idList=dest.id; expToast(`📋 Karta posunuta do „${name}“.`);
    if(typeof saveCache==='function') saveCache(allLists,allCards);
  }catch(e){ expToast('Kartu se nepodařilo posunout: '+e.message); }
}
function expToast(t){
  let d=document.getElementById('exp-toast');
  if(!d){ d=document.createElement('div'); d.id='exp-toast'; document.body.appendChild(d); }
  d.textContent=t; d.style.opacity='1'; clearTimeout(d._t); d._t=setTimeout(()=>d.style.opacity='0',4000);
}

/* ── UI bits: mode switch + Expedice button (shown only when the server allows) ── */
function expUi(){
  const sw=document.getElementById('velci-switch'), be=document.getElementById('btn-expedice');
  const vidi=!!(VELCI_INFO&&VELCI_INFO.vidi);
  if(sw){ sw.style.display=vidi?'':'none';
    sw.querySelectorAll('button').forEach(b=>b.classList.toggle('active',(b.dataset.m==='velci')===VELCI_MODE)); }
  if(be) be.style.display=EXP.smi?'':'none';
  if(!vidi&&VELCI_MODE){ VELCI_MODE=false; }
}
(function(){
  const css=document.createElement('style');
  css.textContent=`
.exp-flow{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:6px 10px 8px;font-size:12px}
.exp-st{padding:3px 9px;border-radius:10px;background:#f3ece4;color:#9a8470;font-weight:600}
.exp-st.done{background:#e7f1df;color:#2d5a1b}.exp-st.now{background:#fff2cd;color:#7a5200;border:1px solid #f7ab31}
.exp-arr{color:#c8a87a}
.exp-btn{border:none;border-radius:10px;padding:5px 10px;font-weight:700;font-size:12px;cursor:pointer;font-family:inherit}
.exp-btn.amb{background:#f7ab31;color:#3a2000}.exp-btn.ok{background:#6fa044;color:#fff}.exp-btn.gh{background:#f1e6da;color:#5c381f;padding:3px 7px}
.exp-dk{margin:6px 10px;padding:8px 12px;background:#fffaf0;border:1.5px solid #f7ab31;border-radius:10px;font-size:14px;color:#5c381f}
.exp-card{margin-bottom:12px}
.exp-tab{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0}
.exp-tab th{font-size:11px;text-transform:uppercase;letter-spacing:.4px;color:#9a8470;text-align:left;padding:5px 6px;border-bottom:1.5px solid #e3d3c0}
.exp-tab td{padding:7px 6px;border-bottom:1px solid #f1e8dd;vertical-align:top}
.exp-inp{width:70px;padding:5px 7px;border:1.5px solid #e3d3c0;border-radius:9px;font-size:13px;font-family:inherit}
.exp-inp.d{width:130px}
.exp-bar{height:6px;background:#f1e8dd;border-radius:6px;overflow:hidden;margin:3px 0;max-width:120px}.exp-bar i{display:block;height:100%;background:#6fa044}
.exp-chip{display:inline-block;font-size:11px;background:#f1e6da;color:#5c381f;border-radius:8px;padding:1px 7px;margin:1px 2px}
.exp-chip a{color:#b45309;text-decoration:none;margin-left:3px}
.velci-sum{padding:12px 14px;margin-bottom:14px}
.velci-sum .sub{font-size:12px;color:#7a6250}
.velci-odb{display:flex;gap:6px;flex-wrap:wrap}
details>summary.velci-h{cursor:pointer}
.velci-h{font-family:'Exo 2',sans-serif;font-weight:800;color:#5c381f;font-size:14px;margin:14px 0 4px}
.velci-chips{display:flex;flex-wrap:wrap;gap:4px}
#velci-switch{display:flex;gap:6px;margin:0 0 10px}
#velci-switch button{font-size:14px;padding:8px 14px}
#exp-move{position:fixed;inset:0;background:rgba(60,35,15,.45);display:flex;align-items:center;justify-content:center;z-index:9998;padding:16px}
.exp-mv-box{background:#fbf6ef;border-radius:18px;padding:20px 22px;max-width:440px;width:100%;box-shadow:0 12px 40px rgba(0,0,0,.25);color:#5c381f;font-family:'Source Sans 3',sans-serif;color-scheme:light}
.exp-mv-h{font-family:'Exo 2',sans-serif;font-weight:800;font-size:19px}
.exp-mv-f{font-weight:700;margin:4px 0 8px}
.exp-mv-t{font-size:14px;margin-bottom:14px}.exp-mv-box .sub{color:#9a8470;font-size:12px}
.exp-mv-go{display:block;width:100%;border:none;border-radius:12px;padding:12px;background:#f7ab31;color:#3a2000;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit;text-align:left}
.exp-mv-o{margin:10px 0 0;font-size:12px;color:#9a8470}
.exp-mv-alt{display:block;width:100%;margin-top:5px;border:1.5px solid #e3d3c0;background:#fff;border-radius:10px;padding:7px 10px;color:#5c381f;font-weight:600;font-size:13px;cursor:pointer;font-family:inherit;text-align:left}
.exp-mv-no{display:block;width:100%;margin-top:12px;border:none;background:none;color:#83502e;text-decoration:underline;font-size:14px;cursor:pointer;font-family:inherit}
.exp-mv-mail{display:inline-block;font-size:11px;font-weight:600;background:#f1e6da;color:#5c381f;border-radius:8px;padding:1px 6px;margin-left:4px}
#exp-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#5c381f;color:#fff;padding:10px 16px;border-radius:14px;font-size:14px;opacity:0;transition:opacity .3s;z-index:9999;pointer-events:none}`;
  document.head.appendChild(css);
  try{ VELCI_MODE=localStorage.getItem('nw_vyroba_velci')==='1'; }catch(e){}
})();
