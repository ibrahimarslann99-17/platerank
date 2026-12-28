// /ramazan/:slug → Ramazan rehberleri. Her sayfa ayrı bir aramanın cevabını kendi içinde verir; ana sayfa ve plan sonra gelir.
// Bilerek az sayfa: gün gün ya da il il ayrı sayfa açılmaz. Google birbirinin benzeri "geçit" sayfalarını spam sayıyor,
// bir de sitenin tamamını aşağı çekiyor. Yeni sayfa ancak yeni bir soruya kendi verimizle cevap veriyorsa eklenir.
// Kaloriler, proteinler ve saatler canlı veriden hesaplanır.

const { esc, saatYaz, SITE } = require('./_veri.js');
const { sayfa } = require('./_sablon.js');
const V = require('./_vakit.js');

const REHBER_GUNCELLEME = '2026-12-28';
const YIL = V.RAMAZAN.yil;
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const gunYaz = (t) => `${Number(t.slice(8))} ${AYLAR[Number(t.slice(5, 7)) - 1]} ${GUNLER[new Date(t + 'T00:00:00Z').getUTCDay()]}`;
const kisaAd = (a) => a.replace(/ \(.*$/, '');
const sayi = (n) => Math.round(n).toLocaleString('tr-TR');
const onluk = (n) => (Math.round(n / 10) * 10).toLocaleString('tr-TR');
const sureYaz = (dk) => { const s = Math.floor(dk / 60), d = dk % 60; return (s ? `${s} saat` : '') + (d ? `${s ? ' ' : ''}${d} dakika` : ''); };

// id'nin ilk 8 hanesi
const F = {
  mercimek: '13f139d4', ezogelin: '20cd9daa', tarhana: '02731251', yayla: '0bf53aa8', dugun: '1dda671b', tavuksuyu: '6cde66ee', sebzeC: '1091792f', domates: '34e4c4e2',
  pilav: 'c021ab43', bulgur: 'c5a07211', icpilav: '90a0574c', coban: '72fb94d2', mevsim: '55572870', roka: '0932a9a9', cacik: '92a990ac', piyaz: '4bd59c7f', gavurdagi: '9ae97e59',
  yogurt: 'd196aa5b', suzme: '9f08b5b0', ayran: '66fedddb', kefir: '98f95225', beyaz: '928175a1', lor: 'a8774d91', yumurta: '97c15c90', tam: '4bbfa378', ekmek: 'c2e5b400',
  ceviz: '2737849d', elma: 'afd163ef', muz: '3d852c90', portakal: 'bf911fe3', hurma: 'aed82948',
  gullac: '20b119ee', sutlac: 'f3edec36', kabak: 'fa47a1c7', kazandibi: '2b1ce273', muhallebi: '46628834', baklava: '71b76697',
  guvec: 'fc40a049', fasulye: 'db20cdd6', kofte: '3fb6e15f', but: '26a715cd', karniyarik: '6c955b1a', terbiyeli: '2578ee5e', tandir: '88f26ba5', bezelye: 'e87ccb0c', manti: '84fdc2e8',
  levrek: '9d36f2f0', musakka: '35912a2e', nohut: '7f2a85e2', tas: 'a128f5b0', alinazik: 'ccf43b31', ispanak: '55b98d46', dolma: '6fd0825e', sis: 'd90def22', bamya: '173a85eb', lahmacun: '0165906e',
  kurukofte: 'f5f77188', incik: 'debb8622', turlu: '1cf68279', tavuk: 'd59cdb5b', bugulama: '111446e8', lahana: '3a07c49c', kavurma: '0c750471', makarna: '175d087b', testi: '1fb2b792', izgara: '5d64df3d',
  menemen: '9360d486', omlet: 'd7da7748', cilbir: '5bf92b23', mercimekSalata: '62be2ef3', gozleme: '40ee273a', pide: '14b5a052', visne: 'a3e94129', kunefe: '7d5c0004', simit: '9b839359', pogaca: '00821fa7', zeytinT: '098458e7', sucuklu: 'b1802eec',
};

const taban = (k) => 0.8 + 2.7 * Math.pow(Math.max(k, 1) / 500, 0.65);
const verim = (p) => Math.max(0.6, Math.min(1.5, Math.sqrt(Math.max(p, 1) / 150)));
// k: [[ad, porsiyon, ölçü yazısı]...] → toplam ve 15 dakikaya yuvarlanmış tokluk
function topla(d, k) {
  const t = { kcal: 0, protein: 0, lif: 0, pk: 0, y: [] };
  for (const [a, kat = 1, olcu] of k) {
    const y = d.id8.get(F[a]);
    if (!y) { console.warn('ramazan rehber: yemek yok', a); continue; }
    t.kcal += y.kcal * kat; t.protein += y.protein * kat; t.lif += y.lif * kat; t.pk += y.doyuruculuk * y.kcal * kat;
    t.y.push({ y, olcu });
  }
  t.dk = Math.round(Math.min(6, taban(t.kcal) * verim(t.pk / t.kcal)) * 60 / 15) * 15;
  return t;
}
// İstanbul'da ilk günün sahurundan (imsaktan 40 dk önce) sonra kaçta acıkılır
function acikma(dk) { const v = V.vakit(V.RAMAZAN.bas, 34); return V.dkYazi(Math.round((Math.floor((v.imsak - 40) / 5) * 5 + dk) / 15) * 15); }
const resim = (y) => (y.gorsel ? `<img src="/img/yemek/k/${y.slug}.webp" alt="${esc(kisaAd(y.ad))}" width="72" height="54" loading="lazy" decoding="async">` : '');
const link = (y) => `<a href="/yemek/${y.slug}">${esc(kisaAd(y.ad))}</a>`;
function tabakKart(d, baslik, k, not, tutar) {
  const t = topla(d, k);
  return `<div class="rh-kart"><h3>${baslik}</h3><div class="rh-fo">${t.y.map((x) => resim(x.y)).join('')}</div>`
    + `<ul>${t.y.map((x) => `<li>${link(x.y)}${x.olcu ? `<span>${x.olcu}</span>` : ''}</li>`).join('')}</ul>`
    + `<p class="rh-say"><b>${tutar ? `${acikma(t.dk)} civarına kadar tutar` : `${sayi(t.kcal)} kcal`}</b> ${tutar ? `${sayi(t.kcal)} kcal · ` : ''}${sayi(t.protein)} g protein${tutar ? '' : ` · ${sayi(t.lif)} g lif`}</p>${not ? `<p>${not}</p>` : ''}</div>`;
}

// ---------- 29 günlük iftar menüsü: [çorba, ana, yanlar..., tatlı/meyve] ----------
const IFTAR = [
  ['mercimek', 'guvec', 'pilav', 'mevsim', 'gullac'], ['yayla', 'fasulye', 'pilav', 'coban', 'portakal'], ['ezogelin', 'kofte', 'bulgur', 'piyaz'],
  ['tarhana', 'but', 'bulgur', 'mevsim', 'sutlac'], ['domates', 'karniyarik', 'pilav', 'cacik', 'portakal'], ['mercimek', 'terbiyeli', 'bulgur', 'mevsim', 'kabak'],
  ['dugun', 'tandir', 'icpilav', 'coban', 'gullac'], ['ezogelin', 'bezelye', 'pilav', 'cacik', 'elma'], ['tavuksuyu', 'manti', 'mevsim', 'portakal'],
  ['sebzeC', 'levrek', 'ekmek', 'roka', 'kabak'], ['mercimek', 'musakka', 'pilav', 'cacik'], ['yayla', 'nohut', 'bulgur', 'coban', 'portakal'],
  ['ezogelin', 'tas', 'pilav', 'mevsim', 'sutlac'], ['mercimek', 'alinazik', 'bulgur', 'coban', 'kazandibi'], ['tarhana', 'ispanak', 'bulgur', 'yogurt', 'elma'],
  ['domates', 'dolma', 'yogurt', 'ekmek', 'portakal'], ['mercimek', 'sis', 'bulgur', 'coban'], ['yayla', 'bamya', 'pilav', 'mevsim', 'muhallebi'],
  ['tavuksuyu', 'lahmacun', 'mevsim', 'ayran'], ['ezogelin', 'kurukofte', 'pilav', 'coban', 'elma'], ['dugun', 'incik', 'pilav', 'gavurdagi', 'gullac'],
  ['mercimek', 'turlu', 'bulgur', 'cacik', 'portakal'], ['tarhana', 'tavuk', 'bulgur', 'coban', 'muhallebi'], ['sebzeC', 'bugulama', 'ekmek', 'roka', 'portakal'],
  ['ezogelin', 'lahana', 'yogurt', 'ekmek', 'elma'], ['yayla', 'kavurma', 'pilav', 'coban', 'gullac'], ['mercimek', 'makarna', 'mevsim', 'portakal'],
  ['tavuksuyu', 'testi', 'pilav', 'cacik'], ['dugun', 'izgara', 'bulgur', 'gavurdagi', 'baklava'],
];
const IFTAR_NOT = { 0: 'İlk iftar', 6: 'Misafir sofrası', 20: 'Misafir sofrası', 25: 'Kadir Gecesi', 28: 'Arife, son iftar' };

function iftarMenusu(d) {
  const gunler = IFTAR.map((k, i) => ({ tarih: V.gunEkle(V.RAMAZAN.bas, i), t: topla(d, k.map((x) => [x])), i }));
  const ort = gunler.reduce((n, g) => n + g.t.kcal, 0) / gunler.length;
  const hafta = [0, 1, 2, 3].map((h) => gunler.filter((g) => Math.min(3, Math.floor(g.i / 7)) === h));
  return {
    h1: `${V.RAMAZAN.gun} günlük iftar menüsü`,
    baslik: `Ramazan ${YIL} iftar menüsü: ${V.RAMAZAN.gun} günün listesi, kalorileriyle`,
    aciklama: `Bugün iftara ne pişirsem? Ramazan ${YIL}’nin ${V.RAMAZAN.gun} günü için çorbasından tatlısına iftar menüsü. Her günün kalorisi ve proteini yanında, hepsi Türk yemeği.`,
    cevap: `${V.RAMAZAN.gun} günün her biri için çorba, ana yemek, yanı ve gerekiyorsa tatlısı. Aynı ana yemek iki kez gelmiyor. Bir kişilik menü ortalama ${onluk(ort)} kalori.`,
    ust: '<p><a class="btn" id="rh-bugun" href="#gun-1">Bugünün menüsüne git</a></p>',
    govde: hafta.map((g, h) => `<h2>${h + 1}. hafta</h2>${g.map(({ tarih, t, i }) => `<div class="rh-gun" id="gun-${i + 1}" data-t="${tarih}"><div class="rh-no"><b>${i + 1}. gün</b><small>${gunYaz(tarih)}</small>${IFTAR_NOT[i] ? `<em>${IFTAR_NOT[i]}</em>` : ''}</div><div>${resim(t.y[1].y)}<p>${t.y.map((x) => link(x.y)).join(', ')}</p><small>${sayi(t.kcal)} kcal · ${sayi(t.protein)} g protein</small></div></div>`).join('')}`).join('')
      + `<h2>Menüyü kendine göre nasıl ayarlarsın?</h2><ul class="sebep"><li><b>Kilo vermek istiyorsan</b> pilavı yarıya indir, tatlıyı haftada iki güne çek. Eti ve çorbayı azaltma, tok tutan onlar.</li><li><b>Et yemiyorsan</b> etli günlere kuru fasulye, nohut, türlü ve barbunyayı dağıt.</li><li><b>Zamanın yoksa</b> tencere yemeğini iki günlük pişir; kalan, ertesi günün sahurunda da iyi tutar.</li></ul>`,
    sss: [
      ['Ramazan’da iftara ne pişirilir?', 'Bir çorba, bir ana yemek, yanında pilav ya da bulgur ve bir salata yeterli. Tatlıyı her güne koymak gerekmiyor; meyve olan günler hem daha hafif hem daha ucuz.'],
      ['İftar menüsü kaç kalori olmalı?', `Bu listedeki menüler bir kişi için ortalama ${onluk(ort)} kalori. Günlük ihtiyacın boyuna, kilona ve hareketine göre değişir; iftar genelde bunun yarısı kadardır.`],
      ['Misafire hangi menü uygun?', 'Yedinci ve yirmi birinci gün misafir düşünülerek yazıldı: düğün çorbası, kuzu tandır ya da incik, pilav ve güllaç.'],
    ],
    sema: { '@type': 'ItemList', name: `Ramazan ${YIL} iftar menüsü`, itemListElement: gunler.map((g) => ({ '@type': 'ListItem', position: g.i + 1, name: `${g.i + 1}. gün: ${g.t.y.map((x) => kisaAd(x.y.ad)).join(', ')}` })) },
    js: `(function(){var b=window.Vakit&&window.Vakit.bugunTr(),e=b&&document.querySelector('[data-t="'+b+'"]'),a=document.getElementById('rh-bugun');if(e){e.classList.add('bugun');a.href='#'+e.id}else a.textContent='İlk günün menüsüne git'})();`,
  };
}

// ---------- Sahur menüsü ----------
const SAHUR = [
  ['Pazartesi', [['mercimek', 1.5, '1½ kase'], ['yumurta', 2, '2 adet'], ['tam', 2, '2 dilim']], 'Çorbayı akşamdan yap, sahurda ısıt.'],
  ['Salı', [['menemen', 1.5, '3 yumurtalı'], ['beyaz', 1, '1 dilim'], ['tam', 2, '2 dilim']], 'Peyniri suda beklet, tuzu azalsın.'],
  ['Çarşamba', [['suzme', 1.5, '1½ kase'], ['ceviz', 1, '1 avuç'], ['elma', 1, '1 adet'], ['tam', 1, '1 dilim']], 'Ocak yakmadan, 3 dakikada hazır.'],
  ['Perşembe', [['fasulye', 1.5, '1½ kase'], ['suzme', 1, '1 kase'], ['tam', 1, '1 dilim']], 'İftardan kalan kuru fasulye.'],
  ['Cuma', [['omlet', 1, '2 yumurtalı'], ['coban', 1, '2 yumruk'], ['tam', 2, '2 dilim'], ['kefir', 1, '1 bardak']], ''],
  ['Cumartesi', [['tarhana', 1.5, '1½ kase'], ['lor', 2, '1 su bardağı'], ['ceviz', 0.5, 'yarım avuç'], ['tam', 2, '2 dilim']], 'Yumurta yemeyenler için de uygun.'],
  ['Pazar', [['cilbir', 1.5, '3 yumurtalı'], ['tam', 2, '2 dilim'], ['coban', 0.5, '1 yumruk']], 'Biraz vaktin olan gün.'],
];
function sahurMenusu(d) {
  const l = SAHUR.map(([g, k, n]) => ({ g, k, n, t: topla(d, k) })), en = l.slice().sort((a, b) => b.t.dk - a.t.dk)[0];
  const simit = topla(d, [['simit'], ['beyaz']]);
  return {
    h1: '7 günlük tok tutan sahur menüsü',
    baslik: `Tok tutan sahur menüsü ${YIL}: 7 gün, kaçta acıkacağın yanında`,
    aciklama: 'Pazartesiden pazara 7 sahur menüsü. Her tabağın kalorisi, proteini ve seni yaklaşık kaça kadar tok tutacağı yazıyor. Yumurtasız ve ocaksız seçenekler de var.',
    cevap: `İyi bir sahur tabağında üç şey olur: protein (yumurta, yoğurt, lor), lif (baklagil, tam buğday, sebze) ve su. Bu haftanın en uzun tutanı ${en.g.toLocaleLowerCase('tr')} menüsü, İstanbul’da ${acikma(en.t.dk)} civarına kadar. Bir simit ve peynir ${acikma(simit.dk)} civarında biter.`,
    govde: `<h2>Haftanın sahurları</h2><div class="rh-kartlar">${l.map((x) => tabakKart(d, x.g, x.k, x.n, true)).join('')}</div>
      <h2>Kendi sahurunu kurmanın kolay yolu</h2><ul class="sebep"><li><b>Bir protein seç:</b> 2-3 yumurta, 1-1½ kase süzme yoğurt ya da 1 su bardağı lor.</li><li><b>Bir lif seç:</b> 2 dilim tam buğday ekmeği, bir kase mercimek çorbası ya da kalan baklagil.</li><li><b>Sulu bir şey ekle:</b> domates, salatalık, elma ya da çorba.</li><li><b>Tuzlu ve şekerliyi çıkar:</b> biri susatır, diğeri çabuk acıktırır.</li></ul>`,
    sss: [
      ['Sahurda en çok ne tok tutar?', 'Aynı kaloride en uzun tutanlar mercimek, ezogelin ve tarhana gibi çorbalar, kuru baklagiller, yumurta ve süzme yoğurt. En çabuk bitenler poğaça, açma, simit ve reçel.'],
      ['Yumurta yemeyen biri sahurda ne yesin?', 'Süzme yoğurt, ceviz ve elma; lor peyniriyle tarhana çorbası ya da iftardan kalan kuru fasulye. Üçü de bu haftanın menüsünde var.'],
      ['Sahur kaçta yapılmalı?', 'İmsaka yakın yapmak açlığın başlangıcını geciktirir. İmsaktan 30-40 dakika önce sofraya oturmak hem acele ettirmez hem suyunu içmeye vakit bırakır.'],
    ],
  };
}

// ---------- Pratik sahur ----------
const PRATIK = [
  ['Yoğurt, muz, ceviz', 3, [['suzme', 1.5, '1½ kase'], ['muz', 1, '1 adet'], ['ceviz', 1, '1 avuç']], 'Hiç pişirmeden. Muzu dilimle, cevizi üstüne at.'],
  ['Haşlanmış yumurta, peynir, kefir', 4, [['yumurta', 2, '2 adet'], ['beyaz', 1, '1 dilim'], ['tam', 2, '2 dilim'], ['kefir', 1, '1 bardak']], 'Yumurtaları iftardan sonra haşla, dolaba koy.'],
  ['Lorlu ekmek, ceviz', 5, [['lor', 2, '1 su bardağı'], ['ceviz', 0.5, 'yarım avuç'], ['tam', 3, '3 dilim'], ['elma', 1, '1 adet']], 'Loru biraz yoğurtla ez, kuru nane ekle, ekmeğe sür.'],
  ['Mercimek salatası, yoğurt', 5, [['mercimekSalata', 1, '1 kase'], ['suzme', 1, '1 kase'], ['tam', 1, '1 dilim']], 'Salatayı iki günlük yap; ikinci gün daha lezzetli olur.'],
  ['Kalan kuru fasulye', 6, [['fasulye', 1.5, '1½ kase'], ['yogurt', 1, '1 kase'], ['tam', 1, '1 dilim']], 'Sadece ısıt. Listenin en az iş isteyeni ve en uzun tutanlarından.'],
  ['Menemen', 10, [['menemen', 1.5, '3 yumurtalı'], ['tam', 2, '2 dilim'], ['suzme', 0.5, 'yarım kase']], 'Domates ve biberi iftardan sonra doğra, sabaha tava kalsın.'],
];
function pratikSahur(d) {
  return {
    h1: 'Pratik sahur: 10 dakikada hazır 6 tabak',
    baslik: 'Pratik sahur menüsü: 3-10 dakikada hazır, tok tutan 6 tabak',
    aciklama: 'Uykulu kalkıp uğraşmak istemeyenlere 6 pratik sahur. Hazırlama süresi, porsiyonu, kalorisi ve yaklaşık kaça kadar tok tuttuğu yanında.',
    cevap: 'En hızlısı 3 dakika: süzme yoğurt, muz ve ceviz. Asıl işi iftardan sonra yaparsan (yumurtayı haşla, domatesi doğra, çorbayı ayır) sahurda sadece sofraya oturursun.',
    govde: `<h2>Süresine göre tabaklar</h2><div class="rh-kartlar">${PRATIK.map(([a, s, k, n]) => tabakKart(d, `${a}<small>${s} dakika</small>`, k, n, true)).join('')}</div>
      <h2>İftardan sonra 5 dakikalık hazırlık</h2><ul class="sebep"><li>4-6 yumurtayı bir kerede haşla, kabuğuyla dolapta dursun.</li><li>İftar çorbasından iki kase ayır, kapaklı kaba koy.</li><li>Ekmeği dilimleyip dondur; tostta iki dakikada açılır.</li><li>Suyu masaya şimdiden koy. Sahurda aranan ilk şey o oluyor.</li></ul>`,
    sss: [
      ['Sahura ne yapabilirim, çok vaktim yok?', 'Süzme yoğurt, bir muz ve bir avuç ceviz 3 dakikada hazır. Biraz daha doyurucusu için iki haşlanmış yumurta, peynir ve iki dilim tam buğday ekmeği.'],
      ['Sahura kalkmadan oruç tutulur mu, yatmadan yesem?', 'Gece yatmadan yediğin öğün sabaha kadar büyük ölçüde biter, açlık daha erken başlar. Kalkabiliyorsan 3 dakikalık bir tabak bile fark eder.'],
      ['Tost sahurda tok tutar mı?', 'Kaşarlı tost yumurta ve yoğurda göre daha çabuk biter, peyniri tuzluysa susatır da. Yarım tost ve bir kase yoğurt daha iyi bir ikili.'],
    ],
  };
}

// ---------- Susatmayan sahur ----------
const TAKAS = [
  ['Zeytin, turşu', 'Domates, salatalık', 'Zeytin ve turşu tuzlu suda bekler. Domates ve salatalığın neredeyse tamamı su.'],
  ['Sucuk, pastırma, salam', 'Haşlanmış ya da sahanda yumurta', 'Şarküteri tuzla saklanır. Yumurtanın tuzunu sen belirlersin.'],
  ['Eski kaşar, tulum, tuzlu beyaz peynir', 'Lor ya da suda bekletilmiş beyaz peynir', 'Beyaz peyniri dilimleyip birkaç saat suda beklet, suyunu bir kez değiştir.'],
  ['Hazır çorba, bulyon', 'Evde yapılmış mercimek ya da yayla çorbası', 'Paket çorbanın tuzu yüksektir; evde yarısını koyarsın.'],
  ['Reçel, bal, tatlı', 'Elma, portakal, muz', 'Şekerli yiyecek hem susatır hem çabuk acıktırır. Meyve yanında su da taşır.'],
  ['Demli çay, kahve', 'Su, ayran, açık çay', 'Ayranı tuzsuz ya da az tuzlu yap.'],
  ['Poğaça, börek, simit', 'Tam buğday ekmeği', 'Hamur işinin tuzu ve yağı fark edilmez ama vardır.'],
];
function susatmayan(d) {
  return {
    h1: 'Sahurda susatmayan yiyecekler',
    baslik: 'Sahurda susatmayan yiyecekler: ne ye, yerine ne koy? (7 takas)',
    aciklama: 'Oruçta susuzluğu artıran sahurluklar ve yerine koyabileceklerin. Zeytin, sucuk, kaşar, hazır çorba, reçel ve çay için tek tek takas, iki hazır tabakla birlikte.',
    cevap: 'Susatan şey çoğunlukla tuz ve şeker. Yoğurt, yumurta, lor, tuzunu senin koyduğun ev çorbası, domates, salatalık, elma ve portakal susatmayan tarafta. Zeytin, turşu, sucuk, pastırma, eski kaşar, hazır çorba ve reçel susatan tarafta.',
    govde: `<h2>Masadan kaldır, yerine koy</h2><div class="rh-takas">${TAKAS.map(([a, b, n]) => `<div><p><s>${a}</s><b>${b}</b></p><small>${n}</small></div>`).join('')}</div>
      <h2>Susatmayan ve tok tutan iki tabak</h2><div class="rh-kartlar">${tabakKart(d, 'Ocaksız', [['suzme', 1.5, '1½ kase'], ['elma', 1, '1 adet'], ['ceviz', 0.5, 'yarım avuç'], ['tam', 1, '1 dilim']], '', true)}${tabakKart(d, 'Sıcak', [['mercimek', 1.5, '1½ kase'], ['yumurta', 2, '2 adet'], ['tam', 2, '2 dilim'], ['coban', 0.5, '1 yumruk']], 'Çorbayı ve salatayı az tuzlu yap.', true)}</div>
      <h2>Suyu ne zaman içmeli?</h2><p>Sahurda arka arkaya içilen su gün boyu depoda kalmaz, bir kısmı kısa sürede atılır. İftardan sahura kadar her saat bir bardak içmek daha çok işe yarar. İftar sofrasında bir iki bardak, akşam boyunca saat başı bir bardak, sahurda da bir iki bardak iyi bir düzen.</p>
      <p>Dünya Sağlık Örgütü yetişkinler için <a href="https://www.who.int/news-room/fact-sheets/detail/sodium-reduction" rel="noopener">günde 5 gramın altında tuz</a> öneriyor; bu, bir çay kaşığından az. PlateRank tuzu ölçmüyor, bu yüzden yukarıdaki ayrımı yemeğin yapılışına göre yaptık.</p>`,
    sss: [
      ['Sahurda ne yersek susamayız?', 'Tamamen susamamak mümkün değil ama az tuzlu bir tabak fark yaratır: yoğurt, yumurta, lor, tam buğday ekmeği, domates, salatalık ve bir meyve.'],
      ['Sahurda çay içmek susatır mı?', 'Çay ve kahvedeki kafein bazı kişilerde idrarı artırır. Alışkınsan bir bardak açık çay sorun olmaz; suyun yerine geçmesin.'],
      ['Peynir susatır mı?', 'Tuzuna bağlı. Eski kaşar ve tulum tuzludur, lor çok az tuzludur. Beyaz peyniri suda bekletmek tuzunun bir kısmını alır.'],
    ],
  };
}

// ---------- Tatlılar ----------
const TATLILAR = ['20b119ee', 'f3edec36', '3e35f8d9', '46628834', '2b1ce273', 'fa47a1c7', 'b9f369b2', '71b76697', '7d5c0004', 'f5ef5399', '12160123', '11232af2', '4508cdb7', 'd6db4767', '3b1ebf60', 'a5b09dc8'];
function tatlilar(d) {
  const l = TATLILAR.map((i) => d.id8.get(i)).filter(Boolean).sort((a, b) => a.kcal - b.kcal);
  const g = d.id8.get(F.gullac), b = d.id8.get(F.baklava), s = d.id8.get(F.sutlac), k = d.id8.get(F.kunefe);
  return {
    h1: 'Güllaç kaç kalori? Ramazan tatlıları karşılaştırması',
    baslik: `Güllaç kaç kalori? ${l.length} Ramazan tatlısı, kalori ve şekerine göre`,
    aciklama: `Bir dilim güllaç yaklaşık ${g.kcal} kalori, 2 dilim baklava ${b.kcal}. Sütlaç, künefe, şekerpare, tulumba ve diğer Ramazan tatlılarının kalorisi ve şekeri tek tabloda.`,
    cevap: `Bir dilim güllaç yaklaşık ${g.kcal} kalori ve ${g.seker} gram şeker. İki dilim baklava ${b.kcal}, bir kase sütlaç ${s.kcal}, bir porsiyon künefe ${k.kcal} kalori. İftar sonrası en hafif seçenekler sütlü tatlılar.`,
    govde: `<h2>En hafiften en ağıra</h2><table class="rh-tablo"><thead><tr><th>Tatlı</th><th>Kalori</th><th>Şeker</th><th>Protein</th></tr></thead><tbody>${l.map((y) => `<tr><td>${resim(y)}<a href="/yemek/${y.slug}">${esc(y.ad)}</a></td><td>${y.kcal}</td><td>${y.seker} g</td><td>${y.protein} g</td></tr>`).join('')}</tbody></table><p class="rh-kucuk">Değerler tipik bir porsiyon için yaklaşıktır; tarif ve porsiyon değiştikçe değişir.</p>
      <h2>Güllaç mı, baklava mı?</h2><p>Güllaç nişasta yaprağı ve sütten yapılır, yağı azdır. Baklavada ise yufkanın arası yağ ve fıstık, üstü şerbet. O yüzden bir dilim güllaç, iki dilim baklavadan ${b.kcal - g.kcal} kalori az. Şekerde fark tersine dönebiliyor: güllaçta ${g.seker}, baklavada ${b.seker} gram. Yani güllaç hafif ama şekersiz değil.</p>
      <h2>Tatlıyı sofrada tutmanın üç yolu</h2><ul class="sebep"><li><b>İftarın hemen ardından değil, bir iki saat sonra ye.</b> Doyduğunu anlamana vakit kalır, porsiyon kendiliğinden küçülür.</li><li><b>Haftada iki üç gün tatlı, diğer günler meyve.</b> Tatlı her gün olunca özelliği de kalmıyor.</li><li><b>Güllacı evde yap.</b> Şekerini üçte bir azaltınca tadı pek değişmez.</li></ul>`,
    sss: [
      ['Bir dilim güllaç kaç kalori?', `Yaklaşık ${g.kcal} kalori. Cevizi ve şekeri bol bir dilim daha fazla, ince bir dilim daha az olur.`],
      ['Ramazan’da en hafif tatlı hangisi?', `Bu tabloda en düşük kalorili olan ${kisaAd(l[0].ad).toLocaleLowerCase('tr')} (${l[0].kcal} kcal). Güllaç, sütlaç ve muhallebi de hafif tarafta.`],
      ['Sahurda tatlı yenir mi?', 'Yenir ama sahurda işine yaramaz: şeker çabuk biter, üstüne susatır. Tatlı yiyeceksen yeri iftar sonrası.'],
    ],
  };
}

// ---------- Kilo ----------
function kilo(d) {
  const agir = topla(d, [['mercimek', 1, '1 kase'], ['pide', 1, '1 adet'], ['pilav', 1, '1 porsiyon'], ['kunefe', 1, '1 porsiyon'], ['visne', 1, '1 bardak']]);
  const dengeli = topla(d, [['hurma', 0.5, '2 adet'], ['mercimek', 1.5, '1½ kase'], ['kofte', 1, '1 porsiyon'], ['bulgur', 1, '1 yumruk'], ['coban', 1, '2 yumruk'], ['ayran', 1, '1 bardak']]);
  const kart = (b, t) => `<div class="rh-kart"><h3>${b}</h3><div class="rh-fo">${t.y.map((x) => resim(x.y)).join('')}</div><ul>${t.y.map((x) => `<li>${link(x.y)}<span>${x.olcu}</span></li>`).join('')}</ul><p class="rh-say"><b>${sayi(t.kcal)} kcal</b> ${sayi(t.protein)} g protein · yaklaşık ${sureYaz(Math.round(t.dk / 30) * 30)} tutar</p></div>`;
  return {
    h1: 'Ramazan’da neden kilo alınır, nasıl alınmaz?',
    baslik: 'Ramazan’da kilo almamak: iki iftarın kalori karşılaştırması',
    aciklama: 'Bütün gün aç kalıp neden kilo alıyoruz? İki gerçek iftar sofrası yan yana: kalorisi, proteini ve kaç saat tok tuttuğu. Sahuru atlamadan, aç kalmadan uygulanacak 5 kural.',
    cevap: `Kiloyu oruç değil, iftardan sahura kadar olan birkaç saat belirler. Pideli, künefeli bir iftar yaklaşık ${onluk(agir.kcal)} kalori; çorbalı, köfteli, salatalı bir iftar ${onluk(dengeli.kcal)}. İkincisi ${sayi(dengeli.protein)} gram proteinle geliyor, birincisi ${sayi(agir.protein)}.`,
    govde: `<h2>İki iftar, yan yana</h2><div class="rh-kartlar">${kart('Kaçan iftar', agir)}${kart('Dengeli iftar', dengeli)}</div>
      <h2>Aç kalmadan 5 kural</h2><ul class="sebep"><li><b>Sahuru atlama.</b> Uzayan açlık iftarda fazla yemeyi kolaylaştırır.</li><li><b>Çorbadan sonra biraz bekle.</b> Ana yemeğe on dakika sonra geçince daha azıyla doyarsın.</li><li><b>Önce et ya da baklagil ve salata, sonra pilav ya da pide.</b> İkisi aynı öğünde olmasın.</li><li><b>Şerbet, meyve suyu ve gazlı içecek yerine su ve ayran.</b> Bir bardak vişne suyu ${d.id8.get(F.visne).kcal} kalori ve hiç tok tutmaz.</li><li><b>İftardan sonra yarım saat yürü.</b> Teravihe yürüyerek gitmek de sayılır.</li></ul>
      <p>Hızlı kilo verme peşindeysen Ramazan doğru zaman değil: uzun açlığın üstüne bir de çok az yemek baş dönmesi, halsizlik ve kas kaybı getirebilir. Yavaş ve düzenli gitmek hem daha kolay hem kalıcı.</p>`,
    sss: [
      ['Ramazan’da kilo verilir mi?', 'Verilebilir, ama oruç tek başına garanti değil. İftar ve sahurda yediklerinin toplamı günlük ihtiyacının biraz altında kalırsa yavaş yavaş verirsin.'],
      ['Sahura kalkmazsam daha çok kilo verir miyim?', 'Genelde tersi olur: açlık uzar, iftarda kontrol zorlaşır, gün içinde halsizlik artar.'],
      ['Oruçluyken spor yapılır mı?', 'Hafif yürüyüş iftara yakın yapılabilir. Yoğun antrenmanı iftardan bir iki saat sonraya bırak; susuz kalmamış olursun.'],
    ],
  };
}

// slug: [üretici, kart başlığı, kart alt yazısı, kart görseli]
const REHBER = {
  'iftar-menusu': [iftarMenusu, '29 günlük iftar menüsü', 'Bugün iftara ne pişirsem?', 'etli-guvec'],
  'sahur-menusu': [sahurMenusu, '7 günlük sahur menüsü', 'Hangi tabak kaça kadar tutar', 'cilbir-2-yumurta'],
  'pratik-sahur': [pratikSahur, 'Pratik sahur', '3-10 dakikada 6 tabak', 'yumurta-haslanmis-1-adet-orta-boy'],
  'susatmayan-sahur': [susatmayan, 'Susatmayan sahur', 'Ne kaldır, yerine ne koy', 'suzme-yogurt-1-kase'],
  'ramazan-tatlilari-kalori': [tatlilar, 'Ramazan tatlıları', 'Güllaç kaç kalori?', 'gullac-1-dilim'],
  'kilo-almamak': [kilo, 'Kilo almadan Ramazan', 'İki iftarın karşılaştırması', 'izgara-kofte'],
};

function rehberKartlari(haric) {
  return `<div class="rh-reh">${Object.entries(REHBER).filter(([s]) => s !== haric).map(([s, [, b, a, g]]) => `<a href="/ramazan/${s}"><img src="/img/yemek/k/${g}.webp" alt="" width="96" height="72" loading="lazy" decoding="async"><b>${b}</b><small>${a}</small></a>`).join('')}</div>`;
}
const REHBER_KART_CSS = `
.rh-reh{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.rh-reh a{display:block;background:var(--card);border-radius:16px;overflow:hidden;text-decoration:none;color:var(--ink);padding-bottom:11px}.rh-reh img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;background:var(--line);margin-bottom:9px}.rh-reh b,.rh-reh small{display:block;padding:0 12px;line-height:1.3}.rh-reh small{color:var(--muted);margin-top:2px}
`;
const CSS = REHBER_KART_CSS + `
.rh-ust{background:linear-gradient(172deg,#0C1D2E 0%,#173448 60%,#7A4A38 125%);color:#F6EBDD;border-radius:24px;padding:22px 20px 20px;margin:0 0 20px}
.rh-ust h1{margin:0 0 12px;text-wrap:balance}.rh-ust p{margin:0;font-size:17px}.rh-ust p+p{margin-top:16px}.rh-ust .btn{background:#F2B35E;color:#0C1D2E}
.rh-kartlar{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px}
.rh-kart{background:var(--card);border-radius:20px;padding:16px}.rh-kart h3{margin:0 0 10px;font-size:20px;display:flex;justify-content:space-between;align-items:baseline;gap:10px}.rh-kart h3 small{font:600 14px Figtree,sans-serif;color:var(--muted);white-space:nowrap}
.rh-fo{display:flex;gap:6px}.rh-fo img{flex:1;min-width:0;height:62px;object-fit:cover;border-radius:10px}
.rh-kart ul{list-style:none;padding:0;margin:10px 0}.rh-kart li{display:flex;justify-content:space-between;gap:10px;padding:5px 0}.rh-kart li span{color:var(--muted);font-size:15px;white-space:nowrap}.rh-kart p{margin:6px 0 0;font-size:15px}.rh-say{color:var(--muted)}.rh-say b{display:block;color:var(--ink);font-size:17px}
.rh-gun{display:grid;grid-template-columns:104px 1fr;gap:12px;padding:14px 0;border-bottom:1px solid var(--line);scroll-margin-top:12px}.rh-gun.bugun{background:#FFF3DC;border-radius:16px;padding:14px 12px;border-bottom:0}
.rh-no b{display:block;font:800 18px 'Bricolage Grotesque',sans-serif}.rh-no small,.rh-gun small{color:var(--muted);font-size:14px}.rh-no em{display:block;font-style:normal;font-weight:600;font-size:13px;color:#8A4A1E}
.rh-gun img{float:right;margin:0 0 4px 10px;border-radius:10px;object-fit:cover}.rh-gun p{margin:0 0 4px;line-height:1.45}
.rh-takas>div{padding:12px 0;border-bottom:1px solid var(--line)}.rh-takas p{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:12px;line-height:1.35}.rh-takas s{color:var(--muted)}.rh-takas small{display:block;color:var(--muted);margin-top:5px;font-size:15px}
.rh-tablo{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.rh-tablo th{text-align:right;font-size:14px;color:var(--muted);font-weight:600}.rh-tablo th:first-child{text-align:left}.rh-tablo td{padding:8px 0 8px 8px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}.rh-tablo td:first-child{text-align:left;padding-left:0;white-space:normal;line-height:1.3}.rh-tablo img{width:48px;height:36px;object-fit:cover;border-radius:8px;vertical-align:middle;margin-right:10px}.rh-kucuk{font-size:14px;color:var(--muted)}
.rh-son{background:#0C1D2E;color:#F6EBDD;border-radius:22px;padding:20px;margin:30px 0 8px}.rh-son h2{margin:0 0 6px}.rh-son p{margin:0 0 14px;color:#D9CBB9}.rh-son .btn{background:#F2B35E;color:#0C1D2E;margin:0 8px 8px 0}.rh-son .btn.iki{background:rgba(246,235,221,.14);color:#F6EBDD}
.rh-sss details{border-bottom:1px solid var(--line);padding:12px 0}.rh-sss summary{cursor:pointer;font-weight:600}.rh-sss p{margin:8px 0 0}
@media (max-width:480px){.rh-gun{grid-template-columns:88px 1fr}}
`;

function rehberSayfasi(slug, d0) {
  if (!Object.hasOwn(REHBER, slug)) return null;
  const d = { ...d0, id8: new Map(d0.yemekler.map((y) => [y.id.slice(0, 8), y])) };
  const r = REHBER[slug][0](d), url = `${SITE}/ramazan/${slug}`;
  const govde = `<nav class="yol"><a href="/">PlateRank</a> › <a href="/ramazan">Ramazan</a> › ${REHBER[slug][1]}</nav>
<div class="rh-ust"><h1>${r.h1}</h1><p>${r.cevap}</p>${r.ust || ''}</div>
${r.govde}
<div class="rh-son"><h2>Senin sahurun kaçta biter?</h2><p>Tabağını ve şehrini seç, kaçta acıkacağını gör. İstersen bütün Ramazan’ın sahuru ve iftarı boyuna, kilona göre kurulsun.</p><a class="btn" href="/ramazan">Tabağımı seç</a><a class="btn iki" href="/tok-plan?ramazan=1">Ramazan planımı kur</a></div>
<h2>Sık sorulanlar</h2><div class="rh-sss">${r.sss.map(([s, c]) => `<details><summary>${s}</summary><p>${c}</p></details>`).join('')}</div>
<h2>Ramazan rehberi</h2>${rehberKartlari(slug)}
<p class="not">Tokluk saatleri besin değerlerinden hesaplanan tahmindir, İstanbul’da Ramazan’ın ilk günü ve imsaktan 40 dakika önce yenen sahur için yazıldı. <a href="/yontem">Yöntem</a>. Diyabet, böbrek, kalp ya da tansiyon hastalığın varsa, düzenli ilaç kullanıyorsan, hamileysen ya da emziriyorsan oruç kararını doktorunla ver.</p>
${r.js ? `<script src="/vakit.js"></script><script>${r.js}</script>` : ''}`;
  return sayfa({
    baslik: r.baslik, aciklama: r.aciklama, kanonik: url, govde, ekCss: CSS, ogGorsel: '/og-ramazan.png',
    jsonld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [['PlateRank', `${SITE}/`], ['Ramazan', `${SITE}/ramazan`], [REHBER[slug][1], url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
      { '@type': 'Article', headline: r.h1, description: r.aciklama, inLanguage: 'tr-TR', datePublished: REHBER_GUNCELLEME, dateModified: REHBER_GUNCELLEME, mainEntityOfPage: url, image: `${SITE}/og-ramazan.png`, author: { '@type': 'Organization', name: 'PlateRank', url: `${SITE}/` }, publisher: { '@type': 'Organization', name: 'PlateRank', url: `${SITE}/` } },
      { '@type': 'FAQPage', mainEntity: r.sss.map(([s, c]) => ({ '@type': 'Question', name: s, acceptedAnswer: { '@type': 'Answer', text: c } })) },
      ...(r.sema ? [r.sema] : []),
    ] },
  });
}

module.exports = { rehberSayfasi, rehberKartlari, REHBER_KART_CSS, REHBER_SLUGLAR: Object.keys(REHBER), REHBER_GUNCELLEME };
