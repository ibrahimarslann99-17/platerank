// Sayfaların veri kaynağı. Kural: sayfa fonksiyonları veritabanına HİÇ gitmez.
//   sayfa → /api/veri (CDN'de 10 dk önbellekli tek kapı) → olmazsa depodaki anlık kopya (veri/*.json)
// Veritabanına yalnızca /api/veri gider. Böylece binlerce sayfa isteği aynı anda gelse de veritabanı
// birkaç sorgu görür; veritabanı tamamen dursa bile sayfalar anlık kopyayla açılır (31.12.2026 kesintisi).

const SUPABASE_URL = 'https://hpxnektzsrdhqzwwkfau.supabase.co';
const SUPABASE_KEY = 'sb_publishable_D1jGcv4slm8P3fBsPpbKOA_WkoH2PjJ';
const KAPI = process.env.VERI_KAPISI || 'https://platerank.dev/api/veri';
const DB = process.env.VERI_DB || SUPABASE_URL;

const KAPI_SURE = 2500;            // sayfa, kapıyı en fazla bu kadar bekler
const DB_SURE = 5000;              // kapı, tek bir veritabanı sorgusunu en fazla bu kadar bekler
const TAZE = 10 * 60 * 1000;
const HATADA = 60 * 1000;          // kapı cevap vermediyse bu süre boyunca yeniden denenmez
const HALK_ESIK = 3;               // bu kadar kişi bildirmeden halkın saati gösterilmez

// Yollar düz yazılı olmalı: Vercel, fonksiyona girecek dosyaları require satırından buluyor.
const KOPYA = {
  yemek: () => require('../veri/yemekler.json'),
  'tarif-tr': () => require('../veri/tarif-tr.json'),
  'tarif-en': () => require('../veri/tarif-en.json'),
};
const ADRES = { yemek: '', 'tarif-tr': '?t=tarif-tr', 'tarif-en': '?t=tarif-en' };

async function jsonCek(url, sure, headers) {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(sure) });
  if (!r.ok) throw new Error(`${r.status} ${url.slice(0, 90)}`);
  return r.json();
}

// ---------- veritabanı (yalnızca api/veri.js kullanır) ----------
async function dbSayfali(yol) {
  const sonuc = [];
  for (let bas = 0; bas < 20000; bas += 1000) {
    const parca = await jsonCek(`${DB}/rest/v1/${yol}`, DB_SURE, { apikey: SUPABASE_KEY, Range: `${bas}-${bas + 999}` });
    sonuc.push(...parca);
    if (parca.length < 1000) break;
  }
  return sonuc;
}
const YEMEK_KOLON = 'id,ad,mutfak,kcal,doyuruculuk,protein,lif,yag,seker,tur,kaynak,sadece_malzeme,el_tur,el_miktar,created_at,updated_at';
const TARIF_KOLON = 'yemek_id,sure_dk,kisi,zorluk,malzemeler,adimlar,tok_ipucu,updated_at';

async function dbdenOku(tur) {
  let v;
  if (tur === 'yemek') {
    const [yemekler, meclis] = await Promise.all([
      dbSayfali(`yemekler?select=${YEMEK_KOLON}&yayinda=eq.true&order=created_at.asc,id.asc`),
      // Meclis özeti gelmezse sayfalar hesapla devam eder
      dbSayfali(`meclis_ozet?select=yemek_id,saatli,medyan_dk&saatli=gte.${HALK_ESIK}&order=yemek_id.asc`).catch(() => []),
    ]);
    v = { yemekler, meclis };
  } else {
    v = { tarifler: await dbSayfali(`tarifler?select=${TARIF_KOLON}&dil=eq.${tur.slice(6)}&order=yemek_id.asc`) };
  }
  // Eksik cevap (boş liste, yarım tablo) yayına çıkmasın: yemekler bir anda yarıya inmez.
  if (adet(v) < adet(KOPYA[tur]()) / 2) throw new Error(`eksik veri: ${tur} ${adet(v)}`);
  return v;
}
function adet(v) { return (v.yemekler || v.tarifler).length; }

// ---------- sayfalar ----------
const bellek = {}; // tur -> { v, bitis }
const yolda = {};  // aynı anda gelen istekler tek çekimi paylaşır
let kapiKapali = 0; // kapı bir listede takıldıysa diğerleri onu beklemeden kopyaya geçer
function oku(tur) {
  const b = bellek[tur];
  if (b && Date.now() < b.bitis) return Promise.resolve(b.v);
  if (!yolda[tur]) {
    yolda[tur] = (async () => {
      try {
        if (Date.now() < kapiKapali) throw new Error('az önce de cevap vermedi');
        const v = await jsonCek(KAPI + ADRES[tur], KAPI_SURE);
        if (!adet(v)) throw new Error('boş veri: ' + tur);
        bellek[tur] = { v, bitis: Date.now() + TAZE };
      } catch (e) {
        console.warn('veri kapısı cevap vermedi, kopya kullanılıyor:', tur, e.message);
        if (Date.now() >= kapiKapali) kapiKapali = Date.now() + HATADA;
        bellek[tur] = { v: b ? b.v : KOPYA[tur](), bitis: kapiKapali };
      }
      delete yolda[tur];
      return bellek[tur].v;
    })();
  }
  return yolda[tur];
}

module.exports = { oku, dbdenOku, KOPYA, HALK_ESIK, HATADA };
