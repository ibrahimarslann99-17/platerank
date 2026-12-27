// Türkçe Tok Plan (/tok-plan): İngilizce plan sayfasının (_tokplan_sayfa.js) ve istemcisinin (/tokplan.js)
// Türkçesi. Ayrı kod yazılmaz; İngilizce kaynak bu tabloyla çevrilir. İngilizce tarafta yeni bir metin
// eklenirse buraya da satır eklenir, eklenmezse Türkçe sayfada İngilizce kalır.

const fs = require('fs');
const path = require('path');
const { tokPlanSayfasi } = require('./_tokplan_sayfa.js');
const { ramazanAcikMi } = require('./_vakit.js');

function uygula(s, tablo, ad) {
  const eksik = [];
  for (const [a, b] of tablo) {
    if (!s.includes(a)) { eksik.push(a.slice(0, 60)); continue; }
    s = s.split(a).join(b);
  }
  if (eksik.length) console.warn('tok-plan tr (' + ad + '): bulunamayan parçalar', eksik);
  uygula.eksik = (uygula.eksik || []).concat(eksik);
  return s;
}

// ---------- istemci (/tokplan.js → /tok-plan.js) ----------
const JS = [
  ["var D = { dil: 'en',", "var D = { dil: 'tr',"],
  ["var g = { dil: 'en',", "var g = { dil: 'tr',"],
  ["'/en/plan?id='", "'/tok-plan?id='"],
  ["function saat12(s) { if (!s) return ''; var h = Number(s.slice(0, 2)), m = s.slice(3); var ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m === '00' ? '' : ':' + m) + ' ' + ap; }",
    "function saat12(s) { return s || ''; }"],
  ["toLocaleString('en-US')", "toLocaleString('tr-TR')"],
  ['aria-label="Units"', 'aria-label="Birim"'],
  ['href="/en/privacy"', 'href="/gizlilik"'],
  ['href="/en"', 'href="/"'],
  // anket
  ["soru: \"What's your goal?\"", "soru: 'Hedefin ne?'"],
  ["'Lose weight', 'A steady deficit with high protein'", "'Kilo vermek', 'Yüksek proteinle istikrarlı bir açık'"],
  ["'Eat healthier', 'Same weight, better meals'", "'Daha sağlıklı beslenmek', 'Aynı kilo, daha iyi öğünler'"],
  ["'Build muscle', 'A small surplus with more protein'", "'Kas yapmak', 'Daha çok proteinle küçük bir fazla'"],
  ["'I\\u2019m on a weight-loss shot', 'Ozempic, Wegovy, Mounjaro: small meals, protein first'", "'Zayıflama iğnesi kullanıyorum', 'Ozempic, Wegovy, Mounjaro: küçük öğün, önce protein'"],
  ["'Another condition or medication', 'Besides the shot: for example diabetes, kidney or heart disease'", "'Başka bir hastalık ya da ilaç', 'İğne dışında: örneğin diyabet, böbrek ya da kalp hastalığı'"],
  ["'Small meals every 3 to 4 hours, protein first'", "'3-4 saatte bir küçük öğün, önce protein'"],
  ["'<li><b>Eat the protein first.</b> Appetite runs out fast on the shot; the protein on the plate is what protects your muscle.</li>'", "'<li><b>Önce proteini ye.</b> İğnede iştah çabuk biter; tabaktaki protein kasını koruyan şey.</li>'"],
  ["'<li><b>Keep meals small and not greasy.</b> Big or fatty meals make nausea worse. That\\u2019s why your day has 5 small meals.</li>'", "'<li><b>Öğünler küçük ve yağsız olsun.</b> Büyük ya da yağlı tabak bulantıyı artırır. Günün bu yüzden 5 küçük öğün.</li>'"],
  ["'<li><b>Don\\u2019t go too low.</b> Under about 1,200 kcal (women) or 1,800 kcal (men) a day, vitamin and mineral gaps get likely. Even with no appetite, try to reach your targets.</li>'", "'<li><b>Çok düşme.</b> Günde kadında 1.200, erkekte 1.800 kalorinin altında vitamin ve mineral eksikliği olasılığı artar. İştahın olmasa da hedeflerine yaklaşmaya çalış.</li>'"],
  ["'<li><b>Drink through the day</b> and add fiber slowly; constipation is common.</li>'", "'<li><b>Gün boyu su iç</b>, lifi yavaş yavaş artır; kabızlık sık görülür.</li>'"],
  ["'<li><b>Lift something 3 times a week.</b> Protein alone doesn\\u2019t keep muscle; strength training does the rest.</li>'", "'<li><b>Haftada 3 gün ağırlık çalış.</b> Kası protein tek başına korumaz; gerisini kuvvet antrenmanı yapar.</li>'"],
  ["'</ul><p class=\"tp-not\" style=\"text-align:left\">If the doctor who prescribed your shot gave you different targets, follow theirs.</p>'", "'</ul><p class=\"tp-not\" style=\"text-align:left\">İğneni yazan doktor sana farklı hedef verdiyse onunkini uygula.</p>'"],
  ["'<p class=\"tp-acik\">Small meals, protein first. Stop when you\\u2019re full, but try not to skip a meal.</p>'", "'<p class=\"tp-acik\">Küçük öğün, önce protein. Doyunca bırak ama öğün atlamamaya çalış.</p>'"],
  ["soru: 'Your sex', acik: 'Used for your calorie estimate.'", "soru: 'Cinsiyetin', acik: 'Kalori tahmininde kullanılır.'"],
  ["'kadin', 'Female'", "'kadin', 'Kadın'"],
  ["'erkek', 'Male'", "'erkek', 'Erkek'"],
  ["soru: 'How old are you?'", "soru: 'Kaç yaşındasın?'"],
  ['<span>years</span>', '<span>yaş</span>'],
  ["'Enter your age in years.'", "'Yaşını yaz.'"],
  ["soru: 'Does any of this apply to you?', acik: \"We'll check this before building anything. Your answer isn't stored.\"", "soru: 'Bunlardan biri sende var mı?', acik: 'Plan kurmadan önce bunu kontrol ediyoruz. Cevabın saklanmaz.'"],
  ["'Pregnant or breastfeeding'", "'Hamilelik ya da emzirme'"],
  ["'A chronic condition or regular medication', 'For example diabetes, kidney or heart disease'", "'Kronik bir hastalık ya da düzenli ilaç', 'Örneğin diyabet, böbrek ya da kalp hastalığı'"],
  ["'An eating disorder, now or in the past'", "'Şimdi ya da geçmişte bir yeme bozukluğu'"],
  ["'None of these'", "'Hiçbiri'"],
  ["soru: 'How tall are you?'", "soru: 'Boyun kaç?'"],
  ["'Enter a height between 4 ft and 7 ft 6 in (120 to 230 cm).'", "'120 ile 230 cm arasında bir boy yaz.'"],
  ["soru: 'How much do you weigh?'", "soru: 'Kaç kilosun?'"],
  ["'Enter a weight between 66 and 660 lb (30 to 300 kg).'", "'30 ile 300 kg arasında bir kilo yaz.'"],
  ["soru: 'How active is a normal week?'", "soru: 'Normal bir haftan ne kadar hareketli?'"],
  ["'Mostly sitting', 'Desk job, little exercise'", "'Çoğunlukla oturarak', 'Masa başı iş, az spor'"],
  ["'Lightly active', 'Walks, exercise 1 to 3 days'", "'Hafif hareketli', 'Yürüyüş, haftada 1-3 gün spor'"],
  ["'Active', 'Exercise 3 to 5 days'", "'Hareketli', 'Haftada 3-5 gün spor'"],
  ["'Very active', 'Hard training or a physical job'", "'Çok hareketli', 'Ağır antrenman ya da bedensel iş'"],
  ["soru: 'When do you usually wake up and go to bed?', acik: 'Meal times are built around this.'", "soru: 'Genelde kaçta kalkıp kaçta yatıyorsun?', acik: 'Öğün saatleri buna göre kurulur.'"],
  ['<span>Wake</span>', '<span>Kalkış</span>'],
  ['<span>Bed</span>', '<span>Yatış</span>'],
  ["'Enter both times.'", "'İki saati de yaz.'"],
  ["soru: 'Any diet or allergies?'", "soru: 'Diyetin ya da alerjin var mı?'"],
  ["['gluten', 'Gluten'], ['sut', 'Dairy'], ['yumurta', 'Eggs'], ['balik', 'Fish and seafood'], ['kuruyemis', 'Nuts'], ['soya', 'Soy'], ['baklagil', 'Beans and lentils']",
    "['gluten', 'Gluten'], ['sut', 'Süt ürünleri'], ['yumurta', 'Yumurta'], ['balik', 'Balık ve deniz ürünleri'], ['kuruyemis', 'Kuruyemiş'], ['soya', 'Soya'], ['baklagil', 'Baklagiller']"],
  ["[['yok', 'No restriction'], ['vejetaryen', 'Vegetarian'], ['vegan', 'Vegan']]", "[['yok', 'Kısıtlama yok'], ['vejetaryen', 'Vejetaryen'], ['vegan', 'Vegan']]"],
  ['<p class="tp-acik">Leave out</p>', '<p class="tp-acik">Çıkarılacaklar</p>'],
  ["soru: 'What do you usually eat?'", "soru: 'Genelde ne yersin?'"],
  ["acik: 'Tap everything you eat often, as many as you like. Your plan leans on these.'", "acik: 'Sık yediğin her şeye dokun, istediğin kadar seç. Planın ağırlıkla bunlardan kurulur.'"],
  ["ogunKahvalti: 'At breakfast'", "ogunKahvalti: 'Kahvaltıda'"],
  ["ogunAna: 'At lunch and dinner'", "ogunAna: 'Öğle ve akşam'"],
  ["atla: 'I skip breakfast'", "atla: 'Kahvaltı yapmam'"],
  ["bos: 'Not sure? Leave it empty and we will pick for you.'", "bos: 'Emin değilsen boş bırak, biz seçeriz.'"],
  ["soru: 'Where should we send your plan?'", "soru: 'Planını nereye gönderelim?'"],
  ['placeholder="you@example.com"', 'placeholder="sen@ornek.com"'],
  ['<span>I agree that PlateRank uses my answers, including height and weight, to build my plan. <a href="/gizlilik" target="_blank">Privacy policy</a></span>', '<span>PlateRank’in planımı kurmak için boy ve kilo dahil cevaplarımı kullanmasını kabul ediyorum. <a href="/gizlilik" target="_blank">Gizlilik politikası</a></span>'],
  ["'Enter a valid email.'", "'Geçerli bir e-posta yaz.'"],
  ["'Tick the box to continue.'", "'Devam etmek için kutuyu işaretle.'"],
  ["(adim ? '‹ Back' : '‹ Home')", "(adim ? '‹ Geri' : '‹ Başa dön')"],
  ["<span>Step ' + (adim + 1) + ' of ' + ADIMLAR.length + '</span>", "<span>Adım ' + (adim + 1) + ' / ' + ADIMLAR.length + '</span>"],
  ["(a.son ? 'See my targets' : 'Continue')", "(a.son ? 'Hedeflerimi gör' : 'Devam')"],
  // engeller
  ["yas: ['This plan is for adults', \"Growing bodies need more than a calorie target can capture. A doctor or school nurse can help you plan meals that fit you.\"]",
    "yas: ['Bu plan yetişkinler için', 'Büyüyen bir vücudun ihtiyacı bir kalori hedefine sığmaz. Sana uygun öğünleri bir doktor ya da okul hemşiresi planlayabilir.']"],
  ["doktor: ['Talk to your doctor first', \"With what you selected, a generic calorie and protein target could do more harm than good. A doctor or registered dietitian can set targets that fit your situation.\"]",
    "doktor: ['Önce doktoruna danış', 'Seçtiğin durumda genel bir kalori ve protein hedefi faydadan çok zarar verebilir. Durumuna uygun hedefi bir doktor ya da diyetisyen belirlemeli.']"],
  ["zayif: ['Weight loss isn\\u2019t a good fit right now', 'Your weight is already below the healthy range for your height. Try \"Eat healthier\" instead, or talk to a doctor.']",
    "zayif: ['Şu an kilo vermek sana uygun değil', 'Kilon boyuna göre sağlıklı aralığın zaten altında. Bunun yerine “Daha sağlıklı beslenmek”i seç ya da bir doktora danış.']"],
  ['Browse foods by fullness</a>', 'Yemekleri tokluğa göre incele</a>'],
  // gönderim ve sonuç
  ["btn.textContent = 'Building your plan…';", "btn.textContent = 'Planın hazırlanıyor…';"],
  ['"Something went wrong. Try again in a moment."', "'Bir şeyler ters gitti. Birazdan tekrar dene.'"],
  ['"Couldn\'t reach the server. Check your connection and try again."', "'Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.'"],
  ["var OGUN = { kahvalti: 'Breakfast', ogle: 'Lunch', aksam: 'Dinner', ara: 'Snack', ara1: 'Snack', ara2: 'Snack' };", "var OGUN = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün', ara1: 'Ara öğün', ara2: 'Ara öğün' };"],
  ["var TIPIK_AD = { tost_recel: 'toast and jam', gevrek: 'cereal', yumurta_tost: 'eggs and toast', bagel: 'bagel', hamur: 'pastry', yulaf: 'oatmeal', kahve: 'coffee', simit: 'simit', serpme: 'breakfast spread' };",
    "var TIPIK_AD = { tost_recel: 'ekmek-reçel', gevrek: 'gevrek', yumurta_tost: 'yumurta-ekmek', bagel: 'bagel', hamur: 'poğaça', yulaf: 'yulaf', kahve: 'kahve', simit: 'simit', serpme: 'serpme kahvaltı' };"],
  ['<span>Your usual morning</span>', '<span>Her zamanki sabahın</span>'],
  ['<span>Your plan</span>', '<span>Planın</span>'],
  ['</span> full &nbsp; <span', '</span> tok &nbsp; <span'],
  ['</span> hungry</p>', '</span> aç</p>'],
  ["return 'Your plan is ready';", "return 'Planın hazır';"],
  ["return 'Skipping breakfast leaves a long gap. This one carries you to ' + ogle + '.';", "return 'Kahvaltıyı atlamak uzun bir boşluk bırakıyor. Bu kahvaltı seni ' + ogle + ' saatine kadar taşır.';"],
  ["return 'Your breakfast already holds up well. Here\\u2019s the rest of your day.';", "return 'Kahvaltın zaten iyi dayanıyor. Günün geri kalanı burada.';"],
  ["return 'Your ' + (TIPIK_AD[k.tipik] || 'breakfast') + ' runs out around ' + bitis + '. Ours lasts until ' + ogle + '.';", "return 'Senin ' + (TIPIK_AD[k.tipik] || 'kahvaltın') + ' ' + bitis + ' civarı bitiyor. Bizimki seni ' + ogle + ' saatine kadar götürüyor.';"],
  ["(OGUN[o.ogun] || 'Meal') + ' · Chosen dish<small>'", "(OGUN[o.ogun] || 'Öğün') + ' · Seçilen yemek<small>'"],
  ['>Your daily targets</p>', '>Günlük hedeflerin</p>'],
  ['<span>kcal a day</span>', '<span>kcal / gün</span>'],
  ['<span>meals</span>', '<span>öğün</span>'],
  ["'<p class=\"tp-acik\">Fat ' + s.gunluk.yag + ' g · Carbs ' + s.gunluk.karbonhidrat + ' g · Fiber ' + s.gunluk.lif + ' g</p>'", "'<p class=\"tp-acik\">Yağ ' + s.gunluk.yag + ' g · Karbonhidrat ' + s.gunluk.karbonhidrat + ' g · Lif ' + s.gunluk.lif + ' g</p>'"],
  ['<div class="ust">7-day plan, meal by meal</div>', '<div class="ust">7 günlük plan, öğün öğün</div>'],
  ['>Unlock my plan · <span data-fiyat="ay">$5</span>/month</button>', '>Planımı aç · aylık <span data-fiyat="ay">5 $</span></button>'],
  ['>Yearly · <span data-fiyat="yil">$30</span> <small>(<span data-fiyat="yil12">$2.50</span>/month)</small></button>', '>Yıllık · <span data-fiyat="yil">30 $</span> <small>(aylık <span data-fiyat="yil12">2,5 $</span>)</small></button>'],
  ['>Cancel anytime · Refund within 14 days · Secure checkout by Polar</p>', '>İstediğin zaman iptal · 14 gün içinde iade · Güvenli ödeme: Polar</p>'],
  ["t.textContent = 'Opening checkout…';", "t.textContent = 'Ödeme açılıyor…';"],
  ["'Checkout opens soon. Your targets are saved to this link.' : 'Couldn\\u2019t open checkout. Try again.'", "'Ödeme yakında açılıyor. Hedeflerin bu bağlantıda kayıtlı.' : 'Ödeme açılamadı. Tekrar dene.'"],
  ["$('.tp-hata', sonuc).textContent = 'Couldn\\u2019t reach the server. Try again.';", "$('.tp-hata', sonuc).textContent = 'Sunucuya ulaşılamadı. Tekrar dene.';"],
  // plan görünümü
  ["return p.kat + (p.kat === 1 ? ' egg' : ' eggs');", "return p.kat + ' yumurta';"],
  ["return p.porsiyon || '1 serving';", "return p.porsiyon || '1 porsiyon';"],
  ["return p.porsiyon ? k + ' × ' + p.porsiyon : k + ' servings';", "return p.porsiyon ? k + ' × ' + p.porsiyon : k + ' porsiyon';"],
  [">Day ' + (i + 1) + '</button>'", ">' + (i + 1) + '. gün</button>'"],
  [">Swap (' + ", ">Değiştir (' + "],
  ["'<div class=\"tp-kutu\"><p class=\"tp-acik\" style=\"margin:0\">Week ' + ((P.hafta || 0) + 1) + ' · ' + P.gunluk.kcal.toLocaleString('tr-TR') + ' kcal · ' + P.gunluk.protein + ' g protein a day</p>'",
    "'<div class=\"tp-kutu\"><p class=\"tp-acik\" style=\"margin:0\">' + ((P.hafta || 0) + 1) + '. hafta · günde ' + P.gunluk.kcal.toLocaleString('tr-TR') + ' kcal · ' + P.gunluk.protein + ' g protein</p>'"],
  ['>Your Stay Full Plan</h2>', '>Tok Planın</h2>'],
  ['<span>Day total</span>', '<span>Gün toplamı</span>'],
  ['data-basla>Change my answers and rebuild</button>', 'data-basla>Cevaplarımı değiştir, planı yeniden kur</button>'],
  ['>Bookmark this page to come back to your plan. A new week is built every 7 days.</p>', '>Planına dönmek için bu sayfayı yer imlerine ekle. Her 7 günde bir yeni hafta kurulur.</p>'],
  ['<p>Loading your plan…</p>', '<p>Planın yükleniyor…</p>'],
  ['<p>Couldn\\u2019t load your plan. Refresh to try again.</p>', '<p>Planın yüklenemedi. Sayfayı yenileyip tekrar dene.</p>'],
  // plan içi tarif, bir pişir iki ye, alışveriş listesi (tokplan.js içindeki M tablosu)
  ["tabListe: 'Shopping list'", "tabListe: 'Alışveriş'"],
  ["tarifAc: 'How to make it'", "tarifAc: 'Nasıl yapılır'"],
  ["tarifKapat: 'Hide recipe'", "tarifKapat: 'Tarifi gizle'"],
  ["tarifSure: 'min'", "tarifSure: 'dk'"],
  ["tarifOlcu: 'Makes'", "tarifOlcu: 'Tarif'"],
  ["neLazim: 'What you need'", "neLazim: 'Ne lazım'"],
  ["nasil: 'Steps'", "nasil: 'Nasıl yapılır'"],
  ["artanEtiket: 'Leftovers from last night'", "artanEtiket: 'Dün akşamdan kalan'"],
  ["ciftEtiket: 'Cook double: lunch tomorrow is the same dish'", "ciftEtiket: 'İki öğünlük pişir: yarın öğlen de bu var'"],
  ["artanAyar: 'Cook once, eat twice'", "artanAyar: 'Bir pişir, iki ye'"],
  ["artanAcik: 'On'", "artanAcik: 'Açık'"],
  ["artanKapali: 'Off'", "artanKapali: 'Kapalı'"],
  ["artanNot: 'A dinner you cook comes back as lunch the next day when it fits your targets.'", "artanNot: 'Pişirdiğin akşam yemeği, hedeflerine uyuyorsa ertesi gün öğlene de gelir.'"],
  ["listeBaslik: 'Your shopping list'", "listeBaslik: 'Alışveriş listen'"],
  ["listeNot: 'Built from the meals picked for this week. Swap a meal and the list follows.'", "listeNot: 'Bu hafta seçili öğünlerden çıkar. Bir öğünü değiştirirsen liste de değişir.'"],
  ["pisir: 'To cook'", "pisir: 'Pişireceklerin'"],
  ["diger: 'Everything else'", "diger: 'Diğerleri'"],
  ["digerNot: 'Buy it ready, or cook it your own way.'", "digerNot: 'Hazır al ya da bildiğin gibi yap.'"],
  ["buHafta: 'this week'", "buHafta: 'bu hafta'"],
  ["birKat: 'One batch of the recipe covers it.'", "birKat: 'Tarifin bir katı yetiyor.'"],
  ["olcuNot: 'Amounts are for one batch.'", "olcuNot: 'Miktarlar tarifin bir katı için.'"],
  ["kopyala: 'Copy list'", "kopyala: 'Listeyi kopyala'"],
  ["kopyalandi: 'Copied'", "kopyalandi: 'Kopyalandı'"],
  ["gunYaz: function (a) { return (a.length > 1 ? 'Days ' : 'Day ') + a.join(', '); }", "gunYaz: function (a) { return a.map(function (x) { return x + '.'; }).join(', ') + ' gün'; }"],
  ["porsiyonYaz: function (k) { return k + (k === '1' ? ' serving' : ' servings'); }", "porsiyonYaz: function (k) { return k + ' porsiyon'; }"],
  ["yumurtaYaz: function (n) { return n + (n === 1 ? ' egg' : ' eggs'); }", "yumurtaYaz: function (n) { return n + ' yumurta'; }"],
  ["tipikGun: 'Your usual day'", "tipikGun: 'Her zamanki günün'"],
  ["kendiEtiket: 'Your usual, tuned to your targets'", "kendiEtiket: 'Senin öğünün, hedefine ayarlı'"],
  ["eksikEtiket: 'Your usual: short of your protein target'", "eksikEtiket: 'Senin öğünün: protein hedefinin altında'"],
  ["oneriEtiket: 'Suggestion'", "oneriEtiket: 'Öneri'"],
  ["oneriFark: function (s) { return 'Suggestion: full about ' + s + ' h longer'; }", "oneriFark: function (s) { return 'Öneri: yaklaşık ' + String(s).replace('.', ',') + ' saat daha tok'; }"],
  ["kendiBaslik: function (a, b) { return 'Your usual breakfast runs out around ' + a + '. Ours lasts until ' + b + '.'; }", "kendiBaslik: function (a, b) { return 'Her zamanki kahvaltın ' + a + ' civarı bitiyor. Plandaki seni ' + b + ' saatine kadar götürüyor.'; }"],
  ["kismi: function (k) { return 'About ' + k + ' of the recipe is enough.'; }", "kismi: function (k) { return 'Tarifin ' + k + ' kadarı yeter.'; }"],
  ["carp: function (k) { return 'Multiply the amounts by ' + k + '.'; }", "carp: function (k) { return 'Miktarları ' + k + ' ile çarp.'; }"],
];

