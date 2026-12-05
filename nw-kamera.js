// Shared live camera for the QR scanners (dofasy, sklad in the app, worker cards). Jan 2026-12-05: on a new Android
// phone the camera stayed black → camera prompt alone, autoplay, a black / dead lens → next back camera (once round),
// 🔄 switch by hand, clear hint what to do, and NWKamera.zFotky(file) = read the QR from a photo (sure fallback).
(function () {
  if (window.NWKamera) return;
  const chyba = e => ({
    NotAllowedError: 'Kamera je pro aplikaci zakázaná. Android: podrž ikonu aplikace → Informace o aplikaci → Oprávnění → Fotoaparát → Povolit (v Chrome: ikonka vlevo od adresy → Oprávnění). Nebo použij 📸 Vyfotit.',
    NotReadableError: 'Kameru drží jiná aplikace (Fotoaparát, videohovor) — zavři ji a zkus znovu, nebo použij 📸 Vyfotit.',
    NotFoundError: 'Telefon kameru nenašel — použij 📸 Vyfotit.',
    OverconstrainedError: 'Tahle kamera nejde — ťukni 🔄 Jiná kamera nebo 📸 Vyfotit.',
  }[e && e.name] || 'Kamera nejde spustit — použij 📸 Vyfotit, nebo napiš kód ručně.');

  let jsqrP = null;
  const jsqr = () => window.jsQR ? Promise.resolve() : (jsqrP = jsqrP || new Promise((ok, no) => {
    const sc = document.createElement('script'); sc.src = window.NW_JSQR_SRC || '/vendor/jsQR-1.4.0.js';   // login page (no session yet) → /_auth/js/jsqr.js
    sc.onload = ok; sc.onerror = () => { jsqrP = null; no(new Error('jsQR')); };
    document.head.appendChild(sc); }));

  // v = <video>, opt = {stav(text, isErr), sw: <button> for switching (optional), hd: true = ask 1080p, onStart()}
  function NWKamera(v, opt) {
    opt = opt || {}; const stav = opt.stav || (() => {});
    v.setAttribute('playsinline', ''); v.muted = true; v.autoplay = true;
    let stream = null, cams = [], i = -1, gen = 0, mon = 0, off = false, tries = 0;
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', {willReadFrequently: true});
    const stopS = () => { clearInterval(mon); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
    const next = () => { if (cams.length > 1) { i = (i + 1) % cams.length; start(cams[i].deviceId); } };
    async function start(id) {
      const my = ++gen; stopS(); stav('Spouštím kameru…');
      const base = opt.hd ? {width: {ideal: 1920}, height: {ideal: 1080}} : {};
      let st;
      try { st = await navigator.mediaDevices.getUserMedia({video: id ? {...base, deviceId: {exact: id}} : {...base, facingMode: 'environment'}, audio: false}); }
      catch (e) { if (id && e.name === 'OverconstrainedError') return start(); stav(chyba(e), true); return; }
      if (off || my !== gen) { st.getTracks().forEach(t => t.stop()); return; }
      stream = st; v.srcObject = st; v.play().catch(() => {});
      if (!cams.length) try {
        cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
        const cur = st.getVideoTracks()[0] && st.getVideoTracks()[0].getSettings().deviceId;
        i = Math.max(0, cams.findIndex(d => d.deviceId === cur));
      } catch (e) {}
      if (opt.sw) opt.sw.hidden = cams.length < 2;
      if (opt.onStart) opt.onStart();
      // black / no picture for ~3 s → this lens is a dud (wide / depth camera on some Androids) → try the next one
      const t0 = Date.now(); let dark = 0;
      mon = setInterval(() => {
        if (off || my !== gen) return clearInterval(mon);
        let black = !v.videoWidth;
        if (!black) { cv.width = 64; cv.height = 48; cx.drawImage(v, 0, 0, 64, 48);
          const px = cx.getImageData(0, 0, 64, 48).data; let s = 0; for (let k = 0; k < px.length; k += 4) s += px[k] + px[k + 1] + px[k + 2];
          black = s / (px.length / 4 * 3) < 6; }
        dark = black ? dark + 1 : 0;
        if (Date.now() - t0 > 3000 && dark >= 6) {
          clearInterval(mon);
          if (cams.length > 1 && tries++ < cams.length - 1) return next();
          v.play().catch(() => {}); stav('Obraz je černý? Ťukni 📸 Vyfotit — vyfotíš kód normálním foťákem.', true);
        }
      }, 500);
    }
    if (opt.sw) { opt.sw.hidden = true; opt.sw.onclick = () => { tries = cams.length; next(); }; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) stav('Tady živá kamera nejde — použij 📸 Vyfotit.', true);
    else start();
    return {stop() { off = true; stopS(); }};
  }
  // QR / barcode text from a photo ('' = nothing found)
  NWKamera.zFotky = async file => {
    const bmp = await createImageBitmap(file);
    if ('BarcodeDetector' in window) { try { const r = await new BarcodeDetector().detect(bmp); if (r.length) return r[0].rawValue; } catch (e) {} }
    await jsqr();
    const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    const cx = cv.getContext('2d', {willReadFrequently: true}); cx.drawImage(bmp, 0, 0, cv.width, cv.height);
    const q = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, {inversionAttempts: 'attemptBoth'});
    return q ? q.data : '';
  };
  NWKamera.jsQR = jsqr;
  NWKamera.chyba = chyba;
  window.NWKamera = NWKamera;
})();
