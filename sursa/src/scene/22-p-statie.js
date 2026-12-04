  function stV(x, y, z) { return new T.Vector3(x, y, z); }
  function stIns(parent, x, y, z, h, r, n, alongX) {      // izolator cu fuste; in picioare y = baza, culcat pe x y = axa
    var i, rot = alongX ? [0, 0, Math.PI / 2] : null;
    if (alongX) {
      cyl(parent, r * 0.8, r * 0.8, h, SH.ceramic, x, y, z, 8, rot, false);
      if (!Q.lite) for (i = 0; i < n; i++) cyl(parent, r * 1.7, r * 1.7, h / n * 0.3, SH.ceramic, x - h / 2 + (i + 0.5) * h / n, y, z, 8, rot, false);
      return;
    }
    cyl(parent, r * 0.75, r, h, SH.ceramic, x, y + h / 2, z, 8, null, false);
    if (!Q.lite) for (i = 0; i < n; i++) cyl(parent, r * 1.2, r * 1.75, h / n * 0.4, SH.ceramic, x, y + (i + 0.5) * h / n, z, 8, null, false);
  }
  function trafoMV(parent, x, z, s, dir, bare) {    // transformator 20/0,4 kV in ulei (s = 1: 1600 kVA, circa 2,0 x 1,3 x 2,1 m), in cuva de retentie; dir = partea (pe x) pe care iese joasa tensiune;
    dir = dir || 1;                                 // bare = fara cuva si pietris: sta direct pe o pardoseala aflata la 0,3 (boxa unui post vechi de zidarie)
    var hw = 0.5 * s, hl = 0.95 * s, th = 1.45 * s, yb = 0.82, yt = yb + th, i, sd, out = [];
    var bw = hw + 1.0, bl = hl + 0.95, n = Q.lite ? 6 : 12, n2 = Q.lite ? 3 : 6;
    if (!bare) {
      box(parent, bw * 2, 0.4, 0.15, SH.base, x, 0.5, z - bl, false); box(parent, bw * 2, 0.4, 0.15, SH.base, x, 0.5, z + bl, false);
      box(parent, 0.15, 0.4, bl * 2, SH.base, x - bw, 0.5, z, false); box(parent, 0.15, 0.4, bl * 2, SH.base, x + bw, 0.5, z, false);
      box(parent, bw * 2 - 0.15, 0.08, bl * 2 - 0.15, SH.gravel, x, 0.5, z, false);
    }
    for (sd = -1; sd <= 1; sd += 2) {
      box(parent, 0.3, 0.44, hl * 2 + 0.3, SH.base, x + sd * hw * 0.7, 0.52, z, false);
      box(parent, 0.1, 0.08, hl * 2 + 0.1, SH.steel, x + sd * hw * 0.7, 0.78, z, false);
    }
    box(parent, hw * 2, th, hl * 2, SH.trafo, x, yb + th / 2, z);
    box(parent, hw * 2 + 0.12, 0.06, hl * 2 + 0.12, SH.trafo, x, yt + 0.03, z);
    for (sd = -1; sd <= 1; sd += 2) {                                                                               // pereti ondulati de racire
      for (i = 0; i < n; i++) box(parent, 0.16 * s, th * 0.8, 0.03, SH.trafoFin, x + sd * (hw + 0.08 * s), yb + th * 0.5, z - hl * 0.9 + i * hl * 1.8 / (n - 1), false);
      for (i = 0; i < n2; i++) box(parent, 0.03, th * 0.8, 0.16 * s, SH.trafoFin, x - hw * 0.85 + i * hw * 1.7 / (n2 - 1), yb + th * 0.5, z + sd * (hl + 0.08 * s), false);
    }
    for (i = -1; i <= 1; i++) {                                                                                     // izolatoare de 20 kV
      var bz = z - 0.12 * s + i * 0.5 * s, bx = x - dir * hw * 0.55;
      stIns(parent, bx, yt + 0.06, bz, 0.4 * s, 0.055 * s, 4);
      cyl(parent, 0.02, 0.02, 0.08, SH.steel, bx, yt + 0.1 + 0.4 * s, bz, 6, null, false);
      out.push(stV(bx, yt + 0.14 + 0.4 * s, bz));
    }
    var cw = hw * 0.85 + 0.16 * s + 0.24;                                                                           // cutia de joasa tensiune si coborarea ei in canal
    box(parent, cw, 0.28 * s, 0.9 * s, SH.steel, x + dir * (hw * 0.15 + cw / 2), yt + 0.06 + 0.14 * s, z, false);
    var yf = bare ? 0.3 : 0.54; box(parent, 0.24, yt + 0.06 - yf, 0.7 * s, SH.steel, x + dir * (hw + 0.16 * s + 0.12), (yt + 0.06 + yf) / 2, z, false);
    cyl(parent, 0.2 * s, 0.2 * s, hw * 1.8, SH.trafo, x, yt + 0.5 * s, z + hl - 0.1 * s, 10, [0, 0, Math.PI / 2]);   // conservator
    for (sd = -1; sd <= 1; sd += 2) box(parent, 0.06, 0.3 * s, 0.06, SH.trafo, x + sd * hw * 0.6, yt + 0.06 + 0.13 * s, z + hl - 0.1 * s);
    box(parent, 0.02, 0.2, 0.26, SH.hazard, x - dir * (hw + 0.17 * s), yb + th * 0.55, z + hl * 0.4, false);
    box(parent, 0.03, 0.5, 0.005, SH.steel, x - dir * hw * 0.8, yb - 0.07, z - hl - 0.01, false);                   // platbanda de impamantare a cuvei
    if (!bare) ao(parent, hw * 2 + 0.8, hl * 2 + 0.8, x, 0.55, z, 1.4);
    return out;
  }
  function enFence(g, y0, xa, za, xb, zb, hgt, gA, gB) {   // gard de plasa pe platforma (y0 = fata platformei): bordura, teava sus, stalpi la cel mult 2,5 m; intre gA si gB (masurate de la primul capat) ramane golul portii
    var dx = xb - xa, dz = zb - za, len = Math.sqrt(dx * dx + dz * dz), ang = Math.atan2(-dz, dx), ux = dx / len, uz = dz / len, n = Math.max(1, Math.round(len / 2.5)), i, t;
    function run(a, b) {
      var m = (a + b) / 2, l = b - a; if (l < 0.05) return;
      addGeo(g, unit('vplane', function () { return new T.PlaneGeometry(1, 1); }), SH.fence, xa + ux * m, y0 + hgt / 2 + 0.1, za + uz * m, l, hgt - 0.08, 1, [0, ang, 0], false);
      box(g, l, 0.05, 0.05, SH.steel, xa + ux * m, y0 + hgt + 0.06, za + uz * m, false, [0, ang, 0]);
      box(g, l, 0.12, 0.16, SH.base, xa + ux * m, y0 + 0.06, za + uz * m, false, [0, ang, 0]);
    }
    if (gA == null) run(0, len); else { run(0, gA); run(gB, len); }
    for (i = 0; i <= n; i++) { t = len * i / n; if (gA != null && t > gA - 0.3 && t < gB + 0.3) continue; cyl(g, 0.04, 0.04, hgt + 0.02, SH.steel, xa + ux * t, y0 + 0.1 + (hgt + 0.02) / 2, za + uz * t, 6, null, false); }
  }
  function wireTo(acc, a, b, sag, n) {        // conductor cu sageata, adunat intr-o lista: toate firele unui grup se deseneaza dintr-o data
    var p0 = a, i, t, p; n = n || 12;
    for (i = 1; i <= n; i++) { t = i / n; p = a.clone().lerp(b, t); p.y -= 4 * t * (1 - t) * sag; acc.push(p0, p); p0 = p; }
  }
  function wireFlush(parent, acc) {
    if (acc.length) parent.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(acc), SH.wire));
    acc.length = 0;
  }
  var EN_RT = {};                               // traseele deja cautate, pe cheie: la o noua constructie a scenei nu se mai cauta inca o data
  function enRoute(key, a, b, kind) {
    // Traseul unui sant de cabluri de la a la b (puncte [x, z]), doar in unghiuri drepte, pe o retea de 0,5 m aliniata la b. kind(x, z) spune ce este acolo:
    // 0 = liber, 1 = se poate trece, dar scump (drum, alee: santul le traverseaza, nu merge pe ele), 2 = oprit (cladire, platforma, in afara gardului).
    // Fiecare cot costa cat 4 m de sant, ca traseul sa iasa din putine bucati drepte. Intoarce colturile, cu a si b la capete, sau null daca nu exista drum.
    if (EN_RT[key] !== undefined) return EN_RT[key];
    var c = 0.5, m = 45, gx0 = b[0] - Math.ceil((b[0] - Math.min(a[0], b[0]) + m) / c) * c, gz0 = b[1] - Math.ceil((b[1] - Math.min(a[1], b[1]) + m) / c) * c;
    var nx = Math.ceil((Math.max(a[0], b[0]) + m - gx0) / c) + 1, nz = Math.ceil((Math.max(a[1], b[1]) + m - gz0) / c) + 1, N = nx * nz, ty = new Uint8Array(N), i, j, q;
    for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) ty[j * nx + i] = kind(gx0 + i * c, gz0 + j * c);
    var si = Math.round((a[0] - gx0) / c), sj = Math.round((a[1] - gz0) / c), ti = Math.round((b[0] - gx0) / c), tj = Math.round((b[1] - gz0) / c), s0 = sj * nx + si, t0 = tj * nx + ti;
    ty[s0] = 0; ty[t0] = 0;
    var dist = new Float32Array(N * 4).fill(1e9), prev = new Int32Array(N * 4).fill(-1), hc = [], hs = [], DI = [1, 0, -1, 0], DJ = [0, 1, 0, -1], best = -1;
    function push(cost, st) { var k = hc.length, pp; hc.push(cost); hs.push(st); while (k > 0 && hc[pp = (k - 1) >> 1] > cost) { hc[k] = hc[pp]; hs[k] = hs[pp]; k = pp; } hc[k] = cost; hs[k] = st; }
    function pop() {
      var top = hs[0], lc = hc.pop(), ls = hs.pop(), n = hc.length, k = 0, ch;
      if (n) { for (;;) { ch = 2 * k + 1; if (ch >= n) break; if (ch + 1 < n && hc[ch + 1] < hc[ch]) ch++; if (hc[ch] >= lc) break; hc[k] = hc[ch]; hs[k] = hs[ch]; k = ch; } hc[k] = lc; hs[k] = ls; }
      return top;
    }
    for (q = 0; q < 4; q++) { dist[s0 * 4 + q] = 0; push(0, s0 * 4 + q); }
    while (hc.length) {
      var d0 = hc[0], st = pop(), cell = st >> 2, dir = st & 3;
      if (d0 > dist[st]) continue;
      if (cell === t0) { best = st; break; }
      var ci = cell % nx, cj = (cell - ci) / nx;
      for (q = 0; q < 4; q++) {
        if (((q + 2) & 3) === dir) continue;
        var ni = ci + DI[q], nj = cj + DJ[q]; if (ni < 0 || nj < 0 || ni >= nx || nj >= nz) continue;
        var nc = nj * nx + ni; if (ty[nc] === 2) continue;
        var nd = d0 + c * (ty[nc] === 1 ? 5 : 1) + (q === dir ? 0 : 4), ns = nc * 4 + q;
        if (nd < dist[ns]) { dist[ns] = nd; prev[ns] = st; push(nd, ns); }
      }
    }
    if (best < 0) return (EN_RT[key] = null);
    var cells = [], out = [], n;
    for (q = best; q >= 0; q = prev[q]) { if (!cells.length || cells[cells.length - 1] !== (q >> 2)) cells.push(q >> 2); }
    cells.reverse();
    cells.forEach(function (cl, k) {
      var x = gx0 + (cl % nx) * c, z = gz0 + Math.floor(cl / nx) * c;
      if (k > 0 && k < cells.length - 1) { var pa = cells[k - 1], pb = cells[k + 1]; if (pb - cl === cl - pa) return; }     // punct de pe o bucata dreapta
      out.push([x, z]);
    });
    n = out.length;
    if (n >= 3) {                                    // capatul de pornire nu sta pe retea: mutam prima bucata pe linia lui (cel mult un sfert de metru)
      if (Math.abs(out[1][1] - out[0][1]) < 1e-6) { out[0] = [a[0], a[1]]; out[1][1] = a[1]; } else { out[0] = [a[0], a[1]]; out[1][0] = a[0]; }
    } else out = [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]]];
    out[out.length - 1] = [b[0], b[1]];
    return (EN_RT[key] = out);
  }