// ---------- sayfa ----------
const SAYFA = [
  ['<h1>A meal plan built around staying full</h1>', '<h1>Tok kalma üstüne kurulmuş bir yemek planı</h1>'],
  ['<p class="alt">Tell us how your day runs. We build a week of meals timed so each one carries you to the next, picked from 760 foods ranked by how long they keep you full.</p>', '<p class="alt">Günün nasıl geçtiğini anlat. Ne kadar tok tuttuklarına göre sıralanmış 760 yemekten, her öğün seni bir sonrakine taşıyacak şekilde zamanlanmış bir haftalık plan kuralım.</p>'],
  ['<li>Starts from what you already eat, then suggests more filling swaps</li>', '<li>Zaten yediklerinden başlar, daha tok tutan alternatifleri önerir</li>'],
  ['<li>Calorie and protein targets for every meal, not just the day</li>', '<li>Sadece gün için değil, her öğün için kalori ve protein hedefi</li>'],
  ['<li>Meal times matched to when you wake up and go to bed</li>', '<li>Kalkış ve yatış saatine göre ayarlanmış öğün saatleri</li>'],
  ['<li>Vegan, vegetarian and allergy filters</li>', '<li>Vegan, vejetaryen ve alerji filtreleri</li>'],
  ['<li>A new plan every week, with two swaps for every meal</li>', '<li>Her hafta yeni plan, her öğün için iki alternatif</li>'],
  ['<li>A weekly shopping list, and recipes for 300+ dishes right inside the plan</li>', '<li>Haftalık alışveriş listesi ve planın içinde 300’den fazla yemeğin tarifi</li>'],
  ['<li>Cook once, eat twice: a dinner you cook comes back as lunch the next day</li>', '<li>Bir pişir, iki ye: pişirdiğin akşam yemeği ertesi gün öğlene de gelir</li>'],
  ['data-basla>Build my plan</button>', 'data-basla>Planımı kur</button>'],
  ['<p class="tp-not">Your daily targets are free. The full plan is <span data-fiyat="ay">$5</span>/month or <span data-fiyat="yil">$30</span>/year, cancel anytime.</p>', '<p class="tp-not">Günlük hedeflerin ücretsiz. Tam plan aylık <span data-fiyat="ay">5 $</span> ya da yıllık <span data-fiyat="yil">30 $</span>, istediğin zaman iptal.</p>'],
  ['<h2>How it works</h2>', '<h2>Nasıl çalışıyor?</h2>'],
  ['<div>Answer 11 short questions: your goal, body, schedule, diet and what you usually eat.</div>', '<div>11 kısa soruyu cevapla: hedefin, vücudun, günün, beslenmen ve normalde ne yediğin.</div>'],
  ['<div>See your daily calories and protein, and how long your breakfast actually keeps you full.</div>', '<div>Günlük kalori ve proteinini, kahvaltının seni gerçekte ne kadar tok tuttuğunu gör.</div>'],
  ['<div>Unlock a 7-day plan: what to eat, how much and when, with the hours each meal keeps you full.</div>', '<div>7 günlük planı aç: ne, ne kadar ve ne zaman yiyeceğin, her öğünün seni kaç saat tok tuttuğuyla birlikte.</div>'],
  ['<h2>Questions</h2>', '<h2>Sorular</h2>'],
  ["<summary>How do you know how long a meal keeps me full?</summary><p>Every food on PlateRank has a fullness score built from its protein, fiber, fat, sugar and calories. A meal's hours come from its total calories and that score. It's an estimate, not a measurement. <a href=\"/en/method\">Read the method</a>.</p>",
    '<summary>Bir öğünün beni ne kadar tok tuttuğunu nereden biliyorsunuz?</summary><p>PlateRank’teki her yemeğin protein, lif, yağ, şeker ve kaloriden hesaplanan bir tokluk puanı var. Öğünün saati, toplam kalorisinden ve bu puandan gelir. Bu bir tahmin, ölçüm değil. <a href="/yontem">Yöntemi oku</a>.</p>'],
  ["<summary>Is this medical advice?</summary><p>No. Plans are for generally healthy adults. If you're under 18, pregnant or breastfeeding, have a chronic condition or take regular medication (other than a weight-loss shot, which has its own goal), talk to your doctor first. The plan builder won't create a plan in those cases.</p>",
    '<summary>Bu tıbbi tavsiye mi?</summary><p>Hayır. Planlar genel olarak sağlıklı yetişkinler içindir. 18 yaşından küçüksen, hamileysen ya da emziriyorsan, kronik bir hastalığın varsa ya da düzenli ilaç kullanıyorsan (kendi hedefi olan zayıflama iğnesi hariç) önce doktoruna danış. Bu durumlarda plan kurulmaz.</p>'],
  ["<summary>What if I don't like a meal?</summary><p>Every meal comes with two swaps that hit the same calories and protein.</p>", '<summary>Bir öğünü sevmezsem?</summary><p>Her öğünün aynı kalori ve proteini tutturan iki alternatifi var.</p>'],
  ['<summary>Can I cancel?</summary><p>Anytime, from the link in your payment email. Your first payment is refundable within 14 days. <a href="/en/refund">Refund policy</a>.</p>', '<summary>İptal edebilir miyim?</summary><p>İstediğin zaman, ödeme e-postandaki bağlantıdan. İlk ödemen 14 gün içinde iade edilir. <a href="/iade">İade koşulları</a>.</p>'],
  ['<p class="tp-not"><a href="/en/terms">Terms</a> · <a href="/en/privacy">Privacy</a> · <a href="/en/refund">Refunds</a></p>', '<p class="tp-not"><a href="/kosullar">Kullanım koşulları</a> · <a href="/gizlilik">Gizlilik</a> · <a href="/iade">İade ve iptal</a></p>'],
  ['<script src="/tokplan.js" defer></script>', '<script src="/vakit.js" defer></script><script src="/tok-plan.js" defer></script>'],
];

