    /* --- alimentarea din retea: postul VECHI al bazei, cu cele doua transformatoare existente, sosirea lui de 20 kV, santul de joasa tensiune si tabloul de sosire --- */
    // Centrul nu isi face post de transformare. Cele doua transformatoare pe care baza le are deja sunt cele doua alimentari din retea, A si B (a treia sursa este
    // generatorul pe gaz). Locul postului este PROVIZORIU si vine din TRAFO_OLD (30b-plan.js): tot ce urmeaza se aseaza singur dupa el.
    //   sub   = postul vechi: zidarie, doua boxe de transformator cu porti de plasa (A si B), camera celulelor de 20 kV; exista dinainte, deci se vede mereu
    //   lineG = santul nou de joasa tensiune, cu capace de beton, de la post pana la peretele de nord; apare bucata cu bucata in etapa „racord”
    //   incG  = tabloul de sosire de pe peretele de nord (x = xInG), cu sectiunile A si B; cabB = dulapul de cabluri al generatorului, panourilor si bateriilor (x = xInB)
    bazaMats();
    if (!SH.kioskW) {                                    // tencuiala veche a postului: ingalbenita, cu pete mari
      SH.kioskW = M(0xcbc3ae, { map: TEX.bzPlaster, roughness: 1, uv: 3.2, env: 0.3 }); SH.kioskR = M(0x5d5f5a, { map: TEX.concrete, roughness: 1, uv: 5, env: 0.3 });
      THERM.push({ m: SH.kioskW, hot: 0x2c348a, base: SH.kioskW.color.getHex(), map: SH.kioskW.map }, { m: SH.kioskR, hot: 0x283082, base: SH.kioskR.color.getHex(), map: SH.kioskR.map });
    }
    var sub = grp(root), lineG = grp(root), incG = grp(root), cabB = grp(root);
    var en_kL = TRAFO_SZ.len, en_kD = TRAFO_SZ.dep, en_kc = Math.cos(en_kq * Math.PI / 2), en_ks = Math.sin(en_kq * Math.PI / 2);
    function en_kW(lx, lz) { return [en_kx + lx * en_kc + lz * en_ks, en_kz - lx * en_ks + lz * en_kc]; }           // punct din reperul postului (x pe lungime, +z = fata cu portile) in reperul bazei
    function en_kV(dx, dz) { return [Math.round(dx * en_kc + dz * en_ks), Math.round(-dx * en_ks + dz * en_kc)]; }   // directie, la fel
    var subZ = RZ.sub, subA = [en_kx, 7.6, en_kz];
    (function () {
      var g = grp(sub), L2 = en_kL / 2, D2 = en_kD / 2, t = 0.25, y0 = 0.3, hk = 3.4, yT = y0 + hk, bw = (en_kL - 3) / 2, xs = [-L2 + bw / 2, -L2 + bw * 1.5], xc = L2 - 1.5, zb = -D2 + t + 0.32, yB = yT - 0.45, q, j;
      g.position.set(en_kx, 0, en_kz); g.rotation.y = en_kq * Math.PI / 2;
      box(g, en_kL + 0.3, y0, en_kD + 0.3, SH.base, 0, y0 / 2, 0, false);                                              // soclul, cu pardoseala la 0,3
      box(g, en_kL, hk, t, SH.kioskW, 0, y0 + hk / 2, -D2 + t / 2);                                                    // zidul din spate
      [-L2 + t / 2, -L2 + bw, -L2 + 2 * bw, L2 - t / 2].forEach(function (x) { box(g, t, hk, en_kD - t, SH.kioskW, x, y0 + hk / 2, t / 2); });   // frontoanele si zidurile dintre boxe
      box(g, 2 * bw + t - 0.02, 0.55, t + 0.04, SH.kioskW, -L2 + bw, yT - 0.275, D2 - t / 2);                          // buiandrugul de peste portile boxelor
      box(g, 3 - t, hk, t - 0.02, SH.kioskW, xc, y0 + hk / 2, D2 - t / 2);                                             // fata camerei celulelor
      box(g, en_kL + 0.6, 0.2, en_kD + 0.7, SH.concrete, 0, yT + 0.1, 0.05); box(g, en_kL + 0.5, 0.03, en_kD + 0.6, SH.kioskR, 0, yT + 0.215, 0.05, false);   // placa acoperisului, cu carton bitumat
      for (q = 0; q < 2; q++) {
        // boxa transformatorului: porti de plasa in doua canate, placuta cu litera alimentarii, indicator de pericol, jaluzele jos si sus pe zidul din spate
        var xa = xs[q] - bw / 2 + t / 2 + 0.04, xb = xs[q] + bw / 2 - t / 2 - 0.04;
        gateLeaf(g, xa, xs[q] - 0.02, D2 - 0.07, y0 + 0.06, 2.75); gateLeaf(g, xs[q] + 0.02, xb, D2 - 0.07, y0 + 0.06, 2.75);
        box(g, 0.3, 0.3, 0.012, SH.hazard, xs[q] - 0.62, y0 + 1.7, D2 - 0.01, false); box(g, 0.12, 0.2, 0.06, SH.dark, xs[q], y0 + 1.25, D2 - 0.02, false);
        tagAB(g, q, 0.42, xs[q], yT - 0.275, D2 + 0.036);
        box(g, 1.3, 0.6, 0.06, SH.louver, xs[q], y0 + 0.75, -D2 - 0.02, false); box(g, 1.3, 0.5, 0.06, SH.louver, xs[q], yT - 0.6, -D2 - 0.02, false);
        // transformatorul vechi, pe sine, cu joasa tensiune spre fata; barele de 20 kV vin pe sus, de la camera celulelor, si coboara la izolatoare
        var tr = trafoMV(g, xs[q], -0.1, 0.9, 1, true);
        for (j = 0; j < 3; j++) beam(g, SH.copper, tr[j].x, yB, zb + j * 0.3, tr[j].x, tr[j].y, tr[j].z, 0.022, false);
        box(g, 0.3, 0.03, D2 - 0.75, SH.steel, xs[q] + 0.9 * 0.5 + 0.9 * 0.16 + 0.12, y0 + 0.015, (D2 - 0.75) / 2 + 0.05, false);                         // capacul canalului de joasa tensiune din pardoseala
      }
      for (j = 0; j < 3; j++) {                                                                                         // barele de 20 kV, cu treceri izolate prin zidurile dintre boxe
        box(g, xc - 0.6 - xs[0] + 0.5, 0.014, 0.04, SH.copper, (xc - 0.6 + xs[0] - 0.5) / 2, yB, zb + j * 0.3, false);
        cyl(g, 0.055, 0.055, t + 0.24, SH.ceramic, -L2 + bw, yB, zb + j * 0.3, 8, [0, 0, Math.PI / 2], false); cyl(g, 0.055, 0.055, t + 0.24, SH.ceramic, -L2 + 2 * bw, yB, zb + j * 0.3, 8, [0, 0, Math.PI / 2], false);
      }
      box(g, xs[1] + 0.8 + L2 - t, 0.03, 0.4, SH.steel, (xs[1] + 0.8 - L2 + t) / 2, y0 + 0.016, D2 - 0.75, false);       // canalul comun de joasa tensiune, spre frontonul dinspre boxa A
      box(g, 0.14, 0.5, 1.0, SH.steel, -L2 - 0.07, 0.25, D2 - 0.8, false);                                              // iesirea cablurilor prin fronton, la sol, cu placuta fiecarui circuit deasupra manunchiului sau
      tagAB(g, 0, 0.26, -L2 - 0.012, 0.78, D2 - 0.6, -Math.PI / 2); tagAB(g, 1, 0.26, -L2 - 0.012, 0.78, D2 - 1.0, -Math.PI / 2);
      box(g, 0.06, 0.5, 1.2, SH.louver, -L2 - 0.02, yT - 0.6, -0.4, false); box(g, 0.06, 0.6, 1.2, SH.louver, L2 + 0.02, yT - 0.7, 0.3, false);
      // camera celulelor de 20 kV: usa dubla de tabla, treapta, lampa, indicator de pericol
      box(g, 1.5, 2.2, 0.06, SH.bzRoofD, xc, y0 + 1.1, D2 + 0.02, false); box(g, 0.025, 2.2, 0.07, SH.dark, xc, y0 + 1.1, D2 + 0.02, false);
      box(g, 1.66, 0.1, 0.08, SH.dark, xc, y0 + 2.25, D2 + 0.02, false); box(g, 0.04, 0.16, 0.05, SH.steel, xc + 0.1, y0 + 1.05, D2 + 0.07, false);
      box(g, 0.3, 0.3, 0.012, SH.hazard, xc - 0.38, y0 + 1.6, D2 + 0.056, false); box(g, 0.36, 0.1, 0.14, SH.light, xc, y0 + 2.5, D2 + 0.07, false);
      box(g, 1.9, 0.15, 0.7, SH.base, xc, 0.075, D2 + 0.5, false);
      box(g, 0.04, 0.03, en_kD + 0.1, SH.steel, L2 + 0.02, 0.6, 0, false); box(g, 0.03, 0.6, 0.006, SH.steel, L2 - 0.4, 0.5, -D2 - 0.004, false);   // banda de impamantare
      // semnele vremii: dare de apa sub placa acoperisului si la piciorul zidurilor
      [[-L2 + 1.2, yT - 0.5, 2.4, 1.1], [0.4, yT - 0.4, 3.0, 0.9], [L2 - 1.0, 0.9, 2.0, 1.2], [-1.2, 0.8, 3.2, 1.0]].forEach(function (e) { vpl(g, e[2], e[3], SH.bzStain, e[0], e[1], -D2 - 0.012, Math.PI); });
      vpl(g, 2.6, 1.1, SH.bzStain, -L2 - 0.012, yT - 0.5, 0.3, -Math.PI / 2); vpl(g, 2.8, 1.2, SH.bzStain, L2 + 0.012, yT - 0.55, -0.2, Math.PI / 2); vpl(g, 2.4, 0.9, SH.bzStain, xc, yT - 0.4, D2 + 0.012);
      flat(g, en_kL + 0.3, 2.2, SH.bzConc, 0, 0.027, D2 + 1.25);                                                        // beton vechi in fata portilor, pana la drum
      ao(g, en_kL + 0.6, en_kD + 0.6, 0, 0.02, 0, 1.4);
    })();
    // SOSIREA DE 20 kV (existenta): cablu ingropat care intra in camera celulelor. Se alege singura latura libera a postului: prin spate sau prin frontonul celulelor,
    // pe drumul cel mai scurt pana la gard, fara sa treaca printr-o cladire. Pe traseu: teava de protectie pe zid, camin vechi, borne de beton cu varf galben.
    var en_hv = (function () {
      var cands = [[en_kL / 2 - 1.5, -en_kD / 2, 0, -1], [en_kL / 2, -0.5, 1, 0]], best = null, q, t, n;
      function hit(x, z) { for (var m = 0; m <= BZ.length; m++) { var b = m < BZ.length ? BZ[m] : { x0: platX0, x1: platX1, z0: platZ0, z1: D / 2 }; if (x > b.x0 - 1.5 && x < b.x1 + 1.5 && z > b.z0 - 1.5 && z < b.z1 + 1.5) return true; } return false; }
      for (q = 0; q < cands.length; q++) {
        var p0 = en_kW(cands[q][0], cands[q][1]), d = en_kV(cands[q][2], cands[q][3]), ok = false;
        for (t = 1.5; t < 500; t += 0.5) { if (hit(p0[0] + d[0] * t, p0[1] + d[1] * t)) break; if (!perIn(p0[0] + d[0] * t, p0[1] + d[1] * t, 0.5)) { ok = true; break; } }
        if (ok && (!best || t < best.len)) best = { p: p0, d: d, len: t };
      }
      if (!best) best = { p: en_kW(cands[0][0], cands[0][1]), d: en_kV(0, -1), len: 12 };
      var px = best.p[0], pz = best.p[1], dx = best.d[0], dz = best.d[1], onZ = Math.abs(dz) > 0.5;
      box(sub, onZ ? 0.3 : 0.14, 1.6, onZ ? 0.14 : 0.3, SH.steel, px + dx * 0.07, 0.8, pz + dz * 0.07, false);            // teava de protectie a cablului, pe zid
      box(sub, onZ ? 0.3 : 0.012, 0.3, onZ ? 0.012 : 0.3, SH.hazard, px + dx * 0.02, 2.0, pz + dz * 0.02, false);
      en_lid(sub, px + dx * 0.16, pz + dz * 0.16, px + dx * 0.9, pz + dz * 0.9, 0.03); en_pit(sub, px + dx * 1.45, pz + dz * 1.45, 0.03);
      n = Math.max(1, Math.ceil((best.len - 4.5) / 20));
      for (q = 0; q <= n; q++) { t = 3.5 + (best.len - 4.5) * q / n; box(sub, 0.14, 0.6, 0.14, SH.bzWallB, px + dx * t, 0.3, pz + dz * t, false); box(sub, 0.15, 0.12, 0.15, SH.stripe, px + dx * t, 0.66, pz + dz * t, false); }
      CLR.push([Math.min(px, px + dx * best.len) - 0.9, Math.max(px, px + dx * best.len) + 0.9, Math.min(pz, pz + dz * best.len) - 0.9, Math.max(pz, pz + dz * best.len) + 0.9]);
      return [[px + dx * (best.len - 0.6), pz + dz * (best.len - 0.6)], [px + dx * 1.45, pz + dz * 1.45], [px, pz]];
    })();
    // locul postului ramane liber in baza (cu 1,5 m in jur si cu betonul din fata portilor)
    (function () { var a = en_kW(-en_kL / 2 - 1.5, -en_kD / 2 - 1.5), b = en_kW(en_kL / 2 + 1.5, en_kD / 2 + 2.6); CLR.push([Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])]); })();

    // SANTUL DE JOASA TENSIUNE: pleaca prin frontonul dinspre boxa A, ocoleste cladirile si platforma (traseul il cauta enRoute), ajunge pe la vest de platforma
    // si intra pe culoarul de serviciu pana in fata tabloului de sosire. In sant sunt DOUA circuite, A si B: se vad ca doua manunchiuri de cabluri acolo unde
    // santul este lasat deschis, la plecarea din post si la sosirea in tablou. Peste drumuri santul trece in tuburi, sub o fasie de beton turnat din nou.
    var en_lvW = en_kW(-en_kL / 2, en_kD / 2 - 0.8), en_lvA = en_kW(-en_kL / 2 - 1.6, en_kD / 2 - 0.8), en_gB = [platX0 - 2.1, zNw - 1.1], en_xE = xInG + 1.2, en_tw = 0.9;
    function en_onRd(x, z) { for (var q = 0; q < ROADS.length; q++) if (x > ROADS[q][0] && x < ROADS[q][1] && z > ROADS[q][2] && z < ROADS[q][3]) return true; return x > -W / 2 && x < laneX1 && z > laneZ0 && z < laneZ1; }
    var en_rt = enRoute([TRAFO_OLD.u, TRAFO_OLD.v, en_kq, TRAFO_SZ.len, TRAFO_SZ.dep, platX0, platX1, platZ0, accX0, accX1, bessPad ? bessPad.join() : 0].join(), en_lvA, en_gB, function (x, z) {
      var q, b;
      if (!perIn(x, z, 2)) return 2;
      for (q = 0; q < BZ.length; q++) { b = BZ[q]; if (x > b.x0 - 1.6 && x < b.x1 + 1.6 && z > b.z0 - 1.6 && z < b.z1 + 1.6) return 2; }
      if (x > platX0 - 0.95 && x < platX1 + 0.95 && z > platZ0 - 0.95 && z < platZ1 + 0.05) return 2;
      if (x > accX0 - 1 && x < accX1 + 1 && z > accZ && z < platZ0) return 2;
      if (bessPad && x > bessPad[0] - 0.95 && x < bessPad[1] + 0.95 && z > bessPad[2] - 0.95 && z < bessPad[3] + 0.05) return 2;
      if (x > -W / 2 - 0.95 && x < W / 2 + 0.95 && z > -D / 2 - 0.05 && z < D / 2 + 7) return 2;
      if (x > RZ.sub[0] - 0.9 && x < RZ.sub[1] + 0.9 && z > RZ.sub[2] - 0.9 && z < RZ.sub[3] + 0.9) return 2;
      return en_onRd(x, z) ? 1 : 0;
    }) || [en_lvA, [en_gB[0], en_lvA[1]], en_gB];
    function en_open(g, xa, za, xb, zb, y, ox, oz, wd) {               // bucata de sant fara capace: fundul de beton, marginile si cele doua manunchiuri de cabluri (circuitele A si B)
      var ax = Math.abs(xb - xa) > Math.abs(zb - za), len = ax ? Math.abs(xb - xa) : Math.abs(zb - za), mx = (xa + xb) / 2 - ox, mz = (za + zb) / 2 - oz, sgn, j, o;
      box(g, ax ? len : wd + 0.16, 0.03, ax ? wd + 0.16 : len, SH.dark, mx, y + 0.015, mz, false);
      box(g, ax ? len : wd, 0.012, ax ? wd : len, SH.base, mx, y + 0.036, mz, false);
      for (sgn = -1; sgn <= 1; sgn += 2) {
        for (j = -1; j <= 1; j++) { o = sgn * 0.2 + j * 0.075; cyl(g, 0.036, 0.036, len, SH.tire, mx + (ax ? 0 : o), y + 0.08, mz + (ax ? o : 0), 8, ax ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0], false); }
        for (j = -1; j <= 1; j += 2) box(g, ax ? 0.05 : 0.25, 0.085, ax ? 0.25 : 0.05, SH.green, mx + (ax ? j * len * 0.3 : sgn * 0.2), y + 0.082, mz + (ax ? sgn * 0.2 : j * len * 0.3), false);   // legaturile manunchiului (verde = retea)
      }
    }
    (function () {
      var pts = [en_lvW].concat(en_rt), lens = [], tot = 0, acc = 0, q, y0 = 0.03, xp = platX0, zf = en_gB[1];
      for (q = 1; q < pts.length; q++) { lens.push(Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1])); tot += lens[q - 1]; }
      var lf = en_xE - en_gB[0]; tot += lf;
      function piece(a, b, len) { var g = grp(lineG), ax = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]); g.position.set(a[0], 0, a[1]); g.userData.seg = [acc / tot, (acc + len) / tot, ax ? 'x' : 'z']; acc += len; return g; }
      for (q = 1; q < pts.length; q++) {
        var a = pts[q - 1], b = pts[q], g = piece(a, b, lens[q - 1]), ax = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]), len = lens[q - 1], ux = (b[0] - a[0]) / (len || 1), uz = (b[1] - a[1]) / (len || 1), s, s0, rd, r0;
        if (q === 1) { en_open(g, a[0], a[1], b[0], b[1], y0, a[0], a[1], en_tw); continue; }
        en_pit(g, a[0], a[1], y0, a[0], a[1]);
        // bucata dreapta: capace de beton pe pietris, fasie de beton nou peste drumuri (cu camin de o parte si de alta); la capete raman caminele de colt
        var segs = [], e1 = len - 0.55;
        for (s0 = 0.55, r0 = en_onRd(a[0] + ux * 0.7, a[1] + uz * 0.7), s = 0.8; s < e1; s += 0.25) { rd = en_onRd(a[0] + ux * s, a[1] + uz * s); if (rd !== r0) { segs.push([s0, s, r0]); s0 = s; r0 = rd; } }
        if (e1 > s0) segs.push([s0, e1, r0]);
        segs.forEach(function (sg) {
          var xa = a[0] + ux * sg[0], za = a[1] + uz * sg[0], xb = a[0] + ux * sg[1], zb = a[1] + uz * sg[1];
          if (!sg[2]) { en_lid(g, xa, za, xb, zb, y0, a[0], a[1], en_tw); return; }
          flat(g, ax ? sg[1] - sg[0] : 1.5, ax ? 1.5 : sg[1] - sg[0], SH.concrete, (xa + xb) / 2 - a[0], 0.052, (za + zb) / 2 - a[1]);
          if (sg[0] > 1.7) en_pit(g, xa - ux * 0.6, za - uz * 0.6, y0, a[0], a[1]);
          if (sg[1] < e1 - 1.2) en_pit(g, xb + ux * 0.6, zb + uz * 0.6, y0, a[0], a[1]);
        });
        CLR.push([Math.min(a[0], b[0]) - 1.1, Math.max(a[0], b[0]) + 1.1, Math.min(a[1], b[1]) - 1.1, Math.max(a[1], b[1]) + 1.1]);
      }
      // ultima bucata: caminul de la coltul platformei, santul de pe culoarul de serviciu, deschis inainte de tablou, apoi sub capace prin fata lui
      var gl = piece(en_gB, [en_xE, zf], lf), ox = en_gB[0], oz = zf;
      en_pit(gl, ox, oz, y0, ox, oz); en_lid(gl, ox + 0.55, zf, xp, zf, y0, ox, oz, en_tw);
      en_lid(gl, xp, zf, xInG - 2.5, zf, 0.2, ox, oz, en_tw); en_open(gl, xInG - 2.5, zf, xInG - 1.3, zf, 0.2, ox, oz, en_tw); en_lid(gl, xInG - 1.3, zf, en_xE, zf, 0.2, ox, oz, en_tw);
      CLR.push([en_gB[0] - 1.1, xp, zf - 1.1, zf + 1.1]);
    })();
    // TABLOUL DE SOSIRE (x = xInG), lipit de peretele de nord: doua sectiuni, A si B, fiecare cu intrerupatorul ei; cablurile urca din sant prin soclu si trec prin perete
    // la 2,68 m, drept in primele doua sectiuni ale tabloului general dinauntru. Alaturi, dulapul de cabluri al generatorului, panourilor si bateriilor (x = xInB).
    (function () {
      var cw = 2.4, cd = 0.55, ch = 2.1, yb = 0.4, zc = zNw - 0.02 - cd / 2, zf = zNw - 0.02 - cd, q, x, ux, zb = zNw - 0.12;
      box(incG, cw + 0.1, 0.2, cd + 0.14, SH.base, xInG, 0.3, zc - 0.05, false);
      box(incG, cw, ch, cd, SH.paint, xInG, yb + ch / 2, zc);
      box(incG, cw + 0.16, 0.05, cd + 0.16, SH.dark, xInG, yb + ch + 0.025, zc - 0.04, false);
      box(incG, 0.03, ch - 0.1, 0.014, SH.dark, xInG, yb + ch / 2, zf - 0.007, false);
      for (q = 0; q < 2; q++) {
        x = xInG + (q ? 0.6 : -0.6); ux = in_xs + (q + 0.5) * in_sw;
        tagAB(incG, q, 0.3, x, yb + ch - 0.32, zf - 0.008, Math.PI);
        box(incG, 0.22, 0.22, 0.012, SH.hazard, x, yb + 1.3, zf - 0.007, false);
        box(incG, 0.8, 0.2, 0.014, SH.louver, x, yb + 0.25, zf - 0.007, false);
        box(incG, 0.03, 0.2, 0.03, SH.steel, x + (q ? -0.45 : 0.45), yb + 1.05, zf - 0.02, false);
        box(incG, 0.035, 0.1, 0.02, SH.steel, x + (q ? 0.57 : -0.57), yb + 1.7, zf - 0.008, false); box(incG, 0.035, 0.1, 0.02, SH.steel, x + (q ? 0.57 : -0.57), yb + 0.45, zf - 0.008, false);
        box(incG, 0.3, 2.83 - yb - ch, 0.14, SH.steel, ux, (2.83 + yb + ch) / 2, zNw - 0.09, false);                       // urcarea inchisa pana la trecerea prin perete
        box(incG, 0.4, 0.3, 0.17, SH.steel, ux, 2.68, zNw - 0.085, false);
      }
      ao(incG, cw, 0.9, xInG, 0.207, zNw - 0.4, 1.3);
      box(cabB, 1.9, 0.14, 0.8, SH.base, xInB, 0.27, zNw - 0.5, false);
      box(cabB, 1.6, 1.55, 0.5, SH.paint, xInB, 1.115, zb - 0.25); box(cabB, 1.72, 0.04, 0.62, SH.dark, xInB, 1.91, zb - 0.29, false);
      box(cabB, 0.02, 1.45, 0.012, SH.dark, xInB, 1.115, zb - 0.504, false);
      for (q = -1; q <= 1; q += 2) {
        box(cabB, 0.03, 0.2, 0.03, SH.steel, xInB + q * 0.1, 1.15, zb - 0.515, false);
        box(cabB, 0.2, 0.2, 0.012, SH.hazard, xInB + q * 0.42, 1.5, zb - 0.506, false);
        box(cabB, 0.5, 0.16, 0.014, SH.louver, xInB + q * 0.4, 0.52, zb - 0.506, false);
        box(cabB, 0.035, 0.1, 0.02, SH.steel, xInB + q * 0.77, 1.6, zb - 0.506, false); box(cabB, 0.035, 0.1, 0.02, SH.steel, xInB + q * 0.77, 0.65, zb - 0.506, false);
      }
      ao(cabB, 1.9, 0.8, xInB, 0.207, zNw - 0.5, 1.3);
    })();
    // traseul curentului din retea: sosirea de 20 kV, postul vechi, santul, tabloul de sosire, trecerea prin perete
    var gridPath = en_hv.concat([en_kW(en_kL / 2 - 1.5, 0), en_kW(-en_kL / 2 + 1.5, en_kD / 2 - 0.8), en_lvW], en_rt, [[xInG, zNw - 1.1], [xInG, zNw]]);
    tag(sub, 'sub');
