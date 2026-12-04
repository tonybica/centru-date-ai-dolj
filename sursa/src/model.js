/* ================= MODEL: energie si bani =================
   Totul aici sunt presupuneri de pornire, editabile. Unitati: MW, MWh, milioane EUR. */
var Model = (function () {
  'use strict';

  var MONTHS = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
  var MSHORT = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'noi', 'dec'];
  // kWh produsi de 1 kWp intr-o luna. Pornim de la zona Craiova, panouri fixe spre sud (aprox. 1.345 kWh/kWp/an)
  // si scadem 10%: la Ramnicu Valcea e ceva mai putin soare, iar panourile stau culcate pe acoperisuri,
  // jumatate pe panta dinspre nord. Rezulta aprox. 1.210 kWh/kWp/an.
  var YIELD_K = 0.90;
  var YIELD = [55, 75, 115, 135, 150, 155, 165, 160, 130, 100, 60, 45].map(function (v) { return v * YIELD_K; });
  var DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var DAYLEN = [9.2, 10.4, 11.9, 13.5, 14.8, 15.5, 15.1, 13.9, 12.4, 10.9, 9.6, 8.8];
  // ora la care soarele e cel mai sus, pe ceasul local (ora de vara din aprilie pana in octombrie)
  var NOON = [12.4, 12.4, 12.4, 13.4, 13.4, 13.4, 13.4, 13.4, 13.4, 13.4, 12.4, 12.4];
  var WEATHER = [
    { key: 'senin', label: 'Zi senină', f: 1.3, p: 0.50 },
    { key: 'nori', label: 'Zi cu nori', f: 0.9, p: 0.33 },
    { key: 'inchis', label: 'Zi închisă', f: 0.3, p: 0.17 }
  ];
  (function () { var m = 0; WEATHER.forEach(function (w) { m += w.f * w.p; }); WEATHER.forEach(function (w) { w.f /= m; }); })();

  // Site-ul prezinta o singura marime: Mediu, 1 MW, intr-o hala noua, construita de la zero pe un teren liber al bazei
  // (decizia proprietarului din 3 decembrie 2026). Pilot ramane doar pentru comparatie (ar incapea in hala libera 2).
  // Marimea Mare (5 MW) nu incape in baza si nu se calculeaza.
  // `a` = presupuneri proprii unei marimi, puse peste cele generale din A. Pilot ar sta intr-o hala existenta, deci hala si instalatiile lui
  // se socotesc la costul pe MW din varianta dinainte (7,65 mil EUR pe MW, ca in planul pentru banca), nu la cel al halei noi (9,5).
  var SCEN = {
    mediu: { key: 'mediu', name: 'Mediu', it: 1, pv: 1.2, bess: 0, hall: 'hala nouă', hallM2: 870 },
    pilot: { key: 'pilot', name: 'Pilot', it: 0.25, pv: 0.25, bess: 0, hall: 'hala liberă 2', hallM2: 594, a: { capexFacilityPerMW: 7.65 } }
  };
  // Baza: masuratori din satelit (eroare de circa 15%) si din harta retelei electrice. Nimic verificat pe teren.
  var BASE = {
    areaHa: 9.3, lenM: 456, widM: 200,     // perimetrul bazei
    buildings: 26, roofM2: 14700,          // cladirile de azi si acoperisurile lor, in total (fara hala noua)
    hallM2: 870, hallL: 46, hallW: 19,     // hala noua a centrului: parter, circa 46 x 19 m (asezare ilustrativa, se stabileste la proiectare)
    plotHa: 0.55, plotL: 100, plotW: 55,   // terenul liber marcat de proprietar, langa hala libera 2 si hala mare cu numarul 2 pe harta din planul pentru banca
    platL: 60, platW: 37,                  // platforma noua de beton de langa hala: racitoare, generator pe gaz, tablou de sosire
    railM: 37,                             // cat de departe sta hala noua de gardul caii ferate, in macheta
    hall1M2: 862,                          // hala libera 1 (capatul halei lungi): ramane libera; solutia de rezerva daca hala noua nu poate fi autorizata
    hall2M2: 594,                          // hala libera 2: ramane libera (ar ajunge pentru Pilot)
    longHallM2: 3100,                      // toata hala lunga, din care hala libera 1 este un capat
    yardAHa: 0.7, yardBHa: 0.5,            // cele doua curti deschise de langa hala lunga; acum sunt curti obisnuite
    pvMaxMWp: 1.5, roofM2PerMWp: 6000,     // cat duc acoperisurile bune, cu tot cu cele mici
    pvDrawMWp: 1.2,                        // cat incape pe hala noua si pe halele mari desenate cu panouri (cursorul nu trece de aici)
    gridReqMW: 1.5,                        // sporul de putere de cerut la distribuitor, pe langa consumul de azi al bazei;
                                           // curentul vine prin cele doua transformatoare pe care baza le are deja
    line110m: 185, st1: 'Râureni', st1km: 3.4, st2: 'Stupărei', st2km: 4.5,
    mareNeedM2: [3400, 4000]               // cat ar cere marimea Mare
  };

  // Presupuneri (valori de pornire)
  var A = {
    pue: 1.25,              // consum total / consum calculatoare
    loadFactor: 0.85,       // cat din puterea instalata se foloseste in medie
    gpuPerMW: 550,          // GPU-uri moderne la 1 MW de calculatoare
    gpuPerServer: 8,
    kwPerRack: 45,
    capexFacilityFixed: 0.5,   // mil EUR: studii (geotehnic, topografic), proiectare, avize si taxe de autorizare
    capexFacilityPerMW: 9.5,   // mil EUR / MW IT: hala noua cu platforma ei, legatura la cele doua transformatoare existente,
                               // un generator pe gaz de rezerva, electrice, UPS, racire. 0,5 fix + 9,5 pe MW = 10,0 mil EUR la 1 MW.
                               // Fara transformatoare noi. Estimare fara oferte; interval realist 8-13 mil EUR. Lista pe linii: HALL_COST.
    capexGpuPerMW: 30.0,       // mil EUR / MW IT: servere GPU, retea, stocare
    capexPvPerMWp: 0.60,       // mil EUR / MWp
    capexBessPerMWh: 0.25,     // mil EUR / MWh
    haPerMWp: 1.2,
    landDcHaBase: 0.4, landDcHaPerMW: 0.5,
    landDcPricePerHa: 0,       // terenul este al firmei: nu se cumpara nimic
    landPvPricePerHa: 0,       // panourile stau pe acoperisuri
    gridPrice: 170,            // EUR / MWh, tot inclus (energie + tarife de retea + taxe), fara TVA
    exportPrice: 40,           // EUR / MWh pentru surplusul vandut la pranz
    bessHours: 2,              // bateria se poate descarca complet in 2 ore
    bessEff: 0.88,             // randament dus-intors
    bessUsable: 0.9,
    gpuHourPrice: 3.5,         // EUR / GPU / ora, pe contract
    occupancy: 0.65,
    coloPrice: 150,            // EUR / kW / luna
    coloOccupancy: 0.85,
    gpuLifeYears: 5, facilityLifeYears: 20, pvLifeYears: 25, bessLifeYears: 15,
    householdMWh: 1.9,         // consumul anual al unei locuinte
    // cele trei surse de curent: doua alimentari din retea (transformatoarele existente) si un generator pe gaz, doar de rezerva
    genCount: 1, genMW: 2,     // un singur generator pe gaz natural, de circa 2 MW, in container
    genStartS: 60,             // porneste in circa un minut...
    genFullS: 120,             // ...si preia tot consumul in trepte, in circa doua minute
    upsMinutes: 10,            // bateriile UPS-urilor sunt gandite pentru circa 10 minute (si pompele de racire stau pe UPS)
    retransferMin: 5,          // cat se asteapta dupa ce revine reteaua, inainte de a trece inapoi pe ea
    gasM3h: [450, 550],        // gaz ars pe ora la sarcina plina; nu exista rezervor, gazul vine din conducta
    // planul pe 10 ani
    loanShare: 0.5,            // cat din investitie vine din credit
    interest: 0.07,            // dobanda anuala
    loanYears: 7,
    ramp: [0.5, 0.8],          // cat din ocuparea tinta se atinge in anul 1 si 2
    priceDecay: 0.08,          // cu cat scade pe an chiria unui GPU pe masura ce imbatraneste
    gpuRefreshCost: 0.8        // GPU-urile noi din anul 6 costa 80% din primele
  };

  function pvProfile(month, wx) {
    // productia orara a 1 MWp (MW), pentru 24 de ore, ora h = intervalul [h, h+1)
    var len = DAYLEN[month], noon = NOON[month], rise = noon - len / 2;
    var raw = [], sum = 0, h, t, s;
    for (h = 0; h < 24; h++) {
      t = h + 0.5; s = 0;
      if (t > rise && t < rise + len) s = Math.pow(Math.sin(Math.PI * (t - rise) / len), 1.5);
      raw.push(s); sum += s;
    }
    var daily = YIELD[month] / DAYS[month] * WEATHER[wx].f; // MWh / MWp / zi
    return raw.map(function (v) { return sum > 0 ? v / sum * daily : 0; });
  }

  function loadMW(it, a) { return it * a.pue * a.loadFactor; }

  function simulateDay(month, wx, it, pv, bess, a) {
    var prof = pvProfile(month, wx), L = loadMW(it, a);
    var cap = bess * a.bessUsable, pmax = bess / a.bessHours, eff = Math.sqrt(a.bessEff);
    var soc = cap * 0.3, d, h, out = null;
    for (d = 0; d < 4; d++) {       // cateva zile identice, ca bateria sa ajunga la un ritm stabil
      out = [];
      for (h = 0; h < 24; h++) {
        var p = prof[h] * pv, direct = Math.min(p, L), ch = 0, dis = 0, grid = 0, exp = 0;
        if (p > L) {
          ch = Math.min(p - L, pmax, (cap - soc) / eff); if (ch < 0) ch = 0;
          soc += ch * eff; exp = p - L - ch;
        } else {
          dis = Math.min(L - p, pmax, soc * eff); if (dis < 0) dis = 0;
          soc -= dis / eff; grid = L - p - dis;
        }
        out.push({ h: h, pv: p, load: L, direct: direct, charge: ch, discharge: dis, grid: grid, exp: exp, soc: cap > 0 ? soc / cap : 0 });
      }
    }
    return out;
  }

  function simulateYear(it, pv, bess, a) {
    var tot = { load: 0, pv: 0, direct: 0, batt: 0, grid: 0, exp: 0 }, months = [];
    for (var m = 0; m < 12; m++) {
      var mm = { load: 0, pv: 0, direct: 0, batt: 0, grid: 0, exp: 0 };
      for (var w = 0; w < WEATHER.length; w++) {
        var day = simulateDay(m, w, it, pv, bess, a), k = DAYS[m] * WEATHER[w].p;
        for (var h = 0; h < 24; h++) {
          var r = day[h];
          mm.load += r.load * k; mm.pv += r.pv * k; mm.direct += r.direct * k;
          mm.batt += r.discharge * k; mm.grid += r.grid * k; mm.exp += r.exp * k;
        }
      }
      months.push(mm);
      for (var key in tot) tot[key] += mm[key];
    }
    tot.months = months;
    tot.coverage = tot.load > 0 ? (tot.direct + tot.batt) / tot.load : 0;
    tot.directShare = tot.load > 0 ? tot.direct / tot.load : 0;
    tot.battShare = tot.load > 0 ? tot.batt / tot.load : 0;
    tot.gridShare = tot.load > 0 ? tot.grid / tot.load : 0;
    tot.wasteShare = tot.pv > 0 ? tot.exp / tot.pv : 0;
    return tot;
  }

  function physical(it, pv, bess, a) {
    var gpus = Math.round(it * a.gpuPerMW / 8) * 8;
    var L = loadMW(it, a);
    return {
      gpus: gpus,
      servers: Math.round(gpus / a.gpuPerServer),
      racks: Math.ceil(it * 1000 / a.kwPerRack),
      loadAvg: L, peak: it * a.pue,
      annualMWh: L * 8760,
      households: L * 8760 / a.householdMWh,
      buildingM2: 120 + 650 * it,          // suprafata de care are nevoie centrul, in hala
      roofM2: pv * BASE.roofM2PerMWp,      // acoperis bun de care au nevoie panourile
      landDcHa: 0, landPvHa: 0, landHa: 0  // nu se cumpara teren
    };
  }

  function finance(it, pv, bess, a, mode, year) {
    var ph = physical(it, pv, bess, a);
    year = year || simulateYear(it, pv, bess, a);
    var cap = {
      gpu: mode === 'cloud' ? a.capexGpuPerMW * it : 0,
      facility: a.capexFacilityFixed + a.capexFacilityPerMW * it,
      pv: a.capexPvPerMWp * pv,
      bess: a.capexBessPerMWh * bess,
      land: 0
    };
    cap.total = cap.gpu + cap.facility + cap.pv + cap.bess + cap.land;

    var rev = {}, opex = {};
    if (mode === 'cloud') {
      rev.main = ph.gpus * 8760 * a.occupancy * a.gpuHourPrice / 1e6;
      rev.energy = 0;
      opex.staff = 0.25 + 0.22 * it;
      opex.varRate = 0.08; opex.fixedOther = 0.03 * cap.gpu + (0.06 + 0.04 * it);
      opex.other = opex.fixedOther + opex.varRate * rev.main;
    } else {
      rev.main = it * 1000 * a.coloPrice * 12 * a.coloOccupancy / 1e6;
      rev.energy = year.load * a.gridPrice / 1e6;       // curentul se refactureaza clientului la pretul retelei
      opex.staff = 0.20 + 0.15 * it;
      opex.varRate = 0.06; opex.fixedOther = 0.06 + 0.04 * it;
      opex.other = opex.fixedOther + opex.varRate * rev.main;
    }
    opex.energy = (year.grid * a.gridPrice - year.exp * a.exportPrice) / 1e6;
    opex.maint = 0.025 * cap.facility + 0.015 * (cap.pv + cap.bess);
    rev.total = rev.main + rev.energy;
    opex.total = opex.energy + opex.staff + opex.maint + opex.other;
    var ebitda = rev.total - opex.total;
    var dep = cap.gpu / a.gpuLifeYears + cap.facility / a.facilityLifeYears + cap.pv / a.pvLifeYears + cap.bess / a.bessLifeYears;
    // cat economiseste soarele: energie care altfel venea din retea + surplus vandut - intretinere
    var solarSaving = ((year.direct + year.batt) * a.gridPrice + year.exp * a.exportPrice) / 1e6 - 0.015 * (cap.pv + cap.bess);
    return {
      capex: cap, rev: rev, opex: opex, ebitda: ebitda, dep: dep, profit: ebitda - dep,
      payback: ebitda > 0 ? cap.total / ebitda : Infinity,
      solarSaving: solarSaving,
      solarPayback: solarSaving > 0 ? (cap.pv + cap.bess) / solarSaving : Infinity,
      energyNoSolar: year.load * a.gridPrice / 1e6
    };
  }

  function irr(flows) {
    function npv(r) { var v = 0; for (var i = 0; i < flows.length; i++) v += flows[i] / Math.pow(1 + r, i); return v; }
    var lo = -0.95, hi = 1.5; if (npv(lo) < 0) return null; if (npv(hi) > 0) return hi;
    for (var i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (npv(mid) > 0) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  // Fonduri europene si ajutor de stat in judetul Valcea: stare din octombrie-noiembrie 2026, din pagini de consultanta si presa
  // (paginile oficiale nu au putut fi citite). Se confirma la sursa inainte de orice pas.
  // Concluzia cautarii: pentru proiectul asa cum este (cumparam GPU-uri si inchiriem calcul) niciun grant nu poate fi pus
  // cinstit in plan. Cifra de planificare este 0; grantul apare doar ca scenariu optimist.
  var FUNDS = {
    plan: 0,                // mil EUR: grantul pe care se sprijina planul
    intensity: 0.75,        // ajutor regional in Valcea pentru o firma mijlocie (70% pentru una mare): contributie proprie de cel putin 25%
    grantMin: 0.5, grantMax: 10,   // mil EUR: limitele apelului STEP din Programul Regional Sud-Vest Oltenia
    optimistic: [2, 6],     // mil EUR: scenariul optimist, doar cu cercetare proprie reala
    steps: [0, 3, 5, 10],   // treptele de grant aratate in pagina (aceleasi exemple ca in planul pentru banca)
    softYears: 12, softGrace: 3, softRate: 0.045   // pastrate pentru un eventual credit avantajos; acum nefolosite (soft = 0)
  };
  // lista programelor, afisata in capitolul "Fonduri europene". cls: 'open' deschis, 'wait' anuntat, 'no' nu se potriveste, 'help' ajuta fara sa fie grant
  var FUND_LIST = [
    { key: 'step', cls: 'open', name: 'Apelul STEP din Programul Regional Sud-Vest Oltenia',
      st: 'Deschis din 19 octombrie 2026 până pe 18 ianuarie 2027, ora 12. Se poate închide mai devreme dacă se strâng prea multe cereri. Data vine dintr-o singură sursă de consultanță și nu a fost verificată pe pagina agenției.',
      sum: 'Grant între 0,5 și 10 milioane de euro pe proiect, dintr-un buget de 27,6 milioane pentru toată regiunea. Acoperă cel mult 75% din cheltuieli la o firmă mijlocie.',
      what: 'Se numește „Sprijin pentru dezvoltarea tehnologiilor strategice” și este gestionat de Agenția pentru Dezvoltare Regională Sud-Vest Oltenia. Vâlcea este eligibilă, iar firma îndeplinește condițiile de bază.',
      fit: 'Plătește dezvoltarea sau fabricarea unei tehnologii, nu folosirea ei. Un centru care cumpără GPU-uri și închiriază putere de calcul este folosire, deci așa cum este gândit proiectul nu se încadrează. Ar intra doar refăcut în jurul unei cercetări proprii reale, cu un partener de cercetare. Atunci suma realistă ar fi 2–6 milioane de euro. În varianta de consultare a apelului, lucrările de construcții puteau fi cel mult 20% din cheltuielile eligibile, deci hala nouă ar fi plătită aproape toată din banii firmei.',
      href: 'https://bursafondurilor.ro/pr-sud-vest-oltenia-step/', src: 'Bursa Fondurilor' },
    { key: 'techup', cls: 'wait', name: 'TechUp România',
      st: 'Anunțat prin hotărâre de guvern în august 2026. Ghidul nu era publicat în noiembrie 2026 și nu are dată de pornire. Nu înainte de 2027.',
      sum: 'În cel mai bun caz, circa 5,9 milioane de euro.',
      what: 'Schemă națională de ajutor de stat pentru tehnologii avansate: calcul avansat, inteligență artificială, infrastructură digitală.',
      fit: 'Cere tot o cercetare proprie, dusă până la prototip. Cât timp ghidul nu este publicat, nu se poate spune ce cheltuieli ar primi.',
      href: 'https://rcgconsulting.ro/techup-romania-finantare-tehnologii-avansate/', src: 'RCG Consulting' },
    { key: 'pv', cls: 'no', name: 'Bani pentru panouri și baterii',
      st: 'Nicio linie deschisă pentru firme private. Apelul pentru autoconsum din Fondul pentru Modernizare s-a închis în septembrie 2025.',
      sum: 'Dacă apare un apel nou cu aceleași reguli: cel mult circa 0,5 milioane de euro pentru 1,2 MWp.',
      what: 'Fondul pentru Modernizare a plătit în trecut o parte din panourile puse de firme pentru consumul propriu.',
      fit: 'De urmărit. Suma este mică față de investiție.' },
    { key: 'fptj', cls: 'no', name: 'Fondul de Participare Tranziție Justă',
      st: 'Nu se aplică: este doar pentru Gorj, Hunedoara, Dolj, Galați, Prahova și Mureș.',
      sum: 'În planul pentru Dolj aducea un grant de 5 milioane de euro.',
      what: 'Credit și grant la un loc, pentru județele care renunță la cărbune.',
      fit: 'Pierdut prin mutarea în bază.' },
    { key: 'tax', cls: 'help', name: 'Scutirea impozitului pe profitul reinvestit',
      st: 'În vigoare.',
      sum: 'Economia este 16% din profitul reinvestit, cel mult cât impozitul datorat.',
      what: 'Profitul firmei folosit pentru echipamente noi nu se mai impozitează.',
      fit: 'Nu este grant, dar ajută în anul în care se pun calculatoarele în funcțiune. Serverele și echipamentele intră la scutire, hala nouă nu. Se calculează cu contabilul.' },
    { key: 'guar', cls: 'help', name: 'Garanții pentru credit',
      st: 'Garanția Băncii de Investiții și Dezvoltare acoperă până la 70% din credit în Vâlcea. Garanția europeană InvestEU prin bănci partenere nu era încă pornită în septembrie 2026.',
      sum: 'Nu aduc bani nerambursabili.',
      what: 'Statul sau Uniunea Europeană garantează o parte din credit, iar banca cere mai puține garanții de la firmă.',
      fit: 'Ușurează creditul, nu micșorează investiția.' }
  ];
  // G = grantul ales, in mil EUR. Intoarce cat se poate lua de fapt.
  function funding(G, f) {
    var c = f.capex, F = FUNDS, elig = c.gpu + c.facility + c.pv + c.bess;
    var out = { key: G > 0 ? 'grant' : 'none', want: +G || 0, soft: 0, elig: elig };
    out.byIntensity = F.intensity * elig;                 // cat ar permite regula de ajutor regional
    out.max = Math.min(F.grantMax, out.byIntensity);      // cat permite apelul
    out.grant = Math.max(0, Math.min(out.want, out.max));
    out.share = elig > 0 ? out.grant / elig : 0;
    return out;
  }
  // Calculul facut pentru banca (alt model, mai strict: contracte ferme pe 3 ani pentru 70% din capacitate,
  // credit pentru echipamente pe 3 ani, credit pentru infrastructura pe 10 ani cu 1 an de gratie, dobanda 7%,
  // bani proprii 35% din ce ramane dupa grant). Cifre fixe, in mil EUR, preluate din calculul planului pentru hala noua
  // (numbers.json din 3 decembrie 2026: hala si instalatii 0,5 fix + 9,5 pe MW, fara grant in cazul de baza).
  // Nu se recalculeaza aici; se schimba doar odata cu planul.
  // DSCR = de cate ori acopera banii castigati rata la banca, in anul cel mai greu.
  var BANK = {
    need: 44.8, capex: 40.72, contingency: 2.04, dscrTarget: 1.30, grantForTarget: 7.72,
    workingCapital: 1.0, interestBuild: 1.02,        // bani de lucru si dobanda din timpul constructiei
    equityShare: 0.35, loanGpu: 20.42, loanInfra: 8.68,   // cazul de baza: cele doua transe ale creditului de 29,10
    rows: [
      { grant: 0, equity: 15.67, loan: 29.10, dscr: 1.10, irr: 0.073, back: 9.2 },
      { grant: 3, equity: 14.60, loan: 27.11, dscr: 1.17, irr: 0.103, back: 8.4 },
      { grant: 5, equity: 13.88, loan: 25.77, dscr: 1.22, irr: 0.125, back: 7.9 },
      { grant: 10, equity: 12.09, loan: 22.45, dscr: 1.38, irr: 0.195, back: 6.3 }
    ],
    // cum se ajunge la pragul de 1,30 fara grant. Primul rand este procentul exact la care acoperirea ajunge la prag (45,2%);
    // planul pentru banca si rezumatul il scriu rotunjit in sus: equityRounded (46% din suma de finantat, adica 20,51).
    // Randul al doilea nu ajunge la prag nici cu 100% din capacitate (1,28);
    // banii proprii si creditul lui sunt date ca interval, pentru ca difera putin intre cele trei cazuri.
    equityRounded: { share: 0.46, equity: 20.51 },
    levers: [
      { name: 'Bani proprii 45,2% în loc de 35%', equity: 20.16, loan: 24.45, dscr: '1,30' },
      { name: 'Contracte ferme pentru 80%, 90% sau 100% din capacitate, pe 3 ani: ajută, dar nu ajung la prag', equity: '15,68–15,71', loan: '29,12–29,17', dscr: '1,16; 1,22; 1,28' },
      { name: 'Contracte pentru 70% pe 4 ani și creditul pentru echipamente tot pe 4 ani', equity: 15.67, loan: 29.10, dscr: '1,35' },
      { name: 'Contracte pentru 70% pe 5 ani și creditul pentru echipamente tot pe 5 ani', equity: 15.67, loan: 29.10, dscr: '1,55' }
    ],
    // ce se intampla cand merge mai prost sau mai bine, fara grant (primul rand ramane cazul fara contracte: il citeste app.js)
    sens: [
      { name: 'Fără contracte ferme (cazul prudent)', dscr: 0.65 },
      { name: 'Preț de 3,0 € pe GPU pe oră', dscr: 0.93 },
      { name: 'Investiție cu 15% mai scumpă', dscr: 0.96 },
      { name: 'Piața de azi: 4,5 € și 75% ocupare', dscr: 1.49 }
    ],
    // riscurile halei noi, fara grant: cu cat creste investitia, cat ar fi de finantat si acoperirea ratelor
    // cu contracte pe 3 ani (dscr3) si cu contracte si transa pe 4 ani (dscr4)
    hallRisks: [
      { key: 'trafo', name: 'Două transformatoare noi, dacă cele existente sunt prea mici', extra: 0.5, need: 45.31, dscr3: 1.09, dscr4: 1.34 },
      { key: 'gen2', name: 'Al doilea generator pe gaz, dacă îl cer clienții', extra: 1.4, need: 46.28, dscr3: 1.08, dscr4: 1.32 },
      { key: 'hall13', name: 'Hala la capătul de sus al intervalului, 13 mil. €', extra: 3.0, need: 48.01, dscr3: 1.06, dscr4: 1.29 }
    ],
    firmContractsGpu: 386, firmContractsShare: 0.70, firmRevenue: 11.85, // contracte ferme pe 3 ani
    rev1: 13.83, rev3: 14.76, ebitda1: 9.84, ebitda3: 10.52,
    refreshYear: 6, refreshCost: 24.0, refreshFromCash: 8.4,
    dolj: { capex: 43.11, grant: 5, equity: 14.73, loan: 27.36, dscr: 1.23 }
  };
  // Hala noua cu toate instalatiile (tot in afara de servere si panouri), pe linii, in mil EUR. Estimare din repere publice si din
  // preturi unitare, fara oferte. Prima linie este partea fixa (A.capexFacilityFixed); celelalte fac A.capexFacilityPerMW la 1 MW.
  var HALL_COST = {
    before: 8.15,                        // varianta dinainte, cu centrul in hala existenta
    range: [8, 13],                      // interval realist pentru tot ce nu este server sau panou
    gen: 1.60, genRange: [1.1, 2.3],     // generatorul pe gaz: linia cea mai nesigura, cere doua sau trei oferte
    trafoExtra: 0.5,                     // doua transformatoare noi de circa 1.600 kVA, daca cele existente nu ajung (nu este in cifra de baza)
    gen2Extra: 1.4,                      // un al doilea generator, daca il cer clientii (nu este in cifra de baza)
    extraMonths: 6,                      // cat adauga hala noua la calendar fata de varianta dinainte
    lines: [
      ['Studiu geotehnic, ridicare topografică, proiectare, avize, taxe de autorizare, supravegherea șantierului', 0.50],
      ['Hala nouă: fundații, structură, închideri, pardoseală armată, compartimentare', 1.50],
      ['Platformă exterioară, eliberarea terenului, acces, împrejmuire, canalizare', 0.45],
      ['Legătura la cele două transformatoare existente (cabluri, tablou de sosire cu două secții) și tariful pentru sporul de putere', 0.45],
      ['Alimentarea cu gaz a generatorului: racord, post de reglare și măsurare, instalația până la generator', 0.12],
      ['Racord de fibră optică, două trasee', 0.15],
      ['Instalații electrice: tablouri, bare, distribuție la rackuri, UPS-uri cu baterii pentru circa 10 minute', 1.75],
      ['Generator pe gaz de circa 2 MW, în container, instalat, cu punct de racord pentru un generator mobil', 1.60],
      ['Instalații de răcire', 1.30],
      ['Rackuri, colectoare de răcire, cablare', 0.50],
      ['Securitate, detecție și stingere a incendiilor, automatizare', 0.60],
      ['Filtrare chimică a aerului și detecție de clor (sumă provizorie, până la testul de coroziune)', 0.12],
      ['Organizare de șantier, probe și punere în funcțiune', 0.60],
      ['Rezervă pentru clădirea nouă (teren de fundare necunoscut, prețuri în creștere)', 0.36]
    ]
  };
  // pana de curent: cifrele din care se scriu pasii din capitolul „Curentul”. Sunt gandite pentru centrul de 1 MW, singura marime aratata.
  function outagePlan(it, pv, bess, a) {
    return { genCount: a.genCount, genMW: a.genMW, genStartS: a.genStartS, genLoadS: a.genFullS, upsMinutes: a.upsMinutes, retransferMin: a.retransferMin, gasM3h: a.gasM3h.slice() };
  }
  function annuity(p, r, n) { return p > 0 && n > 0 ? (r > 0 ? p * r / (1 - Math.pow(1 + r, -n)) : p / n) : 0; }
  // zece ani: crestere treptata, credit, fonduri, GPU-uri inlocuite in anul 6
  function tenYear(it, pv, bess, a, mode, year, fund) {
    var f = finance(it, pv, bess, a, mode, year), c = f.capex, F = FUNDS;
    fund = fund || { grant: 0, soft: 0 };
    var grant = Math.min(fund.grant || 0, c.total), soft = Math.min(fund.soft || 0, c.total - grant);
    var rest = Math.max(0, c.total - grant - soft), loan = a.loanShare * rest, equity = rest - loan;
    var n = a.loanYears, ann = annuity(loan, a.interest, n);
    var sN = F.softYears - F.softGrace, sAnn = annuity(soft, F.softRate, sN);
    var refreshCost = mode === 'cloud' ? a.gpuRefreshCost * c.gpu : 0, rLoan = a.loanShare * refreshCost, rAnn = annuity(rLoan, a.interest, a.gpuLifeYears);
    var rows = [{ y: 0, cash: -equity, cum: -equity }], cum = -equity, fl = [-equity], pf2 = [-(c.total - grant)], be = null, low = -equity;
    for (var y = 1; y <= 10; y++) {
      var ramp = y <= a.ramp.length ? a.ramp[y - 1] : 1;
      var age = mode === 'cloud' ? (y - 1) % a.gpuLifeYears : 0, pf = mode === 'cloud' ? Math.pow(1 - a.priceDecay, age) : 1;
      var main = f.rev.main * ramp * pf, es = 0.35 + 0.65 * ramp, rev = main + f.rev.energy * es;
      var opex = f.opex.energy * es + f.opex.staff + f.opex.maint + f.opex.fixedOther + f.opex.varRate * main;
      var ebitda = rev - opex, debt = y <= n ? ann : 0;
      if (soft > 0) debt += y <= F.softGrace ? soft * F.softRate : (y <= F.softYears ? sAnn : 0);
      var isRefresh = refreshCost > 0 && y > 1 && (y - 1) % a.gpuLifeYears === 0;
      if (refreshCost > 0 && y > a.gpuLifeYears) debt += rAnn;
      var refresh = isRefresh ? refreshCost - rLoan : 0;
      var cash = ebitda - debt - refresh; cum += cash; if (cum < low) low = cum;
      if (cum < 0) be = null; else if (be === null) be = y;
      rows.push({ y: y, ramp: ramp, pf: pf, rev: rev, opex: opex, ebitda: ebitda, debt: debt, refresh: refresh, cash: cash, cum: cum });
      fl.push(cash); pf2.push(ebitda - (isRefresh ? refreshCost : 0));
    }
    // ce mai valoreaza activele dupa 10 ani, minus creditul ramas
    var softLeft = soft > 0 ? sAnn * (1 - Math.pow(1 + F.softRate, -(F.softYears - 10))) / F.softRate : 0;
    var gross = 0.5 * c.facility + 0.6 * c.pv + 0.3 * c.bess + c.land + 0.1 * refreshCost, residual = gross - softLeft;
    fl[10] += residual; pf2[10] += gross;
    return { rows: rows, equity: equity, loan: loan, grant: grant, soft: soft, annuity: ann, breakeven: be, low: low, residual: residual, irr: irr(fl), irrP: irr(pf2), fin: f, refreshCost: refreshCost };
  }
  function sensitivity(it, pv, bess, a, mode, year) {
    var rv = mode === 'cloud' ? [2.5, 3.5, 4.5, 6] : [100, 150, 200, 250], cv = mode === 'cloud' ? [0.5, 0.65, 0.8, 0.9] : [0.6, 0.75, 0.85, 0.95], cells = [];
    rv.forEach(function (pr) {
      var row = [];
      cv.forEach(function (oc) {
        var b = {}; for (var k in a) b[k] = a[k];
        if (mode === 'cloud') { b.gpuHourPrice = pr; b.occupancy = oc; } else { b.coloPrice = pr; b.coloOccupancy = oc; }
        row.push(finance(it, pv, bess, b, mode, year).profit);
      });
      cells.push(row);
    });
    return { rows: rv, cols: cv, cells: cells };
  }
  // cat costa o unitate vanduta: o ora de GPU (cloud) sau un kW pe luna (colocare)
  function unitCost(it, pv, bess, a, mode, year) {
    var f = finance(it, pv, bess, a, mode, year), ph = physical(it, pv, bess, a), c = f.capex;
    var sold = mode === 'cloud' ? ph.gpus * 8760 * a.occupancy : it * 1000 * 12 * a.coloOccupancy, k = 1e6 / sold;
    var energyNet = f.opex.energy - f.rev.energy;
    var parts = [];
    if (mode === 'cloud') parts.push(['Uzura calculatoarelor', c.gpu / a.gpuLifeYears * k]);
    parts.push(['Uzura halei, a instalațiilor și a panourilor', (f.dep - c.gpu / a.gpuLifeYears) * k]);
    parts.push([mode === 'cloud' ? 'Curent' : 'Curent, după ce plătește clientul', energyNet * k]);
    parts.push(['Oameni', f.opex.staff * k]);
    parts.push(['Mentenanță, licențe, vânzări', (f.opex.maint + f.opex.other) * k]);
    var total = 0; parts.forEach(function (p) { total += p[1]; });
    return { parts: parts, total: total, price: mode === 'cloud' ? a.gpuHourPrice : a.coloPrice, unit: mode === 'cloud' ? 'oră de GPU' : 'kW pe lună' };
  }

  // pozitia soarelui (Ramnicu Valcea, 45,05 grade nord): inaltime si azimut fata de sud, in radiani
  function sunPos(month, hour) {
    var doy = [15, 46, 75, 105, 135, 166, 196, 227, 258, 288, 319, 349][month];
    var dec = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI * (doy + 10) / 365);
    var lat = 45.05 * Math.PI / 180, H = (hour - NOON[month]) * 15 * Math.PI / 180;
    var sinEl = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H);
    var el = Math.asin(Math.max(-1, Math.min(1, sinEl)));
    var az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat));
    return { el: el, az: az };
  }

  return {
    MONTHS: MONTHS, MSHORT: MSHORT, YIELD: YIELD, DAYS: DAYS, WEATHER: WEATHER, SCEN: SCEN, A: A, BASE: BASE, BANK: BANK, HALL_COST: HALL_COST, FUND_LIST: FUND_LIST, outagePlan: outagePlan,
    pvProfile: pvProfile, loadMW: loadMW, simulateDay: simulateDay, simulateYear: simulateYear,
    physical: physical, finance: finance, sunPos: sunPos, tenYear: tenYear, sensitivity: sensitivity, unitCost: unitCost, funding: funding, FUNDS: FUNDS
  };
})();
if (typeof module !== 'undefined') module.exports = Model;
