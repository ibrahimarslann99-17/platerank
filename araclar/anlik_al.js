// Depodaki anlık kopyayı (veri/*.json) tazeler: node araclar/anlik_al.js
// Site bu kopyayı yalnızca veritabanına ulaşılamadığında kullanır. Yeni yemek ya da tarif partisinden sonra çalıştır.
const fs = require('fs');
const path = require('path');
const { dbdenOku } = require('../api/_kaynak.js');
const DOSYA = { yemek: 'yemekler.json', 'tarif-tr': 'tarif-tr.json', 'tarif-en': 'tarif-en.json' };
(async () => {
  for (const [tur, ad] of Object.entries(DOSYA)) {
    const v = await dbdenOku(tur);
    fs.writeFileSync(path.join(__dirname, '..', 'veri', ad), JSON.stringify(v));
    console.log(ad, (v.yemekler || v.tarifler).length);
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
