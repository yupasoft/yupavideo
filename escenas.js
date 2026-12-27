/* Yupavideo · Fondos con movimiento para detrás de las personas. Dibujados por código en un lienzo: sin fotos ni derechos de terceros.
   Los mismos nombres de Yupaletras. Se dibujan a 960×540 y se agrandan: un fondo suave no lo nota y cuesta poco.
     YVEscenas.lista                       [{id, nombre}]
     YVEscenas.pintar(c, W, H, id, t)      llena el lienzo c (t en segundos)
     YVEscenas.mini(lienzo, id, t)         lo mismo en un lienzo chico, para el botón */
(function () {
  'use strict';
  const A = 960, B = 540, TAU = Math.PI * 2, sen = Math.sin;
  const azar = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const varios = (semilla, n, f) => { const r = azar(semilla), v = []; for (let i = 0; i < n; i++) v.push(f(r)); return v; };
  function cielo(g, ps) { const d = g.createLinearGradient(0, 0, 0, B); ps.forEach(p => d.addColorStop(p[0], p[1])); g.globalAlpha = 1; g.fillStyle = d; g.fillRect(0, 0, A, B); }
  function halo(g, x, y, r, rgb, op, ry) {
    if (op <= 0) return; g.save(); g.translate(x, y); if (ry) g.scale(1, ry);
    const d = g.createRadialGradient(0, 0, 0, 0, 0, r); d.addColorStop(0, `rgba(${rgb},${op})`); d.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = d; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
  }
  function rayos(g, cx, cy, n, ancho, giro, op) {
    g.fillStyle = `rgba(255,255,255,${op})`;
    for (let i = 0; i < n; i++) { const a = giro + i * TAU / n; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 1300, cy + sen(a) * 1300); g.lineTo(cx + Math.cos(a + ancho) * 1300, cy + sen(a + ancho) * 1300); g.fill(); }
  }
  function cerros(g, base, alto, largo, fase, color) {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, B);
    for (let x = 0; x <= A; x += 12) g.lineTo(x, base - alto * (.5 + .34 * sen(x / largo + fase) + .16 * sen(x / largo * 2.3 + fase * 1.7)));
    g.lineTo(A, B); g.fill();
  }
  const EST = varios(7, 120, r => ({ x: r() * A, y: r() * B * .8, r: .5 + r() * r() * 1.6, f: r() * TAU, v: 1.2 + r() * 1.8 }));
  function estrellas(g, t) { g.fillStyle = '#fff'; for (const e of EST) { g.globalAlpha = .6 + .4 * sen(t * .8 * e.v + e.f); g.beginPath(); g.arc(e.x, e.y, e.r, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  const LUZ = varios(131, 30, r => ({ x: r() * A, y: r() * B, r: 18 + r() * 60, o: .14 + r() * .28, f: r() * TAU, v: .18 + r() * .3 }));
  const COL = ['255,217,160', '255,255,255', '255,159,177'];
  const PAR = varios(353, 130, r => ({ x: r(), y: r(), v: r(), r: r(), f: r() * TAU }));      // puntos sueltos: chispas, lluvia, estrellas, papelitos
  const NUB = varios(317, 7, r => ({ x: 0, y: 0, v: 0, k: 0, o: .5, b: Array.from({ length: 5 }, (_, j) => ({ x: (j - 2) * 47, y: -(2 - Math.abs(j - 2)) * 11 + r() * 9, r: .4 + r() * .2 })) })).map((l, i) => { const c = i > 3; return Object.assign(l, { x: c ? (i - 4) / 3 : i / 4 + .06, y: c ? 350 + (i * 61) % 130 : 95 + (i * 53) % 125, v: c ? 72 : 44, k: c ? 1.9 : 1, o: c ? .62 : .42 }); });
  const LLA = varios(331, 13, r => ({ x: 0, h: 140 + r() * 145, w: 64 + r() * 38, v: 2.6 + r() * 2, f: r() * TAU })).map((l, i) => Object.assign(l, { x: i * 80 }));
  const CONF = ['#2ED3B7', '#F2A93B', '#ffffff', '#ff6fa8', '#7ea2ff'];
  const E = {
    amanecer: ['Amanecer', (g, t) => {
      cielo(g, [[0, '#081a3a'], [.42, '#2f3a7c'], [.68, '#b65a4e'], [.86, '#f0a257'], [1, '#ffd78a']]); rayos(g, A / 2, 450, 14, .12, t * .06, .07);
      halo(g, A / 2, 450, 350, '255,241,192', .8 + .15 * sen(t * .7)); cerros(g, 440, 80, 150, .6, '#4a3566'); cerros(g, 475, 60, 110, 2.1, '#2b2350'); cerros(g, 510, 45, 90, 4, '#131231');
    }],
    cruz: ['Cruz al atardecer', (g, t) => {
      cielo(g, [[0, '#150d30'], [.4, '#54286a'], [.72, '#d2603f'], [1, '#f6b469']]); rayos(g, A / 2, 240, 16, .1, t * .07, .08); halo(g, A / 2, 240, 290, '255,230,168', .75 + .15 * sen(t * .8)); cerros(g, 460, 40, 190, 1, '#2a1838');
      g.fillStyle = '#0c0917'; g.beginPath(); g.moveTo(0, B); g.lineTo(0, 480); g.quadraticCurveTo(240, 420, 480, 352); g.quadraticCurveTo(720, 420, A, 480); g.lineTo(A, B); g.fill(); g.fillRect(470, 154, 20, 210); g.fillRect(424, 201, 112, 18);
    }],
    noche: ['Noche estrellada', (g, t) => {
      cielo(g, [[0, '#02040f'], [.55, '#0a1a3c'], [1, '#1c3d69']]); estrellas(g, t); halo(g, 757, 124, 115, '223,233,255', .4 + .14 * sen(t * .6));
      g.fillStyle = '#f3f0dc'; g.beginPath(); g.arc(757, 124, 33, 0, TAU); g.fill(); cerros(g, 470, 110, 70, 1.4, '#0b1730'); cerros(g, 515, 80, 60, 3, '#050a17');
    }],
    montanas: ['Montañas', (g, t) => {
      cielo(g, [[0, '#0c2444'], [.5, '#2c5a88'], [1, '#86b0d2']]); cerros(g, 360, 150, 95, .4, '#5c86ae'); halo(g, 315 + 200 * sen(t * .22), 352, 470, '255,255,255', .45, .12);
      cerros(g, 420, 130, 80, 2.2, '#3a648d'); halo(g, 675 - 210 * sen(t * .19), 412, 520, '255,255,255', .4, .1); cerros(g, 475, 110, 70, 4, '#1d3f63'); cerros(g, 525, 70, 60, 5.4, '#0b2038');
    }],
    rayos: ['Rayos de luz', (g, t) => {
      const d = g.createRadialGradient(A / 2, 0, 0, A / 2, 0, A * .75); d.addColorStop(0, '#3c78b8'); d.addColorStop(.5, '#0d2547'); d.addColorStop(1, '#040915'); g.fillStyle = d; g.fillRect(0, 0, A, B);
      const z = g.createLinearGradient(0, 0, 0, 600); z.addColorStop(0, 'rgba(255,255,255,.34)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.save(); g.translate(A / 2, -60); g.rotate(.09 * sen(t * .35));
      [[-520, -330], [-250, -120], [-60, 70], [150, 300], [380, 470], [560, 760]].forEach(([a, b], i) => { g.globalAlpha = .62 + .36 * sen(t * (.5 + i * .13) + i * 1.9); g.beginPath(); g.moveTo(a * .05, 0); g.lineTo(b * .05, 0); g.lineTo(b * .95, 660); g.lineTo(a * .95, 660); g.fill(); });
      g.restore(); g.globalAlpha = 1;
    }],
    luces: ['Luces', (g, t) => {
      cielo(g, [[0, '#160d2b'], [.55, '#3b1d4c'], [1, '#7b3d3f']]);
      LUZ.forEach((l, i) => halo(g, l.x + 20 * sen(t * l.v * .8 + l.f), l.y - 48 * sen(t * l.v + l.f), l.r, COL[i % 3], l.o * (.8 + .2 * sen(t + l.f))));
    }],
    aurora: ['Aurora', (g, t) => {
      cielo(g, [[0, '#01060f'], [.6, '#06182b'], [1, '#0c2c3c']]); estrellas(g, t); g.save(); g.translate(A / 2, 225); g.rotate(-.17);
      halo(g, -90 + 85 * sen(t * .28), -35 + 12 * sen(t * .4), 560, '46,211,183', .55 + .18 * sen(t * .5), .16); halo(g, 130 - 95 * sen(t * .21), 22, 500, '91,124,250', .45 + .15 * sen(t * .4 + 2), .15);
      halo(g, -160 + 60 * sen(t * .25 + 1), 66, 420, '180,92,255', .36 + .14 * sen(t * .45 + 4), .15); g.restore(); cerros(g, 490, 80, 70, 2, '#040b14'); cerros(g, 522, 50, 55, 4.2, '#02060c');
    }],
    aguas: ['Aguas', (g, t) => {
      cielo(g, [[0, '#051b29'], [.5, '#0a3f50'], [1, '#106672']]); halo(g, A / 2, 90, 470, '191,243,238', .32 + .12 * sen(t * .6), .42);
      [[225, 18, .05, 12], [292, 21, .06, -8], [352, 17, .07, 16], [412, 24, .08, -11], [472, 20, .1, 14]].forEach(([y, h, o, v], i) => { g.fillStyle = `rgba(255,255,255,${o})`; g.beginPath(); g.moveTo(0, B); for (let x = 0; x <= A; x += 12) g.lineTo(x, y + h * .5 * sen((x + t * v) / 38 + i)); g.lineTo(A, B); g.fill(); });
    }],
    nubes: ['Cielo con nubes', (g, t) => {
      cielo(g, [[0, '#1c5a9e'], [.6, '#5ba0d8'], [1, '#bfe0f2']]); halo(g, 750, 98, 250, '255,246,214', .75 + .15 * sen(t * 1.4));
      for (const l of NUB) { const an = A + 400, x = ((l.x * an - t * l.v) % an + an) % an - 200; for (const b of l.b) halo(g, x + b.x * l.k, l.y + b.y * l.k, 82 * l.k, '255,255,255', l.o, b.r); }
    }],
    fuego: ['Fuego', (g, t) => {
      cielo(g, [[0, '#0b0508'], [.55, '#2a0d0a'], [1, '#7a2408']]); halo(g, A / 2, B, 660, '255,122,26', .6 + .12 * sen(t * 3.6), .48);
      for (const l of LLA) {
        const h = l.h * (.95 + .22 * sen(t * l.v + l.f)), x = l.x, w = l.w, s = 26 * sen(t * l.v * .8 + l.f * 2), d = g.createRadialGradient(x, B, 0, x, B, h);
        d.addColorStop(0, 'rgba(255,233,160,.9)'); d.addColorStop(.35, 'rgba(255,154,42,.7)'); d.addColorStop(1, 'rgba(212,42,8,0)'); g.fillStyle = d;
        g.beginPath(); g.moveTo(x - w, B + 10); g.bezierCurveTo(x - w, B - h * .45, x - w * .2 + s * .4, B - h * .5, x + s, B - h); g.bezierCurveTo(x + w * .25 + s * .4, B - h * .55, x + w, B - h * .4, x + w, B + 10); g.fill();
      }
      g.fillStyle = '#ffc25a'; for (const p of PAR) { const y = ((p.y * B - t * (60 + 70 * p.v)) % B + B) % B; g.globalAlpha = .3 + .7 * y / B; g.beginPath(); g.arc(p.x * A + 14 * sen(t * 1.6 + p.f), y, 1 + 2 * p.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
    }],
    lluvia: ['Lluvia de luz', (g, t) => {
      cielo(g, [[0, '#0a1440'], [.6, '#1c1a5a'], [1, '#4a2470']]); halo(g, A / 2, 0, 620, '122,168,255', .5 + .12 * sen(t * 2), .5);
      for (const p of PAR) { const l = 40 + 80 * p.v, an = B + l, y = ((p.y * an + t * (90 + 190 * p.v)) % an), x = p.x * A, d = g.createLinearGradient(0, y - l, 0, y); d.addColorStop(0, 'rgba(219,232,255,0)'); d.addColorStop(1, `rgba(219,232,255,${.25 + .6 * p.v})`); g.fillStyle = d; g.fillRect(x, y - l, 1 + 1.6 * p.v, l); }
    }],
    ondas: ['Ondas de color', (g, t) => {
      cielo(g, [[0, '#0d1033'], [1, '#2a0f45']]);
      [[172, 48, -37, '91,124,250', .8], [278, 56, 53, '46,211,183', .75], [390, 41, 68, '255,95,162', .65]].forEach(([y0, h, v, rgb, o]) => {
        const y = y0 + 18 * sen(t * .9), d = g.createLinearGradient(0, y - h, 0, y + 248); d.addColorStop(0, `rgba(${rgb},${o})`); d.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = d;
        g.beginPath(); g.moveTo(0, y + 248); for (let x = 0; x <= A; x += 12) g.lineTo(x, y - h * sen((x + t * v) / 480 * TAU)); g.lineTo(A, y + 248); g.fill();
      });
    }],
    viaje: ['Viaje a las estrellas', (g, t) => {
      const d = g.createRadialGradient(A / 2, B / 2, 0, A / 2, B / 2, 700); d.addColorStop(0, '#26306e'); d.addColorStop(.5, '#0c1033'); d.addColorStop(1, '#03040d'); g.fillStyle = d; g.fillRect(0, 0, A, B); halo(g, A / 2, B / 2, 225, '165,139,255', .45 + .13 * sen(t * 2));
      g.fillStyle = '#fff'; for (const p of PAR) { const z = (p.y + t / 6) % 1, k = .1 + 2.2 * z * z, a = p.x * TAU, q = 60 + 450 * p.v; g.globalAlpha = Math.min(1, z * 5, (1 - z) * 6); g.beginPath(); g.arc(A / 2 + Math.cos(a) * q * k, B / 2 + sen(a) * q * k, .5 + (.7 + p.r) * k, 0, TAU); g.fill(); } g.globalAlpha = 1;
    }],
    fiesta: ['Celebración', (g, t) => {
      cielo(g, [[0, '#3b1470'], [.6, '#7a1f7e'], [1, '#c2416b']]); halo(g, A / 2, 45, 570, '255,217,138', .45 + .13 * sen(t * 2.6), .55);
      PAR.slice(0, 80).forEach((p, i) => { const k = .7 + .8 * p.r, an = B + 40, y = (p.y * an + t * (55 + 65 * p.r)) % an - 20; g.save(); g.globalAlpha = .5 + .45 * p.r; g.translate(p.x * A + 16 * sen(t * 1.5 + p.f), y); g.rotate(p.f + t * (i % 2 ? 2.6 : -3.2)); g.fillStyle = CONF[i % 5]; g.fillRect(-3.4 * k, -6.4 * k, 6.8 * k, 12.8 * k); g.restore(); });
    }]
  };
  // Cuánto se acelera cada escena de antes: ninguna queda lenta (pedido de Christian, 2026-12-27). Las estrellas ya titilaban bien: van aparte
  const RITMO = { amanecer: 2.2, cruz: 2.2, noche: 1.5, montanas: 3, rayos: 2, luces: 2.2, aurora: 2.2, aguas: 3.5 };
  const hoja = document.createElement('canvas'); hoja.width = A; hoja.height = B; const gh = hoja.getContext('2d', { alpha: false });
  function pintar(c, W, H, id, t) {
    const e = E[id]; if (!e) return false;
    e[1](gh, t * (RITMO[id] || 1)); const k = Math.max(W / A, H / B); c.imageSmoothingEnabled = true; c.drawImage(hoja, (W - A * k) / 2, (H - B * k) / 2, A * k, B * k); return true;
  }
  // Directo al tamaño chico: mover las miniaturas casi no cuesta
  function mini(l, id, t) { const g = l.getContext('2d'), k = Math.max(l.width / A, l.height / B); if (!E[id]) return; g.setTransform(k, 0, 0, k, (l.width - A * k) / 2, (l.height - B * k) / 2); E[id][1](g, t * (RITMO[id] || 1)); }
  window.YVEscenas = { lista: Object.keys(E).map(id => ({ id, nombre: E[id][0] })), pintar, mini };
})();
