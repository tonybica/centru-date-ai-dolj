    /* --- panouri fotovoltaice pe acoperisurile halelor --- */
    // Baza nu are teren liber, deci modulele stau pe acoperisuri: 2,28 x 1,13 m, 580 Wp, culcate pe tabla pe ambele ape (panta de 5 grade, fara cadre inclinate),
    // cu latura lunga pe directia coamei. Raman libere: 1 m la streasina, la coama si la capete, plus o trecere de 0,7 m dupa fiecare bloc de 5 module (11,5 m).
    // Ordinea de umplere: hala noua a centrului, apoi halele mari, de la cea mai apropiata la cea mai indepartata: 2, 5, 6, 4, 3, 8, 9 si, cat mai lipseste
    // pana la tinta, hala lunga (1), care are din nou tot acoperisul liber. La tinta de 1,2 MWp: hala centrului 146 kWp (252 de module), 2: 296, 5: 87, 6: 70,
    // 4: 116, 3: 209, 8: 35, 9: 52, iar hala lunga circa 190 din cei aproape 390 kWp care incap pe ea => circa 2 070 de module, 1 200 kWp (numerele exacte ies din calcul).
    // Invertoarele halei centrului stau pe peretele ei de nord (in pv_wall, care tine de pereti: coboara odata cu ei cand se ridica acoperisul).
    // Traseele ingropate merg pe marginea drumurilor: halele din sud coboara pe magistrala dintre halele 4 si 5 (x = xS), trec pe marginea de sud a drumului de la
    // sud de cladirea 16 si urca pe marginea de vest a drumului de la est de teren (x = xR) pana in dreptul santului comun; hala 2 se leaga in acelasi traseu.
    var pvG = grp(root), tables = null, inv = null, nT = 0, pvZs = [], pvA = [10, H + 5.5, -3], pvPath = null, pv_kw = {}, pv_hall = grp(roofGroup), pv_wall = grp(wallGroup);
    (function () {
      var need = Math.ceil(p.pv * 1e6 / PV_WP - 1e-6);
      if (!(need > 0)) return;
      pvMats();
      var a = Math.atan(BZ_SLOPE), ca = Math.cos(a), rowP = PV_MD + PV_GAP, modP = PV_MW + PV_GAP, blkL = PV_NB * modP - PV_GAP, walk = 0.7, placed = 0, lay = {}, blocks = [];
      function nRows(b) { return Math.max(0, Math.floor((bzRoof(b).half / ca - 2 + PV_GAP) / rowP)); }
      function rowD(n) { return (1 + PV_MD / 2 + n * rowP) * ca; }                // distanta in plan de la coama la mijlocul randului n

      // 1. hala centrului: modulele stau in pv_hall, un grup din roofGroup, ca sa se ridice si sa se stinga odata cu acoperisul
      (function () {
        var r = bzRoof(HALL), nr = nRows(HALL), Lu = r.len - 2, n = Math.floor((Lu + PV_GAP) / modP), g = 1, gN = [], ord = [], q, sdd, row, x, tot, z;
        while (n > 0) { g = Math.ceil(n / PV_NB); if (n * modP - PV_GAP + (g - 1) * 0.8 <= Lu) break; n--; }      // grupuri de cel mult 5 module, cu treceri de 0,8 m
        if (n < 1 || nr < 1) return;
        for (q = 0; q < g; q++) gN.push(Math.floor(n / g) + (q < n % g ? 1 : 0));
        gN.forEach(function (v, q2) { if (q2 % 2) ord.push(v); else ord.unshift(v); });
        tot = n * modP - PV_GAP + (g - 1) * 0.8;
        for (sdd = -1; sdd <= 1; sdd += 2) for (row = 0; row < nr; row++) {
          x = -tot / 2; z = r.cz + sdd * rowD(row);
          for (q = 0; q < g; q++) {
            var gl2 = ord[q] * modP - PV_GAP;
            if (placed < need) { pvRow(pv_hall, SH.pvRoof, ord[q], r.cx + x + gl2 / 2, bzRoofY(HALL, r.cx, z), z, sdd * a, true); placed += ord[q]; }
            x += gl2 + 0.8;
          }
        }
        var gaps = []; for (x = -tot / 2, q = 0; q < g - 1; q++) { x += ord[q] * modP - PV_GAP + 0.8; gaps.push(r.cx + x - 0.4); }
        pv_kw[0] = placed * PV_WP / 1000; lay[0] = { b: HALL, r: r, nr: nr, n: placed, gaps: gaps };
      })();

      // 2. celelalte hale: blocuri de 5 module, desenate ca instante (numarul lor creste in timpul santierului)
      [2, 5, 6, 4, 3, 8, 9, 1].forEach(function (id) {
        var b = bzGet(id); if (!b || placed >= need) return;
        var r = bzRoof(b), nr = nRows(b), nb = Math.floor((r.len - 2 + walk) / (blkL + walk)), tot = nb * blkL + (nb - 1) * walk, cnt = 0, sdd, row, q, al, d;
        if (nb < 1 || nr < 1) return;
        for (sdd = -1; sdd <= 1; sdd += 2) for (row = 0; row < nr; row++) for (q = 0; q < nb; q++) {
          if (placed >= need) break;
          al = -tot / 2 + blkL / 2 + q * (blkL + walk); d = sdd * rowD(row);
          blocks.push(r.alongX ? [r.cx + al, bzRoofY(b, r.cx + al, r.cz + d), r.cz + d, 0, sdd] : [r.cx + d, bzRoofY(b, r.cx + d, r.cz + al), r.cz + al, 1, sdd]);
          placed += PV_NB; cnt++;
        }
        lay[id] = { b: b, r: r, nr: nr, nb: nb, tot: tot, n: cnt };
        pv_kw[id] = cnt * PV_NB * PV_WP / 1000;
        pvZs.push([b.x0, b.x1, b.z0, b.z1, b.h + r.rise + 0.6]);
      });
      nT = blocks.length;
      if (nT) {
        var xAx = new T.Vector3(1, 0, 0), zAx = new T.Vector3(0, 0, 1), qYaw = new T.Quaternion().setFromAxisAngle(yAx, Math.PI / 2), qT = {};
        [-1, 1].forEach(function (s) {
          qT['0' + s] = new T.Quaternion().setFromAxisAngle(xAx, s * a);
          qT['1' + s] = new T.Quaternion().setFromAxisAngle(zAx, -s * a).multiply(qYaw);
        });
        tables = inst(root, pvBlockTpl(), nT, !Q.lite); tag(tables, 'pv');
        blocks.forEach(function (e, q) { mtx.compose(pos.set(e[0], e[1], e[2]), qT['' + e[3] + e[4]], one); tables.setMatrixAt(q, mtx); });
        tables.instanceMatrix.needsUpdate = true;
      }

      // 3. invertoare pe pereti, jgheaburi de curent continuu pe acoperis si pe perete, trasee ingropate pana la caminul de la capatul santului comun (xCo, zCor)
      inv = grp(pvG);
      var xS = bzGet(5).x1 + 2.5, xR = laneX1 - 0.75, zL = ROADS[3][3] + 0.7, yTop = 0.05, sets = [], sS = [], sR = [];
      // jgheab culcat pe tabla, de la randul cel mai de jos de pe apa opusa, peste coama, pana dincolo de streasina peretelui cu invertoare
      function roofTray(g, m, b, r, al, nearS, nr) {
        [[nearS, r.half + 0.53], [-nearS, (1 + nr * rowP) * ca + 0.15]].forEach(function (e) {
          var dm = e[1] / 2, y = b.h + r.rise * (1 - dm / r.half) + 0.04, len = e[1] / ca;
          if (r.alongX) box(g, 0.2, 0.07, len, m, al, y, r.cz + e[0] * dm, false, [e[0] * a, 0, 0]);
          else box(g, len, 0.07, 0.2, m, r.cx + e[0] * dm, y, al, false, [0, 0, -e[0] * a]);
        });
      }
      function gapNear(L, target) {             // trecerea dintre blocuri cea mai apropiata de locul dorit (masurat de la mijlocul coamei)
        var best = null, q, g2;
        if (L.nb < 2) return (target < 0 ? -1 : 1) * (L.tot / 2 + 0.5);
        for (q = 0; q < L.nb - 1; q++) { g2 = -L.tot / 2 + blkL + walk / 2 + q * (blkL + walk); if (best === null || Math.abs(g2 - target) < Math.abs(best - target)) best = g2; }
        return best;
      }
      // host = hala pe al carei perete stau invertoarele (0 = hala centrului); side = peretele (N = -z, S = +z, W = -x, E = +x); at = locul dorit de-a lungul peretelui;
      // sd = pe ce parte a jgheabului stau invertoarele; out = pana unde iese traseul de la perete inainte sa coteasca spre magistrala; tr = magistrala (S sau R)
      function addSet(host, side, at, sd, out, tr) {
        var L = lay[host], kw = pv_kw[host]; if (!L || !L.n || !(kw > 0)) return;
        var b = L.b, r = L.r, ns = side === 'N' || side === 'W' ? -1 : 1, al, own = host === 0, y0 = own ? 0.2 : 0, q;
        if (own) { al = L.gaps[0]; for (q = 1; q < L.gaps.length; q++) if (Math.abs(L.gaps[q] - at) < Math.abs(al - at)) al = L.gaps[q]; }
        else al = (r.alongX ? r.cx : r.cz) + gapNear(L, at - (r.alongX ? r.cx : r.cz));
        var n = Math.max(1, Math.ceil(kw / 125)), o = { n: n, y0: y0, yE: b.h - r.rise * 0.53 / r.half + 0.075, side: sd };
        if (r.alongX) { o.x = al; o.z = ns < 0 ? b.z0 : b.z1; o.ux = 1; o.uz = 0; o.nx = 0; o.nz = ns; } else { o.x = ns < 0 ? b.x0 : b.x1; o.z = al; o.ux = 0; o.uz = 1; o.nx = ns; o.nz = 0; }
        roofTray(own ? pv_hall : inv, own ? SH.roofTrim : SH.steel, b, r, al, ns, L.nr);
        pvInvSet(own ? pv_wall : inv, o);
        var uc = sd * n * 0.625, ex = o.x + o.ux * uc + o.nx * 0.75, ez = o.z + o.uz * uc + o.nz * 0.75;      // iesirea din camin
        sets.push({ host: host, ex: ex, ez: ez, alongX: r.alongX, out: out, tr: tr, own: own });
      }
      addSet(0, 'N', 0, -1, null, null);            // hala centrului: pe peretele ei de nord, in dreptul trecerii din mijlocul acoperisului; canal scurt pana la santul comun
      addSet(2, 'N', 60, 1, -20.5, 'R');
      addSet(5, 'E', 141.1, 1, null, 'S');
      addSet(6, 'S', 45.2, 1, 160.7, 'S');
      addSet(4, 'W', 161.3, 1, null, 'S');
      addSet(3, 'W', 217, 1, null, 'S');
      addSet(8, 'E', 285.7, 1, null, 'S');
      addSet(9, 'N', 10.5, 1, 320.3, 'S');
      addSet(1, 'N', 52, 1, 247.6, 'S');

      // trasee: pe curtea veche o fasie de beton nou peste santul astupat, cu borne de marcaj; pe platforma noua un canal cu capace
      function seg(xa, za, xb, zb, onPlat) {
        var alongX = Math.abs(xb - xa) > Math.abs(zb - za), len = alongX ? Math.abs(xb - xa) : Math.abs(zb - za), mx = (xa + xb) / 2, mz = (za + zb) / 2, t, s2;
        if (len < 0.05) return;
        if (onPlat) {
          box(inv, alongX ? len : 0.6, 0.05, alongX ? 0.6 : len, SH.concrete, mx, 0.225, mz, false);
          for (s2 = -1; s2 <= 1; s2 += 2) box(inv, alongX ? len : 0.04, 0.062, alongX ? 0.04 : len, SH.dark, mx + (alongX ? 0 : s2 * 0.32), 0.231, mz + (alongX ? s2 * 0.32 : 0), false);
          if (!Q.lite) for (t = 1; t < len; t += 2) box(inv, alongX ? 0.025 : 0.6, 0.012, alongX ? 0.6 : 0.025, SH.dark, alongX ? Math.min(xa, xb) + t : mx, 0.252, alongX ? mz : Math.min(za, zb) + t, false);
          return;
        }
        box(inv, alongX ? len + 0.5 : 0.5, yTop, alongX ? 0.5 : len + 0.5, SH.concrete, mx, yTop / 2 + 0.012, mz, false);
        for (t = 12; t < len - 6; t += 24) marker(alongX ? Math.min(xa, xb) + t : mx + 0.42, alongX ? mz - 0.42 : Math.min(za, zb) + t);
        CLRS.push([Math.min(xa, xb) - 0.65, Math.max(xa, xb) + 0.65, Math.min(za, zb) - 0.65, Math.max(za, zb) + 0.65]);
      }
      function marker(x, z) { box(inv, 0.1, 0.5, 0.1, SH.concrete, x, 0.25, z, false); box(inv, 0.11, 0.09, 0.11, SH.stripe, x, 0.545, z, false); }
      function pit(x, z, y0) { box(inv, 1.0, 0.1, 1.0, SH.concrete, x, y0 + 0.05, z, false); box(inv, 0.7, 0.02, 0.7, SH.steel, x, y0 + 0.11, z, false); }
      var own = null;
      sets.forEach(function (s) {
        if (s.own) { own = s; seg(s.ex, s.ez, s.ex, zCor + 0.3, true); return; }                         // hala centrului: canal cu capace, pe platforma, pana in santul comun
        var xt = s.tr === 'R' ? xR : xS, list = s.tr === 'R' ? sR : sS, zo = s.alongX ? s.out : s.ez;
        if (s.alongX) seg(s.ex, s.ez, s.ex, zo, false);                                                  // perete de nord sau de sud: traseul pleaca pe z, apoi coteste spre magistrala
        seg(s.ex, zo, xt, zo, false); pit(xt, zo, 0); list.push(zo);
      });
      var zS1 = sS.length ? Math.max.apply(null, sS) : null, zR0 = zCor, zR1 = zCor;
      if (sS.length) { seg(xS, zL, xS, zS1, false); seg(xR, zL, xS, zL, false); pit(xS, zL, 0); pit(xR, zL, 0); zR1 = zL; }     // magistrala dintre halele 4 si 5 si legatura de pe marginea drumului
      sR.forEach(function (z) { zR0 = Math.min(zR0, z); zR1 = Math.max(zR1, z); });
      if (sS.length || sR.length) {                  // magistrala de pe marginea drumului de la est de teren, apoi colectorul de pe culoarul de serviciu
        seg(xR, zR0, xR, zR1, false); pit(xR, zCor, 0);
        seg(platX1 + 0.4, zCor, xR, zCor, false); seg(xCo + 0.55, zCor, platX1 - 0.15, zCor, true);
      }
      tag(pvG, 'pv');
      pvPath = (sS.length ? [[xS, zS1], [xS, zL], [xR, zL], [xR, zCor], [xCo, zCor]] : sR.length ? [[xR, sR[0]], [xR, zCor], [xCo, zCor]] : own ? [[own.ex, own.ez], [own.ex, zCor]] : []).concat([[xInB, zCor], [xInB, zNw]]);
      if (lay[2]) pvA = [lay[2].r.cx, lay[2].b.h + lay[2].r.rise + 6, lay[2].r.cz];
    })();
