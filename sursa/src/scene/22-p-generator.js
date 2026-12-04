  /* ---------- piese pentru generatorul pe gaz: materialele lui, grupul in container, postul de reglare-masurare, teava de gaz pe suporti ---------- */
  function genMats() {                        // galbenul tevilor de gaz si placutele „A” / „B” ale celor doua alimentari din retea (o singura textura, jumatate pentru fiecare litera)
    if (SH.gasY) return;
    SH.gasY = M(0xf2c200, { roughness: 0.42, metalness: 0.15, env: 1.2 });
    TEX.tagAB = canvasTex(128, 64, function (g, w, h) {
      g.fillStyle = '#f4f4ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#17191b'; g.lineWidth = 4; g.strokeRect(3, 3, 58, 58); g.strokeRect(67, 3, 58, 58);
      g.fillStyle = '#17191b'; g.font = '700 50px "Barlow Semi Condensed", "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A', 32, 35); g.fillText('B', 96, 35);
    }, { repeat: false, keep: true });
    SH.tagAB = M(0xffffff, { map: TEX.tagAB, roughness: 0.6 });
    THERM.push({ m: SH.gasY, hot: 0x2a3080, base: SH.gasY.color.getHex(), map: null, metal: SH.gasY.metalness });
    THERM.push({ m: SH.tagAB, hot: 0x25307e, base: 0xffffff, map: TEX.tagAB });
  }
  function tagAB(parent, b, s, x, y, z, rotY) {      // placuta patrata cu litera A (b = 0) sau B (b = 1), cu latura s; fara rotatie priveste spre +z
    addGeo(parent, unit('tagAB' + b, function () { var g = new T.PlaneGeometry(1, 1), u = g.attributes.uv, i; for (i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 0.5 + b * 0.5); return g; }), SH.tagAB, x, y, z, s, s, 1, rotY ? [0, rotY, 0] : null, false);
    box(parent, s + 0.03, s + 0.03, 0.012, SH.steel, x - Math.sin(rotY || 0) * 0.008, y, z - Math.cos(rotY || 0) * 0.008, false, rotY ? [0, rotY, 0] : null);     // tabla din spatele placutei
  }
  function gasPipe(parent, pts, r) {           // teava de gaz prin punctele date (x, y, z), cu cot rotunjit la fiecare schimbare de directie
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.sqrt(dx * dx + dy * dy + dz * dz);
      cyl(parent, r, r, len, SH.gasY, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 10, Math.abs(dy) > 0.5 * len ? null : Math.abs(dx) > Math.abs(dz) ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]);
      if (i < pts.length - 1) sph(parent, r * 1.12, SH.gasY, b[0], b[1], b[2], true, 1, 1);
    }
  }
  function gasValve(parent, x, y, z, r, alongX) {    // robinet cu sfera: corp intre doua flanse, maneta rosie
    var rot = alongX === 2 ? null : alongX ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0];
    cyl(parent, r * 1.9, r * 1.9, r * 2.6, SH.steel, x, y, z, 10, rot);
    cyl(parent, r * 2.5, r * 2.5, r * 0.5, SH.steel, x - (alongX === 1 ? r * 1.6 : 0), y - (alongX === 2 ? r * 1.6 : 0), z - (alongX ? 0 : r * 1.6), 10, rot, false);
    cyl(parent, r * 2.5, r * 2.5, r * 0.5, SH.steel, x + (alongX === 1 ? r * 1.6 : 0), y + (alongX === 2 ? r * 1.6 : 0), z + (alongX ? 0 : r * 1.6), 10, rot, false);
    if (alongX === 2) box(parent, 0.04, 0.04, r * 6, SH.red, x - r * 2.3, y, z + r * 1.5, false); else box(parent, alongX ? r * 6 : 0.04, 0.04, alongX ? 0.04 : r * 6, SH.red, x + (alongX ? r * 1.5 : 0), y + r * 2.4, z + (alongX ? 0 : r * 1.5), false);
  }
  function gasSupport(parent, x, y0, z, yPipe, r) {  // suport jos: talpa de beton, stalp, sa si brida peste teava
    box(parent, 0.34, 0.1, 0.34, SH.base, x, y0 + 0.05, z, false);
    box(parent, 0.07, yPipe - r - y0 - 0.1, 0.07, SH.steel, x, (yPipe - r + y0 + 0.1) / 2, z, false);
    box(parent, 0.1, 0.03, r * 2 + 0.14, SH.steel, x, yPipe - r - 0.015, z, false);
    box(parent, 0.05, r * 2 + 0.03, r * 2 + 0.05, SH.steel, x, yPipe + 0.005, z, false);
  }
  function genset(parent, x, z, len) {
    // Grup electrogen pe gaz natural, de circa 2 MW, in container antifonic de 12 x 3 x 3 m, lung pe z: radiatorul si priza de aer la capatul -z (nord),
    // alternatorul, tabloul de comanda si cablurile la capatul +z (sud), rampa de gaz pe fata -x (vest). Sta pe platforma (y = 0,2), pe fundatie de beton.
    // Un singur fel de umbra pe material, ca tot grupul sa se deseneze din putine bucati. Intoarce varful cosului si punctul unde ajunge teava de gaz.
    var w = 3.0, h = 3.0, P = 0.2, yp = P + 0.25, yb = yp + 0.2, top = yb + h, fine = !Q.lite, i, sd, zd;
    box(parent, w + 0.8, 0.25, len + 0.8, SH.base, x, P + 0.125, z, false);                                       // fundatia de beton, 25 cm peste platforma
    box(parent, w + 0.04, 0.2, len + 0.04, SH.dark, x, yp + 0.1, z, false);                                       // sasiul
    box(parent, w, h, len, SH.contDark, x, yb + h / 2, z);
    box(parent, w + 0.06, 0.1, len + 0.06, SH.dark, x, top + 0.05, z, false);                                     // rama acoperisului
    box(parent, w * 0.8, h * 0.72, 0.06, SH.louver, x, yb + h * 0.5, z - len / 2 - 0.03, false);                  // priza de aer cu jaluzele, la capatul de nord
    box(parent, w * 0.8, h * 0.24, 0.06, SH.louver, x, yb + h * 0.82, z + len / 2 + 0.03, false);                 // aerisirea camerei tabloului, sus, la capatul de sud
    for (sd = -1; sd <= 1; sd += 2) {
      box(parent, 0.05, h * 0.5, len * 0.2, SH.louver, x + sd * (w / 2 + 0.02), yb + h * 0.56, z - len * 0.34, false);     // prize de aer pe laterale, in dreptul motorului
      if (fine) for (i = -1; i <= 1; i += 2) box(parent, 0.1, 0.14, 0.2, SH.steel, x + sd * (w / 2 - 0.1), top + 0.12, z + i * len * 0.44);   // urechi de ridicare
      for (i = 0; i <= 3; i++) {                                                                                  // usile de serviciu ale camerei motorului: rosturi si manere
        zd = z - len * 0.2 + i * len * 0.2;
        box(parent, 0.03, h * 0.82, 0.05, SH.dark, x + sd * (w / 2 + 0.015), yb + h * 0.47, zd, false);
        if (fine && i < 3) box(parent, 0.05, 0.28, 0.05, SH.steel, x + sd * (w / 2 + 0.04), yb + h * 0.45, zd + len * 0.17);
      }
    }
    // usa tabloului de comanda, pe fata de vest, la capatul de sud: usa de otel cu vizor, lampa de stare, oprire de urgenta
    var zc = z + len * 0.43, xw = x - w / 2;
    box(parent, 0.05, 2.05, 0.95, SH.steel, xw - 0.025, yb + 1.075, zc);
    box(parent, 0.012, 0.3, 0.4, SH.dark, xw - 0.056, yb + 1.55, zc, false); box(parent, 0.012, 0.2, 0.2, SH.hazard, xw - 0.056, yb + 1.05, zc, false);
    box(parent, 0.05, 0.14, 0.04, SH.dark, xw - 0.07, yb + 1.0, zc + 0.38, false);
    box(parent, 0.08, 0.1, 0.1, SH.led, xw - 0.04, yb + 2.3, zc, false); box(parent, 0.08, 0.14, 0.14, SH.red, xw - 0.04, yb + 1.3, zc - 0.68, false);
    box(parent, 0.02, 0.2, 0.4, SH.stripe, xw - 0.03, yb + 2.1, z + len * 0.1, false);
    // pe acoperis: radiatorul cu trei ventilatoare (spre nord), evacuarea aerului cald, toba de esapament si cosul (spre sud)
    var zr = z - len * 0.27, rl = len * 0.36, ry = top + 0.1, fr = 0.6;
    for (sd = -1; sd <= 1; sd += 2) for (i = -1; i <= 1; i += 2) box(parent, 0.1, 0.3, 0.1, SH.steel, x + sd * (w * 0.43), ry + 0.15, zr + i * (rl / 2 - 0.15), false);
    box(parent, w * 0.92, 0.5, rl, SH.dark, x, ry + 0.55, zr, false);
    for (sd = -1; sd <= 1; sd += 2) box(parent, 0.03, 0.4, rl - 0.2, SH.coil, x + sd * (w * 0.46 + 0.005), ry + 0.55, zr, false);
    for (i = -1; i <= 1; i++) { cyl(parent, fr + 0.06, fr + 0.06, 0.1, SH.dark, x, ry + 0.85, zr + i * rl * 0.32, 16, null, false); disc(parent, fr, SH.fan, x, ry + 0.905, zr + i * rl * 0.32); }
    box(parent, w * 0.5, 0.4, 1.3, SH.louver, x, ry + 0.2, z + len * 0.42, false); box(parent, w * 0.5 + 0.1, 0.05, 1.4, SH.dark, x, ry + 0.425, z + len * 0.42, false);
    var ze = z + len * 0.02, zs = z + len * 0.2, sl = 3.2, sr = 0.42, ys = ry + 0.2 + sr, zk = zs + sl / 2 - 0.35, yTop = top + 4.0;
    cyl(parent, 0.14, 0.14, ys - ry, SH.steel, x, (ys + ry) / 2, ze, 10);                                         // teava de esapament iese prin acoperis si intra in toba
    cyl(parent, 0.14, 0.14, zs - sl / 2 - ze + 0.1, SH.steel, x, ys, (ze + zs - sl / 2) / 2, 10, [Math.PI / 2, 0, 0]);
    cyl(parent, sr, sr, sl, SH.steel, x, ys, zs, 14, [Math.PI / 2, 0, 0]);
    for (i = -1; i <= 1; i += 2) box(parent, 0.6, 0.2 + sr * 0.3, 0.12, SH.steel, x, ry + (0.2 + sr * 0.3) / 2, zs + i * sl * 0.32);
    cyl(parent, 0.2, 0.2, yTop - ys, SH.steel, x, (yTop + ys) / 2, zk, 12);                                       // cosul, cu capac de ploaie si doua contravantuiri
    cyl(parent, 0.3, 0.3, 0.03, SH.steel, x, yTop + 0.16, zk + 0.1, 12, [0.5, 0, 0]);
    for (sd = -1; sd <= 1; sd += 2) beam(parent, SH.steel, x + sd * 0.15, ys + (yTop - ys) * 0.62, zk, x + sd * (w / 2 - 0.2), ry, zk, 0.04, false);
    // capatul de sud: cutia de borne a alternatorului; cablurile coboara in fundatie si pleaca prin canal
    var zb = z + len / 2 + 0.15;
    box(parent, 1.2, 0.9, 0.3, SH.steel, x, yb + 0.5, zb);
    box(parent, 0.34, 0.2, 0.02, SH.stripe, x, yb + 0.68, zb + 0.161, false);
    for (i = -1; i <= 1; i++) cyl(parent, 0.05, 0.05, yb + 0.06 - yp, SH.dark, x + i * 0.35, (yb + 0.06 + yp) / 2, zb, 8, null, false);
    // rampa de gaz de pe fata de vest: teava urca pe perete, robinet de inchidere, bloc de electrovalve cu manometru, intrarea in container
    var xg = xw - 0.32, zg = z - len * 0.06, yg = yb + 1.05, yIn = P + 0.55, rg = 0.057;
    gasPipe(parent, [[xg, yIn, zg], [xg, yg, zg], [xw + 0.02, yg, zg]], rg);
    gasValve(parent, xg, yIn + 0.42, zg, rg, 2);
    box(parent, 0.2, 0.26, 0.2, SH.steel, xg, yg - 0.38, zg); box(parent, 0.1, 0.1, 0.1, SH.dark, xg - 0.14, yg - 0.38, zg, false);
    cyl(parent, 0.012, 0.012, 0.12, SH.steel, xg, yg - 0.14, zg - 0.1, 6, null, false); cyl(parent, 0.05, 0.05, 0.02, SH.paint, xg - 0.02, yg - 0.07, zg - 0.1, 10, [0, 0, Math.PI / 2], false);
    cyl(parent, rg * 2.2, rg * 2.2, 0.04, SH.steel, xw - 0.03, yg, zg, 10, [0, 0, Math.PI / 2], false);
    for (i = 0; i < 2; i++) box(parent, 0.03, 0.05, 0.3, SH.steel, xw - 0.16, yIn + 0.2 + i * 0.75, zg, false);     // bride de perete
    ao(parent, w + 0.8, len + 0.8, x, 0.207, z, 1.5);
    return { stack: [x, yTop + 0.2, zk], gas: [xg, yIn, zg], zCab: z + len / 2 + 0.4 };
  }
  function gasPRM(parent, x, z, xEdge, yPipe) {
    // Postul de reglare-masurare a gazului, la marginea de vest a platformei (xEdge): dulap de tabla pe soclu, cu usile spre est. Teava vine ingropata dinspre vest,
    // iese din pamant langa platforma (robinet de inchidere pe coloana), intra in dulap prin vest si pleaca spre generator prin capatul de sud, la inaltimea yPipe.
    var P = 0.2, cw = 0.8, cl = 2.0, ch = 1.9, y0 = P + 0.12, rg = 0.057, xr = xEdge - 0.45, yr = 1.05, i;
    box(parent, cw + 0.3, 0.12, cl + 0.3, SH.base, x, P + 0.06, z, false);
    box(parent, cw, ch, cl, SH.paint, x, y0 + ch / 2, z);
    box(parent, cw + 0.1, 0.05, cl + 0.1, SH.steel, x, y0 + ch + 0.025, z, false);
    box(parent, 0.012, ch - 0.16, 0.02, SH.dark, x + cw / 2 + 0.006, y0 + ch / 2, z, false);                       // rostul dintre cele doua usi
    for (i = -1; i <= 1; i += 2) {
      box(parent, 0.014, 0.22, 0.6, SH.louver, x + cw / 2 + 0.007, y0 + 0.3, z + i * 0.5, false); box(parent, 0.014, 0.22, 0.6, SH.louver, x + cw / 2 + 0.007, y0 + ch - 0.3, z + i * 0.5, false);
      box(parent, 0.03, 0.16, 0.03, SH.steel, x + cw / 2 + 0.02, y0 + 1.0, z + i * 0.1, false);
    }
    box(parent, 0.014, 0.3, 0.5, SH.gasY, x + cw / 2 + 0.008, y0 + 1.2, z - 0.5, false); box(parent, 0.014, 0.22, 0.22, SH.hazard, x + cw / 2 + 0.008, y0 + 1.2, z + 0.5, false);
    // coloana de iesire din pamant: teaca de protectie la sol, robinet de inchidere, cot spre dulap
    cyl(parent, rg * 1.6, rg * 1.6, 0.4, SH.dark, xr, 0.2, z, 10, null, false);
    gasPipe(parent, [[xr, 0, z], [xr, yr, z], [x - cw / 2 + 0.02, yr, z]], rg);
    gasValve(parent, xr, 0.72, z, rg, 2);
    for (i = -1; i <= 1; i += 2) { cyl(parent, 0.07, 0.07, 1.0, SH.stripe, xr - 0.25, 0.5, z + i * 0.6, 8, null, false); cyl(parent, 0.076, 0.076, 0.12, SH.dark, xr - 0.25, 0.94, z + i * 0.6, 8, null, false); }   // stalpisori de protectie, in pietris
    box(parent, 0.1, 0.7, 0.1, SH.gasY, xr - 3.6, 0.35, z, false); box(parent, 0.11, 0.1, 0.11, SH.dark, xr - 3.6, 0.72, z, false);                      // borna traseului ingropat
    // rasuflatoarea supapei de siguranta, deasupra dulapului
    cyl(parent, 0.022, 0.022, 1.5, SH.gasY, x - 0.2, y0 + ch + 0.75, z - cl / 2 + 0.25, 6, null, false); cyl(parent, 0.05, 0.03, 0.08, SH.gasY, x - 0.2, y0 + ch + 1.52, z - cl / 2 + 0.25, 8, null, false);
    ao(parent, cw + 0.3, cl + 0.3, x, 0.207, z, 1.4);
    return [x, yPipe, z + cl / 2 - 0.02];                // de aici pleaca teava spre generator
  }
