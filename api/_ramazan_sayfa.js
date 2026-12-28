// /ramazan → herkese açık Ramazan sayfası: "sahurda ne yersen kaçta acıkırsın", örnek gün, sahur listesi, imsakiye.
// Ücretli Ramazan planına (/tok-plan?ramazan=1) buradan geçilir. Sayılar canlı veriden, saatler vakit.js'ten.

const { esc, saatYaz, SITE } = require('./_veri.js');
const { sayfa } = require('./_sablon.js');
const V = require('./_vakit.js');
const { rehberKartlari, REHBER_KART_CSS } = require('./_ramazan_rehber.js');

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const gunYaz = (t) => `${Number(t.slice(8))} ${AYLAR[Number(t.slice(5, 7)) - 1]}`;

// Karşılaştırma tabakları: [ad, görsel slug'ı, [yemek id'si (ilk 8), porsiyon]...]. Hepsi aynı kaloride (ESIT) kıyaslanır.
const ESIT = 500;
const TABAKLAR = [
  ['Simit, peynir', 'simit', [['9b839359', 1], ['928175a1', 1]]],
  ['Peynirli poğaça, ayran', 'pogaca-peynirli', [['00821fa7', 1], ['66fedddb', 1]]],
  ['Menemen, yoğurt, tam buğday', 'menemen', [['9360d486', 1], ['9f08b5b0', 1], ['4bbfa378', 2]]],
  ['Peynirli omlet, tam buğday', 'peynirli-omlet-2-yumurta', [['d7da7748', 1], ['4bbfa378', 2], ['72fb94d2', 0.5]]],
  ['Mercimek çorbası, 2 yumurta', 'mercimek-corbasi', [['13f139d4', 1.5], ['97c15c90', 2], ['4bbfa378', 2]]],
  ['İftardan kalan kuru fasulye', 'kuru-fasulye', [['db20cdd6', 1.5], ['9f08b5b0', 1], ['4bbfa378', 1]]],
];
// Örnek gün: planın gerçekten verdiği türden bir gün
const ORNEK = {
  sahur: [['13f139d4', 1.5, '1½ kase'], ['97c15c90', 2, '2 yumurta'], ['4bbfa378', 3, '3 dilim']],
  iftar: [['aed82948', 0.5, '2 adet'], ['20cd9daa', 1, '1 kase'], ['fc40a049', 1.25, '1¼ kase'], ['c021ab43', 0.5, '1 yumruk'], ['92a990ac', 1, '4 kaşık']],
  gece: [['9f08b5b0', 1, '1 kase'], ['2737849d', 0.5, 'yarım avuç']],
};

const taban = (k) => 0.8 + 2.7 * Math.pow(k / 500, 0.65);
const verim = (p) => Math.max(0.6, Math.min(1.5, Math.sqrt(p / 150)));

function topla(d, k) {
  const t = { kcal: 0, protein: 0, pk: 0 };
  for (const [id, kat] of k) {
    const y = d.id8.get(id); if (!y) return null;
    t.kcal += y.kcal * kat; t.protein += y.protein * kat; t.pk += y.doyuruculuk * y.kcal * kat;
  }
  t.puan = t.pk / t.kcal;
  t.dk = Math.round(taban(t.kcal) * verim(t.puan) * 60 / 15) * 15;
  t.esitDk = Math.round(taban(ESIT) * verim(t.puan) * 60 / 15) * 15;
  return t;
}

