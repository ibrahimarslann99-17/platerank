// Tok Plan sofralari (Turkce plan): birlikte gercekten yenen, malzemesi mahalle marketinde bulunan tabaklar.
// Motor (api/_motor.js) yemekleri kendisi eslestirmez; buradan sofra secer, yalnizca porsiyonu ve saati ayarlar.
// Begenilmeyen sofrayi planlardan kaldirmak icin satirini silmek yeter.
//
// no    : listedeki numara (silinen numara yeniden kullanilmaz)
// tip   : 'ana' (ogle/aksam) | 'kahvalti' | 'ara'
// yer   : 'ev' evde pisen | 'dis' disarida yenen | 'hiz' 10 dakikalik is
// emek  : 2 tencere/firin (gunde en fazla bir kez) | 1 tava, izgara | 0 hazir
// artan : 1 ise aksam pisince ertesi gunun oglesine kalir
// ay    : yalnizca bu aylarda gelir (1-12)
// haric : bu alerjeni cikaran kullaniciya gelmez (yemek kaydinda etiketi eksik olan icin; 66'nin tabaginda yumurta var)
// etsiz : 1 ise yalnizca vejetaryen/vegan plana girer
// k     : [yemek id'sinin ilk 8 hanesi, izin verilen porsiyonlar, istegeBagli?]. Ilk kalem sofranin anasidir.
//         Istege bagli kalem alerjiye ya da diyete takilirsa duser, sofra kalir; digerleri takilirsa sofra hic gelmez.
// Kural: balik ve sutlu urun ayni sofrada bulunmaz.

const ANA = [0.75, 1, 1.25, 1.5, 1.75, 2];
const YAGSIZ = [0.5, ...ANA];         // tavuk gogsu: protein yogun, kucuk hedefte yarim porsiyon yeter
const KARB = [0.5, 0.75, 1, 1.25];
const EKMEK = [1, 2, 3];
const BIR = [1];
const YUMURTA3 = [1, 1.5];            // 2 ya da 3 yumurta: yarim yumurta cikmasin

const PILAV = 'c021ab43', BULGUR = 'c5a07211', MAKARNA = '1bbb8361', PATATES = '1c2500c4', EK = 'c2e5b400', TAM = '4bbfa378';
const MEVSIM = '55572870', COBAN = '72fb94d2', ROKA = '0932a9a9', PIYAZ = '4bd59c7f';
const CACIK = '92a990ac', YOGURT = 'd196aa5b', SUZME = '9f08b5b0', AYRAN = '66fedddb', BEYAZ = '928175a1', KEFIR = '98f95225';
const PIRINC = '46e1a160';             // pismis sade pirinc: tereyagsiz, vegan sofralar icin
const MERCIMEK_C = '13f139d4', EZOGELIN = '20cd9daa';
const TAVUK = 'd59cdb5b', TON = '71cb4e78', YUMURTA = '97c15c90';
const CEVIZ = '2737849d', BADEM = '9de0e165', FINDIK = '0e0b0473', YULAF = 'be27b741', MUZ = '3d852c90', ELMA = 'afd163ef';

