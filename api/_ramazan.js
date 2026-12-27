// Ramazan Tok Planı: sahur, iftar ve gece öğünü. Yalnızca Türk sofrası.
// Motor (api/_motor.js) aynı; değişen üç şey: öğün dağılımı, sofra listesi ve saatler (imsak/iftar).
// Sofra satırlarının anlamı api/_sofralar.js'te yazılı. Beğenilmeyen sofrayı kaldırmak için satırını silmek yeter.
// Sahurda bilerek yok: sucuk, pastırma, turşu, zeytin tabağı (tuz susatır); simit, poğaça, açma, reçel (çabuk biter).

const { ramazanHaftasi, vakit, dkYazi, gunEkle } = require('./_vakit');

const ANA = [0.75, 1, 1.25, 1.5, 1.75, 2, 2.5], YAGSIZ = [0.5, ...ANA], KARB = [0.5, 0.75, 1, 1.25, 1.5, 2], EKMEK = [1, 2, 3, 4], BIR = [1], YUM = [1, 1.5, 2];
const PIRINC = '46e1a160', EK = 'c2e5b400', TAM = '4bbfa378';
const MEVSIM = '55572870', COBAN = '72fb94d2', ROKA = '0932a9a9', CACIK = '92a990ac', SUZME = '9f08b5b0', AYRAN = '66fedddb', BEYAZ = '928175a1', LOR = 'a8774d91', KEFIR = '98f95225';
const MERCIMEK = '13f139d4', EZOGELIN = '20cd9daa', TARHANA = '02731251', YAYLA = '0bf53aa8', DUGUN = '1dda671b', TAVUKSUYU = '6cde66ee', SEBZE = '1091792f';
// Dizi = sırayla denenir: süt ya da gluten çıkaran kullanıcıda tereyağlı pilav yerine sade pirinç gelir
const PILAV = ['c021ab43', PIRINC], BULGUR = ['c5a07211', '9f1a01ff', PIRINC];
const HURMA = 'aed82948', YUMURTA = '97c15c90', CEVIZ = '2737849d', BADEM = '9de0e165', FINDIK = '0e0b0473', ELMA = 'afd163ef', MUZ = '3d852c90', TAVUK = 'd59cdb5b';

const C = [1, 1.5, 2];        // çorba: 1-2 kase
// Doldurma kalemleri (0 = tabakta yok): kalori hedefi büyük olan ya da ekmek/süt yemeyen kullanıcıda açığı kapatır
const AY = [AYRAN, [0, 1, 2], 1], CV = [CEVIZ, [0, 0.5, 1], 1], MZ = [MUZ, [0, 1], 1], EL = [ELMA, [0, 1], 1];
const SZ = [1, 1.5];          // süzme yoğurt: bir öğünde en çok 1,5 kase
const H = [HURMA, [0.5], 1];  // iftar 2 hurmayla açılır

