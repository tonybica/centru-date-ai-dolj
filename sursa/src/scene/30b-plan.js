    /* --- planul bazei si locurile rezervate pentru instalatii --- */
    // Coordonatele sunt ale bazei, nu ale busolei: x creste dinspre calea ferata spre interiorul bazei (nord-vest real),
    // z creste de-a lungul caii ferate (nord-est real). Originea este in mijlocul halei centrului: o hala noua, ridicata pe terenul liber dintre
    // drumul interior de la sud de cladirea 2 si gardul caii ferate. In text, „nord” inseamna -z (curtea cu instalatiile), „sud” +z (intrarea),
    // „vest” -x (calea ferata), „est” +x (drumul interior si cladirea 2). Grupul `root` este rotit cu NORTH_ROT, deci soarele si busola arata nordul real.
    // Releveu din satelit, cu eroare de circa 15%: u = de-a lungul caii ferate, v = perpendicular pe ea; x = v - 60, z = u - 109.
    //
    // DOUA REPERE. Pana la versiunea 10 centrul statea in capatul dinspre calea ferata al halei lungi, iar reperul era x = v - 23.5, z = u - 369.
    // Baza existenta (38a-baza.js) si imprejurimile (38b-imprejurimi.js) au ramas scrise in acel reper vechi si se deseneaza in grupul `baseG`,
    // mutat o singura data cu BSH = (-36.5, +260). Tot ce citesc celelalte fisiere (BZ, PER, YA, YB, RAIL, ROADS, ancore, vederi, trasee) este in
    // reperul nou, al lui `root`. Copiile din reperul vechi stau in OLD si le folosesc doar 38a si 38b; dreptunghiurile care trebuie sa ramana
    // libere in baza (hala, platforma, trasee) se aduna in CLR, in reperul nou, iar 38a le trece in cel vechi cu toOld().
    var UV0 = { u: 109, v: 60 };                                            // mijlocul halei noi, in coordonatele releveului
    var BSH = { x: 23.5 - UV0.v, z: 369 - UV0.u };                          // cu cat s-a mutat baza fata de reperul versiunii 10
    function uvP(u, v) { return [v - UV0.v, u - UV0.u]; }                   // punct din releveu -> (x, z)
    function uvR(u1, u2, v1, v2) { return [v1 - UV0.v, v2 - UV0.v, u1 - UV0.u, u2 - UV0.u]; }      // dreptunghi din releveu -> [x0, x1, z0, z1]
    function toOld(r) { return [r[0] - BSH.x, r[1] - BSH.x, r[2] - BSH.z, r[3] - BSH.z]; }         // dreptunghi din reperul nou in cel vechi
    function oldRc(b) { var o = {}, q; for (q in b) o[q] = b[q]; o.x0 -= BSH.x; o.x1 -= BSH.x; o.z0 -= BSH.z; o.z1 -= BSH.z; return o; }
    function bzR(id, u1, u2, v1, v2, h, roof, kind) { return { id: id, x0: v1 - UV0.v, x1: v2 - UV0.v, z0: u1 - UV0.u, z1: u2 - UV0.u, h: h, roof: roof, kind: kind || 'hala' }; }
    var BZ = [                                          // h = inaltimea la streasina; roof = culoarea acoperisului din satelit
      bzR(1, 359, 379, 0.3, 126, 7, 0xe6e2d6),          // hala lunga, intreaga; capatul dinspre calea ferata este „hala libera 1”, unde statea centrul pana la versiunea 10
      bzR(2, 91.5, 135.5, 111, 155, 8, 0x4a4f55),       // hala mare, acoperis inchis
      bzR(3, 276, 388, 187, 201.5, 6.5, 0x8d9193),
      bzR(4, 231.5, 297, 141, 154.3, 6, 0xcfc7b4),
      bzR(5, 220, 268, 120, 136, 6, 0x8f9496),
      bzR(6, 254.8, 267.6, 66, 120, 5.5, 0xdedbd2),
      bzR(7, 135, 171, 75.5, 92.5, 6, 0x5f9a6a),        // hala libera 2 (acoperis verde)
      bzR(8, 380, 421.6, 124, 134, 5, 0xe4e4e0),
      bzR(9, 431, 442.7, 41.8, 87, 3.5, 0xd8d6cf, 'garaj'),
      bzR(10, 131, 190, 93, 100, 4, 0x55595c, 'sopron'),
      bzR(11, 2, 15.5, 109, 138, 3.5, 0xd4d2cb, 'garaj'),
      bzR(12, 218.5, 235.5, 18, 39.6, 7, 0xd9d2bf, 'birou'),
      bzR(13, 233, 259, 188, 201.5, 5, 0x82878a),
      bzR(14, 384, 411, 65, 77, 4.5, 0xe2e2de),
      bzR(15, 385.8, 411.3, 30, 41.8, 4.5, 0xcfd1d0),
      bzR(16, 186, 207, 111, 134, 5, 0x8a7f74),
      bzR(17, 0, 45, 0, 6.5, 3.5, 0x777b7d, 'sopron'),
      bzR(18, 135, 165, 56.5, 66, 4, 0x4d5257),
      bzR(19, 10, 45, 30, 38, 3.5, 0x80858a, 'sopron'),
      bzR(20, 354.5, 375, 174, 186.5, 4.5, 0xe6e6e2),
      bzR(21, 138, 160, 111, 122, 4, 0x4f5459),
      bzR(22, 168, 190, 146, 156, 4, 0x878c8f),
      bzR(23, 0, 11, 178, 197, 3.5, 0x8b8f90),
      bzR(24, 59.5, 76.5, 179, 191, 3.5, 0x8b8f90),
      bzR(25, 431, 443, 87, 102, 3.5, 0xd6d4cc),
      bzR(26, 218.5, 226.5, 41, 54.6, 3, 0xd9d6cc, 'birou')
    ];
    function bzGet(id) { for (var q = 0; q < BZ.length; q++) if (BZ[q].id === id) return BZ[q]; return null; }
    // Toate cladirile bazei au acoperis in doua ape, cu coama pe lungimea cladirii si panta de 9% (circa 5 grade).
    // Cine deseneaza acoperisul si cine pune panouri pe el folosesc aceleasi doua functii, ca panourile sa stea exact pe tabla.
    var BZ_SLOPE = 0.09;
    function bzRoof(b) { var lx = b.x1 - b.x0, lz = b.z1 - b.z0, hf = Math.min(lx, lz) / 2; return { alongX: lx >= lz, half: hf, rise: hf * BZ_SLOPE, cx: (b.x0 + b.x1) / 2, cz: (b.z0 + b.z1) / 2, len: Math.max(lx, lz) }; }
    function bzRoofY(b, x, z) { var r = bzRoof(b), d = r.alongX ? Math.abs(z - r.cz) : Math.abs(x - r.cx); return b.h + r.rise * (1 - Math.min(1, d / r.half)); }
    var HALL = { id: 0, x0: -W / 2, x1: W / 2, z0: -D / 2, z1: D / 2, h: H, roof: 0xe6e2d6, kind: 'centru' };       // hala centrului, cu acelasi fel de acoperis
    var PER = [uvP(456, 0), uvP(0, 0), uvP(-9, 200), uvP(-3, 207), uvP(389, 211), uvP(449, 175)];                 // perimetrul bazei (x, z)
    var YA = { x0: 8 - UV0.v, x1: 118 - UV0.v, z0: 292 - UV0.u, z1: 356 - UV0.u }, YB = { x0: 2 - UV0.v, x1: 122 - UV0.v, z0: 381 - UV0.u, z1: 429 - UV0.u };   // curtile deschise de langa hala lunga (A la nord de ea, B la sud)
    var RAIL = { x0: -42.5 - UV0.v, x1: -4.5 - UV0.v };                                                          // triajul: liniile merg pe z, intre aceste doua x
    // drumurile vechi de beton dintre cladiri [x0, x1, z0, z1]: 0 drumul mare de pe latura de est, 1 si 2 drumul portii, 3 drumul de la sud de cladirea 16,
    // 4 drumul de la est de teren (intre platforma si cladirea 2), 5 drumul de la nord de teren. Platforma noua se leaga de ultimele doua.
    var ROADS = [uvR(12, 373, 162.5, 171.5), uvR(12, 20, 166.5, 206), uvR(-2, 12, 198, 206), uvR(207.5, 216.5, 15.5, 162.5), uvR(60, 207.5, 101.5, 110), uvR(52, 60, 35.5, 162.5)];
    var x0 = PER[0][0], x1 = 211 - UV0.v, z0 = -9 - UV0.u, z1 = 456 - UV0.u, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2 + 0.5, spanX = x1 - x0, spanZ = z1 - z0, RR = Math.sqrt(spanX * spanX + spanZ * spanZ) / 2;
    var OLD = { BZ: BZ.map(oldRc), PER: PER.map(function (q) { return [q[0] - BSH.x, q[1] - BSH.z]; }), YA: oldRc(YA), RAIL: { x0: RAIL.x0 - BSH.x, x1: RAIL.x1 - BSH.x }, ROADS: ROADS.map(toOld),
      x0: x0 - BSH.x, z0: z0 - BSH.z, z1: z1 - BSH.z, cx: cx - BSH.x, cz: cz - BSH.z };
    function perIn(x, z, m) {                            // punct in interiorul perimetrului, la cel putin m metri de gard (reperul nou)
      for (var q = 0; q < PER.length; q++) { var A = PER[q], B2 = PER[(q + 1) % PER.length], ex = B2[0] - A[0], ez = B2[1] - A[1]; if (-((x - A[0]) * ez - (z - A[1]) * ex) / Math.hypot(ex, ez) < (m || 0)) return false; }
      return true;
    }
    var k = 1.6;                                                                                                 // marimea fluxurilor si a etichetelor
    // TRANSFORMATOARELE EXISTENTE. Centrul nu isi face post de transformare: se leaga la cele doua transformatoare pe care baza le are deja, intr-un post vechi
    // de zidarie. Proprietarul nu a spus inca unde este postul, asa ca locul de mai jos este PROVIZORIU: pe marginea de nord a drumului interior, vizavi de
    // platforma. Ca sa-l muti, schimbi doar u si v (mijlocul postului, in coordonatele releveului) si, la nevoie, `rot` (0 = boxele transformatoarelor privesc
    // spre +z, 1 = spre +x, 2 = spre -z, 3 = spre -x). Santul de cabluri, sosirea de 20 kV, traseul fluxului, eticheta si locul ramas liber in baza se refac singure.
    var TRAFO_OLD = { u: 47.5, v: 47, rot: 0 };
    var TRAFO_SZ = { len: 9, dep: 4.6 };                                                                         // lungimea si adancimea postului vechi
    var en_kq = ((TRAFO_OLD.rot || 0) % 4 + 4) % 4, en_kx = TRAFO_OLD.v - UV0.v, en_kz = TRAFO_OLD.u - UV0.u, en_khx = (en_kq % 2 ? TRAFO_SZ.dep : TRAFO_SZ.len) / 2, en_khz = (en_kq % 2 ? TRAFO_SZ.len : TRAFO_SZ.dep) / 2;
    // Instalatiile noi stau pe o platforma noua de beton, la nord de hala, cat cer ele si nimic in plus (53 x 22 m). Fiecare zona are dreptunghiul ei [x0, x1, z0, z1] si nu iese din el.
    // Intre peretele de nord (z = zNw) si instalatii ramane un culoar de 4 m, cu santul comun de cabluri pe z = zCor.
    // gen = generatorul pe gaz, cu postul lui de reglare-masurare (in vest, langa sala electrica); cool = racitoarele (in est, cat mai aproape de trecerea tevilor prin perete, xCW);
    // sub = postul vechi cu transformatoarele existente, care NU sta pe platforma. Intre generator si racitoare ramane o banda de 17 m: acolo ajunge aleea de acces
    // dinspre drumul interior de la nord si acolo se aseaza macaraua cand se schimba un aparat (locul este hasurat cu galben si se tine liber).
    // bess = bateriile, daca se cer: nu stau pe platforma, ci pe o placa a lor (bessPad), turnata la nord de racitoare si desenata in 37a-baterii.js. Fara baterii,
    // acolo ramane curtea bazei.
    var zNw = -D / 2, zCor = zNw - 2.3;
    var RZ = { sub: [en_kx - en_khx, en_kx + en_khx, en_kz - en_khz, en_kz + en_khz], gen: [-22.5, -10, -29.5, -14.5], cool: [7, 28, -30, -14], bess: [3, 26, -40.5, -34] };
    var xCo = RZ.cool[0];                                                                                        // capatul de est al santului comun: caminul de la coltul racitoarelor
    // Treceri prin peretele de nord: xInG = cablurile de la transformatoare (tabloul de sosire, cu sectiunile A si B), xInB = generator, panouri si baterii (dulapul de cabluri),
    // xCW = apa racita (teava rece la xCW, teava calda la xCW + 0.35, amandoua la inaltimea yCW, raza 0.11).
    var xInG = -17, xInB = -12.5, xCW = 11.6, yCW = 2.9;
    var xF = 8.9;                                                                                                // intrarea fibrei, pe peretele de sud
    // cate aparate cere puterea aleasa
    var nCool = Math.max(2, Math.ceil(p.it * 1.25 / 0.45) + 1), coolLen = 9;
    var nGen = 1, genLen = 12, genS = 1;                                                                         // un singur grup pe gaz, de circa 2 MW, doar de rezerva
    var nB = p.bess > 0 ? Math.max(1, Math.ceil(p.bess / 2.5)) : 0;
    RZ.bess[2] = RZ.bess[3] - 6.5 - (Math.max(1, Math.ceil(nB / 2)) - 1) * 5.6;                                  // adancimea zonei bateriilor: cate un rand de 5,6 m la fiecare doua containere
    RZ.bess[1] = RZ.bess[0] + (nB > 1 ? 23 : 13.2);                                                              // si lungimea ei: cu un singur container, imprejmuirea e pe jumatate
    // ce trebuie sa ramana liber in baza existenta (reperul nou): 38a nu pune camioane, gramezi, pete sau stalpi peste aceste dreptunghiuri
    var CLR = [], CLRS = [];                             // CLRS = trasee inguste (cabluri ingropate, fibra): acolo doar nu se asaza obiecte; usile si petele bazei raman
    // platforma noua de beton (fata de sus la y = 0.2): curtea instalatiilor la nord, trotuarul de acces la sud, placa de fundatie a halei intre ele.
    // Originea grupului este mijlocul halei, ca in etapa de santier betonul sa se intinda din mijlocul terenului spre margini.
    var carsG = grp(root), peopleG = grp(root), lampG = grp(root);                                               // masinile si oamenii centrului, stalpii noi de iluminat: apar la sfarsitul santierului
    var platX0 = -23, platX1 = 30, platZ0 = -32, platZ1 = zNw, platG = grp(root), slabG = grp(root), pcx = 0, pcz = 0, markG = grp(root);
    var pl_w = platX1 - platX0, pl_d = platZ1 - platZ0, pl_x = (platX0 + platX1) / 2, pl_z = (platZ0 + platZ1) / 2;
    var accX0 = -6, accX1 = 1, accZ = ROADS[5][3], laneX1 = ROADS[4][0], laneZ0 = D / 2 + 6.5, laneZ1 = laneZ0 + 4.8;   // aleea de beton spre drumul de la nord; aleea asfaltata dintre trotuar si drumul de la est
    var bessPad = nB ? [accX1, RZ.bess[1] + 1.5, RZ.bess[2] - 1, platZ0] : null;                            // placa bateriilor, doar daca se cer: lipita de marginea de nord a platformei, la est de aleea de acces
    var platFG = grp(root);                              // ce vine pe platforma dupa ce betonul e gata: aleea de acces, stalpisorii ei, marcajele vopsite (in santier nu se intind odata cu betonul)
    platG.position.set(pcx, 0, pcz);
    box(platG, pl_w, 0.2, pl_d, SH.concrete, pl_x - pcx, 0.1, pl_z - pcz, false);
    // bordura pe marginile de nord si de est; pe nord se intrerupe la aleea pe care vine macaraua
    box(platG, accX0 - platX0 + 0.15, 0.3, 0.3, SH.base, (platX0 - 0.15 + accX0) / 2 - pcx, 0.15, platZ0 - pcz, false); (function (xa) { box(platG, platX1 + 0.15 - xa, 0.3, 0.3, SH.base, (xa + platX1 + 0.15) / 2 - pcx, 0.15, platZ0 - pcz, false); })(bessPad ? bessPad[1] : accX1);   // unde se lipeste placa bateriilor nu e bordura
    box(platG, 0.3, 0.3, pl_d, SH.base, platX1 - pcx, 0.15, pl_z - pcz, false);
    (function () {                                       // aleea de acces: coboara lin de la platforma (0,2) la drumul vechi de beton
      var len = platZ0 - accZ + 0.1, th = Math.atan(0.17 / len);
      box(platFG, accX1 - accX0, 0.1, len / Math.cos(th), SH.concrete, (accX0 + accX1) / 2, 0.115 - 0.05 * Math.cos(th), platZ0 - len / 2, false, [-th, 0, 0]);
      for (var q = 0; q < 2; q++) bollard(platFG, q ? accX1 + 0.5 : accX0 - 0.5, platZ0 + 0.6);
    })();
    box(platG, W, 0.2, 6.5, SH.concrete, -pcx, 0.1, D / 2 + 3.25 - pcz, false);                                   // trotuarul de la sud
    box(slabG, W - 0.06, 0.29, D - 0.06, SH.concrete, 0, 0.145, 0, false);                                        // placa de fundatie a halei (podeaua tehnica vine peste ea); grup separat: in santier se toarna prima
    box(platG, laneX1 + W / 2, 0.06, laneZ1 - laneZ0, SH.asphalt, (laneX1 - W / 2) / 2 - pcx, 0.03, (laneZ0 + laneZ1) / 2 - pcz, false);   // aleea de acces: din drumul de la est pana in fata trotuarului
    var pl_nx = Math.round(pl_w / 5.9), pl_nz = Math.round(pl_d / 5.5);
    for (i = 1; i < pl_nx; i++) flat(platG, 0.04, pl_d, SH.dark, platX0 + i * pl_w / pl_nx - pcx, 0.203, pl_z - pcz);    // rosturile de dilatare
    for (i = 1; i < pl_nz; i++) flat(platG, pl_w, 0.04, SH.dark, pl_x - pcx, 0.203, platZ0 + i * pl_d / pl_nz - pcz);
    (function () {                                       // locul macaralei, in capatul aleii de acces: chenar galben cu hasuri, se tine liber
      var xa = accX0 + 0.5, xb = accX1 - 0.5, za = platZ0 + 2.6, zb = platZ0 + 13.4, y = 0.205, c, x0h, x1h, lw = 0.12;
      flat(platFG, xb - xa, lw, SH.stripe, (xa + xb) / 2, y, za); flat(platFG, xb - xa, lw, SH.stripe, (xa + xb) / 2, y, zb);
      flat(platFG, lw, zb - za, SH.stripe, xa, y, (za + zb) / 2); flat(platFG, lw, zb - za, SH.stripe, xb, y, (za + zb) / 2);
      for (c = xa - zb + 1.5; c < xb - za - 0.6; c += 1.5) {                                                        // hasurile: drepte x = z + c, taiate la chenar
        x0h = Math.max(za + c, xa + 0.1); x1h = Math.min(zb + c, xb - 0.1); if (x1h - x0h < 0.4) continue;
        flat(platFG, (x1h - x0h) * Math.SQRT2, lw, SH.stripe, (x0h + x1h) / 2, y, (x0h + x1h) / 2 - c, -Math.PI / 4);
      }
    })();
    // doua locuri de parcare pentru masinile de serviciu, la est de locul macaralei, cu botul spre bordura de nord (masina sta in primul: 31-fatada.js)
    var svcX = accX1 + 4.6, svcW = 2.8, svcZ0 = platZ0 + 0.8, svcZ1 = platZ0 + 5.8;
    for (i = 0; i <= 2; i++) flat(platFG, 0.1, svcZ1 - svcZ0, SH.white, svcX + i * svcW, 0.205, (svcZ0 + svcZ1) / 2);
    flat(platFG, 2 * svcW, 0.1, SH.white, svcX + svcW, 0.205, svcZ0);
    if (bessPad) CLR.push([bessPad[0] - 0.5, bessPad[1] + 5.5, accZ - 0.2, bessPad[3]]);                         // in jurul bateriilor ramane liber: pana la drum si 5,5 m spre est
    CLR.push([platX0 - 6, platX1 + 3.4, platZ0 - 1.9, platZ1], [-W / 2 - 6, laneX1 - 0.1, -D / 2, laneZ1 + 4], [platX0 - 6, platX0, platZ0 - 6, platZ0], [accX0 - 1, accX1 + 1, accZ - 0.2, platZ0]);
    // traseele fibrei (39b-fluxuri.js): A iese spre vest, pe sub gardul dinspre calea ferata, si merge de-a lungul ei; B merge pe sub drumurile interioare pana la poarta
    // si de acolo la strada. In sirul de camioane de la gard ramane un loc liber peste traseul A.
    var fibA = [[xF, D / 2], [xF, D / 2 + 4], [x0 - 0.8, D / 2 + 4], [x0 - 0.8, z0 - 80]];
    var fibB = [[xF + 1.2, D / 2], [xF + 1.2, D / 2 + 5.2], [(ROADS[4][0] + ROADS[4][1]) / 2, D / 2 + 5.2], [(ROADS[4][0] + ROADS[4][1]) / 2, (ROADS[5][2] + ROADS[5][3]) / 2], [(ROADS[0][0] + ROADS[0][1]) / 2, (ROADS[5][2] + ROADS[5][3]) / 2],
      [(ROADS[0][0] + ROADS[0][1]) / 2, (ROADS[1][2] + ROADS[1][3]) / 2], [(ROADS[2][0] + ROADS[2][1]) / 2, (ROADS[1][2] + ROADS[1][3]) / 2], uvP(-6, 203.5), uvP(-13, 210), uvP(-18, 216), uvP(-18, 255.5)];
    CLRS.push([x0, -W / 2 - 6, D / 2 + 2.1, D / 2 + 5.9]);
    // trasarea terenului: liniile de var si tarusii topografului, care se vad doar pana se toarna betonul
    [[platX0, platX1, platZ0, platZ1], [-W / 2, W / 2, -D / 2, D / 2], [-W / 2, W / 2, D / 2, D / 2 + 6.5]].forEach(function (r) {
      flat(markG, r[1] - r[0], 0.18, SH.white, (r[0] + r[1]) / 2, 0.03, r[2]); flat(markG, r[1] - r[0], 0.18, SH.white, (r[0] + r[1]) / 2, 0.03, r[3]);
      flat(markG, 0.18, r[3] - r[2], SH.white, r[0], 0.03, (r[2] + r[3]) / 2); flat(markG, 0.18, r[3] - r[2], SH.white, r[1], 0.03, (r[2] + r[3]) / 2);
      [[r[0], r[2]], [r[1], r[2]], [r[0], r[3]], [r[1], r[3]]].forEach(function (c) { box(markG, 0.07, 0.7, 0.07, SH.wood, c[0], 0.35, c[1], false); box(markG, 0.08, 0.12, 0.08, SH.red, c[0], 0.74, c[1], false); });
    });