const TUZLU = /zeytin|sucuk|pastırma|turşu|işkembe|kelle/i;
const kisaAd = (a) => a.replace(/ \(.*$/, '');
function satirlar(l) {
  return l.map((y) => `<li><a href="/yemek/${y.slug}">${y.gorsel ? `<img class="kc" src="/img/yemek/k/${y.slug}.webp" alt="" width="48" height="36" loading="lazy" decoding="async">` : ''}<span class="ad">${esc(kisaAd(y.ad))}</span><span class="dg">~${saatYaz(y.ayniSaat)} saat</span></a></li>`).join('');
}
function tekil(l) { const g = new Set(); return l.filter((y) => { const k = kisaAd(y.ad).toLocaleLowerCase('tr'); if (g.has(k)) return false; g.add(k); return true; }); }

const SSS = [
  ['Sahurda ne yenirse daha geç acıkılır?', 'Protein ve lifi yüksek, şekeri düşük bir tabak: yumurta, yoğurt, mercimek çorbası, kuru baklagil ve tam buğday ekmeği. Simit, poğaça, açma ve reçel aynı kaloride daha erken bitirir.'],
  ['Sahur seni iftara kadar tok tutar mı?', 'Hayır. Hiçbir yemek 12 saat tok tutmaz. Ama aynı kaloride sahur tabağını değiştirmek acıkma saatini bir saatten fazla geciktirebilir. Bu sayfadaki saatler hesaptır, kişiden kişiye değişir.'],
  ['Sahurda ne susatır?', 'Tuzlu olan her şey: zeytin, turşu, sucuk, pastırma, tuzlu peynir. Peyniri suda bekletmek ya da lor yemek iyi bir çözüm.'],
  ['Sahuru atlasam olur mu?', 'Sahuru atlarsan açlık bir önceki geceden başlar ve iftarda fazla yemek kolaylaşır. Kalkamıyorsan yoğurt, ceviz ve bir muz gibi 3 dakikalık bir tabak hiç yememekten iyidir.'],
  ['Kimler önce doktoruna danışmalı?', 'Diyabet, böbrek, kalp ya da tansiyon hastalığın varsa, düzenli ilaç veya zayıflama iğnesi kullanıyorsan, hamileysen ya da emziriyorsan oruç kararını doktorunla ver. Ramazan planı bu durumlarda kurulmaz.'],
];

const CSS = `
body{background:#0C1D2E}
.wrap{max-width:none;padding:0}
header.top,.rz>section>*,.rz-ic,footer{max-width:688px;margin-left:auto;margin-right:auto}
header.top{padding:14px 16px;background:none}
header.top .logo,header.top .logo i{color:#F6EBDD}
header.top .btn{background:rgba(246,235,221,.14);color:#F6EBDD}
.rz-ust{padding:0 16px 34px;color:#F6EBDD;background:linear-gradient(180deg,#0C1D2E 0%,#15324A 46%,#6E4A45 84%,#C9713E 112%)}
.rz-ust h1{font-size:40px;line-height:1.04;letter-spacing:-.02em;margin:10px auto 14px;text-wrap:balance}
.rz-sehir{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:15px;color:#E4D3BF}
.rz-sehir select{font:600 15px Figtree,system-ui,sans-serif;color:#F6EBDD;background:rgba(246,235,221,.12);border:1px solid rgba(246,235,221,.3);border-radius:999px;padding:9px 14px}
.rz-sehir select option{color:#0F1A13}
.rz-yay{position:relative;margin-top:18px}
.rz-yay svg{display:block;width:100%;height:auto;overflow:visible}
.rz-orta{position:absolute;left:0;right:0;bottom:6px;text-align:center}
.rz-orta b{display:block;font:800 60px/1 'Bricolage Grotesque',sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.rz-orta span{display:block;font-size:15px;color:#F3DFC6}
.rz-uc{display:flex;justify-content:space-between;font-size:14px;color:#F3DFC6;margin-top:8px}.rz-uc b{display:block;font-size:17px;color:#fff;font-variant-numeric:tabular-nums}.rz-uc div:last-child{text-align:right}
.rz-cumle{min-height:50px;font-size:17px;line-height:1.45;margin:14px auto 16px;text-align:center;text-wrap:balance}
.rz-tab{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.rz-tab button{display:flex;flex-direction:column;text-align:left;border:2px solid transparent;border-radius:16px;overflow:hidden;padding:0;background:rgba(12,29,46,.55);color:#F6EBDD;font:600 13px/1.25 Figtree,system-ui,sans-serif;cursor:pointer}
.rz-tab img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}
.rz-tab span{padding:7px 9px 9px}
.rz-tab button[aria-pressed=true]{border-color:#F2B35E;background:#0C1D2E}
.rz-tab button:focus-visible,.rz a:focus-visible,.rz select:focus-visible{outline:3px solid #F2B35E;outline-offset:2px}
.rz-kucuk{font-size:13px;color:#F3DFC6;margin:12px auto 0}
.rz-govde{background:var(--paper);border-radius:28px 28px 0 0;margin-top:-22px;position:relative;padding:28px 16px 10px}
.rz-govde h2:first-child{margin-top:0}
.rz-plan{background:#0C1D2E;color:#F6EBDD;border-radius:24px;padding:22px 18px 20px}
.rz-plan h2{margin:0 0 4px;font-size:27px;line-height:1.1}
.rz-plan>p{margin:0 0 14px;color:#D9CBB9}
.rz-og{display:grid;grid-template-columns:62px 1fr;gap:12px;padding:12px 0;border-top:1px solid rgba(246,235,221,.16)}
.rz-og>b{font:800 17px/1.2 'Bricolage Grotesque',sans-serif;color:#F2B35E;font-variant-numeric:tabular-nums}.rz-og>b small{display:block;font:500 13px Figtree,sans-serif;color:#D9CBB9}
.rz-og ul{list-style:none;margin:0;padding:0}.rz-og li{display:flex;align-items:center;gap:10px;margin:0 0 6px;font-weight:600;font-size:15px;line-height:1.25}.rz-og li small{font-weight:400;color:#D9CBB9;margin-left:auto;white-space:nowrap}
.rz-og img,.rz-og .bos{width:44px;height:33px;border-radius:8px;object-fit:cover;flex:none;background:rgba(246,235,221,.12)}
.rz-og p{margin:2px 0 0;font-size:14px;color:#F3DFC6}
.rz-mad{margin:14px 0 18px;padding:0 0 0 18px;font-size:15px;line-height:1.5}.rz-mad li{margin:4px 0}
.rz-cta{display:block;text-align:center;background:#F2B35E;color:#0C1D2E;text-decoration:none;font:700 18px Figtree,system-ui,sans-serif;border-radius:999px;padding:16px}
.rz-plan .rz-fiyat{margin:10px 0 0;text-align:center;font-size:14px}
.rz-iki{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}
@media (max-width:560px){.rz-iki{grid-template-columns:1fr}.rz-ust h1{font-size:34px}}
.rz-imsak{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}.rz-imsak th{text-align:left;font-weight:600;color:var(--muted);font-size:13px}.rz-imsak td,.rz-imsak th{padding:8px 4px;border-bottom:1px solid var(--line)}
.rz details{border-bottom:1px solid var(--line);padding:12px 0}.rz summary{cursor:pointer;font-weight:600}.rz details p{margin:8px 0 0}
footer{margin:0;padding:26px 16px 34px;max-width:none;background:var(--paper)}
`;

function imsakiye(plaka) {
  let s = '';
  for (let i = 0; i < V.RAMAZAN.gun; i++) {
    const t = V.gunEkle(V.RAMAZAN.bas, i), v = V.vakit(t, plaka);
    s += `<tr><td>${gunYaz(t)}</td><td>${V.dkYazi(v.imsak)}</td><td>${V.dkYazi(v.iftar)}</td></tr>`;
  }
  return s;
}

function ramazanSayfasi(d0) {
  const d = { ...d0, id8: new Map(d0.yemekler.map((y) => [y.id.slice(0, 8), y])) };
  const tabaklar = TABAKLAR.map(([ad, gorsel, k]) => { const t = topla(d, k); return t && { ad, gorsel, dk: t.esitDk }; }).filter(Boolean);
  const v = V.vakit(V.RAMAZAN.bas, 34), son = V.gunEkle(V.RAMAZAN.bas, V.RAMAZAN.gun - 1);
  const saat = { sahur: V.dkYazi(Math.floor((v.imsak - 40) / 5) * 5), iftar: V.dkYazi(v.iftar), gece: '21:00' };
  const ogunAd = { sahur: 'Sahur', iftar: 'İftar', gece: 'Gece' };
  const ornek = Object.entries(ORNEK).map(([o, k]) => {
    const t = topla(d, k); if (!t) return '';
    const bitis = V.dkYazi(Math.round((Math.floor((v.imsak - 40) / 5) * 5 + t.dk) / 15) * 15);
    return `<div class="rz-og"><b>${saat[o]}<small>${ogunAd[o]}</small></b><div><ul>${k.map(([id, , m]) => { const y = d.id8.get(id); return `<li>${y.gorsel ? `<img src="/img/yemek/k/${y.slug}.webp" alt="" loading="lazy">` : '<span class="bos"></span>'}<span>${esc(kisaAd(y.ad))}</span><small>${m}</small></li>`; }).join('')}</ul><p>${Math.round(t.kcal)} kcal · ${Math.round(t.protein)} g protein${o === 'sahur' ? ` · ${bitis} civarına kadar tutar` : ''}</p></div></div>`;
  }).join('');

  const sahur = d.yemekler.filter((y) => ['tr', 'temel'].includes(y.mutfak) && ['kahvalti', 'corba'].includes(y.tur) && y.ayniSaat != null && y.kcal >= 75 && !y.kanonikSlug && !TUZLU.test(y.ad) && !/salata|cacık|^ekmek|yulaf/i.test(y.ad));
  const iyiler = tekil(sahur.filter((y) => y.protein * 4 / y.kcal >= 0.14).sort((a, b) => b.doyuruculuk - a.doyuruculuk));
  // Çorbalar listeyi kaplamasın: en iyi 3 çorba, 5 kahvaltılık
  const iyi = [...iyiler.filter((y) => y.tur === 'corba').slice(0, 3), ...iyiler.filter((y) => y.tur !== 'corba').slice(0, 5)].sort((a, b) => b.doyuruculuk - a.doyuruculuk);
  const kotu = tekil(sahur.slice().sort((a, b) => a.doyuruculuk - b.doyuruculuk).filter((y) => !/serpme/i.test(y.ad))).slice(0, 5);
  const secenek = Object.entries(V.ILLER).sort((a, b) => a[1][0].localeCompare(b[1][0], 'tr')).map(([p, il]) => `<option value="${p}"${p === '34' ? ' selected' : ''}>${il[0]}</option>`).join('');

  const govde = `<div class="rz">
<section class="rz-ust">
  <h1>Sahurda ne yersen kaçta acıkırsın?</h1>
  <div class="rz-sehir"><label for="rz-il">Şehrin</label><select id="rz-il">${secenek}</select><span id="rz-sayac"></span></div>
  <div class="rz-yay">
    <svg viewBox="0 0 340 182" aria-hidden="true">
      <path d="M16 168A154 154 0 0 1 324 168" fill="none" stroke="rgba(246,235,221,.2)" stroke-width="14" stroke-linecap="round"/>
      <path id="rz-tok" d="M16 168A154 154 0 0 1 324 168" fill="none" stroke="#F2B35E" stroke-width="14" stroke-linecap="round" pathLength="100" stroke-dasharray="0 200"/>
      <circle id="rz-nokta" cx="16" cy="168" r="12" fill="#FFF3DF" stroke="#0C1D2E" stroke-width="4"/>
    </svg>
    <div class="rz-orta" aria-live="polite"><b id="rz-saat">10:00</b><span>civarı acıkırsın</span></div>
  </div>
  <div class="rz-uc"><div>İmsak<b id="rz-imsak">${V.dkYazi(v.imsak)}</b></div><div>İftar<b id="rz-iftar">${V.dkYazi(v.iftar)}</b></div></div>
  <p class="rz-cumle" id="rz-cumle"></p>
  <div class="rz-tab" id="rz-tab" role="group" aria-label="Sahur tabağın">${tabaklar.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="false"><img src="/img/yemek/k/${t.gorsel}.webp" alt=""><span>${esc(t.ad)}</span></button>`).join('')}</div>
  <p class="rz-kucuk">Adil olsun diye bütün tabaklar ${ESIT} kalori sayıldı. Saatler besin değerlerinden hesaplanan tahmindir, imsaktan 40 dakika önce yediğin varsayılır. <a href="/yontem" style="color:inherit">Nasıl hesaplıyoruz?</a></p>
