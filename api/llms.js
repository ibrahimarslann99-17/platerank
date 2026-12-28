// /llms.txt → yapay zekâ aramaları (ChatGPT, Perplexity, Claude, Gemini) için sitenin özeti.
// llmstxt.org biçimi: başlık, tek paragraf özet, sonra bağlantı listeleri. Canlı veriden üretilir.

const { veri, saatYaz, SITE } = require('./_veri.js');
const { LISTELER, listeKalemleri } = require('./_listeler.js');

function metin(d) {
  const saatli = d.sirali.filter((y) => y.saat != null && !y.kanonikSlug);
  const enUzun = saatli.slice().sort((a, b) => b.ayniSaat - a.ayniSaat || b.doyuruculuk - a.doyuruculuk).slice(0, 15);
  const enKisa = saatli.slice().sort((a, b) => a.ayniSaat - b.ayniSaat || a.doyuruculuk - b.doyuruculuk).slice(0, 10);
  const satir = (y) => `- [${y.ad}](${SITE}/yemek/${y.slug}): porsiyonu (${y.kcal} kcal) yaklaşık ${saatYaz(y.saat)} saat, aynı 300 kaloride ${saatYaz(y.ayniSaat)} saat tok tutar, ${y.protein} g protein, ${y.lif} g lif, doyuruculuk puanı ${y.doyuruculuk} (${y.lig} ligi)`;
  return `# PlateRank

> PlateRank (platerank.dev), ${d.toplam} yemeği kalori başına ne kadar tok tuttuklarına göre sıralayan Türkçe bir veri sitesidir. Her yemek için kalori ve besin değerleri, bir doyuruculuk puanı, bu puandan türetilen tahmini tokluk süresi (1-5 saat) ve yeterli bildirim varsa yiyenlerin bildirdiği gerçek tokluk saatlerinin medyanı verilir.

İki süre verilir: porsiyon süresi = taban(kalori) × verim; taban = 0,8 + 2,7 × (kalori ÷ 500)^0,65, verim = √(puan ÷ 150) (0,6-1,5). Aynı kaloride süre = taban(300) × verim; yemekleri kalori başına adil karşılaştırmak içindir. Yarım saate yuvarlanır, içeceklere süre verilmez. Puan ölçüm değil, yemekleri birbirine göre sıralayan bir hesaptır: protein, lif ve hacim artırır; kalori yoğunluğu ve şeker düşürür. Ligler: S 200+, A 150-199, B 100-149, C 70-99, D 70 altı. Besin değerlerinin bir kısmı USDA FoodData Central, Open Food Facts ve McDonald's Türkiye resmi tablosundan gelir; kaynak her yemek sayfasında yazılıdır. Klinik araç değildir, diyet tavsiyesi vermez. Alıntılarda kaynak: PlateRank (platerank.dev).

## Yöntem

- [PlateRank nasıl hesaplıyor?](${SITE}/yontem): puan ve tokluk süresi formülü, yiyenlerin bildirimlerinin nasıl sayıldığı, kaynaklar ve sınırlar

## Rehberler

- [Ramazan: sahurda ne yersen kaçta acıkırsın?](${SITE}/ramazan): sahur tabaklarının tahmini tokluk süresi, 81 il için yaklaşık imsak ve iftar saatleri
- [29 günlük iftar menüsü](${SITE}/ramazan/iftar-menusu): her gün için çorba, ana yemek, yanı ve tatlısı; kalori ve proteiniyle
- [7 günlük tok tutan sahur menüsü](${SITE}/ramazan/sahur-menusu), [pratik sahur](${SITE}/ramazan/pratik-sahur), [susatmayan sahur](${SITE}/ramazan/susatmayan-sahur)
- [Ramazan tatlılarının kalorisi](${SITE}/ramazan/ramazan-tatlilari-kalori), [Ramazan'da kilo almamak](${SITE}/ramazan/kilo-almamak)
- [Zayıflama iğnesi kullanırken ne yemeli?](${SITE}/zayiflama-ignesi): Ozempic, Wegovy, Mounjaro gibi GLP-1 iğnelerinde günlük protein (boya göre tablo, 1,2-1,6 g/kg), 3-4 saatte bir küçük öğün, kalori alt sınırı, yan etkilere göre beslenme; ACLM/ASN/OMA/TOS 2025 ortak tavsiyesine dayanır

## Listeler

${LISTELER.map((t) => { const l = listeKalemleri(t, d); return `- [${t.baslik}](${SITE}/liste/${t.slug}): ${l.length} yemek; ilk sıralar ${l.slice(0, 3).map((y) => y.ad.split(' (')[0]).join(', ')}`; }).join('\n')}

## Kalori başına en uzun tok tutan yemekler

${enUzun.map(satir).join('\n')}

## Kalori başına en çabuk acıktıranlar

${enKisa.map(satir).join('\n')}

## Diğer

- [Tüm yemekler](${SITE}/yemek): ${d.toplam} yemeğin mutfak mutfak dizini; her yemeğin kendi sayfası var (/yemek/<ad>)
- [Karşılaştırmalar](${SITE}/kiyas): iki yemekten hangisi daha uzun tok tutar, kalori kalori ve porsiyon başına (/kiyas/<a>-vs-<b>)
- [Site haritası](${SITE}/sitemap-yemekler.xml)

## English

PlateRank also has an English edition with the same scores and estimated hours for international dishes.

- [PlateRank in English](${SITE}/en): how long food keeps you full, searchable
- [All foods](${SITE}/en/food): every food ranked, cuisine by cuisine (/en/food/<name>)
- [Food vs food](${SITE}/en/vs/boiled-potatoes-vs-kumpir): head-to-head pages, which keeps you full longer (/en/vs/<a>-vs-<b>)
- [Method](${SITE}/en/method): the satiety score and hours formula
- [What to eat on Ozempic and other GLP-1s](${SITE}/en/glp1-diet): daily protein on a GLP-1 (table by height, 1.2-1.6 g/kg), small meals every 3-4 hours, calorie floor, eating around nausea and constipation; based on the 2025 ACLM/ASN/OMA/TOS joint advisory
- [English sitemap](${SITE}/sitemap-en.xml)
`;
}

module.exports = {
  fetch: async function () {
    let d;
    try { d = await veri(); } catch (e) {
      return new Response('', { status: 503, headers: { 'cache-control': 'no-store' } });
    }
    return new Response(metin(d), {
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=21600, stale-while-revalidate=604800' },
    });
  },
};
