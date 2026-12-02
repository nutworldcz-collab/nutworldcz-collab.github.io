// Shared search for the tool pages (Jan 2026-12-02: „vyhledávání nefunguje na klíčová slova“).
// nwHledej(query, ...parts): every word of the query must appear somewhere in the parts — any order,
// without diacritics and case (liskove = Lískové), numbers/null/arrays/objects are fine (no crash on a numeric code).
(function () {
  const fold = v => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v))
    .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  window.nwFold = fold;
  window.nwSlova = q => fold(q).split(/[\s,;]+/).filter(Boolean);
  window.nwHledej = (q, ...parts) => {
    const ws = (Array.isArray(q) ? q : [q]).flatMap(window.nwSlova);
    if (!ws.length) return true;
    const h = parts.map(fold).join(' ');
    return ws.every(w => h.includes(w));
  };
})();
