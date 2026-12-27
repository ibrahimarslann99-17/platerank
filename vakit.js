// Ramazan takvimi ve yaklaşık imsak/iftar saati (81 il). Saf fonksiyonlar; sunucuda plan (api/plan.js) ve
// tarayıcıda /ramazan sayfası, ana sayfadaki Ramazan kartı ve Tok Plan aynı dosyayı kullanır (window.Vakit).
// Hesap: güneşin konumu; imsak = güneş ufkun 18 derece altında, iftar = gün batımı + 7 dk temkin (Diyanet usulü).
// Birkaç dakika sapabilir; bu yüzden ekranda hep "yaklaşık" yazar ve kesin vakit için Diyanet'e yönlendirilir.

(function (kok, kur) { if (typeof module === 'object' && module.exports) module.exports = kur(); else kok.Vakit = kur(); })(typeof self !== 'undefined' ? self : this, function () {
// Diyanet takvimi: ilk oruç 8 Şubat 2027, 29 gün, bayram 9 Mart. Yeni yıl gelince yalnız burası değişir.
const RAMAZAN = { yil: 2027, bas: '2027-02-08', gun: 29 };

// plaka: [ad, enlem, boylam]
const ILLER = {
  1: ['Adana', 37.0, 35.32], 2: ['Adıyaman', 37.76, 38.28], 3: ['Afyonkarahisar', 38.76, 30.54], 4: ['Ağrı', 39.72, 43.05], 5: ['Amasya', 40.65, 35.83],
  6: ['Ankara', 39.93, 32.86], 7: ['Antalya', 36.89, 30.7], 8: ['Artvin', 41.18, 41.82], 9: ['Aydın', 37.85, 27.85], 10: ['Balıkesir', 39.65, 27.88],
  11: ['Bilecik', 40.14, 29.98], 12: ['Bingöl', 38.88, 40.5], 13: ['Bitlis', 38.4, 42.11], 14: ['Bolu', 40.74, 31.61], 15: ['Burdur', 37.72, 30.29],
  16: ['Bursa', 40.19, 29.06], 17: ['Çanakkale', 40.15, 26.41], 18: ['Çankırı', 40.6, 33.62], 19: ['Çorum', 40.55, 34.95], 20: ['Denizli', 37.77, 29.09],
  21: ['Diyarbakır', 37.91, 40.24], 22: ['Edirne', 41.68, 26.56], 23: ['Elazığ', 38.68, 39.22], 24: ['Erzincan', 39.75, 39.5], 25: ['Erzurum', 39.9, 41.27],
  26: ['Eskişehir', 39.78, 30.52], 27: ['Gaziantep', 37.07, 37.38], 28: ['Giresun', 40.91, 38.39], 29: ['Gümüşhane', 40.46, 39.48], 30: ['Hakkâri', 37.57, 43.74],
  31: ['Hatay', 36.2, 36.16], 32: ['Isparta', 37.76, 30.55], 33: ['Mersin', 36.8, 34.63], 34: ['İstanbul', 41.01, 28.98], 35: ['İzmir', 38.42, 27.14],
  36: ['Kars', 40.6, 43.1], 37: ['Kastamonu', 41.38, 33.78], 38: ['Kayseri', 38.73, 35.48], 39: ['Kırklareli', 41.74, 27.22], 40: ['Kırşehir', 39.15, 34.16],
  41: ['Kocaeli', 40.77, 29.92], 42: ['Konya', 37.87, 32.48], 43: ['Kütahya', 39.42, 29.98], 44: ['Malatya', 38.35, 38.31], 45: ['Manisa', 38.61, 27.43],
  46: ['Kahramanmaraş', 37.58, 36.93], 47: ['Mardin', 37.31, 40.74], 48: ['Muğla', 37.22, 28.36], 49: ['Muş', 38.74, 41.49], 50: ['Nevşehir', 38.62, 34.71],
  51: ['Niğde', 37.97, 34.68], 52: ['Ordu', 40.98, 37.88], 53: ['Rize', 41.02, 40.52], 54: ['Sakarya', 40.77, 30.4], 55: ['Samsun', 41.29, 36.33],
  56: ['Siirt', 37.93, 41.94], 57: ['Sinop', 42.03, 35.15], 58: ['Sivas', 39.75, 37.02], 59: ['Tekirdağ', 40.98, 27.51], 60: ['Tokat', 40.31, 36.55],
  61: ['Trabzon', 41.0, 39.72], 62: ['Tunceli', 39.11, 39.55], 63: ['Şanlıurfa', 37.16, 38.8], 64: ['Uşak', 38.68, 29.41], 65: ['Van', 38.49, 43.38],
  66: ['Yozgat', 39.82, 34.81], 67: ['Zonguldak', 41.45, 31.79], 68: ['Aksaray', 38.37, 34.03], 69: ['Bayburt', 40.26, 40.22], 70: ['Karaman', 37.18, 33.22],
  71: ['Kırıkkale', 39.85, 33.51], 72: ['Batman', 37.89, 41.13], 73: ['Şırnak', 37.52, 42.46], 74: ['Bartın', 41.63, 32.34], 75: ['Ardahan', 41.11, 42.7],
  76: ['Iğdır', 39.92, 44.05], 77: ['Yalova', 40.65, 29.27], 78: ['Karabük', 41.2, 32.62], 79: ['Kilis', 36.72, 37.12], 80: ['Osmaniye', 37.07, 36.25],
  81: ['Düzce', 40.84, 31.16],
};

// tarih 'YYYY-AA-GG' -> { imsak, iftar } gece yarısından beri dakika (Türkiye saati, UTC+3)
function vakit(tarih, plaka) {
  const il = ILLER[plaka] || ILLER[34], r = Math.PI / 180;
  const n = Date.parse(tarih + 'T12:00:00+03:00') / 86400000 + 2440587.5 - 2451545;
  const g = (357.529 + 0.98560028 * n) * r, q = 280.459 + 0.98564736 * n;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * r, e = (23.439 - 0.00000036 * n) * r;
  const dek = Math.asin(Math.sin(e) * Math.sin(L));
  let ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / r;
  let fark = ((q - ra) % 360 + 540) % 360 - 180;                 // zaman denklemi (derece)
  const ogle = 12 * 60 + 180 - il[2] * 4 - fark * 4;             // güneş öğlesi, dakika
  const aci = (a) => Math.acos((Math.sin(a * r) - Math.sin(il[1] * r) * Math.sin(dek)) / (Math.cos(il[1] * r) * Math.cos(dek))) / r * 4;
  return { imsak: Math.floor(ogle - aci(-18)), iftar: Math.ceil(ogle + aci(-0.833) + 7) };
}
function dkYazi(dk) { dk = ((Math.round(dk) % 1440) + 1440) % 1440; return String(Math.floor(dk / 60)).padStart(2, '0') + ':' + String(dk % 60).padStart(2, '0'); }
function gunEkle(tarih, n) { return new Date(Date.parse(tarih + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
// Türkiye takviminde bugün; Ramazan'ın kaçıncı günü (0 = ilk oruç; başlamadıysa eksi)
function bugunTr(simdi) { return new Date((simdi === undefined ? Date.now() : simdi) + 3 * 3600000).toISOString().slice(0, 10); }
function ramazanGunu(tarih) { return Math.round((Date.parse(tarih) - Date.parse(RAMAZAN.bas)) / 86400000); }
// Bölüm ve plan seçeneği bayrama kadar açık
function ramazanAcikMi(simdi) { return ramazanGunu(bugunTr(simdi)) < RAMAZAN.gun; }
// Plan haftası Ramazan takvimine bağlı: herkes için 8-14, 15-21, 22-28 Şubat ve 1-8 Mart (son hafta 8 gün)
function ramazanHaftasi(simdi) {
  const hafta = Math.max(0, Math.min(3, Math.floor(ramazanGunu(bugunTr(simdi)) / 7)));
  return { hafta, bas: gunEkle(RAMAZAN.bas, hafta * 7), gun: hafta === 3 ? RAMAZAN.gun - 21 : 7 };
}

return { RAMAZAN, ILLER, vakit, dkYazi, gunEkle, bugunTr, ramazanGunu, ramazanAcikMi, ramazanHaftasi };
});
