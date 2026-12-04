/* Yupavideo · Fondo para personas: deja a las personas y cambia lo que hay detrás.
   Todo pasa en esta computadora (MediaPipe Selfie Segmenter de Google, licencia Apache 2.0, carpeta personas/): ninguna imagen sale a internet.
   Se carga solo cuando se enciende. Pensado para personas cerca de la cámara; con público lejano el recorte no es fiable. */
(function () {
  'use strict';
  const BASE = new URL('personas/', document.currentScript.src).href, MW = 384, MH = 216;
  let seg = null, cargando = null, ts = 0;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const chico = lienzo(MW, MH), gc = chico.getContext('2d', { alpha: false });
  const masc = lienzo(MW, MH), gm = masc.getContext('2d');
  const per = lienzo(2, 2), gp = per.getContext('2d');
  const borr = lienzo(2, 2), gb = borr.getContext('2d', { alpha: false });
  let prev = new Float32Array(MW * MH), pix = gm.createImageData(MW, MH), hayMasc = false, ms = 0, turno = 0;

  async function crear(delegate, vision, fs) {
    return vision.ImageSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: BASE + 'selfie_segmenter.tflite', delegate }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false });
  }
  function cargar() {
    if (seg) return Promise.resolve();
    if (!cargando) cargando = (async () => {
      const vision = await import(BASE + 'vision_bundle.mjs');
      const fs = await vision.FilesetResolver.forVisionTasks(BASE.replace(/\/$/, ''));
      let s; try { s = await crear('GPU', vision, fs); } catch (e) { s = await crear('CPU', vision, fs); }
      // Una pasada en vacío: el primer uso compila y tarda; así no se nota al aire
      gc.fillStyle = '#000'; gc.fillRect(0, 0, MW, MH);
      s.segmentForVideo(chico, ts = Math.max(ts + 1, performance.now()), () => { });
      seg = s;
    })().catch(e => { cargando = null; throw e; });
    return cargando;
  }
  function segmentar(fuente) {
    const t0 = performance.now();
    gc.drawImage(fuente, 0, 0, MW, MH);
    ts = Math.max(ts + 1, t0);
    seg.segmentForVideo(chico, ts, r => {
      const m = r.confidenceMasks && r.confidenceMasks[0]; if (!m) return;
      const a = m.getAsFloat32Array(), d = pix.data, n = Math.min(a.length, prev.length);
      for (let i = 0, j = 3; i < n; i++, j += 4) {
        // se promedia con el cuadro anterior: el borde no parpadea
        const v = prev[i] = prev[i] * .35 + a[i] * .65;
        const k = v <= .3 ? 0 : v >= .7 ? 1 : (v - .3) / .4;
        d[j] = k * k * (3 - 2 * k) * 255;
      }
      hayMasc = true;
    });
    gm.putImageData(pix, 0, 0);
    ms = ms ? ms * .9 + (performance.now() - t0) * .1 : performance.now() - t0;
  }
  /* Pinta el programa con el fondo elegido. Devuelve false si aún no está listo (se pinta normal). cfg = {tipo, c1, c2, img, esc, vid} */
  function pintar(c, W, H, f, fw, fh, cfg) {
    if (!seg) return false;
    // Si la computadora va justa, el recorte se calcula en un cuadro de cada dos; el video sigue fluido
    if (ms < 18 || (turno++ & 1) === 0 || !hayMasc) segmentar(f);
    if (!hayMasc) return false;
    const e = Math.min(W / fw, H / fh), dw = Math.round(fw * e), dh = Math.round(fh * e), x = (W - dw) / 2, y = (H - dh) / 2;
    if (per.width !== dw || per.height !== dh) { per.width = dw; per.height = dh; }
    gp.globalCompositeOperation = 'copy'; gp.drawImage(f, 0, 0, dw, dh);
    gp.globalCompositeOperation = 'destination-in'; gp.imageSmoothingEnabled = true; gp.imageSmoothingQuality = 'high'; gp.drawImage(masc, 0, 0, dw, dh);
    if (cfg.tipo === 'desenfoque') {      // achicar y agrandar dos veces: desenfoca sin costo
      const bw = 48, bh = Math.max(2, Math.round(48 * fh / fw)); if (borr.width !== bw || borr.height !== bh) { borr.width = bw; borr.height = bh; }
      gb.imageSmoothingQuality = 'high'; gb.drawImage(f, 0, 0, bw, bh);
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      const k = Math.max(W / bw, H / bh) * 1.05; c.drawImage(borr, (W - bw * k) / 2, (H - bh * k) / 2, bw * k, bh * k);
    } else if (cfg.tipo === 'escena' && window.YVEscenas && YVEscenas.pintar(c, W, H, cfg.esc, performance.now() / 1000)) {
      // fondo con movimiento: ya quedó pintado
    } else if (cfg.tipo === 'video' && cfg.vid && cfg.vid.readyState >= 2 && cfg.vid.videoWidth) {
      const v = cfg.vid, k = Math.max(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k; if (v.paused) v.play().catch(() => { }); c.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
    } else if (cfg.tipo === 'imagen' && cfg.img && cfg.img.complete && cfg.img.naturalWidth) {
      const im = cfg.img, k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; c.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    } else {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, cfg.c1 || '#0C1A2E'); g.addColorStop(1, cfg.c2 || cfg.c1 || '#0C1A2E'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    c.drawImage(per, x, y);
    return true;
  }
  window.YVFondo = { cargar, pintar, listo: () => !!seg, ms: () => Math.round(ms), olvidar() { prev.fill(0); hayMasc = false; } };
})();