const RAMAZAN_SOFRALARI = [
  // ---------- İftar: evde ----------
  { no: 201, tip: 'ana', yer: 'ev', emek: 2, k: [['db20cdd6', ANA], H, [[YAYLA, SEBZE], C, 1], [PILAV, KARB], [COBAN, BIR], AY] },        // Kuru fasulye
  { no: 202, tip: 'ana', yer: 'ev', emek: 2, k: [['7f2a85e2', ANA], H, [[TARHANA, SEBZE], C, 1], [BULGUR, KARB], [CACIK, BIR, 1], AY] },   // Nohut yemeği
  { no: 203, tip: 'ana', yer: 'ev', emek: 2, k: [['fc40a049', ANA], H, [[MERCIMEK, SEBZE], C, 1], [PILAV, KARB], [CACIK, BIR, 1], AY] },   // Etli güveç
  { no: 204, tip: 'ana', yer: 'ev', emek: 2, k: [['a128f5b0', ANA], H, [[EZOGELIN, SEBZE], C, 1], [PILAV, KARB], [MEVSIM, BIR], AY] },     // Tas kebabı
  { no: 205, tip: 'ana', yer: 'ev', emek: 1, k: [['3fb6e15f', ANA], H, [[MERCIMEK, SEBZE], C, 1], [BULGUR, KARB], [COBAN, BIR], AY] },     // Izgara köfte
  { no: 206, tip: 'ana', yer: 'ev', emek: 2, k: [['6c955b1a', ANA], H, [[MERCIMEK, SEBZE], C, 1], [PILAV, KARB], [SUZME, SZ, 1], AY] },   // Karnıyarık
  { no: 207, tip: 'ana', yer: 'ev', emek: 2, k: [['26a715cd', ANA], H, [[TARHANA, SEBZE], C, 1], [BULGUR, KARB], [MEVSIM, BIR], AY] },     // Fırında tavuk but
  { no: 208, tip: 'ana', yer: 'ev', emek: 2, k: [['e87ccb0c', ANA], H, [[YAYLA, SEBZE], C, 1], [PILAV, KARB], [SUZME, BIR, 1], AY] },      // Etli bezelye
  { no: 209, tip: 'ana', yer: 'ev', emek: 2, k: [['2578ee5e', ANA], H, [[EZOGELIN, SEBZE], C, 1], [BULGUR, KARB], [MEVSIM, BIR], AY] },    // Terbiyeli köfte
  { no: 210, tip: 'ana', yer: 'ev', emek: 2, k: [['6fd0825e', ANA], H, [[MERCIMEK, SEBZE], C, 1], [EK, EKMEK, 1], [SUZME, SZ, 1], AY] },     // Biber dolma
  { no: 211, tip: 'ana', yer: 'ev', emek: 2, k: [['88f26ba5', ANA], H, [[DUGUN, SEBZE], BIR, 1], [PILAV, KARB], [COBAN, BIR], AY] },       // Kuzu tandır
  { no: 212, tip: 'ana', yer: 'ev', emek: 1, k: [[TAVUK, YAGSIZ], H, [[MERCIMEK, SEBZE], C, 1], [BULGUR, KARB], [CACIK, BIR, 1], AY] },    // Izgara tavuk
  { no: 213, tip: 'ana', yer: 'ev', emek: 2, k: [['55b98d46', ANA], H, [[TARHANA, SEBZE], C, 1], [PILAV, KARB], [SUZME, SZ, 1], AY] },    // Etli ıspanak
  { no: 214, tip: 'ana', yer: 'ev', emek: 2, k: [['debb8622', [0.75, 1, 1.25, 1.5]], H, [[EZOGELIN, SEBZE], C, 1], [PILAV, KARB], [MEVSIM, BIR], AY] }, // Kuzu incik
  { no: 215, tip: 'ana', yer: 'ev', emek: 1, k: [['d90def22', ANA], H, [[EZOGELIN, SEBZE], C, 1], [BULGUR, KARB], [COBAN, BIR], AY] },     // Şiş kebap
  { no: 216, tip: 'ana', yer: 'ev', emek: 2, k: [['3a07c49c', ANA], H, [TAVUKSUYU, C, 1], [SUZME, SZ, 1], AY] },                 // Lahana sarma
  { no: 217, tip: 'ana', yer: 'ev', emek: 1, k: [['9d36f2f0', ANA], H, [SEBZE, C, 1], [EK, EKMEK, 1], [ROKA, BIR]] },            // Levrek
  { no: 218, tip: 'ana', yer: 'ev', emek: 2, k: [['35912a2e', ANA], H, [[YAYLA, SEBZE], C, 1], [PILAV, KARB], [MEVSIM, BIR], AY] },        // Musakka
  { no: 219, tip: 'ana', yer: 'ev', emek: 1, k: [['0c750471', ANA], H, [[YAYLA, SEBZE], C, 1], [BULGUR, KARB], [COBAN, BIR], AY] },        // Saç kavurma
  { no: 220, tip: 'ana', yer: 'ev', emek: 1, k: [['84fdc2e8', [0.75, 1, 1.25, 1.5]], H, [[MERCIMEK, SEBZE], C, 1], [MEVSIM, BIR], AY] },   // Mantı

  // ---------- İftar: dışarıda ----------
  { no: 231, tip: 'ana', yer: 'dis', emek: 0, k: [['fed2fc89', YUM], H, [[MERCIMEK, SEBZE], C, 1], [BULGUR, KARB], [COBAN, BIR], AY] },  // Adana
  { no: 232, tip: 'ana', yer: 'dis', emek: 0, k: [['2867ed6d', YUM], H, [[EZOGELIN, SEBZE], BIR, 1], [MEVSIM, BIR], AY] },                 // İskender
  { no: 233, tip: 'ana', yer: 'dis', emek: 0, k: [['5d64df3d', YUM], H, [[MERCIMEK, SEBZE], C, 1], [PILAV, KARB], [COBAN, BIR], AY] },     // Karışık ızgara
  { no: 234, tip: 'ana', yer: 'dis', emek: 0, k: [['9efbb254', YUM], H, [[EZOGELIN, SEBZE], C, 1], [COBAN, BIR], AY] },   // Pilav üstü döner
  { no: 235, tip: 'ana', yer: 'dis', emek: 0, k: [['0165906e', [1, 2, 3]], H, [[MERCIMEK, SEBZE], C, 1], [MEVSIM, BIR], AY] }, // Lahmacun
  { no: 236, tip: 'ana', yer: 'dis', emek: 0, k: [['14b5a052', [0.5, 1, 1.5]], H, [[MERCIMEK, SEBZE], C, 1], [COBAN, BIR], AY] }, // Kıymalı pide
  { no: 237, tip: 'ana', yer: 'dis', emek: 0, k: [['40f287ce', YUM], H, [[EZOGELIN, SEBZE], C, 1], [MEVSIM, BIR], AY] },  // Beyti
  { no: 238, tip: 'ana', yer: 'dis', emek: 0, k: [['db20cdd6', [1, 1.5, 2]], H, [[MERCIMEK, SEBZE], C, 1], [PILAV, KARB], [CACIK, BIR, 1], AY] }, // Lokantada kuru, pilav

  // ---------- İftar: 10 dakikada ----------
  { no: 241, tip: 'ana', yer: 'hiz', emek: 1, k: [[TAVUK, YAGSIZ], H, [[EZOGELIN, SEBZE], C, 1], [TAM, EKMEK, 1], [MEVSIM, BIR], AY] },
  { no: 242, tip: 'ana', yer: 'hiz', emek: 1, k: [['3fb6e15f', ANA], H, [[TARHANA, SEBZE], C, 1], [EK, EKMEK, 1], [COBAN, BIR], AY] },
  { no: 243, tip: 'ana', yer: 'hiz', emek: 1, k: [['9360d486', YUM], H, [[MERCIMEK, SEBZE], [1, 1.5, 2], 1], [BEYAZ, [1, 2], 1], [EK, EKMEK, 1], AY] },
  { no: 244, tip: 'ana', yer: 'hiz', emek: 1, k: [['62be2ef3', YUM], H, [TAVUKSUYU, C, 1], [SUZME, SZ, 1], [TAM, EKMEK, 1], AY] },
  { no: 245, tip: 'ana', yer: 'hiz', emek: 1, k: [['ff8519c2', YUM], H, [[YAYLA, SEBZE], C, 1], [SUZME, SZ, 1], [TAM, EKMEK, 1], AY] },
  { no: 246, tip: 'ana', yer: 'hiz', emek: 1, k: [['695b73af', ANA], H, [[TARHANA, SEBZE], C, 1], [BULGUR, KARB], [COBAN, BIR], AY] },

  // ---------- İftar: etsiz ----------
  { no: 251, tip: 'ana', yer: 'ev', emek: 2, etsiz: 1, k: [['4865d282', ANA], H, [[YAYLA, SEBZE], C, 1], [PIRINC, KARB], [COBAN, BIR], AY] },      // Etsiz kuru fasulye
  { no: 252, tip: 'ana', yer: 'ev', emek: 2, etsiz: 1, k: [['a03bb8ab', ANA], H, [SEBZE, C, 1], [PIRINC, KARB], [CACIK, BIR, 1], AY] },   // Nohutlu sebze güveç
  { no: 253, tip: 'ana', yer: 'ev', emek: 2, etsiz: 1, k: [['3434a3cc', ANA], H, [[MERCIMEK, SEBZE], C, 1], [PIRINC, KARB], [CACIK, BIR, 1], AY] }, // Nohutlu karnıyarık
  { no: 254, tip: 'ana', yer: 'ev', emek: 2, etsiz: 1, k: [['d8b7afd0', ANA], H, [SEBZE, C, 1], [EK, EKMEK, 1], [SUZME, SZ, 1], AY] },      // Nohutlu ıspanak
  { no: 255, tip: 'ana', yer: 'ev', emek: 1, etsiz: 1, k: [['64871ffe', ANA], H, [SEBZE, C, 1], [EK, EKMEK, 1], [SUZME, SZ, 1], AY] },      // Barbunya pilaki
  { no: 256, tip: 'ana', yer: 'dis', emek: 0, etsiz: 1, k: [['d7c1b0a5', [1, 1.5, 2]], H, [[MERCIMEK, SEBZE], C, 1], [MEVSIM, BIR], AY] }, // Çiğ köfte (etsiz)
  { no: 257, tip: 'ana', yer: 'hiz', emek: 1, etsiz: 1, k: [['09919c31', [1, 1.5, 2]], H, [SEBZE, C, 1], [COBAN, BIR], [SUZME, SZ, 1], AY] },    // Mercimek köftesi

  // ---------- Sahur ----------
  { no: 301, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['9360d486', YUM], [BEYAZ, BIR, 1], [TAM, EKMEK, 1], [SUZME, SZ, 1], CV, MZ] },           // Menemen
  { no: 302, tip: 'kahvalti', yer: 'ev', emek: 0, k: [[YUMURTA, [2, 3]], [LOR, [1, 2], 1], [TAM, EKMEK, 1], [COBAN, [0.5, 1]], CV, MZ] },        // Haşlanmış yumurta, lor
  { no: 303, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['d7da7748', YUM], [TAM, EKMEK, 1], [COBAN, [0.5, 1]], [KEFIR, BIR, 1], CV, MZ] },         // Peynirli omlet
  { no: 304, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['5bf92b23', YUM], [TAM, EKMEK, 1], [COBAN, [0.5, 1]], CV, MZ] },                          // Çılbır
  { no: 305, tip: 'kahvalti', yer: 'ev', emek: 1, k: [[MERCIMEK, [1, 1.5, 2]], [YUMURTA, [1, 2]], [TAM, EKMEK, 1], CV, MZ] },                    // Mercimek çorbası, yumurta
  { no: 306, tip: 'kahvalti', yer: 'ev', emek: 0, k: [[SUZME, SZ], [CEVIZ, [0.5, 1], 1], [ELMA, BIR], [TAM, EKMEK, 1]] },      // Süzme yoğurt, ceviz, elma
  { no: 307, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['4fdb225e', YUM], [BEYAZ, BIR, 1], [TAM, EKMEK, 1], [COBAN, [0.5, 1]], CV, MZ] },         // Sahanda yumurta
  { no: 308, tip: 'kahvalti', yer: 'ev', emek: 1, k: [[EZOGELIN, [1, 1.5, 2]], [LOR, [1, 2, 3], 1], [TAM, EKMEK, 1], CV, MZ] },                  // Ezogelin, lor
  { no: 309, tip: 'kahvalti', yer: 'ev', emek: 0, k: [['db20cdd6', YUM], [SUZME, SZ, 1], [TAM, EKMEK, 1], CV, MZ] },                           // İftardan kalan kuru fasulye
  { no: 310, tip: 'kahvalti', yer: 'ev', emek: 0, k: [['7f2a85e2', YUM], [SUZME, SZ, 1], [TAM, EKMEK, 1], CV, MZ] },                           // İftardan kalan nohut
  { no: 311, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [['40ee273a', [0.5, 1, 1.5]], [SUZME, SZ], [COBAN, [0.5, 1]], CV, MZ] },       // Gözleme, yoğurt
  { no: 312, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [['166c8640', [0.5, 1]], [SUZME, SZ], [YUMURTA, [1, 2], 1], CV, MZ] },         // Ispanaklı börek
  { no: 313, tip: 'kahvalti', yer: 'ev', emek: 1, k: [[TARHANA, [1, 1.5, 2]], [YUMURTA, [1, 2, 3]], [TAM, EKMEK, 1], CV, MZ] },                  // Tarhana, yumurta
  { no: 314, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [[LOR, [1, 2, 3]], [CEVIZ, [0.5, 1], 1], [TAM, EKMEK, 1], [SUZME, SZ], MZ] },         // Lor, ceviz, ekmek
  { no: 315, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [['62be2ef3', YUM], [SUZME, SZ, 1], [TAM, EKMEK, 1], CV, MZ] },                           // Mercimek salatası, yoğurt
  { no: 316, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [[SUZME, SZ], [MUZ, BIR], [CEVIZ, [0.5, 1], 1], [YUMURTA, [1, 2], 1]] }, // Yoğurt, muz, ceviz, yumurta
  { no: 317, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [[YUMURTA, [2, 3]], [BEYAZ, BIR, 1], [TAM, EKMEK, 1], [KEFIR, BIR, 1], CV, MZ] },          // Yumurta, peynir, kefir
  { no: 331, tip: 'kahvalti', yer: 'ev', emek: 0, etsiz: 1, k: [['1ad9b4dd', [1, 1.5, 2]], [TAM, EKMEK, 1], [COBAN, [0.5, 1]], CV, MZ] },        // Humus
  { no: 332, tip: 'kahvalti', yer: 'ev', emek: 0, etsiz: 1, k: [['4865d282', YUM], [TAM, EKMEK, 1], CV, MZ] },                                   // Kalan etsiz kuru fasulye
  { no: 334, tip: 'kahvalti', yer: 'ev', emek: 1, etsiz: 1, k: [[SEBZE, C], ['09919c31', YUM], [TAM, EKMEK, 1], CV, MZ] },       // Sebze çorbası, mercimek köftesi
  { no: 333, tip: 'kahvalti', yer: 'hiz', emek: 0, etsiz: 1, k: [['ff8519c2', YUM], [TAM, EKMEK, 1], CV, MZ] },                                  // Nohut salatası

  // ---------- Gece (iftar ile sahur arası) ----------
  { no: 401, tip: 'ara', emek: 0, k: [[SUZME, [0.5, 1, 1.5]], [CEVIZ, [0.5, 1]]] },
  { no: 402, tip: 'ara', emek: 0, k: [[KEFIR, YUM], [BADEM, [0.5, 1]]] },
  { no: 403, tip: 'ara', emek: 0, k: [[ELMA, BIR], [BADEM, [0.5, 1, 1.5]]] },
  { no: 404, tip: 'ara', emek: 0, k: [['bf911fe3', [1, 2]], [FINDIK, [0.5, 1, 1.5]]] },                                              // Portakal, fındık
  { no: 405, tip: 'ara', emek: 0, k: [['727f09f9', [0.5, 1, 1.5]], [AYRAN, [1, 2], 1]] },                                            // Leblebi, ayran
  { no: 406, tip: 'ara', emek: 0, k: [['20b119ee', BIR], [KEFIR, BIR, 1]] },                                                         // Güllaç
  { no: 407, tip: 'ara', emek: 0, k: [[SUZME, [0.5, 1, 1.5]], [MUZ, BIR]] },
  { no: 409, tip: 'ara', emek: 0, k: [[HURMA, [0.5, 1]], [CEVIZ, [0.5, 1, 1.5]]] },
  { no: 408, tip: 'ara', emek: 0, k: [['f3edec36', BIR], [FINDIK, [0.5], 1]] },                                                      // Sütlaç
];

