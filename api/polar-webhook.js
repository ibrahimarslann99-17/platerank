// /api/polar-webhook  (Tok Plan)
// Polar abonelik olaylarini dinler, abonelikler tablosunu gunceller.
// Imza (Standard Webhooks) dogrulanmadan hicbir sey yazilmaz. Bagimlilik yok.

const crypto = require('crypto');
const { abonelikYaz } = require('./_supa');

const TOLERANS_SN = 5 * 60;

async function hamGovde(req) {
  const parcalar = [];
  for await (const p of req) parcalar.push(typeof p === 'string' ? Buffer.from(p) : p);
  return Buffer.concat(parcalar).toString('utf8');
}

// Polar iki imza duzeni kullaniyor (https://polar.sh/docs/integrate/webhooks/delivery):
// 8 Eylul 2026'dan sonra uretilen sirlarda anahtar, "whsec_" sonrasinin base64 cozulmus hali (Standard Webhooks);
// daha eskilerde sirrin tamami ham haliyle. Hangisi oldugu sirdan anlasilmadigi icin ikisi de denenir.
function anahtarlar(sir) {
  const l = [Buffer.from(sir, 'utf8')];
  if (sir.startsWith('whsec_')) {
    const b = Buffer.from(sir.slice(6), 'base64');
    if (b.length >= 16) l.push(b);
  }
  return l;
}
function imzaGecerli(govde, h, sir) {
  const id = h['webhook-id'];
  const zaman = h['webhook-timestamp'];
  const imzalar = h['webhook-signature'];
  if (!id || !zaman || !imzalar || !sir) return false;
  if (Math.abs(Date.now() / 1000 - Number(zaman)) > TOLERANS_SN) return false;

  const beklenenler = anahtarlar(sir.trim()).map((k) => crypto.createHmac('sha256', k).update(`${id}.${zaman}.${govde}`).digest());
  return String(imzalar).split(' ').some((parca) => {
    const [surum, imza] = parca.split(',');
    if (surum !== 'v1' || !imza) return false;
    const b = Buffer.from(imza, 'base64');
    return beklenenler.some((x) => b.length === x.length && crypto.timingSafeEqual(b, x));
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  let olay;
  try {
    const govde = await hamGovde(req);
    if (!imzaGecerli(govde, req.headers, process.env.POLAR_WEBHOOK_SECRET)) {
      console.error('polar-webhook: imza gecersiz', req.headers['webhook-id'] || ''); // sessiz kalirsa odeyenin plani kilitli kalir
      return res.status(403).end();
    }
    olay = JSON.parse(govde);
  } catch (e) {
    console.error(e);
    return res.status(400).end();
  }

  if (!String(olay.type || '').startsWith('subscription.')) return res.status(202).end();

  try {
    await abonelikYaz(olay.data || {}, olay.type);
    return res.status(202).end();
  } catch (e) {
    console.error(e);
    return res.status(500).end(); // Polar tekrar dener
  }
};