// en.js'in sayfa() kabuğu: dil, bağlantılar, başlık ve alt bilgi
const KABUK = [
  ['<html lang="en">', '<html lang="tr">'],
  ['<meta property="og:locale" content="en_US">', '<meta property="og:locale" content="tr_TR">'],
  ['<a class="logo" href="/en">', '<a class="logo" href="/">'],
  ['<a class="btn" href="/en/food">All foods</a></header>', '<a class="btn" href="/yemek">Tüm yemekler</a></header>'],
  [`<footer><a href="/en/food">All foods</a> · <a href="/en/method">Method</a> · <a href="/en">PlateRank home</a> · <a href="/" hreflang="tr" lang="tr" onclick="document.cookie='pr_dil=tr;path=/;max-age=31536000'">Türkçe</a> · iletisim@platerank.dev</footer>`,
    `<footer><a href="/yemek">Tüm yemekler</a> · <a href="/yontem">Yöntem</a> · <a href="/">PlateRank ana sayfa</a> · <a href="/en/plan" hreflang="en" lang="en" onclick="document.cookie='pr_dil=en;path=/;max-age=31536000'">English</a> · iletisim@platerank.dev</footer>`],
];

let jsOnbellek = null;
function tokJsTr() {
  if (!jsOnbellek) jsOnbellek = uygula(fs.readFileSync(path.join(__dirname, '..', 'tokplan.js'), 'utf8'), JS, 'js');
  return jsOnbellek;
}

