// /api/veri → yemek listesi + Meclis özeti; ?t=tarif-tr ve ?t=tarif-en → tarifler.
// Sitede veritabanından toplu okuma yapan tek yer. CDN 10 dk saklar, sonra arkada tazeler.
// Veritabanı cevap vermezse bellekteki son liste, o da yoksa 503 döner: CDN eldeki eski listeyi vermeyi sürdürür,
// hiç yoksa sayfalar depodaki kopyaya geçer. Veritabanı en erken 1 dk sonra yeniden denenir.
const { dbdenOku, HATADA } = require('./_kaynak.js');

const SORGU = { '': 'yemek', '?t=tarif-tr': 'tarif-tr', '?t=tarif-en': 'tarif-en' };
const TAZE = 5 * 60 * 1000;
const bellek = {}; // tur -> { govde, yedek, bitis }
const yolda = {};

function getir(tur) {
  const b = bellek[tur];
  if (b && Date.now() < b.bitis) return Promise.resolve(b);
  if (!yolda[tur]) {
    yolda[tur] = (async () => {
      let y;
      try {
        y = { govde: JSON.stringify(await dbdenOku(tur)), yedek: false, bitis: Date.now() + TAZE };
      } catch (e) {
        console.error('veritabanı okunamadı:', tur, e.message);
        y = { govde: b ? b.govde : null, yedek: true, bitis: Date.now() + HATADA };
      }
      bellek[tur] = y;
      delete yolda[tur];
      return y;
    })();
  }
  return yolda[tur];
}

module.exports = {
  fetch: async function (request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('', { status: 405, headers: { allow: 'GET' } });
    // Yalnızca bilinen üç adres: rastgele ?x=1 ekleyip önbelleği delmek veritabanına ulaşmaz
    const tur = SORGU[new URL(request.url).search];
    if (!tur) return new Response('{}', { status: 404, headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=0, s-maxage=86400' } });
    const y = await getir(tur);
    if (!y.govde) return new Response('{}', { status: 503, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'retry-after': '60' } });
    return new Response(y.govde, {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': y.yedek ? 'public, max-age=0, s-maxage=60' : 'public, max-age=60, s-maxage=600, stale-while-revalidate=86400',
        'x-veri': y.yedek ? 'eski' : 'taze',
        'x-robots-tag': 'noindex',
      },
    });
  },
};