const SOFRALAR = [
  // ---------- Ogle / aksam: evde ----------
  { no: 1, tip: 'ana', yer: 'ev', emek: 1, k: [[TAVUK, YAGSIZ], [BULGUR, KARB], [CACIK, BIR, 1]] },
  { no: 2, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['db20cdd6', ANA], [PILAV, KARB], [SUZME, BIR, 1]] },        // Kuru fasulye
  { no: 3, tip: 'ana', yer: 'ev', emek: 1, k: [['3fb6e15f', ANA], [PIYAZ, [0.5, 1]], [COBAN, BIR]] },                 // Izgara kofte
  { no: 4, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['7f2a85e2', ANA], [BULGUR, KARB], [SUZME, BIR, 1]] },       // Nohut yemegi
  { no: 5, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['e87ccb0c', ANA], [PILAV, KARB], [SUZME, BIR, 1]] },        // Etli bezelye
  { no: 6, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['26a715cd', ANA], [PATATES, KARB], [MEVSIM, BIR]] },        // Firinda tavuk but
  { no: 7, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['fc40a049', ANA], [PILAV, KARB], [CACIK, BIR, 1]] },        // Etli guvec
  { no: 8, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['a128f5b0', ANA], [PILAV, KARB], [MEVSIM, BIR]] },          // Tas kebabi
  { no: 9, tip: 'ana', yer: 'ev', emek: 1, k: [['7c291d6c', ANA], [PATATES, KARB], [ROKA, BIR]] },                    // Somon
  { no: 10, tip: 'ana', yer: 'ev', emek: 1, k: [['9d36f2f0', ANA], [PATATES, KARB], [ROKA, BIR]] },                   // Levrek
  { no: 11, tip: 'ana', yer: 'ev', emek: 1, ay: [11, 12, 1, 2], k: [['ecaee201', ANA], [EK, EKMEK], [ROKA, BIR]] },   // Hamsi tava
  { no: 12, tip: 'ana', yer: 'ev', emek: 2, k: [['111446e8', ANA], [EK, EKMEK], [MEVSIM, BIR]] },                     // Balik bugulama
  { no: 13, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['6c955b1a', ANA], [PILAV, KARB], [CACIK, BIR, 1]] },       // Karniyarik
  { no: 14, tip: 'ana', yer: 'ev', emek: 2, artan: 1, ay: [10, 11, 12, 1, 2, 3, 4], k: [['55b98d46', ANA], [PILAV, KARB], [SUZME, BIR, 1]] }, // Etli ispanak
  { no: 15, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['2578ee5e', ANA], [PILAV, KARB], [MEVSIM, BIR]] },         // Terbiyeli kofte
  { no: 16, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['175d087b', [0.75, 1, 1.25]], [MEVSIM, BIR], [SUZME, BIR, 1]] }, // Firin makarna (kiymali)
  { no: 17, tip: 'ana', yer: 'ev', emek: 1, artan: 1, k: [['0c750471', ANA], [BULGUR, KARB], [COBAN, BIR]] },         // Sac kavurma
  { no: 18, tip: 'ana', yer: 'ev', emek: 1, k: [['1afde1a9', ANA], [PATATES, KARB], [MEVSIM, BIR]] },                 // Dana biftek
  { no: 19, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [[TAVUK, YAGSIZ], [MERCIMEK_C, BIR], [PILAV, KARB], [MEVSIM, BIR]] },
  { no: 20, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['35912a2e', ANA], [PILAV, KARB], [CACIK, BIR, 1]] },       // Musakka
  { no: 21, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['6fd0825e', ANA], [EK, EKMEK], [SUZME, [1, 1.5], 1]] },    // Biber dolma
  { no: 22, tip: 'ana', yer: 'ev', emek: 1, k: [['695b73af', ANA], [BULGUR, KARB], [COBAN, BIR]] },                   // Hindi gogsu
  { no: 23, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['9f01fe65', ANA], [MEVSIM, BIR]] },                        // Kiymali spagetti
  { no: 24, tip: 'ana', yer: 'ev', emek: 1, k: [['d90def22', ANA], [BULGUR, KARB], [COBAN, BIR]] },                   // Sis kebap
  { no: 25, tip: 'ana', yer: 'ev', emek: 1, k: [['3e73e3e5', ANA], [EK, EKMEK], [ROKA, BIR]] },                       // Ciger tava
  { no: 26, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['3f61188f', [0.5, 0.75, 1, 1.25]], [TAVUK, [0.5, 0.75, 1, 1.25]], [AYRAN, BIR, 1]] }, // Nohutlu pilav, tavuk
  { no: 27, tip: 'ana', yer: 'ev', emek: 1, k: [['84fdc2e8', [0.75, 1, 1.25, 1.5]], [MEVSIM, BIR]] },                 // Manti
  { no: 28, tip: 'ana', yer: 'ev', emek: 2, ay: [6, 7, 8, 9, 10], k: [['3fb6e15f', ANA], ['b715016d', BIR], [EK, EKMEK], [YOGURT, BIR, 1]] }, // Kofte, taze fasulye
  { no: 29, tip: 'ana', yer: 'ev', emek: 1, k: [[TAVUK, YAGSIZ], [MAKARNA, [0.5, 1, 1.5]], [MEVSIM, BIR]] },             // Tavuk, makarna
  { no: 30, tip: 'ana', yer: 'ev', emek: 1, k: [['3fb6e15f', ANA], [MAKARNA, [0.5, 1, 1.5]], [COBAN, BIR]] },         // Kofte, makarna
  { no: 151, tip: 'ana', yer: 'ev', emek: 2, artan: 1, k: [['26a715cd', ANA], [PILAV, KARB], [CACIK, BIR, 1]] },      // Tavuk but, pilav
  { no: 152, tip: 'ana', yer: 'ev', emek: 1, k: [[TAVUK, YAGSIZ], [PATATES, KARB], [COBAN, BIR]] },                      // Tavuk, patates
  { no: 153, tip: 'ana', yer: 'ev', emek: 1, k: [['545da5cf', [1, 1.5, 2]], [TAM, EKMEK], [SUZME, BIR, 1]] },         // Izgara tavuk salatasi

  // ---------- Ogle / aksam: disarida ----------
  { no: 31, tip: 'ana', yer: 'dis', emek: 0, k: [['9efbb254', ANA], [COBAN, BIR], [AYRAN, BIR, 1]] },                 // Pilav ustu doner
  { no: 32, tip: 'ana', yer: 'dis', emek: 0, k: [['5f7049ed', [1, 1.5]], [MERCIMEK_C, BIR], [AYRAN, BIR, 1]] },       // Tavuk doner durum
  { no: 33, tip: 'ana', yer: 'dis', emek: 0, k: [['233c56bc', [1, 1.5]], [AYRAN, BIR, 1]] },                          // Et doner durum
  { no: 34, tip: 'ana', yer: 'dis', emek: 0, k: [['fed2fc89', [1, 1.5]], [BULGUR, [0.5, 1]], [COBAN, BIR], [AYRAN, BIR, 1]] }, // Adana
  { no: 35, tip: 'ana', yer: 'dis', emek: 0, k: [['ab5fbe28', [1, 1.5]], [EZOGELIN, BIR], [AYRAN, BIR, 1]] },         // Tavuk sis durum
  { no: 36, tip: 'ana', yer: 'dis', emek: 0, k: [['0165906e', [1, 2]], [MEVSIM, BIR], [AYRAN, BIR, 1]] },             // Lahmacun
  { no: 37, tip: 'ana', yer: 'dis', emek: 0, k: [['2867ed6d', [1, 1.5]], [MEVSIM, BIR]] },                            // Iskender
  { no: 38, tip: 'ana', yer: 'dis', emek: 0, k: [['5d64df3d', [1, 1.5]], [COBAN, BIR], [BULGUR, [0.5, 1]]] },         // Karisik izgara
  { no: 39, tip: 'ana', yer: 'dis', emek: 0, k: [['ea5f82c0', [1, 1.5]], [MEVSIM, BIR]] },                            // Balik ekmek
  { no: 40, tip: 'ana', yer: 'dis', emek: 0, k: [['88f26ba5', [1, 1.5]], [PILAV, [0.5, 1]], [COBAN, BIR]] },          // Tandir, pilav
  { no: 41, tip: 'ana', yer: 'dis', emek: 0, k: [['22f7ca5f', [1, 1.5]], [AYRAN, BIR, 1]] },                          // Tavuklu pilav
  { no: 42, tip: 'ana', yer: 'dis', emek: 0, k: [['b3d58d9b', [1, 1.5]], [EK, [1, 2]]] },                             // Tavuklu sezar
  { no: 43, tip: 'ana', yer: 'dis', emek: 0, k: [['545da5cf', [1, 1.5, 2]], [EK, EKMEK], [AYRAN, BIR, 1]] },          // Izgara tavuk salatasi
  { no: 44, tip: 'ana', yer: 'dis', emek: 0, k: [['3e73e3e5', [1, 1.5]], [BULGUR, [0.5, 1]], [COBAN, BIR]] },         // Cigerci
  { no: 45, tip: 'ana', yer: 'dis', emek: 0, k: [['db20cdd6', [1, 1.5, 2]], [PILAV, [0.5, 1]], [CACIK, BIR, 1]] },    // Lokantada kuru, pilav

  // ---------- Ogle / aksam: 10 dakikalik ----------
  { no: 51, tip: 'ana', yer: 'hiz', emek: 1, k: [['fd51dc49', [1, 1.5, 2]], [TAM, EKMEK]] },                          // Ton balikli salata
  { no: 52, tip: 'ana', yer: 'hiz', emek: 1, k: [[MAKARNA, [0.75, 1, 1.5, 2]], [TON, [0.5, 1, 1.5]], [MEVSIM, BIR]] }, // Ton balikli makarna
  { no: 53, tip: 'ana', yer: 'hiz', emek: 1, k: [['f2a27f8e', [1, 1.5]], [AYRAN, BIR, 1]] },                          // Hindi sandvic
  { no: 54, tip: 'ana', yer: 'hiz', emek: 1, k: [[TAVUK, YAGSIZ], [TAM, EKMEK], [MEVSIM, BIR], [AYRAN, BIR, 1]] },       // Tavuk, salata, ekmek
  { no: 55, tip: 'ana', yer: 'hiz', emek: 1, k: [['9360d486', [1, 1.5]], [BEYAZ, [1, 2]], [EK, EKMEK]] },             // Menemen, peynir
  { no: 56, tip: 'ana', yer: 'hiz', emek: 1, k: [['3fb6e15f', [0.75, 1, 1.25, 1.5]], [EK, EKMEK], [COBAN, BIR], [AYRAN, BIR, 1]] }, // Kofte ekmek
  { no: 57, tip: 'ana', yer: 'hiz', emek: 1, k: [['ff8519c2', [1, 1.5]], [SUZME, [1, 1.5]], [TAM, [1, 2]]] },         // Nohut salatasi, yogurt
  { no: 58, tip: 'ana', yer: 'hiz', emek: 1, k: [['cb29c540', [1]], [TAM, EKMEK], [MEVSIM, BIR], [SUZME, BIR, 1]] },  // Omlet
  { no: 59, tip: 'ana', yer: 'hiz', emek: 1, k: [['62be2ef3', [1, 1.5]], [SUZME, [1, 1.5]], [TAM, [1, 2]]] },         // Mercimek salatasi, yogurt

  { no: 60, tip: 'ana', yer: 'hiz', emek: 1, k: [[MERCIMEK_C, [1, 1.5, 2]], ['cbc81607', [1]], [MEVSIM, BIR]] },       // Mercimek corbasi, kasarli tost

  // ---------- Ogle / aksam: etsiz (vejetaryen ve vegan) ----------
  { no: 101, tip: 'ana', yer: 'ev', emek: 2, artan: 1, etsiz: 1, k: [['4865d282', ANA], [PIRINC, KARB], [SUZME, BIR, 1]] },   // Etsiz kuru fasulye
  { no: 102, tip: 'ana', yer: 'ev', emek: 2, artan: 1, etsiz: 1, k: [['a03bb8ab', ANA], [PIRINC, KARB], [SUZME, BIR, 1]] },   // Nohutlu sebze guvec
  { no: 103, tip: 'ana', yer: 'ev', emek: 2, artan: 1, etsiz: 1, k: [['3434a3cc', ANA], [PIRINC, KARB], [CACIK, BIR, 1]] },   // Nohutlu karniyarik
  { no: 104, tip: 'ana', yer: 'ev', emek: 2, artan: 1, etsiz: 1, k: [['d8b7afd0', ANA], [EK, EKMEK], [SUZME, BIR, 1]] },      // Nohutlu ispanak
  { no: 105, tip: 'ana', yer: 'ev', emek: 1, artan: 1, etsiz: 1, k: [['64871ffe', ANA], [EK, EKMEK], [COBAN, BIR], [SUZME, BIR, 1]] }, // Barbunya pilaki
  { no: 106, tip: 'ana', yer: 'ev', emek: 1, etsiz: 1, k: [['e6a4516f', [1, 1.5]], [PIRINC, KARB], [MEVSIM, BIR], [CACIK, BIR, 1]] },  // Nohut koftesi
  { no: 107, tip: 'ana', yer: 'ev', emek: 1, etsiz: 1, k: [['09919c31', [1, 1.5, 2]], [COBAN, BIR], [AYRAN, BIR, 1]] },       // Mercimek koftesi
  { no: 111, tip: 'ana', yer: 'dis', emek: 0, etsiz: 1, k: [['c9e6dcc4', [1, 1.5]], [MEVSIM, BIR], [AYRAN, BIR, 1]] },        // Falafel
  { no: 112, tip: 'ana', yer: 'dis', emek: 0, etsiz: 1, k: [[MERCIMEK_C, [1, 1.5]], ['cbc81607', BIR], [MEVSIM, BIR]] },      // Mercimek corbasi, tost
  { no: 113, tip: 'ana', yer: 'dis', emek: 0, etsiz: 1, k: [['16db642d', [1, 1.5]], [COBAN, BIR]] },                          // Humus tabagi
  { no: 114, tip: 'ana', yer: 'dis', emek: 0, etsiz: 1, k: [['d7c1b0a5', [1, 1.5, 2]], [MEVSIM, BIR], [AYRAN, BIR, 1]] },     // Cig kofte (etsiz)
  { no: 121, tip: 'ana', yer: 'hiz', emek: 1, etsiz: 1, k: [['e4b52c3e', [1, 1.5]], [TAM, EKMEK], [SUZME, BIR, 1]] },         // Beyaz fasulye salatasi
  { no: 122, tip: 'ana', yer: 'hiz', emek: 1, etsiz: 1, k: [['aec6e4dd', [1, 1.5, 2]], [TAM, EKMEK]] },                       // Baklagil salatasi

  // ---------- Kahvalti ----------
  { no: 61, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['d7da7748', YUMURTA3], [EK, EKMEK], [COBAN, [0.5], 1]] },       // Peynirli omlet
  { no: 62, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['9360d486', YUMURTA3], [BEYAZ, [1, 2], 1], [EK, EKMEK]] },      // Menemen
  { no: 63, tip: 'kahvalti', yer: 'ev', emek: 0, k: [[YUMURTA, [1, 2, 3]], ['098458e7', [0.5, 1]], [EK, EKMEK]] },    // Yumurta, peynir, zeytin
  { no: 64, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['5bf92b23', YUMURTA3], [EK, EKMEK]] },                          // Cilbir
  { no: 65, tip: 'kahvalti', yer: 'ev', emek: 0, k: [[SUZME, [1, 1.5, 2]], [YULAF, [0.5, 1, 1.5]], [CEVIZ, [0.5, 1], 1]] }, // Yogurt, yulaf, ceviz
  { no: 66, tip: 'kahvalti', yer: 'ev', emek: 0, haric: ['yumurta'], k: [['754efd29', [1, 1.5, 2]], [TAM, EKMEK]] },                      // Lor peynirli tabak
  { no: 67, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['b1802eec', [1]], [EK, EKMEK], [COBAN, [0.5], 1]] },            // Sucuklu yumurta
  { no: 68, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['4fdb225e', YUMURTA3], [BEYAZ, [1, 2], 1], [EK, EKMEK]] },      // Sahanda yumurta
  { no: 69, tip: 'kahvalti', yer: 'ev', emek: 0, k: [[BEYAZ, [1, 2, 3]], [TAM, EKMEK], [SUZME, [1, 1.5]], [COBAN, [0.5], 1]] }, // Peynir, yogurt, ekmek
  { no: 71, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [['cbc81607', [0.5, 1]], [SUZME, [1, 1.5]]] },                   // Kasarli tost, yogurt
  { no: 72, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [[SUZME, [1, 1.5, 2]], [MUZ, BIR], [CEVIZ, [0.5, 1], 1]] },      // Yogurt, muz, ceviz
  { no: 73, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [[YUMURTA, [1, 2, 3]], [BEYAZ, [1, 2], 1], [TAM, EKMEK]] },      // Yumurta, peynir, ekmek
  { no: 74, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [['ed20378e', [0.5, 1]], [SUZME, [1, 1.5]]] },                   // Fistik ezmeli ekmek, yogurt
  { no: 76, tip: 'kahvalti', yer: 'dis', emek: 0, k: [['9b839359', BIR], [BEYAZ, [1, 2]], [AYRAN, BIR]] },            // Simit, peynir, ayran
  { no: 77, tip: 'kahvalti', yer: 'dis', emek: 0, k: [['bd1fcbbd', [0.5, 1]], [AYRAN, [1, 2], 1]] },                  // Sucuklu tost
  { no: 78, tip: 'kahvalti', yer: 'dis', emek: 0, k: [['cbc81607', BIR], [AYRAN, [1, 2]]] },                          // Kasarli tost
  { no: 79, tip: 'kahvalti', yer: 'dis', emek: 0, k: [['00821fa7', BIR], [AYRAN, [1, 2]]] },                          // Pogaca
  { no: 80, tip: 'kahvalti', yer: 'dis', emek: 0, k: [['9360d486', YUMURTA3], [BEYAZ, BIR, 1], [EK, EKMEK]] },        // Kahvalticida menemen

  { no: 134, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['65d78109', [1, 1.5]], [MUZ, BIR], [YUMURTA, [1, 2], 1]] },     // Sutlu yulaf lapasi, muz, yumurta
  { no: 135, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [['0a4b57fd', [1, 1.5]], [MUZ, BIR], [YUMURTA, [1, 2], 1]] },     // Gevrek ve sut, muz, yumurta
  { no: 136, tip: 'kahvalti', yer: 'ev', emek: 0, k: [['9b839359', BIR], [BEYAZ, [1, 2]], [YUMURTA, [1, 2], 1], [COBAN, [0.5], 1]] }, // Simit, peynir, yumurta
  { no: 137, tip: 'kahvalti', yer: 'ev', emek: 0, k: [['166c8640', BIR], [BEYAZ, [1, 2]], [AYRAN, [1, 2]]] },           // Ispanakli borek, peynir, ayran
  { no: 138, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [['4f4cc815', [1, 1.5]], [MUZ, BIR]] },                           // Granola, yogurt, muz
  { no: 139, tip: 'kahvalti', yer: 'hiz', emek: 0, k: [['ed20378e', [0.5, 1]], ['7b6606d3', [1, 2]], [MUZ, BIR]] },     // Fistik ezmeli ekmek, sut, muz
  { no: 140, tip: 'kahvalti', yer: 'ev', emek: 0, k: [['cbc81607', [0.5, 1]], [SUZME, [1, 1.5]], [COBAN, [0.5], 1]] },   // Kasarli tost, yogurt
  { no: 141, tip: 'kahvalti', yer: 'ev', emek: 0, k: [['43d1e5e6', [1, 1.5, 2]], ['34eeca20', [0.5, 1]], [MUZ, BIR]] },   // Proteinli yogurt, granola, muz
  { no: 142, tip: 'kahvalti', yer: 'ev', emek: 1, k: [['65d78109', [1, 1.5]], [SUZME, [1, 1.5]], [ELMA, BIR]] },          // Sutlu yulaf lapasi, yogurt, elma
  { no: 131, tip: 'kahvalti', yer: 'ev', emek: 0, etsiz: 1, k: [[YULAF, [1, 1.5, 2]], [MUZ, BIR], [CEVIZ, [0.5, 1]], ['2a21f2fe', BIR]] }, // Yulaf, muz, ceviz, soya sutu
  { no: 132, tip: 'kahvalti', yer: 'hiz', emek: 0, etsiz: 1, k: [['ed20378e', [0.5, 1, 1.5]], ['2a21f2fe', [1, 2]]] },        // Fistik ezmeli ekmek, soya sutu
  { no: 133, tip: 'kahvalti', yer: 'ev', emek: 0, etsiz: 1, k: [['1ad9b4dd', [0.5, 1, 1.5]], [TAM, EKMEK], [COBAN, [0.5, 1]]] },           // Humus, ekmek, salata

  // ---------- Ara ogun ----------
  { no: 81, tip: 'ara', emek: 0, k: [[SUZME, [0.5, 1, 1.5]], [CEVIZ, [0.5, 1]]] },
  { no: 82, tip: 'ara', emek: 0, k: [[ELMA, BIR], [BADEM, [0.5, 1]]] },
  { no: 83, tip: 'ara', emek: 0, k: [['aed82948', [0.5, 1]], [CEVIZ, [0.5, 1]]] },                                   // Hurma, ceviz
  { no: 84, tip: 'ara', emek: 0, k: [['ad1adeb3', BIR]] },                                                            // Protein bar (buyuk)
  { no: 85, tip: 'ara', emek: 0, k: [['d4c372f7', BIR]] },                                                            // Protein bar (kucuk)
  { no: 86, tip: 'ara', emek: 0, k: [[KEFIR, [1, 1.5]], [MUZ, BIR]] },
  { no: 87, tip: 'ara', emek: 0, k: [['43d1e5e6', [1, 1.5]], [ELMA, BIR]] },                                          // Proteinli yogurt, elma
  { no: 88, tip: 'ara', emek: 0, k: [[BEYAZ, [1, 2]], [TAM, [1, 2]]] },
  { no: 89, tip: 'ara', emek: 0, k: [['727f09f9', [0.5, 1]], [AYRAN, [1, 2], 1]] },                                   // Leblebi, ayran
  { no: 90, tip: 'ara', emek: 0, ay: [11, 12, 1, 2, 3, 4], k: [['bf911fe3', [1, 2]], [FINDIK, [0.5, 1]]] },           // Portakal, findik
  { no: 91, tip: 'ara', emek: 0, k: [['e62253a7', BIR], [MUZ, BIR]] },                                                // Whey, muz
  { no: 92, tip: 'ara', emek: 0, k: [[YUMURTA, [1, 2]], [ELMA, BIR]] },
  { no: 93, tip: 'ara', emek: 0, ay: [6, 7, 8, 9], k: [['873f3c75', BIR], [BEYAZ, [1, 2]]] },                         // Karpuz, peynir
  { no: 94, tip: 'ara', emek: 0, k: [[SUZME, [0.5, 1, 1.5]], [MUZ, BIR]] },
];

module.exports = { SOFRALAR };
