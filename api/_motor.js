// Tok Plan motoru: hedef (api/_hedef.js) + yemek listesi -> 7 gunluk plan.
// Saf fonksiyon: veritabanina dokunmaz, ayni girdi + ayni tohum her zaman ayni plani verir.
// Sadece sunucuda calisir.

// Protein ekleri: ana tabagin yanina eklenen sade, tanidik kalemler (id ilk 8 hane).
// adet: true ise kat "adet" olarak yazilir (yumurta), degilse porsiyon carpani.
// alis: tanidiklik cezasi; herkesin evinde olan kalem 0, alisilmadik kalem yuksek.
const { GRUP_PROTEIN, gruplar, begeni } = require('./_gruplar');

const EKLER = {
  'd59cdb5b': { yer: ['ogle', 'aksam'], katlar: [1], alis: 0 },              // Tavuk gogsu izgara 150 g
  '695b73af': { yer: ['ogle', 'aksam'], katlar: [1], alis: 0.05 },           // Hindi gogsu 150 g
  '71cb4e78': { yer: ['ogle', 'aksam'], katlar: [1], alis: 0 },              // Ton baligi 100 g
  '97c15c90': { yer: ['kahvalti', 'ogle', 'aksam', 'ara'], katlar: [1, 2, 3], adet: true, alis: 0 }, // Haslanmis yumurta
  '9f08b5b0': { yer: ['kahvalti', 'ogle', 'aksam', 'ara'], katlar: [1], alis: 0 },  // Suzme yogurt
  '43d1e5e6': { yer: ['kahvalti', 'ara'], katlar: [1], alis: 0.05 },         // Yuksek proteinli yogurt / quark
  '91f66e95': { yer: ['kahvalti', 'ara'], katlar: [1], alis: 0.05 },         // Meyveli lor (cottage)
  'e62253a7': { yer: ['kahvalti', 'ara'], katlar: [1], alis: 0.2 },          // Whey + su
  '300e6d05': { yer: ['kahvalti', 'ara'], katlar: [1], alis: 0.3, bitkisel: true },          // Bezelye proteinli yogurt (vegan)
  '3c7ab74b': { yer: ['ogle', 'aksam', 'ara'], katlar: [1], alis: 0.2, bitkisel: true },     // Edamame kase (vegan)
  '2a21f2fe': { yer: ['kahvalti', 'ara'], katlar: [1, 2], alis: 0.1, bitkisel: true },       // Soya sutu (vegan)
  '56cd17cf': { yer: ['ogle', 'aksam'], katlar: [1], alis: 0.15, bitkisel: true },           // Izgara tofu (vegan)
  '98f95225': { yer: ['kahvalti', 'ara'], katlar: [1], alis: 0.05 },         // Kefir
};

const KATLAR = [0.75, 1, 1.25, 1.5];
const ISLENMIS = /protein bar|protein puding|proteinli puding|proteinli gofret|protein shake|whey/i;
// Turkce planda (secenek.yerel) et yiyen kullaniciya Turkiye'de zor bulunan bitkisel protein urunleri gelmez
const YABANCI_BITKISEL = /tofu|edamame|tvp|seitan|quorn|natto|tempeh|spirulina/i;
// Balik ve sutlu urun ayni ogunde bulunmaz: ne tek yemegin icinde ne de ek/yan tabak olarak.
// Sezar'da balik yalnizca sosta iz miktarda; sutlu sayilir, balikli sayilmaz. Kullanicinin kendi sectigi tabaga dokunulmaz.
const BALIK_IZI = /caesar|sezar/i;
const balikli = (y) => (y.alerjenler || []).includes('balik') && !BALIK_IZI.test(y.ad);
const sutlu = (y) => (y.alerjenler || []).includes('sut');
const balikSut = (ys) => ys.some(balikli) && ys.some(sutlu);
const KCAL_TOL = 0.10;      // kalori +-%10
const PROTEIN_ALT = 0.90;   // proteinin en az %90'i
const TEKRAR_GUN = 3;       // ayni ana tabak 3 gun icinde tekrar etmez
// Bir pisir iki ye (secenek.artan): tarifi en az 2 porsiyon cikan ana yemek/corba aksam pisirilirse
// ertesi gunun oglesine "dunden kalan" olarak gelir. Odul, boyle yemeklerin aksama daha sik dusmesini saglar.
const ARTAN_ODUL = 0.35;
// Sevilen (secenek.sevilen: { kahvalti: [grup], ana: [grup] }): "genelde ne yersin" cevabi, genel gida gruplari (api/_gruplar.js).
// Plan agirlikla bunlardan kurulur; secilmeyen yemek yasak degil, hedef tutmazsa ya da cesit gerekirse yine gelir.
// Aliskanlik eski anketten kalan planlar icin duruyor:
// Aliskanlik (secenek.aliskanlik): kullanicinin "normalde yediklerim" tabagi sifir noktasidir. Tabak hedefe en az
// dokunusla ayarlanir (porsiyon carpani, en fazla bir protein eki, gerekirse yan tabak) ve asagidaki gunlerde
// varsayilan ogun olur; diger gunlerde ilk alternatif olarak durur. Oneriler kullanicinin mutfagina yakin secilir.
const YABANCI_CEZA = 0.5;   // kullanicinin hic yemedigi mutfaktan tabak, tok-saat olceginde
const kendiGunu = (tip, g) => (tip === 'kahvalti' ? g % 2 === 0 : tip === 'ogle' ? (g === 0 || g % 3 === 2) : g % 3 === 0);