</section>

<div class="rz-govde"><div class="rz-ic">
  <div class="rz-plan">
    <h2>Ramazan Tok Planı</h2>
    <p>Bütün Ramazan’ın sahuru ve iftarı, yalnızca Türk yemekleriyle. Örnek bir gün:</p>
    ${ornek}
    <ul class="rz-mad"><li>Porsiyonlar boyuna, kilona ve hedefine göre</li><li>Saatler şehrinin imsak ve iftarına göre</li><li>Her iftar için evde, dışarıda ve 10 dakikalık seçenek</li><li>Haftalık alışveriş listesi ve tarifler</li></ul>
    <a class="rz-cta" href="/tok-plan?ramazan=1" id="rz-cta">Ramazan planımı kur</a>
    <p class="rz-fiyat">Günlük hedeflerin ücretsiz. Tam plan aylık <span data-fiyat="ay">249 ₺</span>, istediğin zaman iptal.</p>
  </div>

  <h2>Sahur sofrasında kim ne kadar dayanır?</h2>
  <p class="alt">Aynı 300 kaloride tahmini tokluk süresi</p>
  <div class="rz-iki"><div><h3>Uzun tutanlar</h3><ul class="liste">${satirlar(iyi)}</ul></div><div><h3>Çabuk bitenler</h3><ul class="liste">${satirlar(kotu)}</ul></div></div>

  <h2>Ramazan rehberi</h2>
  ${rehberKartlari()}

  <h2>İftarda işini kolaylaştıran üç şey</h2>
  <ul class="sebep">
    <li><b>Hurma ve suyla aç, çorbayla devam et.</b> Çorba midede yer kaplar; ana yemeğe daha sakin geçersin.</li>
    <li><b>Tabağın yarısı et ya da baklagil ve salata olsun.</b> Pilav ve pide yanında kalsın, başrolde olmasın.</li>
    <li><b>Suyu iftar ile sahur arasına yay.</b> Sahurda bir anda içilen su seni gün boyu götürmez.</li>
  </ul>

  <h2 id="imsakiye"><span id="rz-ilad">İstanbul</span> imsak ve iftar saatleri</h2>
  <p>Ramazan ${gunYaz(V.RAMAZAN.bas)} ${V.RAMAZAN.yil}’de başlıyor, son oruç ${gunYaz(son)}’ta. Saatler yaklaşıktır, birkaç dakika oynayabilir; orucunu <a href="https://namazvakitleri.diyanet.gov.tr" rel="noopener">Diyanet’in vakitlerine</a> göre tut.</p>
  <details><summary>29 günün tablosu</summary><table class="rz-imsak"><thead><tr><th>Gün</th><th>İmsak</th><th>İftar</th></tr></thead><tbody id="rz-tablo">${imsakiye(34)}</tbody></table></details>

  <h2>Sık sorulanlar</h2>
  ${SSS.map(([s, c]) => `<details><summary>${s}</summary><p>${c}</p></details>`).join('')}
  <div class="cta"><a class="btn" href="/liste/sahurda-tok-tutan-yiyecekler">Sahurda tok tutan yiyecekler listesi</a></div>
