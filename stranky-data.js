// Registr stránek nástrojů — JEDINÝ seznam pro rozcestník (a později menu, role). Nová stránka = nový řádek zde.
// Jan 2026-11-25: „lépe si to roztřídit, začíná v tom být bordel“.
window.NW_SKUPINY = [
 {
  "key": "obchod",
  "nazev": "Obchod a zákazníci",
  "ikona": "💼",
  "barva": "#da1668",
  "popis": "nabídka → zakázka → firma → klient"
 },
 {
  "key": "ceny",
  "nazev": "Ceny a marže",
  "ikona": "💰",
  "barva": "#f7ab31",
  "popis": "kalkulace, marže, nákupní ceny"
 },
 {
  "key": "vyroba",
  "nazev": "Výroba",
  "ikona": "🏭",
  "barva": "#6fa044",
  "popis": "co, kolik a jak vyrobit"
 },
 {
  "key": "sklad",
  "nazev": "Sklad, příjem a míchání",
  "ikona": "📥",
  "barva": "#83502e",
  "popis": "dodávky, šarže, DMT, míchání"
 },
 {
  "key": "produkty",
  "nazev": "Produkty, štítky a legislativa",
  "ikona": "🏷️",
  "barva": "#5c381f",
  "popis": "specifikace → štítek → web"
 },
 {
  "key": "doprava",
  "nazev": "Doprava",
  "ikona": "🚚",
  "barva": "#a0622a",
  "popis": "kalkulátory dopravců"
 },
 {
  "key": "marketing",
  "nazev": "Marketing",
  "ikona": "📣",
  "barva": "#b05030",
  "popis": "kampaně, bannery, web"
 },
 {
  "key": "lide",
  "nazev": "Tým a provoz",
  "ikona": "👥",
  "barva": "#4a7c2f",
  "popis": "docházka, řády, BOZP, HACCP, návody"
 },
 {
  "key": "jan",
  "nazev": "Jen Jan",
  "ikona": "🐺",
  "barva": "#3e2c1c",
  "popis": "soukromé přehledy",
  "sbaleno": true
 },
 {
  "key": "archiv",
  "nazev": "Archiv",
  "ikona": "📦",
  "barva": "#8a6a4a",
  "popis": "starší nebo nahrazené stránky — fungují dál",
  "sbaleno": 1
 }
];
// Úklid 2026-11-27 (Jan schválil náhled): v = sloučeno pod dlaždici <soubor>, skryto = funguje, jen není v nástrojích,
// archiv = v 📦 Archivu, pozdeji_archiv = po přechodu/sezóně, jen = vidí jen tito lidé. Nic se nemaže.
window.NW_STRANKY = [
 {
  "soubor": "nabidky.html",
  "skupina": "obchod",
  "ikona": "📄",
  "nazev": "Generátor nabídek",
  "popis": "Vytvoř nabídku pro zákazníka a stáhni PDF",
  "hlavni": 1,
  "barva": "brown"
 },
 {
  "soubor": "zakazy.html",
  "skupina": "obchod",
  "ikona": "🃏",
  "nazev": "Přehled zakázek",
  "popis": "Live stav zakázek z Trella — firmy, hodnoty, termíny",
  "hlavni": 2,
  "barva": "amber",
  "pozdeji_archiv": 1
 },
 {
  "soubor": "kalendar.html",
  "skupina": "lide",
  "ikona": "📅",
  "nazev": "Kalendář",
  "popis": "Náš firemní kalendář — schůzky, dovolené, výroba, termíny zakázek a karet, svátky; připomínky do aplikace",
  "barva": "amber",
  "hlavni": 1
 },
 {
  "soubor": "zakazka.html",
  "skupina": "obchod",
  "ikona": "✅",
  "nazev": "Potvrzení zakázky",
  "popis": "Z nabídky vznikne zakázka — obsah, obaly, termín → karta do Trella a výroby"
 },
 {
  "soubor": "firmy-ceniky.html",
  "skupina": "obchod",
  "ikona": "🏢",
  "nazev": "Firmy — vlastní ceníky",
  "popis": "Individuální ceníky a nabídky pro firemní zákazníky — Náchod, Olympic Palace a další.",
  "barva": "brown"
 },
 {
  "soubor": "partneri.html",
  "skupina": "obchod",
  "ikona": "🏢",
  "nazev": "Registr partnerů",
  "popis": "Vyhledávání v dodavatelích a odběratelích z K2 — filtr podle IČO, doplňování nových",
  "barva": "brown"
 },
 {
  "soubor": "klienti.html",
  "skupina": "obchod",
  "ikona": "🤝",
  "nazev": "Klíčoví klienti",
  "popis": "Klienti, úkoly, poznámky, schůzky a dokumenty — sdílené pro tým",
  "stitek": "nově sdílené"
 },
 {
  "soubor": "vzorky.html",
  "skupina": "obchod",
  "ikona": "🧪",
  "nazev": "Vzorky",
  "popis": "Zadávání a sledování B2B vzorků — od zadání přes výrobu až po odeslání klientovi",
  "barva": "pink"
 },
 {
  "soubor": "bulk-cenik.html",
  "skupina": "ceny",
  "ikona": "📦",
  "nazev": "Bulk ceník",
  "popis": "Veřejný ceník + pracovní verze (jen oprávnění)",
  "barva": "green",
  "nazev_puvodni": "Bulk ceník"
 },
 {
  "soubor": "generator-darky.html",
  "skupina": "obchod",
  "ikona": "🎁",
  "nazev": "Konfigurátor dárků",
  "popis": "Firemní dárky a krabičky na jednom místě",
  "barva": "amber",
  "nazev_puvodni": "Generátor dárků"
 },
 {
  "soubor": "generator-darkove-krabicky.html",
  "skupina": "obchod",
  "ikona": "🎁",
  "nazev": "Konfigurátor krabičky 2×50 g",
  "popis": "Sestav dárkovou krabičku 2×50 g pro firmu — obsah, gravír, stuha",
  "stitek": "sloučit 2×50 + 4×80",
  "v": "generator-darky.html"
 },
 {
  "soubor": "generator-darkove-krabicky-4x80.html",
  "skupina": "obchod",
  "ikona": "🎁",
  "nazev": "Konfigurátor krabičky 4×80 g",
  "popis": "Sestav dárkovou krabičku 4×80 g pro firmu — obsah, gravír, stuha",
  "stitek": "sloučit 2×50 + 4×80",
  "v": "generator-darky.html"
 },
 {
  "soubor": "b2b-prezentace.html",
  "skupina": "obchod",
  "ikona": "📊",
  "nazev": "B2B prezentace",
  "popis": "Prezentace Nutworld pro firemní klienty"
 },
 {
  "soubor": "dokument.html",
  "skupina": "lide",
  "ikona": "📑",
  "nazev": "Dokumenty",
  "popis": "Generátor dokumentů + hotové dokumenty, návody, ceník grafiky",
  "barva": "amber",
  "nazev_puvodni": "Generátor dokumentů"
 },
 {
  "soubor": "dokumenty.html",
  "skupina": "lide",
  "ikona": "🗂️",
  "nazev": "Dokumenty",
  "popis": "Rozcestník firemních dokumentů a strategií",
  "v": "dokument.html"
 },
 {
  "soubor": "kalkulator.html",
  "skupina": "ceny",
  "ikona": "🧮",
  "nazev": "Kalkulátor cen",
  "popis": "Kalkulace MO/VO ceny a marže — produkty i dárky (krabičky, sáčky, skleničky, kelímky)",
  "hlavni": 4,
  "barva": "amber"
 },
 {
  "soubor": "marze.html",
  "skupina": "ceny",
  "ikona": "📊",
  "nazev": "Přehled marží",
  "popis": "Marže dárků a sáčků — vždy aktuální z ceníku",
  "barva": "pink"
 },
 {
  "soubor": "k2.html",
  "skupina": "ceny",
  "ikona": "📈",
  "nazev": "K2 Porovnání ceníků",
  "popis": "Porovnání K2 ceníků — květen vs. červen 2026",
  "barva": "amber",
  "archiv": 1
 },
 {
  "soubor": "bulk-cenik-pracovni.html",
  "skupina": "ceny",
  "ikona": "🔢",
  "nazev": "Bulk ceník — Pracovní",
  "popis": "Interní verze · nákupní ceny · marže % · poznámky · aktualizace automaticky",
  "barva": "brown",
  "v": "bulk-cenik.html"
 },
 {
  "soubor": "obchod-smesi.html",
  "skupina": "ceny",
  "ikona": "🏪",
  "nazev": "Alza & Vilgain — Marže",
  "popis": "Marže směsí a produktů dle gramáže — plné náklady (sáček, plnění, etiketa, doprava). Alza + Vilgain.",
  "barva": "amber"
 },
 {
  "soubor": "cenik.html",
  "skupina": "ceny",
  "ikona": "📋",
  "nazev": "Porovnání ceníků",
  "popis": "Nahraj dva CSV ceníky a viz co se změnilo",
  "stitek": "zvážit zrušení",
  "archiv": 1
 },
 {
  "soubor": "vyroba.html",
  "skupina": "vyroba",
  "ikona": "🏭",
  "nazev": "Výroba",
  "popis": "Plán, objednávky e-shopu a normy na jednom místě",
  "hlavni": 3,
  "barva": "brown",
  "nazev_puvodni": "Výrobní plán"
 },
 {
  "soubor": "objednavky.html",
  "skupina": "vyroba",
  "ikona": "📦",
  "nazev": "Výrobní rozklad objednávek",
  "popis": "Live Shoptet objednávky → co vyrábět dnes — CZ + SK, filtr dle data, vyhledávání",
  "barva": "green",
  "v": "vyroba.html"
 },
 {
  "soubor": "normy.html",
  "skupina": "vyroba",
  "ikona": "🏭",
  "nazev": "Normy výroby + Kalkulátor zakázky",
  "popis": "Výrobní normy balení — ks/hod, Kč/ks, čas zakázky. Šablony pro eko kelímek, doypack, kornout, kazetku, krabičky a další.",
  "barva": "green",
  "v": "vyroba.html"
 },
 {
  "soubor": "vyrobni-plan.html",
  "skupina": "vyroba",
  "ikona": "🎁",
  "nazev": "Výrobní plán produktů",
  "popis": "Plán výroby vánočních dárků — zadej počty kusů, zobraz potřebu surovin",
  "stitek": "sloučit s výrobním plánem",
  "barva": "amber",
  "v": "vyroba.html"
 },
 {
  "soubor": "adventni-kalendar.html",
  "skupina": "vyroba",
  "ikona": "🎄",
  "nazev": "Adventní kalendář 2026",
  "popis": "Výrobní manuál — kalkulace, rozložení 24 okének, výrobní fronta",
  "barva": "amber",
  "pozdeji_archiv": 1
 },
 {
  "soubor": "co-obsahuje.html",
  "skupina": "vyroba",
  "ikona": "🔎",
  "nazev": "Co je v čem",
  "popis": "Obsah dárku, kde je produkt, kde je surovina",
  "barva": "green",
  "nazev_puvodni": "Co obsahuje?"
 },
 {
  "soubor": "darky-lookup.html",
  "skupina": "vyroba",
  "ikona": "🔍",
  "nazev": "Kde je produkt?",
  "popis": "Zadej kód základního produktu → uvidíš všechny dárky, kde je obsažený.",
  "barva": "amber",
  "v": "co-obsahuje.html"
 },
 {
  "soubor": "suroviny.html",
  "skupina": "vyroba",
  "ikona": "🥜",
  "nazev": "Kde co je",
  "popis": "Průřez podle suroviny — vyber druh ořechu a uvidíš všechny dárky kde se nachází",
  "barva": "brown",
  "v": "co-obsahuje.html"
 },
 {
  "soubor": "receptury-smesi.html",
  "skupina": "vyroba",
  "ikona": "🧮",
  "nazev": "Receptury směsí",
  "popis": "Přesné poměry složení — Alza, Vilgain, Nutworld — na 1 kg a 20 kg",
  "barva": "green"
 },
 {
  "soubor": "prijem-surovin.html",
  "skupina": "sklad",
  "ikona": "📥",
  "nazev": "Příjem surovin",
  "popis": "Fotka dokladu + historie dodávek",
  "hlavni": 5,
  "barva": "brown",
  "nazev_puvodni": "Příjem surovin"
 },
 {
  "soubor": "sklad.html",
  "skupina": "sklad",
  "ikona": "📦",
  "nazev": "Sklad (náhled)",
  "popis": "Stav všech skladů se šaržemi a DMT, plán výroby z objednávek, vyrobeno / dárek pípnutím, vychystání, převody, inventura, dohledání šarže",
  "hlavni": 6,
  "barva": "brown"
 },
 {
  "soubor": "obaly-sacky.html",
  "skupina": "sklad",
  "ikona": "📦",
  "nazev": "Obaly sáčků — k vyplnění",
  "popis": "Dárky, kde z dat nejde přesně určit, do čeho se plní který sáček — vybrat obal, rozklad ho pak ukáže u řádku",
  "barva": "brown",
  "jen": ["Jan Vlček"]
 },
 {
  "soubor": "dofasy.html",
  "skupina": "sklad",
  "ikona": "🥜",
  "nazev": "Dofasy — nástěnka skladníka",
  "popis": "Všechny požadavky na dofas: Čeká / Chystá se / Vydáno dnes. Pytel se zaškrtne ťuknutím, pípnutím našeho štítku nebo fotkou etikety dodavatele",
  "hlavni": 1,
  "barva": "brown"
 },
 {
  "soubor": "stav-objednavky.html",
  "skupina": "sklad",
  "ikona": "🔎",
  "nazev": "Stav objednávky",
  "popis": "Zadej číslo objednávky nebo firmu → na co čeká: hotové, balírna, dárkovna, dofas, chybí surovina; co dál",
  "hlavni": 1,
  "barva": "brown"
 },
 {
  "soubor": "archiv-prijmu.html",
  "skupina": "sklad",
  "ikona": "📂",
  "nazev": "Archiv příjmů",
  "popis": "Historie dodávek (surovin i obalů) — podle suroviny, LOT, dodavatele, data nebo DMT; 📷 Nový příjem",
  "barva": "green",
  "v": "prijem-surovin.html"
 },
 {
  "soubor": "denik-michani.html",
  "skupina": "sklad",
  "ikona": "🥣",
  "nazev": "Míchání",
  "popis": "Deník dávek + archiv",
  "barva": "brown",
  "nazev_puvodni": "Deník míchání a surovin"
 },
 {
  "soubor": "michani-archiv.html",
  "skupina": "sklad",
  "ikona": "🗄️",
  "nazev": "Archiv míchání",
  "popis": "Historie výroby — dávky, šarže, suroviny",
  "v": "denik-michani.html"
 },
 {
  "soubor": "michani-foto.html",
  "skupina": "sklad",
  "ikona": "📷",
  "nazev": "Nahrát foto formuláře",
  "popis": "Veřejná stránka — nafotit vyplněný papír → AI přečte → Trello karta automaticky",
  "barva": "amber",
  "archiv": 1
 },
 {
  "soubor": "dmt.html",
  "skupina": "sklad",
  "ikona": "⏳",
  "nazev": "DMT Manager",
  "popis": "Data minimální trvanlivosti ze šarží příjmu a míchání"
 },
 {
  "soubor": "specifikace.html",
  "skupina": "produkty",
  "ikona": "📄",
  "nazev": "Specifikace",
  "popis": "Specifikace, generátor NW specifikací, směsi",
  "barva": "brown",
  "nazev_puvodni": "Specifikace produktů"
 },
 {
  "soubor": "specifikace-generator.html",
  "skupina": "produkty",
  "ikona": "📋",
  "nazev": "Generátor specifikací",
  "popis": "Nahraj spec od dodavatele → přeloží a převede do Nutworld formátu (PDF)",
  "barva": "green",
  "v": "specifikace.html"
 },
 {
  "soubor": "mix-specifikace.html",
  "skupina": "produkty",
  "ikona": "🥣",
  "nazev": "Specifikace směsí",
  "popis": "Legislativní složení směsí s původem složek",
  "v": "specifikace.html"
 },
 {
  "soubor": "zmeny.html",
  "skupina": "produkty",
  "ikona": "🔄",
  "nazev": "Změny produktů",
  "popis": "Zaznamenej změnu dodavatele, složení nebo alergenů — odklikej web CZ/SK, etiketu a Trello",
  "barva": "pink"
 },
 {
  "soubor": "produkty.html",
  "skupina": "produkty",
  "ikona": "📋",
  "nazev": "Nové produkty",
  "popis": "Trello nástěnka — přesouvej karty přímo tady bez otevření Trella",
  "barva": "brown",
  "pozdeji_archiv": 1
 },
 {
  "soubor": "generator.html",
  "skupina": "produkty",
  "ikona": "📦",
  "nazev": "Generátor produktů",
  "popis": "Doplnit popis nebo upravit existující produkt — Claude nahraje texty CZ + SK do Shoptetu",
  "barva": "green"
 },
 {
  "soubor": "stitky.html",
  "skupina": "produkty",
  "ikona": "🏷️",
  "nazev": "Štítky",
  "popis": "Vytvořit, objednat, archiv, trojkontrola",
  "nazev_puvodni": "Legislativní štítky"
 },
 {
  "soubor": "tisk-stitku.html",
  "skupina": "produkty",
  "ikona": "🖨",
  "nazev": "Tisk štítků a tvorba dárků",
  "popis": "Najdi produkt nebo dárek → fotka, co obsahuje, postup přípravy, štítek na tiskárnu",
  "stitek": "nové",
  "hlavni": 1
 },
 {
  "soubor": "stitky-objednat.html",
  "skupina": "produkty",
  "ikona": "🖨️",
  "nazev": "Objednat štítek",
  "popis": "Zadej kódy a velikost → PDF štítky do 5 minut e-mailem",
  "stitek": "nové",
  "hlavni": 6,
  "v": "stitky.html"
 },
 {
  "soubor": "stitky-archiv.html",
  "skupina": "produkty",
  "ikona": "📚",
  "nazev": "Archiv štítků",
  "popis": "Historie vygenerovaných štítků — hledej podle kódu, stáhni PDF nebo objednej znovu",
  "v": "stitky.html"
 },
 {
  "soubor": "stitky-kontrola.html",
  "skupina": "produkty",
  "ikona": "🔍",
  "nazev": "Kontrola štítků",
  "popis": "Trojkontrola spec ↔ štítek ↔ web — co nesedí",
  "v": "stitky.html"
 },
 {
  "soubor": "kvalita-dokumenty.html",
  "skupina": "produkty",
  "ikona": "📁",
  "nazev": "Dokumenty kvality a atesty obalů",
  "popis": "Atesty obalů ve styku s potravinou (které chybí), certifikáty a rozbory dodavatelů, naše certifikace, BOZP, smlouvy — přečte PDF, hlídá platnost",
  "hlavni": 1
 },
 {
  "soubor": "specifikace-nw.html",
  "skupina": "produkty",
  "ikona": "📄",
  "nazev": "Specifikace Nutworld",
  "popis": "Naše specifikace výrobků ze specifikací dodavatelů — kontrola vedle originálu, nálezy, schválení, tisk/PDF",
  "v": "kvalita-dokumenty.html"
 },
 {
  "soubor": "alergeny-nastenska.html",
  "skupina": "produkty",
  "ikona": "⚠️",
  "nazev": "Alergeny — nástěnka",
  "popis": "Tisknutelný přehled pro laminaci: alergeny v provozu, pořadí výroby (Var. A + B), changeover postup, checklist před šarží.",
  "barva": "green",
  "v": "haccp.html"
 },
 {
  "soubor": "doprava.html",
  "skupina": "doprava",
  "ikona": "🚚",
  "nazev": "Doprava",
  "popis": "Všichni dopravci v jedné stránce",
  "barva": "brown",
  "nazev_puvodni": "Doprava"
 },
 {
  "soubor": "ppl.html",
  "skupina": "doprava",
  "ikona": "📮",
  "nazev": "PPL kalkulátor",
  "popis": "Cena zásilky PPL CZ + SK podle váhy",
  "stitek": "sloučit do Dopravy",
  "v": "doprava.html"
 },
 {
  "soubor": "geis.html",
  "skupina": "doprava",
  "ikona": "🚛",
  "nazev": "Geis — palety",
  "popis": "Paletová doprava Geis podle zóny a palety",
  "stitek": "sloučit do Dopravy",
  "v": "doprava.html"
 },
 {
  "soubor": "toptrans.html",
  "skupina": "doprava",
  "ikona": "🚚",
  "nazev": "TopTrans",
  "popis": "Kalkulátor dopravy TopTrans",
  "stitek": "sloučit do Dopravy",
  "v": "doprava.html"
 },
 {
  "soubor": "zasilkovna.html",
  "skupina": "doprava",
  "ikona": "📦",
  "nazev": "Zásilkovna",
  "popis": "Kalkulátor ceny Zásilkovny",
  "stitek": "sloučit do Dopravy",
  "v": "doprava.html"
 },
 {
  "soubor": "marketing-calendar.html",
  "skupina": "marketing",
  "ikona": "📅",
  "nazev": "Marketingový kalendář",
  "popis": "Q4 2026 — 10 kampaní, editovatelné produkty, stav a poznámky. Přidávej vlastní kampaně.",
  "barva": "pink",
  "archiv": 1
 },
 {
  "soubor": "reklamy.html",
  "skupina": "marketing",
  "ikona": "📈",
  "nazev": "Reklamy — Facebook a Google CZ + SK",
  "popis": "Útrata, tržby, PNO, ROAS a objednávky po kanálech za 7 dní, změny a doporučení (ranní report)",
  "stitek": "nové",
  "barva": "brown"
 },
 {
  "soubor": "hodnoceni.html",
  "skupina": "marketing",
  "ikona": "⭐",
  "nazev": "Hodnocení firemních zakázek",
  "popis": "Hvězdičky a komentáře firemních zákazníků ze stránky zakázky — průměr, filtr, odkaz na kartu",
  "stitek": "nové",
  "barva": "brown",
  "hlavni": 1
 },
 {
  "soubor": "bannery.html",
  "skupina": "marketing",
  "ikona": "🐿️",
  "nazev": "Generátor bannerů",
  "popis": "Téma, rozměry, CZ/SK → NutWorldka z Canvy + texty a logo podle značky. Archiv s vyhledáváním, uložení do Canvy.",
  "barva": "pink"
 },
 {
  "soubor": "chat.html",
  "skupina": "marketing",
  "ikona": "💬",
  "nazev": "Chat s NutWorldkou",
  "popis": "AI chat na nutworld.cz/.sk místo Smartsuppu: konverzace, odpovídání zákazníkům, předané dotazy, poptávky, co nevěděla, nastavení.",
  "barva": "pink"
 },
 {
  "soubor": "popupy.html",
  "skupina": "marketing",
  "ikona": "🎯",
  "nazev": "Popupy na e-shopu",
  "popis": "Vlastní okna na nutworld.cz/.sk místo Poptinu: kde, kdy, jak často, CZ/SK texty, NutWorldka, e-maily do Leadhubu, statistiky.",
  "barva": "pink"
 },
 {
  "soubor": "web-audit.html",
  "skupina": "marketing",
  "ikona": "📊",
  "nazev": "Web Audit: Nutworld.cz",
  "popis": "Komplexní analýza webu — hodnocení 7 oblastí, prioritní matice, doporučení pro Q4 2026. Skóre 6.8/10.",
  "stitek": "archiv",
  "barva": "brown",
  "archiv": 1
 },
 {
  "soubor": "cenik-grafika.html",
  "skupina": "lide",
  "ikona": "🖨️",
  "nazev": "Pravidla: Ceník tisků",
  "popis": "Grafika a tisk Claudia Fiori — nákupní ceny, pravidla pro zákazníka, příklady výpočtů",
  "barva": "amber",
  "v": "dokument.html"
 },
 {
  "soubor": "aplikace.html",
  "skupina": "lide",
  "ikona": "📲",
  "nazev": "Aplikace Nutworld",
  "popis": "Nástroje jako aplikace na telefonu, tabletu i počítači — ikona NutWorldky na ploše, menu podle role",
  "hlavni": 1,
  "stitek": "nové",
  "barva": "brown"
 },
 {
  "soubor": "nastenky.html",
  "skupina": "lide",
  "ikona": "🗂",
  "nazev": "Nástěnky",
  "popis": "Naše vlastní nástěnky místo Trella — zatím kopie Trella (souběžný provoz), jen na serveru s přihlášením",
  "stitek": "nové",
  "barva": "brown",
  "hlavni": 1
 },
 {
  "soubor": "lide.html",
  "skupina": "lide",
  "ikona": "👥",
  "nazev": "Lidé teď",
  "popis": "Kdo je v práci a na čem dělá (píchačka, úkoly ve výrobě, dofas), výkon proti týmu, měsíční souhrn pracovníků — jen Jan",
  "stitek": "nové",
  "barva": "brown",
  "hlavni": 1,
  "jen": ["Jan Vlček"]
 },
 {
  "soubor": "pichacky.html",
  "skupina": "lide",
  "ikona": "⏱",
  "nazev": "Píchačky",
  "popis": "Docházka zaměstnanců — příchod/odchod, denní a měsíční hodiny, sazba, výplata, export CSV",
  "stitek": "nově sdílené",
  "barva": "brown"
 },
 {
  "soubor": "kdo-co.html",
  "skupina": "lide",
  "ikona": "👁",
  "nazev": "Kdo co dělal",
  "popis": "Kdo se kdy a kde přihlásil, kdo tiskl který štítek (šarže, DMT, kusy, tiskárna), úkoly, odškrtnutí a předávky — hledání podle člověka, kódu, šarže, zakázky; rozdělané úkoly ↪ předat (Jan + vedoucí)",
  "hlavni": 1
 },
 {
  "soubor": "zamestnanci.html",
  "skupina": "lide",
  "ikona": "👥",
  "nazev": "Manažeři",
  "popis": "Přehled manažerů a jejich stavu"
 },
 {
  "soubor": "manazer.html",
  "skupina": "lide",
  "ikona": "🧑‍💼",
  "nazev": "Profil manažera",
  "popis": "Profil, dostupnost a úkoly manažera",
  "archiv": 1
 },
 {
  "soubor": "gdpr-zamestnanci.html",
  "skupina": "lide",
  "ikona": "🔐",
  "nazev": "GDPR pro zaměstnance",
  "popis": "Informace o zpracování osobních údajů zaměstnanců a brigádníků (docházka, poloha při píchnutí, chat, zdraví) — NÁVRH ke schválení",
  "stitek": "návrh",
  "barva": "brown"
 },
 {
  "soubor": "podminky-aplikace.html",
  "skupina": "lide",
  "ikona": "✍️",
  "nazev": "Podmínky používání aplikace",
  "popis": "Podmínky pro zaměstnance a brigádníky — povinný souhlas po přihlášení (spolu s GDPR informací) — NÁVRH ke schválení",
  "stitek": "návrh",
  "barva": "brown",
  "v": "gdpr-zamestnanci.html"
 },
 {
  "soubor": "podpisove-rady.html",
  "skupina": "lide",
  "ikona": "📋",
  "nazev": "Pracoviště a řády",
  "popis": "Řády k podpisu, školení, pravidla firmy na úkolové práce, priority pozic",
  "barva": "green",
  "nazev_puvodni": "Podpisové řády"
 },
 {
  "soubor": "navod-ukoly.html",
  "skupina": "lide",
  "ikona": "⏱️",
  "nazev": "Úkoly ve výrobě — návod",
  "popis": "Jak si vzít úkol, pauza, hotovo, potvrzení vedoucím; co se měří a kdo to vidí (k potvrzení v píchačce)",
  "barva": "brown",
  "v": "podpisove-rady.html"
 },
 {
  "soubor": "skoleni-dpp.html",
  "skupina": "lide",
  "ikona": "📝",
  "nazev": "Vstupní školení DPP",
  "popis": "Obecné školení k podpisu — pracovní řád, BOZP, hygiena, mobilní telefon, mlčenlivost, požár, alergeny. 12 sekcí + podpisový arch.",
  "barva": "brown",
  "v": "podpisove-rady.html"
 },
 {
  "soubor": "rozdeleni-pracovniku.html",
  "skupina": "lide",
  "ikona": "🏢",
  "nazev": "Rozdělení pracovníků",
  "popis": "B2B vs. HPP — co Nutworld může a nesmí řídit, zóny, pauzy, švarcsystém, BOZP jako provozovatel.",
  "barva": "brown",
  "v": "podpisove-rady.html"
 },
 {
  "soubor": "maorth-trans-komplet.html",
  "skupina": "lide",
  "ikona": "🤝",
  "nazev": "Firma na úkolové práce — kompletní přehled",
  "popis": "Podmínky B2B spolupráce, švarcsystém, daně, GDPR, IP, BOZP, organizace, kontrolní orgány — checklist.",
  "barva": "amber",
  "v": "podpisove-rady.html"
 },
 {
  "soubor": "podminky-maorth-trans.html",
  "skupina": "lide",
  "ikona": "📋",
  "nazev": "Podmínky s firmou na úkolové práce",
  "popis": "8 oblastí: smlouva, GDPR, autorská práva, daně, BOZP, mlčenlivost, ukončení, pojištění.",
  "barva": "brown",
  "v": "podpisove-rady.html"
 },
 {
  "soubor": "pudorysy.html",
  "skupina": "lide",
  "ikona": "🗺️",
  "nazev": "Půdorysy — zóny AG",
  "popis": "Půdorysy pracoviště s vyznačenými zónami firmy na úkolové práce — Z1AG, Z2AG (1. patro) · Z4AG (2. patro).",
  "barva": "amber",
  "v": "podpisove-rady.html"
 },
 {
  "soubor": "oznaceni-pracoviste.html",
  "skupina": "lide",
  "ikona": "🚧",
  "nazev": "Označení pracoviště",
  "popis": "BOZP, únikové cesty, potravinářský provoz, živnostenský zákon §17 — co musí být fyzicky označeno.",
  "barva": "pink",
  "v": "podpisove-rady.html"
 },
 {
  "soubor": "haccp.html",
  "skupina": "produkty",
  "ikona": "🧼",
  "nazev": "Hygiena a HACCP",
  "popis": "HACCP plán, evidence teplot, alergeny na nástěnku",
  "barva": "green",
  "nazev_puvodni": "HACCP Plán"
 },
 {
  "soubor": "teploty-formular.html",
  "skupina": "produkty",
  "ikona": "🌡️",
  "nazev": "Evidence teplot",
  "popis": "Měsíční formulář pro tisk: sklad surovin (°C + RH) a balírna. 31 řádků, prázdná pole pro ruční vyplnění.",
  "barva": "green",
  "v": "haccp.html"
 },
 {
  "soubor": "skladnik-priority.html",
  "skupina": "lide",
  "ikona": "📦",
  "nazev": "Priority skladníka",
  "popis": "8 priorit seřazených podle důležitosti — dofasování, příjem, K2, přesun ZJ/DJ, logistika, teplota, čistota.",
  "barva": "green",
  "v": "podpisove-rady.html"
 },
 {
  "soubor": "operator-balirna.html",
  "skupina": "lide",
  "ikona": "🏭",
  "nazev": "Priority operátora balírny",
  "popis": "9 priorit pro balírnu — tavení zakázek, rozvoz DJ/ZJ, míchání, krabice, čistý provoz, štítkování, sáčky.",
  "barva": "amber",
  "v": "podpisove-rady.html"
 },
 {
  "soubor": "navod-nabidky.html",
  "skupina": "lide",
  "ikona": "📖",
  "nazev": "Návod: Nabídky & Zakázky",
  "popis": "Jak zadávat nabídky, zakázky, výrobní plány — kompletní průvodce systémem",
  "barva": "green",
  "v": "dokument.html"
 },
 {
  "soubor": "wolf.html",
  "skupina": "jan",
  "ikona": "🐺",
  "nazev": "Wolf Leader Board",
  "popis": "Jednatelský přehled — obraty obchodníků po firmách, e-shop CZ+SK, reklamy, pohledávky, e-maily, úkoly, kalendář, rozvrh, poznámky (sloučeno s Já)"
 },
 {
  "soubor": "schvalit.html",
  "skupina": "jan",
  "ikona": "✅",
  "nazev": "Čeká na Jana",
  "popis": "Jedna fronta všeho ke schválení — ceny, požadavky týmu, opravy štítků, e-maily dodavatelům (náhled), reálné normy; pravidla samoschválení",
  "hlavni": 1
 },
 {
  "soubor": "darky-procistit.html",
  "skupina": "jan",
  "ikona": "🧹",
  "nazev": "Pročistit dárky",
  "popis": "Dárky prodané méně než 12× za rok — doporučení z dat (nechat / jen na objednávku / vypnout) s důvodem, rozhodnutí a vypnutí v Shoptetu CZ+SK (náhled, ↩ vrátit)",
  "v": "schvalit.html",
  "jen": ["Jan Vlček"]
 },
 {
  "soubor": "k2-odvod.html",
  "skupina": "sklad",
  "jen": ["Jan Vlček"],
  "ikona": "🅺",
  "nazev": "Odvod do K2 (zkouška)",
  "popis": "Pípni čárový kód průvodky → výrobek, kolik zbývá, materiál podle kusovníku → odvod pod tvým kódem K2. Zatím zkušebně, do K2 se nic nezapisuje."
 },
 {
  "soubor": "chybi.html",
  "skupina": "sklad",
  "jen": [
   "Jan Vlček",
   "Jana Nývltová"
  ],
  "ikona": "❗",
  "nazev": "Chybí do objednávek",
  "popis": "Co nestačí na otevřené objednávky e-shopu a zakázky firem — číslo objednávky, kontakt, co chybí; e-mail zákazníkovi nebo počkat na nákup, doobjednat (hlídá se 24/7)",
  "hlavni": 1
 },
 {
  "soubor": "nakup.html",
  "skupina": "sklad",
  "jen": [
   "Jan Vlček",
   "Jana Nývltová"
  ],
  "ikona": "📋",
  "nazev": "Objednávky u dodavatelů",
  "popis": "Co je reálně objednané u dodavatelů, kdy to dorazí a za kolik; plánované z Chybí do objednávek, ruční i vložené z e-mailu; páruje se s příjmem zboží, hlídá termíny a ceny",
  "hlavni": 1
 },
 {
  "soubor": "soukrome/zpravy/index.html",
  "skupina": "jan",
  "jen": [
   "Jan Vlček"
  ],
  "ikona": "📬",
  "nazev": "Zprávy z automatů",
  "popis": "Interní e-maily pro Honzu chodí sem místo do schránky — ranní přehled v 8:40 jednou notifikací, přes den hned",
  "stitek": "nové",
  "hlavni": 1
 },
 {
  "soubor": "soukrome/k2/index.html",
  "skupina": "jan",
  "jen": [
   "Jan Vlček"
  ],
  "ikona": "🅺",
  "nazev": "K2 board",
  "popis": "Vše z K2 na jednom místě: denní report a hlídání K2, přednostní objednávky, nákupky, příjemky a faktury, šarže K2 ↔ dodavatel, výroba a odvody, sklad → Shoptet",
  "stitek": "nové",
  "hlavni": 1
 },
 {
  "soubor": "finance.html",
  "skupina": "jan",
  "jen": [
   "Jan Vlček"
  ],
  "ikona": "💰",
  "nazev": "Finanční správa",
  "popis": "Náklady po měsících v 8 skupinách (suroviny, mzdy, obaly, marketing, doprava, nájem, software, ostatní) z faktur, reklamy a mezd od účetní; kontrola proti výpisu z Fio, dodavatelé fakturováno × zaplaceno",
  "hlavni": 1
 },
 {
  "soubor": "ukoly.html",
  "skupina": "jan",
  "ikona": "✅",
  "nazev": "Moje úkoly",
  "popis": "Janovy úkoly a rutiny",
  "archiv": 1
 },
 {
  "soubor": "claude.html",
  "skupina": "jan",
  "ikona": "🤖",
  "nazev": "Claude chat",
  "popis": "Mobilní chat s Claudem nad firemními daty",
  "archiv": 1
 },
 {
  "soubor": "dilna-tv.html",
  "skupina": "vyroba",
  "ikona": "📺",
  "nazev": "Obrazovka dílny",
  "popis": "Televize / tablet v dílně: termíny zakázek, bedny k převzetí, problémy, kontroly — obnovuje se samo",
  "skryto": 1
 },
 {
  "soubor": "kontroly-tisk.html",
  "skupina": "vyroba",
  "ikona": "📒",
  "nazev": "Deník kontrol (HACCP) — tisk",
  "popis": "Měsíční záznamy kontrol z aplikace (teplota, úklid, CCP 1/2, sanitace) pro kvalitu a SZPI",
  "skryto": 1
 },
 {
  "soubor": "navod-qr.html",
  "skupina": "vyroba",
  "ikona": "🎥",
  "nazev": "QR návodu (tisk)",
  "popis": "Arch A5 s QR na pracovní stůl — naskenuj a v aplikaci se otevře návod s fotkami",
  "skryto": 1
 },
 {
  "soubor": "postupy-darku.html",
  "skupina": "vyroba",
  "ikona": "📋",
  "nazev": "Postupy výroby dárků",
  "popis": "Standardní postup ke každému dárku: co připravit, plnění, tavení, mašle, štítek, čas na kus — karta A4 s QR na stůl",
  "v": "vyroba.html"
 },
 {
  "soubor": "predavka-tisk.html",
  "skupina": "vyroba",
  "ikona": "📤",
  "nazev": "Předávací lístek (tisk)",
  "popis": "Lístek s QR na bednu: kam jde, den, zakázka, kódy, gramáže, kusy, šarže — otevírá se z aplikace (Předat bednu)",
  "skryto": 1
 },
 {
  "soubor": "b2b.html",
  "skupina": "lide",
  "ikona": "🙏",
  "nazev": "Poděkování za poptávku (CZ)",
  "popis": "Stránka pro zákazníka po odeslání B2B poptávky",
  "skryto": 1
 },
 {
  "soubor": "b2b-sk.html",
  "skupina": "lide",
  "ikona": "🙏",
  "nazev": "Poďakovanie za dopyt (SK)",
  "popis": "Stránka pro zákazníka po odeslání B2B dopytu",
  "skryto": 1
 },
 {
  "soubor": "cajovna-cenik.html",
  "skupina": "lide",
  "ikona": "🍵",
  "nazev": "Čajovna — ceník",
  "popis": "Ceník pro zákazníka Čajovna Jan Fišer",
  "skryto": 1
 },
 {
  "soubor": "cajovna-marze.html",
  "skupina": "lide",
  "ikona": "🍵",
  "nazev": "Čajovna — marže",
  "popis": "Interní marže k ceníku Čajovna",
  "stitek": "interní",
  "skryto": 1
 },
 {
  "soubor": "hufa-cenik.html",
  "skupina": "lide",
  "ikona": "🦷",
  "nazev": "HU-FA Dental — ceník",
  "popis": "Ceník pro zákazníka HU-FA Dental",
  "skryto": 1
 },
 {
  "soubor": "hufa-marze.html",
  "skupina": "lide",
  "ikona": "🦷",
  "nazev": "HU-FA Dental — marže",
  "popis": "Interní marže k ceníku HU-FA",
  "stitek": "interní",
  "skryto": 1
 },
 {
  "soubor": "olympic-nabidka.html",
  "skupina": "lide",
  "ikona": "🏨",
  "nazev": "Olympic Palace — nabídka",
  "popis": "Nabídka pro zákazníka Olympic Palace",
  "skryto": 1
 },
 {
  "soubor": "olympic-marze.html",
  "skupina": "lide",
  "ikona": "🏨",
  "nazev": "Olympic Palace — marže",
  "popis": "Interní marže k nabídce Olympic Palace",
  "stitek": "interní",
  "skryto": 1
 },
 {
  "soubor": "czech-inn-cenik.html",
  "skupina": "lide",
  "ikona": "🏨",
  "nazev": "Czech Inn — ceník",
  "popis": "Ceník pro zákazníka Czech Inn Hotels",
  "skryto": 1
 },
 {
  "soubor": "nachod-cenik.html",
  "skupina": "lide",
  "ikona": "🏙️",
  "nazev": "Ceník Náchod",
  "popis": "Ceník pro zákazníka Náchod",
  "skryto": 1
 },
 {
  "soubor": "klient-import.html",
  "skupina": "lide",
  "ikona": "🔧",
  "nazev": "Import klienta",
  "popis": "Pomocná stránka pro import klienta",
  "stitek": "pomocná",
  "skryto": 1
 },
 {
  "soubor": "expedice/index.html",
  "skupina": "vyroba",
  "ikona": "📦",
  "nazev": "Expedice velkých odběratelů",
  "popis": "Co se kdy vyrobilo a odeslalo — Alza, Albi, Vilgain",
  "barva": "green"
 },
 {
  "soubor": "expedice/alza.html",
  "skupina": "vyroba",
  "ikona": "📦",
  "nazev": "Expedice — Alza",
  "popis": "",
  "v": "expedice/index.html"
 },
 {
  "soubor": "expedice/albi.html",
  "skupina": "vyroba",
  "ikona": "📦",
  "nazev": "Expedice — Albi",
  "popis": "",
  "v": "expedice/index.html"
 },
 {
  "soubor": "expedice/vilgain.html",
  "skupina": "vyroba",
  "ikona": "📦",
  "nazev": "Expedice — Vilgain",
  "popis": "",
  "v": "expedice/index.html"
 },
 {
  "soubor": "soukrome/krizove-situace/index.html",
  "skupina": "produkty",
  "ikona": "🚨",
  "nazev": "Krizové situace",
  "popis": "Postup při stažení výrobku — jen za přihlášením",
  "jen": ["Jan Vlček", "Jana Nývltová", "Lucie Turková"]
 },
 {
  "soubor": "moje-pohledavky.html",
  "skupina": "obchod",
  "ikona": "💰",
  "nazev": "Moje pohledávky",
  "popis": "Faktury mých firem po splatnosti, do 5 dní a s delší splatností — každý obchodník jen svoje",
  "stitek": "nové",
  "barva": "brown"
 },
 {
  "soubor": "soukrome/platby/index.html",
  "skupina": "obchod",
  "ikona": "💳",
  "nazev": "Pohledávky B2B",
  "popis": "Kdo dluží, po splatnosti, párování plateb B2B a B2C SK (Shoptet) — Jan a Jana",
  "jen": [
   "Jan Vlček",
   "Jana Nývltová"
  ]
 },
 {
  "soubor": "soukrome/platby/po-splatnosti.html",
  "skupina": "obchod",
  "ikona": "💳",
  "nazev": "Pohledávky — Po splatnosti",
  "popis": "",
  "v": "soukrome/platby/index.html",
  "jen": [
   "Jan Vlček",
   "Jana Nývltová"
  ]
 },
 {
  "soubor": "soukrome/platby/do-5-dni.html",
  "skupina": "obchod",
  "ikona": "💳",
  "nazev": "Pohledávky — Do 5 dní",
  "popis": "",
  "v": "soukrome/platby/index.html",
  "jen": [
   "Jan Vlček",
   "Jana Nývltová"
  ]
 },
 {
  "soubor": "soukrome/platby/delsi-splatnosti.html",
  "skupina": "obchod",
  "ikona": "💳",
  "nazev": "Pohledávky — Delší splatnosti",
  "popis": "",
  "v": "soukrome/platby/index.html",
  "jen": [
   "Jan Vlček",
   "Jana Nývltová"
  ]
 },
 {
  "soubor": "soukrome/platby/b2c-sk.html",
  "skupina": "obchod",
  "ikona": "💳",
  "nazev": "Pohledávky — B2C SK převody",
  "popis": "",
  "v": "soukrome/platby/index.html",
  "jen": [
   "Jan Vlček",
   "Jana Nývltová"
  ]
 }
];
