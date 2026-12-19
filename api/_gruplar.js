// "Genelde ne yersin" sorusunun genel gida gruplari ve her yemegin hangi gruplara girdigi.
// Iki dilde ayni gruplar kullanilir (metinler tokplan.js'te). Siniflama veritabanindaki Turkce ada, ture ve alerjenlere
// bakar; Ingilizce planda ad cevrilmeden once hesaplanir (api/plan.js yemekleriCek -> y.grup).

const GRUP_KAHVALTI = ['yumurta', 'peynir', 'ekmek', 'yogurt', 'sut', 'yulaf', 'meyve', 'kuruyemis', 'et', 'hamur'];
const GRUP_ANA = ['tavuk', 'et', 'balik', 'baklagil', 'yumurta', 'pilav', 'makarna', 'patates', 'ekmek', 'salata', 'sebze', 'corba', 'yogurt', 'peynir'];
// Tabagin protein kaynagi olabilecek gruplar: kullanici bunlardan sectiyse ana yemek once bunlara bakar
const GRUP_PROTEIN = new Set(['tavuk', 'et', 'balik', 'baklagil', 'yumurta']);

const BALIK = /balı[kğ]|somon|levrek|hamsi|karides|ton |uskumru|unagi|midye|sushi|sashimi|chirashi|kaisen|poke|ceviche|aguachile|lobster|crab|clam|vongole|fish and chips|insalata di mare|unagi|sayadieh/i;
const TAVUK = /tavu[kğ]|hindi(?!stan)|chicken(?! fried steak)|pollo|piliç|buffalo wings|karaage|yakitori|tikka masala|butter chicken/i;
const BAKLAGIL = /fasulye|nohut|mercimek|barbunya|falafel|humus|bakla|börülce|\bchili\b|dal makhani|chana|rajma|ezogelin|edamame|ful medames|pasta e (ceci|fagioli)|mujadara|bezelye|piyaz|baklagil/i;
const KURAL = {
  yumurta: /yumurta|omlet|menemen|çılbır|frittata|shakshuka|quiche|eggs?\b|huevos/i,
  peynir: /peynir|kaşar|\blor\b|hellim|feta|mozzarella|caprese|cheese|pizza|quesadilla|cottage|parmesan|tost\b|grilled cheese|lazanya|paneer/i,
  yogurt: /yoğurt|cacık|ayran|kefir|quark|skyr|tzatziki|raita|haydari|çılbır|iskender|parfe/i,
  sut: /(^|[^a-zçğıöşü])süt(lü|ü)?(?![a-zçğıöşü])|latte|kefir|cream of wheat/i,
  yulaf: /yulaf|oats|granola|gevre[kğ]|müsli|cream of wheat/i,
  pilav: /pilav|pirinç|risotto|bulgur|kinoa|firik|biryani|jambalaya|kabsa|mansaf|burrito bowl|fried rice|\bdon\b|gyudon|katsudon|oyakodon/i,
  makarna: /makarna|spag|pasta\b|penne|lazanya|erişte|mantı|noodle|ramen|\budon|\bsoba|ravioli|carbonara|gnocchi|mac and|alfredo|ziti|cacio|mein|pad thai|tortellini|şehriye/i,
  ekmek: /ekme[kğ]|tost|toast|sandviç|dürüm|wrap|burger|pide|lahmacun|simit|bagel|pita|\bsub\b|taco|burrito|quesadilla|pizza|muffin|bruschetta|focaccia/i,
  hamur: /simit|poğaça|böre[kğ]|açma|gözleme|kruvasan|cornetto|muffin|çörek|pancake|pankek|waffle|bagel|french toast|biscuit|banana bread/i,
  patates: /patates|hash brown|kumpir|gnocchi|fish and chips/i,
  sebze: /ıspana[kğ]|karnıyarık|musakka|patlıcan|kabak(?! çekirdeği)|türlü|pazı|şakşuka|imam bayıldı|sarma|parmigiana|dolma|taze fasulye|sebze|pırasa|karnabahar|brokoli|enginar|bamya|semizotu|lahana|caponata|buddha|ribollita|minestrone/i,
  meyve: /elma|\bmuz|portakal|mandalina|karpuz|kavun|çilek|üzüm|armut|kiraz|şeftali|kayısı|hurma|incir|erik|\bnar\b|kivi|ananas|yaban mersini|meyve|smoothie|greyfurt/i,
  kuruyemis: /ceviz|badem|fındık|fıstı[kğ]|kaju|kuruyemiş|trail mix|granola/i,
  hamet: /sucuk|pastırma|sosis|jambon|bacon|salam|steak|corned beef/i,
};

function gruplar(y) {
  const ad = String(y.ad || '').replace(/İ/g, 'i'), al = y.alerjenler || [], g = new Set();
  const balik = al.includes('balik') && BALIK.test(ad), tavuk = al.includes('et') && TAVUK.test(ad), baklagil = BAKLAGIL.test(ad) && !/taze fasulye/i.test(ad);
  if (balik) g.add('balik');
  if (tavuk) g.add('tavuk');
  if (baklagil) g.add('baklagil');
  // Kuru fasulye, nohut gibi etli de pisebilen yemekler baklagil sayilir; adinda "etli" gecen ikisine birden girer
  if (al.includes('et') && !tavuk && !balik && (!baklagil || /etli|kıyma|chili/i.test(ad)) && y.tur !== 'corba') g.add('et');
  for (const k of Object.keys(KURAL)) if (k !== 'hamet' && KURAL[k].test(ad)) g.add(k);
  if (KURAL.hamet.test(ad) && al.includes('et')) g.add('et');
  if (/ekmeksiz/i.test(ad)) g.delete('ekmek');
  if (balik) g.delete('sebze'); // midye dolma
  if (y.tur === 'salata') g.add('salata');
  if (y.tur === 'corba') g.add('corba');
  // Alerjen kaydi adla celisirse kayit gecer: soya sutu "sut", peynirsiz tost "peynir" sayilmaz
  if (!al.includes('sut')) for (const k of ['peynir', 'yogurt', 'sut']) g.delete(k);
  if (!al.includes('yumurta')) g.delete('yumurta');
  return [...g];
}

// 0-1: yemegin gruplarinin ne kadari kullanicinin sectikleri arasinda. Grubu belirsiz yemek notr (null).
function begeni(y, secili) {
  const g = y.grup || gruplar(y);
  if (!g.length) return null;
  return g.filter((x) => secili.has(x)).length / g.length;
}

// Kullanicinin kahvaltisi: en fazla 3 sey sectiyse hepsi ayni tabakta sayilir, tipik porsiyonuyla (tokluk karsilastirmasi icin).
const TIPIK_PORSIYON = {
  yumurta: ['97c15c90', 2], peynir: ['928175a1', 1], ekmek: ['c2e5b400', 2], yogurt: ['d196aa5b', 1], sut: ['7b6606d3', 1],
  yulaf: ['65d78109', 1], meyve: ['3d852c90', 1], kuruyemis: ['2737849d', 0.5], et: ['c0e75bad', 1], hamur: ['9b839359', 1],
}; // listede olmayan kalem (Turkce planda sosis) varsa karsilastirma yapilmaz

module.exports = { GRUP_KAHVALTI, GRUP_ANA, GRUP_PROTEIN, TIPIK_PORSIYON, gruplar, begeni };