// Türkçe girişin görsel kısmı: planın nasıl göründüğü madde madde anlatılmaz, örnek bir gün gösterilir.
// Örnek sofralar api/_sofralar.js'ten (62, 2, 3 numara); saatler 1 porsiyon üzerinden hesaplanmıştır.
const ORNEK = [
  ['07:30', 'Kahvaltı', 'Menemen, beyaz peynir, ekmek', ['menemen', 'beyaz-peynir-1-kibrit-kutusu'], '3,5'],
  ['13:00', 'Öğle', 'Kuru fasulye, pilav, yoğurt', ['kuru-fasulye', 'beyaz-pilav', 'suzme-yogurt-1-kase'], '4'],
  ['19:00', 'Akşam', 'Izgara köfte, piyaz, çoban salata', ['izgara-kofte', 'piyaz', 'coban-salata'], '4,5'],
];
function girisTr() {
  const rmz = ramazanAcikMi();
  return `${rmz ? '<a class="tp-rz-kart" href="/ramazan"><small>8 Şubat - 8 Mart</small><b>Ramazan planı hazır</b><span>Sahur, iftar, gece öğünü. Yalnızca Türk yemekleri, şehrinin saatlerine göre.</span></a>' : ''}
  <div class="tp-ornek" aria-label="Örnek gün"><p>Örnek bir gün</p>${ORNEK.map(([s, o, ad, g, t]) => `<div class="tp-orn"><div class="yer"><b>${s}</b><small>${o}</small></div><div><div class="fo">${g.map((x) => `<img src="/img/yemek/k/${x}.webp" alt="" width="88" height="66">`).join('')}</div><strong>${ad}</strong><small>Yaklaşık ${t} saat tutar</small></div></div>`).join('')}</div>
  <ul class="tp-mad">
    <li>Zaten yediklerinden başlar, daha tok tutanını önerir</li>
    <li>Her öğünde evde, dışarıda ve 10 dakikada seçenekleri</li>
    <li>Ölçü tartıyla değil elinle: avuç içi, yumruk, kase</li>
    <li>Alışveriş listesi ve tarifler planın içinde</li>
  </ul>
  ${rmz ? '<button class="tp-cta tp-cta-rz" type="button" data-basla="ramazan">Ramazan planımı kur</button>' : ''}`;
}
const CSS_TR = `
.tp-ornek{background:var(--card);border-radius:22px;padding:16px 16px 6px;margin:0 0 18px;box-shadow:0 1px 2px rgba(14,34,23,.05),0 10px 24px -14px rgba(14,34,23,.2)}.tp-ornek>p{margin:0 0 4px;font-weight:600;color:var(--muted);font-size:14px}
.tp-orn{display:grid;grid-template-columns:64px 1fr;gap:10px;padding:12px 0;border-top:1px solid var(--line)}.tp-orn .yer b{display:block;font:800 17px/1.2 'Bricolage Grotesque',sans-serif;color:var(--forest)}.tp-orn small{color:var(--muted);font-size:13px}.tp-orn strong{display:block;font-weight:600;line-height:1.3;margin-top:7px}
.tp-orn .fo{display:flex;gap:6px}.tp-orn .fo img{width:31%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:12px;background:var(--paper)}
.tp-rz-kart{display:block;text-decoration:none;color:#F6EBDD;border-radius:22px;padding:16px 18px;margin:0 0 14px;background:linear-gradient(168deg,#0C1D2E 0%,#173448 58%,#7A4A38 118%)}.tp-rz-kart small{display:block;color:#F2B35E;font-weight:700;font-size:13px}.tp-rz-kart b{display:block;font:800 21px/1.2 'Bricolage Grotesque',sans-serif;margin:2px 0 4px}.tp-rz-kart span{font-size:15px;line-height:1.4;color:rgba(246,235,221,.85)}
.tp-cta-rz{background:#F2B35E;color:#0C1D2E;margin-bottom:10px}
.tp-oruc{background:linear-gradient(168deg,#0C1D2E,#173448 70%,#6E4A45 130%);color:#F6EBDD;border-radius:18px;padding:16px;margin:12px 0}.tp-oruc p{margin:10px 0 0;font-size:13px;color:#D9CBB9}
.tp-or{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:baseline;margin:0 0 12px;font-size:14px}.tp-or .ray{grid-column:1/-1;order:3;height:14px;border-radius:7px;background:rgba(246,235,221,.16);overflow:hidden}.tp-or .ray i{display:block;height:100%;border-radius:7px;background:#F2B35E}.tp-or.eski .ray i{background:#8C9AA6}.tp-or b{font:800 19px 'Bricolage Grotesque',sans-serif;font-variant-numeric:tabular-nums}.tp-or.uc{margin:0;grid-template-columns:1fr auto;font-size:13px;color:#D9CBB9}.tp-or.uc span{display:none}.tp-or.uc b{font:600 13px Figtree,sans-serif}
.tp-gece{padding-top:0;overflow:hidden}.tp-gece-ust{margin:0 -20px 14px;padding:20px 20px 18px;color:#F6EBDD;background:linear-gradient(172deg,#0C1D2E 0%,#173448 55%,#7A4A38 125%)}.tp-gece-ust p{margin:0;color:#F2B35E;font-weight:700;font-size:14px}.tp-gece-ust h2{color:#F6EBDD;font-weight:800;font-size:27px;line-height:1.1;margin:2px 0 14px}.tp-gece-ust .tp-gunluk{color:#D9CBB9;font-weight:400;margin-top:12px}
.tp-vakit{display:flex;align-items:flex-end;gap:12px}.tp-vakit span{font-size:13px;color:#D9CBB9}.tp-vakit b{display:block;font:800 24px/1.1 'Bricolage Grotesque',sans-serif;color:#fff;font-variant-numeric:tabular-nums}.tp-vakit i{flex:1;height:5px;border-radius:3px;margin-bottom:9px;background:linear-gradient(90deg,#F2B35E,rgba(242,179,94,.15))}
.tp-gece .tp-gunler button.on,.tp-gece .tp-yer button.on,.tp-gece .tp-birim button.on{background:#0C1D2E;border-color:#0C1D2E;color:#F2B35E}
.tp-ayar select{font:inherit;font-size:15px;padding:9px 10px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);max-width:150px}
`;

function tokPlanSayfasiTr() {
  const t = tokPlanSayfasi();
  return {
    baslik: 'Tok Plan: seni tok tutan haftalık yemek planı | PlateRank',
    aciklama: 'Her öğün için kalori ve protein hedefi olan, gününe göre zamanlanmış, her öğünün seni bir sonrakine kadar tok tuttuğu kişisel haftalık yemek planı. Günlük hedefler ücretsiz.',
    kanonik: 'https://platerank.dev/tok-plan',
    css: t.css + CSS_TR,
    govde: uygula(t.govde, SAYFA, 'sayfa').replace(/<ul class="tp-mad">[\s\S]*?<\/ul>/, girisTr),
  };
}

function kabukTr(html) { return uygula(html, KABUK, 'kabuk'); }

module.exports = { tokJsTr, tokPlanSayfasiTr, kabukTr, _eksik: () => uygula.eksik || [] };