// Tokluk suresi (api/_veri.js ile ayni egri), birlesik tabak icin kcal agirlikli puanla
function tabanSaat(kcal) { return 0.8 + 2.7 * Math.pow(Math.max(kcal, 1) / 500, 0.65); }
function verimKatsayi(puan) { return Math.max(0.6, Math.min(1.5, Math.sqrt(Math.max(puan, 1) / 150))); }
function tabakSaat(kcal, puan) { return Math.max(0.5, Math.min(6, tabanSaat(kcal) * verimKatsayi(puan))); }

// Deterministik rastgele (mulberry32), tohum plan id'sinden
function tohumla(metin) {
  let h = 1779033703 ^ metin.length;
  for (let i = 0; i < metin.length; i++) { h = Math.imul(h ^ metin.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function uygun(y, s) {
  if (s.diyet === 'vegan' && !y.diyet.includes('vegan')) return false;
  if (s.diyet === 'vejetaryen' && !y.diyet.includes('vejetaryen')) return false;
  if (s.alerjen.some((a) => y.alerjenler.includes(a))) return false;
  if (s.mutfakHaric.includes(y.mutfak)) return false;
  return true;
}

// Ramazan ogunleri (api/_ramazan.js) ayni kurallarla kurulur: iftar aksam, sahur kahvalti, gece ara ogun gibi
const RAMAZAN_TIP = { iftar: 'aksam', sahur: 'kahvalti', gece: 'ara' };
function ogunTipi(ad) { return RAMAZAN_TIP[ad] || (ad.startsWith('ara') ? 'ara' : ad); }

// Ogun tipine gore ana tabak havuzu
// Temel gidalar (haslanmis patates, tek dilim ekmek, meyve) ana tabak olmaz; ancak ek olarak girer.
function tabanHavuz(tip, liste, ekIdler, gevsek) {
  const ek = (y) => ekIdler.has(y.id.slice(0, 8));
  const yemek = (y) => !ek(y) && y.mutfak !== 'temel';
  if (tip === 'kahvalti') return liste.filter((y) => yemek(y) && (y.tur === 'kahvalti' || (gevsek && y.tur === 'ana')) && y.kcal >= 120);
  if (tip === 'ara') return liste.filter((y) => yemek(y) && (y.tur === 'atistirmalik' || y.tur === 'kahvalti') && y.kcal >= 60 && y.kcal <= 450);
  return liste.filter((y) => yemek(y) && ['ana', 'corba', 'salata'].includes(y.tur) && y.kcal >= (gevsek ? 150 : 250));
}

function parca(y, kat, rol) {
  return {
    id: y.id, ad: y.ad, mutfak: y.mutfak, kat, rol, slug: y.slug, gorsel: y.gorsel, porsiyon: y.porsiyon,
    kcal: y.kcal * kat, protein: y.protein * kat, yag: y.yag * kat, lif: y.lif * kat,
    karbonhidrat: y.karbonhidrat * kat, puanKcal: y.doyuruculuk * y.kcal * kat,
  };
}

function topla(parcalar) {
  const t = { kcal: 0, protein: 0, yag: 0, lif: 0, karbonhidrat: 0, puanKcal: 0 };
  for (const p of parcalar) for (const k in t) t[k] += p[k];
  t.puan = t.kcal ? t.puanKcal / t.kcal : 0;
  t.tokSaat = tabakSaat(t.kcal, t.puan);
  return t;
}

// Bir ogun icin tum adaylari puanla. Donus: puana gore sirali aday listesi.
function adaylar(hedef, tip, taban, ekler, yanlar, ceza, rnd, tol = KCAL_TOL, pAlt = PROTEIN_ALT, yanCeza = () => 0) {
  const sonuc = [];
  const kMin = hedef.kcal * (1 - tol), kMax = hedef.kcal * (1 + tol);
  const pMin = hedef.protein * pAlt;
  const ekSecenek = [null];
  for (const e of ekler) for (const k of e.katlar) ekSecenek.push([e.y, k, e.ceza]);

  for (const b of taban) {
    const jitter = rnd() * 0.35; // ayni profildeki kullanicilar ayni haftayi gormesin
    const bCeza = ceza(b);
    if (bCeza === Infinity) continue;
    // Taban tek yemek ya da kullanicinin tabagi ({ plaka: [yemekler] }) olabilir; tabakta kalemler ayni carpanla buyur
    const temel = b.plaka || [b];
    for (const kat of KATLAR) {
      const bps = temel.map((y) => parca(y, kat, 'ana'));
      if (bps.reduce((n, x) => n + x.kcal, 0) > kMax) continue;
      for (const es of ekSecenek) {
        if (es && b.plaka && temel.some((y) => y.id === es[0].id)) continue; // tabakta zaten olan kalem ek olarak gelmez
        const tabak = es ? temel.concat(es[0]) : temel;
        if (es && balikSut(tabak)) continue;
        const ps = bps.slice();
        if (es) ps.push(parca(es[0], es[1], 'ek'));
        let t = topla(ps);
        // Kalori eksikse ogle/aksamda bir yan tabak (salata/corba) dene. Ignede yok: mide kucuk, hacim proteini yer.
        if (t.kcal < kMin && yanlar.length && tip !== 'kahvalti' && tip !== 'ara' && !hedef.igne) {
          const eksik = hedef.kcal - t.kcal;
          let enIyi = null;
          for (const y of yanlar) {
            if (temel.some((x) => x.id === y.id)) continue;
            if (balikSut(tabak.concat(y))) continue;
            if (y.tur === temel[0].tur) continue; // corbanin yanina corba, salatanin yanina salata yok
            // Kaloriye yakinlik + ayni mutfaktan olma + hafta icinde az tekrar
            const fark = Math.abs(y.kcal - eksik) / hedef.kcal + (y.mutfak === temel[0].mutfak ? 0 : 0.15) + yanCeza(y);
            if (!enIyi || fark < enIyi[1]) enIyi = [y, fark];
          }
          if (enIyi) { ps.push(parca(enIyi[0], 1, 'yan')); t = topla(ps); }
        }
        if (t.kcal < kMin || t.kcal > kMax || t.protein < pMin) continue;
        if (t.protein > hedef.protein * 1.8) continue;
        const sapma = (t.kcal - hedef.kcal) / hedef.kcal;
        if (hedef.igne) {
          // Igne: tokluk sorun degil, ilac zaten doyuruyor. Aranan, az hacimde cok protein ve az yag
          // (yagli tabak bulantiyi artirir). Hedefin altinda kalmak ustune cikmaktan kotu: risk az yemek.
          const pPay = (t.protein * 4) / Math.max(t.kcal, 1), yPay = (t.yag * 9) / Math.max(t.kcal, 1);
          // Tavsiye az islenmis gida diyor: protein bar/puding/shake ara sira gelsin, her gun degil
          const islenmis = ps.filter((x) => ISLENMIS.test(x.ad)).length;
          const iskor = pPay * 5
            - Math.max(0, yPay - 0.30) * 10
            - Math.abs(sapma) * 2
            - Math.max(0, -sapma) * 3
            - Math.max(0, t.protein / hedef.protein - 1.1) * 6   // 2 g/kg ustune uzun sure cikilmasin
            - (kat === 1 ? 0 : 0.15)
            - (ps.length - 1) * 0.15
            // tanidiklik ve mutfak cezalari tok-saat olcegine gore ayarli; igne skoru daha genis, o yuzden iki kat
            - (es ? es[2] : 0) * 2
            - islenmis * 0.7
            - bCeza * 2
            + jitter;
          sonuc.push({ parcalar: ps, toplam: t, skor: iskor, tabanId: b.id });
          continue;
        }
        const skor = t.tokSaat
          - Math.abs(sapma) * 2
          - Math.max(0, sapma) * 6   // hedefin ustune cikmak kilo verme acigini yer; altinda kalmak daha az zararli
          - Math.max(0, t.protein / hedef.protein - 1.2) * 2.5   // proteini abartma; makro haritasi bozulur
          - (kat === 1 ? 0 : 0.15)
          - (ps.length - 1) * 0.25
          - (es ? es[2] : 0)
          - bCeza
          + jitter;
        sonuc.push({ parcalar: ps, toplam: t, skor, tabanId: b.id });
      }
    }
  }
  sonuc.sort((a, b) => b.skor - a.skor);
  return sonuc;
}

function yuvarla(t) {
  return { kcal: Math.round(t.kcal), protein: Math.round(t.protein), yag: Math.round(t.yag), lif: Math.round(t.lif), karbonhidrat: Math.round(t.karbonhidrat), tokSaat: Math.round(t.tokSaat * 2) / 2 };
}
function disari(a) {
  return {
    parcalar: a.parcalar.map((p) => ({
      id: p.id, ad: p.ad, rol: p.rol, kat: p.kat, kcal: Math.round(p.kcal), protein: Math.round(p.protein),
      ...(p.slug ? { slug: p.slug } : {}), ...(p.gorsel ? { gorsel: true } : {}), ...(p.porsiyon ? { porsiyon: p.porsiyon } : {}),
      ...(p.rol === 'ek' && EKLER[p.id.slice(0, 8)] && EKLER[p.id.slice(0, 8)].adet ? { adet: true } : {}),
    })),
    toplam: yuvarla(a.toplam),
    // kendi: kullanicinin kendi tabagi; eksik: tabak ancak gevsek sinirla sigdi (protein ya da kalori hedefin altinda)
    ...(a.kendi ? { kendi: true } : {}), ...(a.eksik ? { eksik: true } : {}),
    // yer: ev | dis | hiz (sofra listesinden gelen ogunlerde)
    ...(a.yer ? { yer: a.yer } : {}), ...(a.sofra ? { sofra: a.sofra } : {}),
  };
}

// Ogun saatleri: ilk ogun kalkistan 30 dk sonra. Sonrakiler bir onceki ogunun toklugu bittiginde konur:
// en az 2 saat ara, son ogun en gec yatmadan 3 saat once, kalan ogunlere yer birakarak.
// Her ogune tokluk bitis saati ve bir sonraki ogune kadar kalan ac sure (dk) yazilir; grafik bunu cizer.
function saatDk(hhmm) { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; }
function dkSaat(dk) { dk = ((Math.round(dk / 15) * 15) % 1440 + 1440) % 1440; return `${String(Math.floor(dk / 60)).padStart(2, '0')}:${String(dk % 60).padStart(2, '0')}`; }
function saatAta(ogunler, kalkis, yatis, sabitAra) {
  if (!kalkis || !yatis) return;
  const bas = saatDk(kalkis) + 30;
  let son = saatDk(yatis) - 180;
  if (son <= bas) son += 1440;
  const n = ogunler.length;
  const zaman = [bas];
  for (let i = 1; i < n; i++) {
    const onceki = sabitAra || (ogunler[i - 1].secim ? ogunler[i - 1].secim.toplam.tokSaat * 60 : 240);
    const enGec = son - (n - 1 - i) * 120;
    zaman.push(Math.max(zaman[i - 1] + 120, Math.min(zaman[i - 1] + onceki, enGec)));
  }
  ogunler.forEach((o, i) => {
    const t = zaman[i];
    o.saat = dkSaat(t);
    if (!o.secim) return;
    const bitis = t + o.secim.toplam.tokSaat * 60;
    o.tokBitis = dkSaat(bitis);
    const sonraki = i < n - 1 ? zaman[i + 1] : son + 180;
    o.acDk = Math.max(0, Math.round((sonraki - bitis) / 15) * 15);
  });
}

// Tabagin kullanicinin sectigi gruplara uyumu, tok-saat olceginde odul (eksi deger = ceza). Secim yoksa hep 0.
function sevgiKur(sevilen) {
  const al = (k) => new Set((sevilen || {})[k] || []);
  const kahvalti = al('kahvalti'), ana = al('ana'), hepsi = new Set([...kahvalti, ...ana]);
  const protein = new Set([...ana].filter((x) => GRUP_PROTEIN.has(x)));
  if (!hepsi.size) return () => 0;
  return (tur, ys) => {
    const secili = tur === 'kahvalti' ? kahvalti : tur === 'ana' ? ana : hepsi;
    if (!secili.size) return 0;
    const b = ys.map((y) => begeni(y, secili)).filter((x) => x !== null);
    const pay = b.length ? b.reduce((n, x) => n + x, 0) / b.length : 0;
    if (tur === 'yan') return pay * 0.3;
    if (tur === 'ara') return pay * 0.8;
    let o = pay * 2.2;
    // Ana yemegin kendisi secilen protein kaynaklarindan degilse geri planda kalsin
    if (tur === 'ana' && protein.size && !(ys[0].grup || gruplar(ys[0])).some((x) => protein.has(x))) o -= 2.6;
    return o;
  };
}

// ================= Sofra plani (Turkce plan) =================
// Yemekler tek tek eslestirilmez; api/_sofralar.js'teki hazir sofralar kullanilir. Motor yalnizca porsiyonu ve
// saati ayarlar, haftayi cesitlendirir ve mutfak yukunu sinirlar: gunde en fazla bir tencere/firin yemegi (emek 2),
// o da aksam; ertesi gunun oglesi mumkunse ondan kalir.
// Her ana ogunde uc secenek: evde (ya da dunden kalan), disarida, 10 dakikada.
const SOFRA_KCAL = 0.12;
const SOFRA_PALT = { ana: 0.8, kahvalti: 0.6, ara: 0.4 };  // ogun basina alt sinir; acik sonraki ogunlere tasinir
const SOFRA_BORC = 0.2;                                    // bir ogunun protein hedefi en fazla bu kadar yukselir

// Sofralari yemek kayitlariyla birlestirir; diyet, alerji, mutfak ve mevsime uymayan sofra duser
function sofraHazirla(yemekler, s) {
  const harita = new Map(yemekler.map((y) => [y.id.slice(0, 8), y]));
  const sonuc = [];
  for (const sf of s.sofralar) {
    if (sf.ay && s.ay && !sf.ay.includes(s.ay)) continue;
    if (sf.etsiz && !s.diyet) continue;
    if (sf.haric && (s.diyet === 'vegan' || sf.haric.some((a) => s.alerjen.includes(a)))) continue;
    const kalemler = [];
    let tam = true;
    for (const [id, katlar, istege] of sf.k) {
      // id dizi ise kullaniciya uyan ilk yemek alinir (ornegin tereyagli pilav, olmazsa sade pirinc)
      const y = [].concat(id).map((x) => harita.get(x)).find((x) => x && uygun(x, s));
      if (y) kalemler.push({ y, katlar });
      else if (!istege) { tam = false; break; }
    }
    if (!tam || !kalemler.length || balikSut(kalemler.map((k) => k.y))) continue;
    let dizi = [[]];
    for (const k of kalemler) dizi = dizi.flatMap((d) => k.katlar.map((kat) => [...d, [k.y, kat]]));
    sonuc.push({
      ...sf, anaId: kalemler[0].y.id, ys: kalemler.map((k) => k.y),
      olcekler: dizi.map((d) => {
        const ps = d.map(([y, kat], i) => parca(y, kat, i ? 'yan' : 'ana')).filter((x) => x.kat > 0); // kat 0: istege bagli dolgu, bu olcekte yok
        return { parcalar: ps, toplam: topla(ps) };
      }),
    });
  }
  return sonuc;
}

// Sofranin bu ogun hedefine en iyi oturan porsiyonu; sinira sigmazsa null
function sofraOlcekle(sf, hedef, tol, pAlt) {
  let en = null;
  for (const o of sf.olcekler) {
    const t = o.toplam;
    const sapma = (t.kcal - hedef.kcal) / hedef.kcal, pr = t.protein / hedef.protein;
    if (Math.abs(sapma) > tol || pr < pAlt) continue;
    let kayip = Math.abs(sapma) * 3 + Math.max(0, sapma) * 3 + Math.max(0, 1 - pr) * 5 + Math.max(0, pr - 1.25) * 2
      + Math.abs(o.parcalar[0].kat - 1) * 0.3;
    if (hedef.igne) kayip += Math.max(0, (t.yag * 9) / Math.max(t.kcal, 1) - 0.35) * 6 + Math.max(0, -sapma) * 3;
    if (!en || kayip < en.kayip) en = { parcalar: o.parcalar, toplam: t, kayip };
  }
  return en && { ...en, tabanId: 'sofra:' + sf.no, yer: sf.yer, sofra: sf.no, sf };
}

function sofraSec(havuz, hedef, tip, ceza, rnd, yer) {
  // Disarida kahvaltida (simit, tost) protein dusuk kalir; yine de gercekci secenek o
  const pAlt = tip === 'kahvalti' && yer === 'dis' ? 0.35 : SOFRA_PALT[tip];
  // Once normal sinir; hic sofra sigmazsa kademeli gevser
  for (const [tol, alt] of [[SOFRA_KCAL, pAlt], [0.2, pAlt * 0.8], [0.3, pAlt * 0.5]]) {
    const l = [];
    for (const sf of havuz) {
      const c = ceza(sf), jitter = rnd() * 0.9;
      if (c === Infinity) continue;
      const a = sofraOlcekle(sf, hedef, tol, alt);
      if (a) l.push({ ...a, skor: a.toplam.tokSaat * (hedef.igne ? 0 : hedef.tokAgirlik || 0.35) - a.kayip - c + jitter });
    }
    if (l.length) return l.sort((x, y) => y.skor - x.skor);
  }
  return [];
}

function sofraPlani(hedef, yemekler, s, rnd, kendiBul, yedekBul, sevgi) {
  const hepsi = sofraHazirla(yemekler, s);
  const sonSofra = new Map(), sonAna = new Map(), sayac = new Map(); // sofra no / ana yemek -> son gun, haftalik sayi
  const say = (a, g) => {
    sonSofra.set(a.sofra, g); sonAna.set(a.sf.anaId, g);
    sayac.set(a.sf.anaId, (sayac.get(a.sf.anaId) || 0) + 1);
  };
  const altSayac = new Map(); // secenek olarak gosterilen sofralar da haftaya dagilsin
  let bekleyen = null;        // dun aksam pisen: { sf, gun, kaynak, kaynakSira }
  let dunTencere = false;
  const gunler = [];
  for (let g = 0; g < s.gun; g++) {
    const ogunler = [];
    let borc = 0, tencere = false;
    const gunAna = new Set(), gunKalem = new Set();
    hedef.ogunler.forEach((ohHam, sira) => {
      const tip = ogunTipi(ohHam.ogun), tur = tip === 'ogle' || tip === 'aksam' ? 'ana' : tip;
      const oh = { ...ohHam, protein: ohHam.protein + Math.min(borc, ohHam.protein * SOFRA_BORC), igne: !!hedef.igne, ...(ohHam.ogun === 'sahur' ? { tokAgirlik: 1.6 } : {}) }; // sahurda once tokluk
      const ara = tur === 'ana' ? 3 : 2; // ana yemek 3, kahvalti ve ara ogun 2 gun icinde tekrar etmez
      const ceza = (sf) => {
        if (tur === 'ana' && gunAna.has(sf.anaId)) return Infinity;
        const a = sonSofra.get(sf.no), b = sonAna.get(sf.anaId);
        if (a !== undefined && g - a < ara) return Infinity;
        if (tur === 'ana' && b !== undefined && g - b < 2) return Infinity;
        let c = (sayac.get(sf.anaId) || 0) * (tur === 'ana' ? 0.9 : 0.5) + (altSayac.get(sf.no) || 0) * 0.5;
        c -= sevgi(tur, sf.ys);
        // Ramazan: ayni gun ayni kalem (yogurt gibi) ogun ogun tekrar etmesin
        if (s.saatKur) for (const y of sf.ys) if (gunKalem.has(y.id)) c += 0.6;
        if (tip === 'aksam') c += sf.emek === 2 ? (dunTencere ? 1.2 : -0.6) : 0; // gun asiri tencere, arada tava
        return c;
      };
      const havuz = (yer) => hepsi.filter((sf) => sf.tip === tur && (!yer || sf.yer === yer));
      const liste = (yer) => {
        let h = havuz(yer);
        // Tencere yemegi ogle icin yeni pismez
        if (yer === 'ev' && tip === 'ogle') h = h.filter((sf) => sf.emek < 2);
        return sofraSec(h, oh, tur, ceza, rnd, yer);
      };
      const kendi = kendiBul(tip, oh);
      const kendiSecili = !!kendi && !kendi.eksik && kendiGunu(tip, g);
      let kalan = null;
      if (tip === 'ogle' && bekleyen && bekleyen.gun === g && !kendiSecili) {
        kalan = sofraOlcekle(bekleyen.sf, oh, 0.15, 0.7) || sofraOlcekle(bekleyen.sf, oh, 0.25, 0.5);
      }
      let secim = null;
      const alt = [];
      if (tur === 'ara') {
        const l = liste(null);
        secim = l[0] || null;
        for (const x of l.slice(1)) { if (alt.length >= 2) break; if (x.sf.anaId !== secim.sf.anaId && !alt.some((y) => y.sf.anaId === x.sf.anaId)) alt.push(x); }
      } else {
        const ev = liste('ev')[0] || null;
        if (kendiSecili) { secim = kendi; if (ev) alt.push(ev); }
        else if (kalan) { secim = { ...kalan }; if (ev) alt.push(ev); }
        else secim = ev;
        // Disarida ve hizli: ayni ana yemek iki secenekte birden gorunmesin
        for (const yer of ['dis', 'hiz']) {
          const var_ = new Set([secim, ...alt].filter((x) => x && x.sf).map((x) => x.sf.anaId));
          const x = liste(yer).find((y) => !var_.has(y.sf.anaId));
          if (x) { if (secim) alt.push(x); else secim = x; }
        }
        if (kendi && secim !== kendi) alt.push(kendi);
      }
      if (!secim) {
        // Bu diyete uyan sofra yok (ornegin vegan): yemekleri eslestiren eski yol
        const y = yedekBul(tip, oh, g);
        if (!y.length) { ogunler.push({ ogun: ohHam.ogun, hedef: ohHam, secim: null, alternatifler: [] }); return; }
        secim = y[0]; alt.unshift(...y.slice(1));
      }
      for (const p of secim.parcalar) gunKalem.add(p.id);
      if (secim.sf) { say(secim, g); if (tur === 'ana') gunAna.add(secim.sf.anaId); }
      for (const x of alt) if (x.sf) altSayac.set(x.sofra, (altSayac.get(x.sofra) || 0) + 1);
      borc = Math.max(0, borc + ohHam.protein - secim.toplam.protein);
      const kayit = { ogun: ohHam.ogun, hedef: ohHam, secim: disari(secim), alternatifler: alt.map(disari) };
      if (kalan && secim.sofra === kalan.sofra) {
        kayit.artan = { gun: g - 1, ogun: bekleyen.kaynakSira };
        bekleyen.kaynak.cift = { gun: g, ogun: sira };
      }
      if (tip === 'ogle') bekleyen = null;
      if (tip === 'aksam') {
        tencere = !!(secim.sf && secim.sf.emek === 2);
        if (s.artan && secim.sf && secim.sf.artan && g < s.gun - 1) bekleyen = { sf: secim.sf, gun: g + 1, kaynak: kayit, kaynakSira: sira };
      }
      ogunler.push(kayit);
    });
    dunTencere = tencere;
    if (s.saatKur) s.saatKur(ogunler, g); else saatAta(ogunler, s.kalkis, s.yatis, hedef.igne ? 210 : 0);
    const t = { kcal: 0, protein: 0, yag: 0, lif: 0, karbonhidrat: 0 };
    for (const o of ogunler) if (o.secim) for (const k in t) t[k] += o.secim.toplam[k];
    gunler.push({ gun: g + 1, ogunler, toplam: t });
  }
  return { gunler };
}

// Ana giris
// hedef: hedefHesapla() ciktisi; yemekler: [{id,ad,tur,mutfak,kcal,protein,yag,lif,karbonhidrat,doyuruculuk,alerjenler[],diyet[]}]
// secenek: { diyet: 'vegan'|'vejetaryen'|null, alerjen: [], mutfakHaric: [], mutfakAgirlik: {kod: 0..1}, tohum: 'plan-id', gun: 7 }
function planUret(hedef, yemekler, secenek = {}) {
  const s = { diyet: null, alerjen: [], mutfakHaric: [], mutfakAgirlik: {}, tohum: 'tok', gun: 7, artan: false, cokPisen: [], aliskanlik: null, sevilen: null, sofralar: null, ay: null, saatKur: null, ...secenek };
  // Et yiyen kullaniciya ozel urunler (TVP, Quorn, natto vb.) daha seyrek gelsin
  if (!s.diyet && s.mutfakAgirlik.veg === undefined) s.mutfakAgirlik = { ...s.mutfakAgirlik, veg: 0.6 };
  const rnd = tohumla(s.tohum);
  const liste = yemekler.filter((y) => uygun(y, s) && y.tur !== 'tatli' && y.tur !== 'icecek' || (EKLER[y.id.slice(0, 8)] && uygun(y, s)))
    .filter((y) => !(s.yerel && !s.diyet && YABANCI_BITKISEL.test(y.ad)));
  // Hem balik hem sut iceren tek yemekler (ton balikli sandvic, karides guvec) onerilmez; kullanicinin kendi tabaginda kalabilir
  const oneri = liste.filter((y) => !balikSut([y]));
  const ekIdler = new Set(Object.keys(EKLER));
  const ekY = liste.filter((y) => ekIdler.has(y.id.slice(0, 8)));
  const yanlar = oneri.filter((y) => (y.tur === 'salata' || y.tur === 'corba') && y.kcal <= 300);

  const sonKullanim = new Map(); // tabanId -> gun
  const ekSayac = new Map();     // ek id -> haftadaki kullanim
  const yanSayac = new Map();    // yan tabak id -> haftadaki kullanim
  // Kullanicinin tabaklari: ogun basina en fazla 3 kalem (id'nin ilk 8 hanesi), diyet ve alerjen suzgecinden gecenler
  const plaka = {};
  const kendiMutfak = new Set();
  for (const tip of ['kahvalti', 'ogle', 'aksam']) {
    const ids = new Set(((s.aliskanlik || {})[tip] || []).slice(0, 3));
    const kalemler = ids.size ? liste.filter((y) => ids.has(y.id.slice(0, 8))) : [];
    if (!kalemler.length) continue;
    plaka[tip] = { id: 'plaka:' + tip, plaka: kalemler };
    for (const y of kalemler) if (y.mutfak !== 'temel') kendiMutfak.add(y.mutfak);
  }
  const yabanci = (y) => kendiMutfak.size > 0 && y.mutfak !== 'temel' && !kendiMutfak.has(y.mutfak);
  const sevgi = sevgiKur(s.sevilen);
  const yanSevgi = new Map(yanlar.map((y) => [y.id, sevgi('yan', [y])]));
  const yanCeza = (y) => (yanSayac.get(y.id) || 0) * 0.12 - (yanSevgi.get(y.id) || 0) + (yabanci(y) ? YABANCI_CEZA * 0.6 : 0);
  // cokPisen: tarifi 2+ porsiyon cikan yemeklerin id'lerinin ilk 8 hanesi (api/plan.js tarifler tablosundan verir)
  const cokPisen = new Set(s.cokPisen || []);
  const ikiOgunluk = (y) => s.artan && (y.tur === 'ana' || y.tur === 'corba') && cokPisen.has(y.id.slice(0, 8));

  if (s.sofralar) {
    const sifir = () => 0;
    // Kullanicinin kendi tabagi: yanina yalnizca her evde bulunan kalemler (alis 0) ve Turk corba/salatasi gelir
    const sadeEk = (tip) => ekY.filter((y) => EKLER[y.id.slice(0, 8)].yer.includes(tip) && !EKLER[y.id.slice(0, 8)].alis)
      .map((y) => ({ y, katlar: EKLER[y.id.slice(0, 8)].katlar.filter((k) => k <= 2), ceza: 0 }));
    const trYan = yanlar.filter((y) => y.mutfak === 'tr');
    const kendiBul = (tip, oh) => {
      if (!plaka[tip]) return null;
      for (const [tol, alt, eksik] of [[KCAL_TOL, PROTEIN_ALT], [0.15, 0.8], [0.3, 0.5, true]]) {
        const k = adaylar(oh, tip, [plaka[tip]], sadeEk(tip), trYan, sifir, rnd, tol, alt, sifir);
        if (k.length) return { ...k[0], kendi: true, ...(eksik ? { eksik } : {}) };
      }
      return null;
    };
    const yedekBul = (tip, oh, g) => {
      const ekler = ekY.filter((y) => EKLER[y.id.slice(0, 8)].yer.includes(tip)).map((y) => ({ y, katlar: EKLER[y.id.slice(0, 8)].katlar.filter((k) => k <= 2), ceza: EKLER[y.id.slice(0, 8)].alis }));
      const ceza = (b) => {
        const son = sonKullanim.get(b.id), w = s.mutfakAgirlik[b.mutfak];
        return son !== undefined && g - son < TEKRAR_GUN ? Infinity : (son !== undefined ? 0.3 : 0) + (w !== undefined ? (1 - w) * 0.8 : 0);
      };
      let a = [];
      for (const [gevsek, tol, alt] of [[false, KCAL_TOL, PROTEIN_ALT], [true, 0.15, 0.8], [true, 0.3, 0.5]]) {
        a = adaylar(oh, tip, tabanHavuz(tip, oneri, ekIdler, gevsek), ekler, yanlar, ceza, rnd, tol, alt, yanCeza);
        if (a.length) break;
      }
      const sonuc = [], goruldu = new Set();
      for (const x of a) { if (sonuc.length >= 3) break; if (!goruldu.has(x.tabanId)) { goruldu.add(x.tabanId); sonuc.push(x); } }
      if (sonuc[0]) sonKullanim.set(sonuc[0].tabanId, g);
      return sonuc;
    };
    return sofraPlani(hedef, yemekler, s, rnd, kendiBul, yedekBul, sevgi);
  }

  let bekleyen = null; // dun aksam pisen, bugun ogleye kalan: { y, gun, kaynak (aksam ogunu), kaynakSira }
  const gunler = [];
  for (let g = 0; g < s.gun; g++) {
    const gunMutfak = new Set();
    const gunEk = new Set();
    const ogunler = [];
    for (const ohHam of hedef.ogunler) {
      const oh = hedef.igne ? { ...ohHam, igne: true } : ohHam;
      const tip = ogunTipi(oh.ogun);
      const ekler = ekY.filter((y) => EKLER[y.id.slice(0, 8)].yer.includes(tip)).map((y) => {
        const e = EKLER[y.id.slice(0, 8)];
        // Yumurta kahvaltida 3'e kadar, diger ogunlerde en fazla 2. Bitkisel ekler et yiyene seyrek.
        const katlar = e.adet && tip !== 'kahvalti' ? e.katlar.filter((k) => k <= 2) : e.katlar;
        const alis = e.alis + (e.bitkisel && !s.diyet ? 0.4 : 0);
        return { y, katlar, ceza: alis - sevgi('yan', [y]) + (ekSayac.get(y.id) || 0) * 0.2 + (gunEk.has(y.id) ? 0.6 : 0) };
      });
      const ceza = (b) => {
        const son = sonKullanim.get(b.id);
        if (son !== undefined && g - son < TEKRAR_GUN) return Infinity;
        let c = 0;
        if (son !== undefined) c += 0.3;
        if ((tip === 'ogle' || tip === 'aksam') && gunMutfak.has(b.mutfak)) c += 0.4;
        const w = s.mutfakAgirlik[b.mutfak];
        if (w !== undefined) c += (1 - w) * 0.8;
        if (tip === 'aksam' && g < s.gun - 1 && ikiOgunluk(b)) c -= ARTAN_ODUL;
        if (yabanci(b)) c += YABANCI_CEZA;
        c -= sevgi(tip === 'ogle' || tip === 'aksam' ? 'ana' : tip, [b]);
        return c;
      };
      // Kendi tabagi: once normal sinir, sonra gevsek; ikisine de sigmazsa en gevsek sinirla yalnizca alternatif olur
      let kendi = null;
      if (plaka[tip]) {
        const sifir = () => 0;
        let k = adaylar(oh, tip, [plaka[tip]], ekler, yanlar, sifir, rnd, KCAL_TOL, PROTEIN_ALT, yanCeza);
        if (!k.length) k = adaylar(oh, tip, [plaka[tip]], ekler, yanlar, sifir, rnd, 0.15, 0.8, yanCeza);
        if (k.length) kendi = k[0];
        else {
          k = adaylar(oh, tip, [plaka[tip]], ekler, yanlar, sifir, rnd, 0.3, 0.5, yanCeza);
          if (k.length) { kendi = k[0]; kendi.eksik = true; }
        }
        if (kendi) kendi.kendi = true;
      }
      const kendiSecili = !!kendi && !kendi.eksik && kendiGunu(tip, g);
      // Dun aksamdan kalan varsa ogle once onu dener; kalori ve protein siniri ayni, porsiyon ve ek serbest
      let kalan = null;
      if (tip === 'ogle' && bekleyen && bekleyen.gun === g) {
        const sifir = () => 0;
        let k = adaylar(oh, tip, [bekleyen.y], ekler, yanlar, sifir, rnd, KCAL_TOL, PROTEIN_ALT, yanCeza);
        if (!k.length) k = adaylar(oh, tip, [bekleyen.y], ekler, yanlar, sifir, rnd, 0.15, 0.8, yanCeza);
        if (k.length) kalan = k[0];
      }
      // Bulamazsa kademeli gevset: once havuz, sonra tolerans
      let a = adaylar(oh, tip, tabanHavuz(tip, oneri, ekIdler, false), ekler, yanlar, ceza, rnd, KCAL_TOL, PROTEIN_ALT, yanCeza);
      if (!a.length) a = adaylar(oh, tip, tabanHavuz(tip, oneri, ekIdler, true), ekler, yanlar, ceza, rnd, KCAL_TOL, PROTEIN_ALT, yanCeza);
      if (!a.length) a = adaylar(oh, tip, tabanHavuz(tip, oneri, ekIdler, true), ekler, yanlar, ceza, rnd, 0.15, 0.8, yanCeza);
      if (kendiSecili) kalan = null; // kendi gununde dunden kalan yerine kullanicinin tabagi
      if (!a.length && !kalan && !kendi) { ogunler.push({ ogun: oh.ogun, hedef: ohHam, secim: null, alternatifler: [] }); continue; }
      const secim = kendiSecili ? kendi : (kalan || a[0] || kendi);
      // Alternatifler: farkli ana tabakli sonraki en iyi iki aday. Kullanicinin tabagi secili degilse ilk alternatif odur;
      // tabaktaki kalemler tek basina "oneri" olarak gelmez.
      const alt = [];
      const goruldu = new Set([secim.tabanId]);
      if (plaka[tip]) for (const y of plaka[tip].plaka) goruldu.add(y.id);
      if (kendi && secim !== kendi) alt.push(kendi);
      for (const x of a) { if (alt.length >= 2) break; if (!goruldu.has(x.tabanId)) { alt.push(x); goruldu.add(x.tabanId); } }
      sonKullanim.set(secim.tabanId, g);
      if (secim.kendi) for (const p of secim.parcalar) if (p.rol === 'ana') sonKullanim.set(p.id, g);
      for (const p of secim.parcalar) {
        if (p.rol === 'ek') { ekSayac.set(p.id, (ekSayac.get(p.id) || 0) + 1); gunEk.add(p.id); }
        if (p.rol === 'yan') yanSayac.set(p.id, (yanSayac.get(p.id) || 0) + 1);
      }
      if (tip === 'ogle' || tip === 'aksam') gunMutfak.add(secim.parcalar[0].mutfak);
      const kayit = { ogun: oh.ogun, hedef: ohHam, secim: disari(secim), alternatifler: alt.map(disari) };
      if (kalan) {
        // Iki ogun birbirini gosterir (gun ve ogun sirasi 0'dan baslar); ekran etiketi ve alisveris listesi bunu kullanir
        kayit.artan = { gun: g - 1, ogun: bekleyen.kaynakSira };
        bekleyen.kaynak.cift = { gun: g, ogun: ogunler.length };
      }
      if (tip === 'ogle') bekleyen = null;
      if (tip === 'aksam' && g < s.gun - 1) {
        const y = liste.find((x) => x.id === secim.tabanId);
        if (y && ikiOgunluk(y)) bekleyen = { y, gun: g + 1, kaynak: kayit, kaynakSira: ogunler.length };
      }
      ogunler.push(kayit);
    }
    saatAta(ogunler, s.kalkis, s.yatis, hedef.igne ? 210 : 0); // ignede 3,5 saatte bir kucuk ogun
    const t = { kcal: 0, protein: 0, yag: 0, lif: 0, karbonhidrat: 0 };
    for (const o of ogunler) if (o.secim) for (const k in t) t[k] += o.secim.toplam[k];
    gunler.push({ gun: g + 1, ogunler, toplam: t });
  }
  return { gunler };
}

module.exports = { planUret, EKLER, tabakSaat };
