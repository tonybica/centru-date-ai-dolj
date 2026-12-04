    /* --- energie: canale de cabluri, generatorul pe gaz, transformatoarele existente si santul lor, baterii (optional), stalpi de iluminat --- */
    genMats();
    // canal de cabluri cu capace de beton, drept, pe x sau pe z; y = suprafata pe care sta; (ox, oz) = originea grupului in care se deseneaza; wd = latimea capacelor (0,6 daca lipseste)
    function en_lid(g, xa, za, xb, zb, y, ox, oz, wd) {
      var ax = Math.abs(xb - xa) > Math.abs(zb - za), len = ax ? Math.abs(xb - xa) : Math.abs(zb - za), n = Math.max(1, Math.round(len / 0.8)), q;
      ox = ox || 0; oz = oz || 0; wd = wd || 0.6; if (len < 0.05) return;
      box(g, ax ? len : wd + 0.16, 0.03, ax ? wd + 0.16 : len, SH.dark, (xa + xb) / 2 - ox, y + 0.015, (za + zb) / 2 - oz, false);     // marginea canalului
      box(g, ax ? len : wd, 0.05, ax ? wd : len, SH.base, (xa + xb) / 2 - ox, y + 0.025, (za + zb) / 2 - oz, false);        // capacele
      if (!Q.lite) for (q = 1; q < n; q++) flat(g, ax ? 0.025 : wd, ax ? wd : 0.025, SH.dark, xa + (xb - xa) * q / n - ox, y + 0.054, za + (zb - za) * q / n - oz);
    }
    function en_pit(g, x, z, y, ox, oz) {                // camin de tragere: rama de beton si capac de fonta
      ox = ox || 0; oz = oz || 0;
      box(g, 1.1, 0.07, 1.1, SH.base, x - ox, y + 0.035, z - oz, false); box(g, 0.78, 0.02, 0.78, SH.dark, x - ox, y + 0.08, z - oz, false);
    }
    // santul comun de cabluri de pe culoarul de serviciu (z = zCor), cu camine la fiecare ramificatie. Tine de platforma: apare odata cu ea.
    // Porneste din dreptul dulapului de cabluri (xInB); daca exista baterii, incepe mai la vest, de la canalul lor.
    var en_tx0 = nB ? RZ.bess[0] + 1.7 : xInB, en_tx1 = 15;
    en_lid(platG, en_tx0, zCor, en_tx1, zCor, 0.2, pcx, pcz);
    en_pit(platG, xInB, zCor, 0.2, pcx, pcz); en_pit(platG, en_tx1, zCor, 0.2, pcx, pcz);
    en_lid(platG, xInB, zCor + 0.55, xInB, zNw - 0.9, 0.2, pcx, pcz);                                              // ramura spre dulapul de cabluri de pe perete
    // GENERATORUL PE GAZ (a treia sursa, doar de rezerva): un singur grup de circa 2 MW in container de 12 m, lung pe z, in dreptul dulapului de cabluri.
    // Radiatorul e spre nord, capatul cu cabluri spre hala. Gazul vine ingropat dinspre vest, iese din pamant la marginea platformei, trece prin postul de
    // reglare-masurare si merge pe suporti josi, in teava galbena, pana la rampa de gaz de pe fata de vest a containerului.
    // Postul de reglare-masurare cu coloana lui este racordul de gaz: sta in grupul gasG si apare in etapa 1 (racord). Teava de pe platforma vine odata cu generatorul (etapa 3).
    var gen = grp(root), gasG = grp(root), genO = [], genZ = RZ.gen, en_gx = xInB, en_gz = (RZ.gen[2] + RZ.gen[3]) / 2;
    var en_gs = genset(gen, en_gx, en_gz, genLen), en_gze = en_gs.zCab, en_gy = en_gs.gas[1], en_gzp = en_gs.gas[2];
    genO.push(en_gs.stack);
    (function () {
      var xc = platX0 + 1.1, zc = en_gzp - 1.23, out = gasPRM(gasG, xc, zc, platX0, en_gy), xg = en_gs.gas[0], n = Math.ceil((xg - xc - 1.4) / 2.1) + 1, q;
      gasPipe(gen, [out, [xc, en_gy, en_gzp], [xg, en_gy, en_gzp]], 0.057);
      for (q = 0; q < n; q++) gasSupport(gen, xc + 0.8 + (xg - xc - 1.4) * q / (n - 1), 0.2, en_gzp, en_gy, 0.057);      // suporti la cel mult 2,1 m, feriti de canalul bateriilor
      // stalpisori de protectie: la capatul cu radiatorul si in fata rampei de gaz
      bollard(gen, en_gx - 1.0, en_gz - genLen / 2 - 0.9); bollard(gen, en_gx + 1.0, en_gz - genLen / 2 - 0.9);
      bollard(gen, xg - 0.55, en_gzp - 0.7); bollard(gen, xg - 0.55, en_gzp + 0.7);
    })();
    en_lid(platG, en_gx, en_gze, en_gx, zCor - 0.55, 0.2, pcx, pcz);                                               // canalul de cabluri al grupului: din fundatie pana la caminul de pe santul comun
    var genA = [(RZ.gen[0] + RZ.gen[1]) / 2 + 2, 7.2, en_gz];
    var genPath = [[en_gx, en_gze - 0.4], [en_gx, zCor], [xInB, zNw]];
    tag(gen, 'gen'); tag(gasG, 'gen');