// Günlük hedef aynı kalır, üç öğüne bölünür. Sahur payı yüksek: 12 saati o taşıyor.
const DAGILIM = [
  { ad: 'sahur', kcal: 0.36, protein: 0.36 },
  { ad: 'iftar', kcal: 0.49, protein: 0.46 },
  { ad: 'gece', kcal: 0.15, protein: 0.18 },
];
function ramazanHedef(h) {
  const g = h.gunluk;
  return {
    ...h, ogunSayisi: 3,
    ogunler: DAGILIM.map((o) => ({
      ogun: o.ad, kcal: Math.round(g.kcal * o.kcal), protein: Math.round(g.protein * o.protein),
      yag: Math.round(g.yag * o.kcal), lif: Math.round(g.lif * o.kcal), karbonhidrat: Math.round(g.karbonhidrat * o.kcal),
    })),
  };
}

// Sahur imsaktan ~40 dk önce, iftar iftar vaktinde, gece öğünü iftardan 2,5 saat sonra
const SAHUR_ONCE = 40, GECE_SONRA = 150;
function saatKur(plaka) {
  const { bas } = ramazanHaftasi();
  return (ogunler, g) => {
    const v = vakit(gunEkle(bas, g), plaka);
    const t = { sahur: Math.floor((v.imsak - SAHUR_ONCE) / 5) * 5, iftar: v.iftar, gece: Math.round((v.iftar + GECE_SONRA) / 15) * 15 };
    for (const o of ogunler) {
      o.saat = dkYazi(t[o.ogun]);
      if (!o.secim) continue;
      const bitis = t[o.ogun] + o.secim.toplam.tokSaat * 60;
      o.tokBitis = dkYazi(Math.round(bitis / 15) * 15);
      if (o.ogun === 'sahur') o.acDk = Math.max(0, Math.round((v.iftar - bitis) / 15) * 15);
    }
  };
}

// Motor çıktısını Ramazan takvimine bağlar: gün başına tarih, imsak, iftar; iftarda önce hurma, sonra çorba
const ONCE = new Map([[HURMA, 0], ...[MERCIMEK, EZOGELIN, TARHANA, YAYLA, DUGUN, TAVUKSUYU, SEBZE].map((x) => [x, 1])]);
function takvimeBagla(gunler, plaka) {
  const { bas } = ramazanHaftasi();
  const oncelik = (p) => { const x = ONCE.get(p.id.slice(0, 8)); return x === undefined ? 2 : x; };
  return gunler.map((g, i) => {
    const tarih = gunEkle(bas, i), v = vakit(tarih, plaka);
    for (const o of g.ogunler) if (o.ogun === 'iftar') for (const s of [o.secim, ...o.alternatifler]) if (s) s.parcalar.sort((a, b) => oncelik(a) - oncelik(b));
    return { ...g, tarih, imsak: dkYazi(v.imsak), iftar: dkYazi(v.iftar) };
  });
}

module.exports = { RAMAZAN_SOFRALARI, ramazanHedef, saatKur, takvimeBagla, SAHUR_ONCE };
