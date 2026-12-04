// El ölçüsü ve "Takıldığın yer".
// index.html'deki ana betikten ve bugun.js'ten sonra yüklenir; global değişkenleri kullanır
// (TUM, esc, buzz, render, pg, kisiselProteinHedefi, pDurum, ayniKaloriSuresi, acikmaSuresi, saatStr, tatliSayilir, karsilaAc).
// Metinler iki dilde burada durur: index.html'e Türkçe metin eklenmez, böylece /en çeviri tablosu (api/_ceviri_en.js) bozulmaz.
//
// El ölçüsü: her yemeğin 1 porsiyonu veritabanında el_tur + el_miktar olarak tutulur (fonksiyon: el_olcu_hesapla).
// Miktar 175 cm boyundaki birinin eline göredir. Avuç içi, yumruk, başparmak ve avuç kişinin boyuyla ölçeklenir:
// el büyüdükçe aynı porsiyon daha az avuç tutar. Kase, bardak, adet gibi sabit ölçüler ölçeklenmez.
(function(){
  'use strict';
  var EN = window.PR_DIL === 'en';
  var BIRIM = {
    avuc_ici:  ['avuç içi', 'palm', 'palms'],
    yumruk:    ['yumruk', 'fist', 'fists'],
    basparmak: ['başparmak', 'thumb', 'thumbs'],
    avuc:      ['avuç', 'handful', 'handfuls'],
    bardak:    ['su bardağı', 'glass', 'glasses'],
    fincan:    ['fincan', 'cup', 'cups'],
    kase:      ['kase', 'bowl', 'bowls'],
    tabak:     ['tabak', 'plate', 'plates'],
    adet:      ['adet', 'piece', 'pieces'],
    dilim:     ['dilim', 'slice', 'slices'],
    kasik:     ['yemek kaşığı', 'tbsp', 'tbsp'],
    yumurta:   ['yumurta', 'egg', 'eggs'],
    paket:     ['paket', 'pack', 'packs']
  };
  var ELDEN = { avuc_ici: 1, yumruk: 1, basparmak: 1, avuc: 1 };
  var REF_BOY = 175;

  function boyOku(){
    var b = NaN;
    try{ b = parseFloat(localStorage.getItem('pr_boy')); }catch(e){}
    return b >= 120 && b <= 230 ? b : null;
  }
  // El alanı boyun karesiyle büyür; uç değerler sınırlanır (el ölçüsü zaten kaba bir ölçü)
  function katsayi(boy){
    if(!boy) return 1;
    return Math.max(0.75, Math.min(1.35, Math.pow(REF_BOY / boy, 2)));
  }
  function yarimla(x){ return Math.max(0.5, Math.round(x * 2) / 2); }
  function kesir(x){
    var tam = Math.floor(x + 1e-9), yarim = x - tam >= 0.5;
    if(!tam) return '½';
    return String(tam) + (yarim ? '½' : '');
  }
  function etiket(tur, miktar){
    var b = BIRIM[tur]; if(!b) return '';
    return EN ? (miktar > 1 ? b[2] : b[1]) : b[0];
  }
  // f: yemek (el_tur, el_miktar), porsiyon: çarpan, boy: cm (verilmezse cihazdaki boy)
  function elOlcu(f, porsiyon, boy){
    if(!f || !f.el_tur || !BIRIM[f.el_tur]) return null;
    var m = (f.el_miktar || 1) * (porsiyon || 1);
    var elden = !!ELDEN[f.el_tur];
    if(elden) m *= katsayi(boy === undefined ? boyOku() : boy);
    var r = yarimla(m);
    return { tur: f.el_tur, miktar: r, elden: elden, metin: kesir(r) + ' ' + etiket(f.el_tur, r) };
  }
  window.elOlcu = elOlcu;
  window.elMetin = function(f, porsiyon){ var o = elOlcu(f, porsiyon); return o ? o.metin : ''; };
  window.elKatsayi = function(){ return katsayi(boyOku()); };

  var EL_SVG = '<svg class="el-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>';
  var K = EN ? {
    porsiyon: '1 serving', senin: 'sized to your hand', boySor: 'add your height to size it to your hand'
  } : {
    porsiyon: '1 porsiyon', senin: 'senin eline göre', boySor: 'boyunu girersen eline göre ayarlanır'
  };
  // Liste satırının detayı: porsiyonun elle karşılığı
  window.elSatir = function(f){
    var o = elOlcu(f, 1); if(!o) return '';
    var alt = o.elden ? (boyOku() ? K.senin : K.boySor) : '';
    return '<div class="el-satir">' + (o.elden ? EL_SVG : '') + '<b>' + K.porsiyon + ' ≈ ' + o.metin + '</b>' + (alt ? '<small>' + alt + '</small>' : '') + '</div>';
  };
  // Kubbedeki istatistik çipi
  window.elCip = function(f){
    var o = elOlcu(f, 1); if(!o) return '';
    return '<span class="el-cip">' + EL_SVG + o.metin + '</span>';
  };

  // ================= Senin tabağın =================
  // Ana öğün başına el formülü. Protein günlük hedeften gelir (kilo × katsayı, Protein sekmesiyle aynı hesap):
  // 1 avuç içi pişmiş et/tavuk/balık ~27 g protein (175 cm'lik el). Karbonhidrat hedefe göre, sebze ve yağ sabit.
  function tabakFormulu(){
    var gunluk = typeof kisiselProteinHedefi === 'function' ? kisiselProteinHedefi() : null;
    if(!gunluk) return null;
    var durum = typeof pDurum === 'function' ? pDurum() : 'saglik';
    var k = katsayi(boyOku());
    var avucIci = Math.max(1, Math.min(3, yarimla(gunluk / 3 / 27 * k)));
    var karb = (durum === 'diyet' || durum === 'igne') ? 1 : (durum === 'spor' ? 2 : 1.5);
    return { protein: avucIci, sebze: 2, karb: karb, yag: 1, gunluk: gunluk, durum: durum };
  }
  window.elTabakFormulu = tabakFormulu;

  // ================= Takıldığın yer =================
  var T = EN ? {
    baslik: 'Where are you stuck?', kapat: 'Close',
    tabakB: 'Your plate', tabakAlt: 'Every main meal, measured with your own hand. No scale, no grams.',
    protein: 'protein', sebze: 'vegetables', karb: 'carbs', yag: 'fat',
    proteinOrn: 'meat, chicken, fish, legumes', sebzeOrn: 'salad, cooked vegetables', karbOrn: 'rice, pasta, bulgur, bread', yagOrn: 'olive oil, butter, nuts',
    tabakYok: 'Add your height, weight and goal and this plate is worked out for you.', tabakYokBtn: 'Add them',
    olcu: 'Palm: the size and thickness of your palm, fingers excluded. Fist: your closed fist. Thumb: your whole thumb.',
    bugun: 'Do this today', ekle: 'Add to today', eklendi: 'Added to today', siteden: 'What does this best on PlateRank',
    sa: 'h', tutar: 'full', ac: 'Open'
  } : {
    baslik: 'Takıldığın yer', kapat: 'Kapat',
    tabakB: 'Senin tabağın', tabakAlt: 'Her ana öğün, kendi elinle ölçülü. Tartı yok, gram yok.',
    protein: 'protein', sebze: 'sebze', karb: 'karbonhidrat', yag: 'yağ',
    proteinOrn: 'et, tavuk, balık, baklagil', sebzeOrn: 'salata, sebze yemeği', karbOrn: 'pilav, makarna, bulgur, ekmek', yagOrn: 'zeytinyağı, tereyağı, kuruyemiş',
    tabakYok: 'Boyunu, kilonu ve hedefini girersen bu tabak sana göre hesaplanır.', tabakYokBtn: 'Gir',
    olcu: 'Avuç içi: parmaklar hariç ayanın büyüklüğü ve kalınlığı. Yumruk: kapalı elin. Başparmak: başparmağının tamamı.',
    bugun: 'Bugün şunu yap', ekle: 'Bugüne ekle', eklendi: 'Bugüne eklendi', siteden: 'Sitede bunu en iyi yapanlar',
    sa: 'sa', tutar: 'tutar', ac: 'Aç'
  };

  function kiloOku(){ var k = NaN; try{ k = parseFloat(localStorage.getItem('pr_kilo')); }catch(e){} return k >= 25 && k <= 250 ? k : null; }
  function sayi(x){ var s = String(Math.round(x * 10) / 10); return EN ? s : s.replace('.', ','); }

  // Her sorun: kısa ad, alt satır, dürüst teşhis, 3 hamle, bugün yapılacak tek şey, sitedeki örnekler
  function sorunlar(){
    var t = tabakFormulu(), kilo = kiloOku();
    var pAvuc = t ? kesir(t.protein) + ' ' + etiket('avuc_ici', t.protein) : (EN ? '1½–2 palms' : '1,5–2 avuç içi');
    var haftalik = kilo ? sayi(kilo * 0.005) + '–' + sayi(kilo * 0.0075) + ' kg' : (EN ? 'about 0.5% of your weight' : 'kilonun yaklaşık binde 5’i');
    return EN ? [
      { id: 'doymuyorum', ad: 'I never feel full', alt: 'Hungry an hour after eating',
        teshis: 'It is rarely the amount. Meals low in protein and volume pass through fast, so the same calories feel like less food.',
        hamle: ['Start lunch and dinner with a bowl of soup or 2 fists of salad. The stomach fills on cheap volume first.',
          'Eat in order: protein first (' + pAvuc + '), vegetables next, rice, pasta or bread last.',
          'Turn plain yogurt into tzatziki with grated cucumber: double the volume, almost the same calories.'],
        bugun: 'Before dinner tonight, have one bowl of soup or 2 fists of salad.',
        sec: function(f){ return (f.tur === 'corba' || f.tur === 'salata') && f.kcal >= 60; }, sirala: 'sure' },
      { id: 'tatli', ad: 'Sugar cravings', alt: 'Something sweet after every meal',
        teshis: 'Cravings that hit in the evening are usually the bill for a low-protein day, not a lack of willpower. Banning sweets outright makes them louder.',
        hamle: ['Give sweets one window: right after lunch, on a full stomach. Not as a separate meal.',
          'Make it measurable: 2 dates + 2 walnut halves, or half a glass of strained yogurt with cocoa and 1 chopped date.',
          'Hit your protein at breakfast and lunch (' + pAvuc + ' each). The 9 pm craving gets quieter.'],
        bugun: 'Move today’s sweet to straight after lunch and keep it to one serving.',
        sec: function(f){ return typeof tatliSayilir === 'function' && tatliSayilir(f) && f.kcal <= 220; }, sirala: 'puan' },
      { id: 'gobek', ad: 'Lose the belly', alt: 'I want it gone, fast',
        teshis: 'There is no spot burning. Fat comes off the whole body together, and for most people the belly goes last. The honest timeline: water drops in 2 weeks, the mirror changes in 8 to 10.',
        hamle: ['Aim for ' + haftalik + ' a week. Faster than that and hunger wins within a month.',
          'Walk 20 minutes after dinner. Daily movement melts the belly more than the gym does.',
          'Drop drinkable calories to zero: soda, juice, sweetened coffee. Sleep 7 to 8 hours; short nights raise hunger the next day.'],
        bugun: 'After dinner tonight, walk for 20 minutes.',
        sec: function(f){ return (f.tur === 'ana' || f.tur === 'kahvalti') && f.protein != null && f.protein >= 25 && f.kcal <= 500; }, sirala: 'puan' },
      { id: 'gece', ad: 'Late-night snacking', alt: 'The kitchen calls after 9',
        teshis: 'Night snacking is mostly habit and a light dinner. A cue (the couch, the screen) triggers it, not hunger.',
        hamle: ['Build dinner around ' + pAvuc + ' of protein. A full dinner closes the door.',
          'Close the kitchen: brush your teeth right after dinner. A clear signal that eating is over.',
          'If you are truly hungry: cucumber, carrots, sparkling water and herbal tea are unlimited. Everything else is closed.'],
        bugun: 'Brush your teeth right after dinner tonight.',
        sec: function(f){ return f.tur === 'atistirmalik' && f.kcal <= 160; }, sirala: 'puan' }
    ] : [
      { id: 'doymuyorum', ad: 'Doymuyorum', alt: 'Yedikten bir saat sonra acıkıyorum',
        teshis: 'Sorun nadiren miktar. Proteini ve hacmi az öğün mideden hızlı geçiyor, aynı kalori daha az yemek gibi hissettiriyor.',
        hamle: ['Öğle ve akşam yemeğine 1 kase çorba ya da 2 yumruk salatayla başla. Mide önce kalorisi düşük hacimle dolsun.',
          'Tabakta sıra: önce protein (' + pAvuc + '), sonra sebze, pilav, makarna ya da ekmek en sonda.',
          'Süzme yoğurdu rendelenmiş salatalıkla cacığa çevir: hacmi iki katına çıkar, kalorisi neredeyse aynı kalır.'],
        bugun: 'Bu akşam yemekten önce 1 kase çorba ya da 2 yumruk salata ye.',
        sec: function(f){ return (f.tur === 'corba' || f.tur === 'salata') && f.kcal >= 60; }, sirala: 'sure' },
      { id: 'tatli', ad: 'Canım tatlı çekiyor', alt: 'Her yemekten sonra tatlı arıyorum',
        teshis: 'Akşama doğru gelen tatlı krizi çoğu zaman irade eksikliği değil, proteini az bir günün faturası. Tatlıyı tamamen yasaklamak isteği büyütür.',
        hamle: ['Tatlıya tek pencere ver: öğle yemeğinin hemen arkası, tok karına. Ayrı öğün yapma.',
          'Ölçülü olsun: 2 hurma + 2 yarım ceviz ya da yarım su bardağı süzme yoğurt + kakao + 1 doğranmış hurma.',
          'Kahvaltıda ve öğlende proteini tamamla (' + pAvuc + '). Akşam 9’daki kriz sesini kısar.'],
        bugun: 'Bugünkü tatlını öğle yemeğinin hemen arkasına al, tek porsiyon.',
        sec: function(f){ return typeof tatliSayilir === 'function' && tatliSayilir(f) && f.kcal <= 220; }, sirala: 'puan' },
      { id: 'gobek', ad: 'Göbeğim gitsin', alt: 'Bir an önce gitsin istiyorum',
        teshis: 'Bölgesel yağ yakımı yok. Yağ bütün vücuttan birlikte gider, çoğu kişide göbek en son gider. Dürüst takvim: 2 haftada su atılır, 8–10 haftada aynada görünür.',
        hamle: ['Haftada ' + haftalik + ' hedefle. Daha hızlısında açlık bir ay içinde kazanır.',
          'Akşam yemeğinden sonra 20 dakika yürü. Göbeği antrenmandan çok günlük hareket eritir.',
          'İçilen kaloriyi sıfırla: kola, meyve suyu, şekerli kahve. 7–8 saat uyu; az uyunan gecenin ertesi günü açlık artar.'],
        bugun: 'Bu akşam yemekten sonra 20 dakika yürü.',
        sec: function(f){ return (f.tur === 'ana' || f.tur === 'kahvalti') && f.protein != null && f.protein >= 25 && f.kcal <= 500; }, sirala: 'puan' },
      { id: 'gece', ad: 'Gece atıştırıyorum', alt: 'Akşam 9’dan sonra mutfak çağırıyor',
        teshis: 'Gece atıştırması çoğunlukla alışkanlık ve hafif akşam yemeği. Tetiği açlık değil, koltuk ve ekran.',
        hamle: ['Akşam yemeğini ' + pAvuc + ' proteinle kur. Doyuran akşam yemeği kapıyı kapatır.',
          'Mutfağı kapat: akşam yemeğinden hemen sonra dişini fırçala. Yemek bitti demenin en net yolu.',
          'Gerçekten acıktıysan salatalık, havuç, maden suyu, bitki çayı sınırsız. Gerisi kapalı.'],
        bugun: 'Bu akşam yemekten hemen sonra dişini fırçala.',
        sec: function(f){ return f.tur === 'atistirmalik' && f.kcal <= 160; }, sirala: 'puan' }
    ];
  }

  function tumListe(){ try{ return (typeof TUM !== 'undefined' && TUM) ? TUM : null; }catch(e){ return null; } }
  function ornekler(s){
    var l = tumListe(); if(!l) return [];
    var aday = l.filter(function(f){ return !f.sadece_malzeme && f.doyuruculuk != null && s.sec(f); });
    var sure = function(f){ try{ return typeof ayniKaloriSuresi === 'function' ? (ayniKaloriSuresi(f) || 0) : 0; }catch(e){ return 0; } };
    aday.sort(s.sirala === 'sure' ? function(a, b){ return sure(b) - sure(a); } : function(a, b){ return (b.doyuruculuk || 0) - (a.doyuruculuk || 0); });
    return aday.slice(0, 3);
  }
  function saatYaz(f){
    try{ var t = typeof acikmaSuresi === 'function' ? acikmaSuresi(f) : null; return t != null && typeof saatStr === 'function' ? '~' + saatStr(t) + ' ' + T.sa : ''; }catch(e){ return ''; }
  }
  function e(s){ return typeof esc === 'function' ? esc(s) : String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function tabakHtml(){
    var t = tabakFormulu();
    if(!t) return '<div class="tk-tabak bos"><b>' + T.tabakB + '</b><p>' + T.tabakYok + '</p><button type="button" class="tk-btn" data-tkgir>' + T.tabakYokBtn + '</button></div>';
    var satir = function(sayi, tur, ad, orn){ return '<li><span class="tk-say">' + kesir(sayi) + '</span><span><b>' + etiket(tur, sayi) + ' ' + ad + '</b><small>' + orn + '</small></span></li>'; };
    return '<div class="tk-tabak"><b>' + T.tabakB + '</b><p>' + T.tabakAlt + '</p><ul>' +
      satir(t.protein, 'avuc_ici', T.protein, T.proteinOrn) + satir(t.sebze, 'yumruk', T.sebze, T.sebzeOrn) +
      satir(t.karb, 'yumruk', T.karb, T.karbOrn) + satir(t.yag, 'basparmak', T.yag, T.yagOrn) +
      '</ul><p class="tk-olcu">' + T.olcu + '</p></div>';
  }
  function sorunHtml(s){
    var orn = ornekler(s);
    return '<section class="tk-sorun" id="tk-' + s.id + '"><h3>' + e(s.ad) + '</h3><p class="tk-teshis">' + e(s.teshis) + '</p><ol>' +
      s.hamle.map(function(h){ return '<li>' + e(h) + '</li>'; }).join('') + '</ol>' +
      '<div class="tk-bugun"><span>' + T.bugun + '</span><b>' + e(s.bugun) + '</b></div>' +
      (orn.length ? '<div class="tk-orn"><span>' + T.siteden + '</span>' + orn.map(function(f){
        var el = window.elMetin(f, 1), sa = saatYaz(f);
        return '<div class="tk-y"><span><b>' + e(f.ad) + '</b><small>' + [el, f.kcal + ' kcal', sa ? sa + ' ' + T.tutar : ''].filter(Boolean).join(' · ') + '</small></span>' +
          (typeof window.bgEkle === 'function' ? '<button type="button" data-tkekle="' + f.id + '" aria-label="' + T.ekle + '">+</button>' : '') + '</div>';
      }).join('') + '</div>' : '') + '</section>';
  }

  // Ana sayfa tuşlarının altındaki şerit
  window.takilHtml = function(){
    return '<div class="tk-serit"><span class="tk-serit-b">' + T.baslik + '</span><div class="tk-cips">' +
      sorunlar().map(function(s){ return '<button type="button" data-takil="' + s.id + '"><b>' + e(s.ad) + '</b><small>' + e(s.alt) + '</small></button>'; }).join('') + '</div></div>';
  };

  var acikSorun = null;
  function ciz(){
    var k = document.getElementById('takil'); if(!k) return;
    var l = sorunlar(), s = l.filter(function(x){ return x.id === acikSorun; })[0] || l[0];
    k.innerHTML = '<div class="tk-ic"><div class="tk-ust"><span class="tk-no">' + T.baslik + '</span><button type="button" class="tk-kapat" data-tkkapat aria-label="' + T.kapat + '">×</button></div>' +
      '<div class="tk-sekme" role="tablist">' + l.map(function(x){ return '<button type="button" role="tab" aria-selected="' + (x === s) + '" class="' + (x === s ? 'on' : '') + '" data-tksec="' + x.id + '">' + e(x.ad) + '</button>'; }).join('') + '</div>' +
      sorunHtml(s) + tabakHtml() + '</div>';
    var on = k.querySelector('.tk-sekme .on');
    if(on && on.scrollIntoView){ try{ on.scrollIntoView({ block: 'nearest', inline: 'center' }); }catch(err){} }
  }
  function ac(id){
    var k = document.getElementById('takil');
    var zaten = !!(k && !k.hidden);
    if(!k){
      k = document.createElement('div'); k.id = 'takil'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true'); k.setAttribute('aria-label', T.baslik);
      document.body.appendChild(k);
      k.addEventListener('click', function(ev){
        var t;
        if(ev.target.closest('[data-tkkapat]')){ kapat(); return; }
        if((t = ev.target.closest('[data-tksec]'))){ acikSorun = t.dataset.tksec; if(typeof buzz === 'function') buzz(6); ciz(); k.scrollTop = 0; izle(acikSorun); return; }
        if((t = ev.target.closest('[data-tkekle]'))){
          window.bgEkle(t.dataset.tkekle); t.disabled = true; t.textContent = '✓';
          if(typeof toast === 'function') toast(T.eklendi);
          return;
        }
        if(ev.target.closest('[data-tkgir]')){ kapat(); if(typeof karsilaAc === 'function') setTimeout(karsilaAc, 60); return; }
      });
    }
    acikSorun = id || acikSorun;
    document.documentElement.style.overflow = 'hidden';
    if(!zaten){ try{ history.pushState({ prTakil: 1 }, ''); }catch(err){} }
    k.hidden = false; k.scrollTop = 0;
    ciz();
    izle(acikSorun);
  }
  function kapat(geri){
    var k = document.getElementById('takil'); if(!k || k.hidden) return;
    if(!geri && history.state && history.state.prTakil){ history.back(); return; }
    k.hidden = true;
    document.documentElement.style.overflow = '';
  }
  function izle(id){ try{ window.va('event', { name: 'takil_acildi', data: { sorun: id } }); }catch(err){} }
  window.takilAc = ac;
  window.addEventListener('popstate', function(){ var k = document.getElementById('takil'); if(k && !k.hidden) kapat(true); });
  document.addEventListener('keydown', function(ev){ var k = document.getElementById('takil'); if(ev.key === 'Escape' && k && !k.hidden) kapat(); });
  document.addEventListener('click', function(ev){
    var b = ev.target.closest && ev.target.closest('[data-takil]');
    if(!b) return;
    ev.preventDefault();
    if(typeof buzz === 'function') buzz(10);
    ac(b.dataset.takil);
  });

  // ================= stil =================
  var css = [
    '.el-satir{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:0 0 8px;padding:9px 12px;border-radius:14px;background:var(--teal-wash,#E8F0EA);color:var(--ink);}',
    '.el-satir b{font-size:14.5px;font-weight:800;}',
    '.el-satir small{flex-basis:100%;font-size:11.5px;color:var(--ink-muted);margin-left:28px;}',
    '.el-ik{width:20px;height:20px;flex:none;color:var(--teal);vertical-align:-4px;}',
    '.el-cip .el-ik{width:16px;height:16px;margin-right:4px;}',
    '.bg-el{font-weight:700;color:var(--ink);}',
    '.tk-serit{margin:14px 0 0;}',
    '.tk-serit-b{display:block;font:800 12px/1 "Figtree",system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-muted);margin:0 0 8px 2px;}',
    '.tk-cips{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
    '.tk-cips button{display:flex;flex-direction:column;justify-content:flex-start;text-align:left;padding:10px 12px;border-radius:16px;border:1.5px dashed var(--line-strong,#C9D3C2);background:transparent;color:var(--ink);cursor:pointer;font-family:"Figtree",system-ui,sans-serif;-webkit-tap-highlight-color:transparent;}',
    '.tk-cips button:active{transform:scale(.97);}',
    '.tk-cips b{display:block;font-size:14.5px;font-weight:800;line-height:1.2;}',
    '.tk-cips small{display:block;font-size:11.5px;line-height:1.3;color:var(--ink-muted);margin-top:2px;}',
    '#takil{position:fixed;inset:0;z-index:206;background:var(--paper,#F4F6F0);overflow-y:auto;-webkit-overflow-scrolling:touch;}',
    '#takil[hidden]{display:none;}',
    '.tk-ic{max-width:520px;margin:0 auto;padding:16px 16px calc(28px + env(safe-area-inset-bottom));}',
    '.tk-ust{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;}',
    '.tk-no{font:800 12px/1 "Figtree",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;background:var(--forest,#1F3A2B);color:#fff;border-radius:999px;padding:7px 12px;}',
    '.tk-kapat{width:40px;height:40px;border-radius:50%;border:0;background:#fff;color:var(--ink);font-size:22px;cursor:pointer;box-shadow:var(--shadow);}',
    '.tk-sekme{display:flex;gap:6px;overflow-x:auto;margin:0 -16px 14px;padding:0 16px 2px;scrollbar-width:none;}',
    '.tk-sekme::-webkit-scrollbar{display:none;}',
    '.tk-sekme button{flex:none;border:1.5px solid var(--line-strong,#C9D3C2);background:#fff;color:var(--ink);border-radius:999px;padding:8px 13px;font:700 13.5px/1 "Figtree",system-ui,sans-serif;cursor:pointer;}',
    '.tk-sekme button.on{background:var(--forest,#1F3A2B);border-color:var(--forest,#1F3A2B);color:#fff;}',
    '.tk-sorun h3{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:27px;line-height:1.12;margin:0 0 8px;}',
    '.tk-teshis{font-size:14.5px;line-height:1.5;color:var(--ink-muted);margin:0 0 12px;}',
    '.tk-sorun ol{margin:0 0 14px;padding:0;list-style:none;counter-reset:tk;}',
    '.tk-sorun ol li{counter-increment:tk;position:relative;background:#fff;border-radius:16px;padding:12px 14px 12px 46px;margin:0 0 8px;font-size:14.5px;line-height:1.45;}',
    '.tk-sorun ol li::before{content:counter(tk);position:absolute;left:12px;top:11px;width:24px;height:24px;border-radius:50%;background:var(--lime,#C8E66B);color:var(--forest,#1F3A2B);font:800 13px/24px "Figtree",system-ui,sans-serif;text-align:center;}',
    '.tk-bugun{background:var(--forest,#1F3A2B);color:#fff;border-radius:18px;padding:14px 16px;margin:0 0 14px;}',
    '.tk-bugun span{display:block;font:800 11px/1 "Figtree",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--lime,#C8E66B);margin-bottom:6px;}',
    '.tk-bugun b{font-size:16.5px;line-height:1.35;}',
    '.tk-orn{background:#fff;border-radius:18px;padding:12px 14px;margin:0 0 14px;}',
    '.tk-orn>span{display:block;font:800 11px/1 "Figtree",system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-muted);margin-bottom:8px;}',
    '.tk-y{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line,#E2E8DD);}',
    '.tk-y:first-of-type{border-top:0;}',
    '.tk-y>span{flex:1;min-width:0;}',
    '.tk-y b{display:block;font-size:14.5px;}',
    '.tk-y small{display:block;font-size:12px;color:var(--ink-muted);margin-top:2px;}',
    '.tk-y button{flex:none;width:36px;height:36px;border-radius:50%;border:0;background:var(--teal-wash,#E8F0EA);color:var(--teal);font:800 20px/1 "Figtree",system-ui,sans-serif;cursor:pointer;}',
    '.tk-tabak{background:#fff;border-radius:18px;padding:14px 16px;border:2px solid var(--lime,#C8E66B);}',
    '.tk-tabak>b{display:block;font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:20px;}',
    '.tk-tabak>p{margin:4px 0 10px;font-size:13.5px;color:var(--ink-muted);line-height:1.4;}',
    '.tk-tabak ul{list-style:none;margin:0;padding:0;}',
    '.tk-tabak li{display:flex;align-items:center;gap:12px;padding:7px 0;}',
    '.tk-say{flex:none;width:44px;height:44px;border-radius:14px;background:var(--teal-wash,#E8F0EA);color:var(--forest,#1F3A2B);font:800 20px/44px "Bricolage Grotesque",sans-serif;text-align:center;}',
    '.tk-tabak li b{display:block;font-size:15px;}',
    '.tk-tabak li small{display:block;font-size:12px;color:var(--ink-muted);}',
    '.tk-tabak .tk-olcu{font-size:12px;margin:10px 0 0;}',
    '.tk-btn{border:0;background:var(--forest,#1F3A2B);color:#fff;border-radius:999px;padding:10px 18px;font:700 14px/1 "Figtree",system-ui,sans-serif;cursor:pointer;}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'el-stil'; st.textContent = css; document.head.appendChild(st);

  // Ana sayfa yüklenmişse tuşları el şeridiyle yeniden çiz
  try{ if(typeof evTuslariCiz === 'function') evTuslariCiz(); }catch(err){}
})();