</div></div>
</div>
<script src="/vakit.js"></script>
<script>
(function(){
  var T=${JSON.stringify(tabaklar)},V=window.Vakit,AY=${JSON.stringify(AYLAR)},$=function(i){return document.getElementById(i)};
  var sec=0,il=34,ilk=true;
  try{var s=Number(localStorage.getItem('pr_sehir'));if(V.ILLER[s])il=s;}catch(e){}
  $('rz-il').value=il;
  function izle(ad,v){try{window.va('event',{name:ad,data:v||{}})}catch(e){}}
  function sure(dk){var s=Math.floor(dk/60),d=dk%60;return s+' saat'+(d?' '+d+' dakika':'')}
  function gun(){var b=V.bugunTr(),n=V.ramazanGunu(b);return n<0||n>=V.RAMAZAN.gun?V.RAMAZAN.bas:b}
  function ciz(){
    var v=V.vakit(gun(),il),bas=Math.floor((v.imsak-40)/5)*5,t=T[sec],bit=Math.round((bas+t.dk)/15)*15,o=Math.max(0,Math.min(1,(bit-v.imsak)/(v.iftar-v.imsak)));
    var a=Math.PI*(1-o);
    $('rz-tok').setAttribute('stroke-dasharray',(o*100).toFixed(1)+' 200');
    $('rz-nokta').setAttribute('cx',(170+154*Math.cos(a)).toFixed(1));$('rz-nokta').setAttribute('cy',(168-154*Math.sin(a)).toFixed(1));
    $('rz-saat').textContent=V.dkYazi(bit);$('rz-imsak').textContent=V.dkYazi(v.imsak);$('rz-iftar').textContent=V.dkYazi(v.iftar);
    var f=t.dk-T[0].dk,kal=Math.round((v.iftar-bit)/15)*15;
    $('rz-cumle').textContent=sec===0?'Bu sahurla iftara '+sure(kal)+' aç kalırsın. Bir de diğer tabaklara dokun.':f>=15?'Aynı kalorilik simitten '+(f>=60?sure(f):f+' dakika')+' daha geç. İftara '+sure(kal)+' kalır.':'Simitten farkı yok sayılır. İftara '+sure(kal)+' kalır.';
    [].forEach.call($('rz-tab').children,function(b,i){b.setAttribute('aria-pressed',i===sec)});
    $('rz-ilad').textContent=V.ILLER[il][0];
    var n=V.ramazanGunu(V.bugunTr());$('rz-sayac').textContent=n<0?'Ramazan’a '+(-n)+' gün':n<V.RAMAZAN.gun?'Ramazan’ın '+(n+1)+'. günü':'';
  }
  function tablo(){var h='';for(var i=0;i<V.RAMAZAN.gun;i++){var t=V.gunEkle(V.RAMAZAN.bas,i),v=V.vakit(t,il);h+='<tr><td>'+Number(t.slice(8))+' '+AY[Number(t.slice(5,7))-1]+'</td><td>'+V.dkYazi(v.imsak)+'</td><td>'+V.dkYazi(v.iftar)+'</td></tr>'}$('rz-tablo').innerHTML=h}
  $('rz-tab').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;sec=Number(b.dataset.i);if(ilk){ilk=false;izle('rz_tabak')}ciz()});
  $('rz-il').addEventListener('change',function(){il=Number(this.value);try{localStorage.setItem('pr_sehir',il)}catch(e){}izle('rz_sehir');ciz();tablo()});
  $('rz-cta').addEventListener('click',function(){izle('rz_plan')});
  ciz();if(il!==34)tablo();
  fetch('/api/plan?fiyat=tr').then(function(r){return r.ok?r.json():null}).then(function(f){if(f&&f.ay&&f.birim)document.querySelector('[data-fiyat=ay]').textContent=f.birim==='try'?Math.round(f.ay/100)+' ₺':(f.ay/100)+' $'}).catch(function(){});
})();
</script>`;

  return sayfa({
    baslik: `Ramazan ${V.RAMAZAN.yil}: sahurda ne yersen kaçta acıkırsın? · PlateRank`,
    aciklama: 'Sahur tabağını seç, kaçta acıkacağını gör. Sahurda en uzun tok tutan Türk yemekleri, şehrine göre yaklaşık imsak ve iftar saatleri, Ramazan’a özel sahur ve iftar planı.',
    kanonik: `${SITE}/ramazan`, govde, ekCss: CSS + REHBER_KART_CSS, ogGorsel: '/og-ramazan.png',
    jsonld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'PlateRank', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: 'Ramazan', item: `${SITE}/ramazan` }] },
      { '@type': 'FAQPage', mainEntity: SSS.map(([s, c]) => ({ '@type': 'Question', name: s, acceptedAnswer: { '@type': 'Answer', text: c } })) },
    ] },
  });
}

module.exports = { ramazanSayfasi };
