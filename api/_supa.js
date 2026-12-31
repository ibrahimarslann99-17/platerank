// Sunucu tarafi Supabase erisimi. Bagimlilik yok, dogrudan REST.
// SUPABASE_SERVICE_ROLE_KEY sadece Vercel ortam degiskeninde durur; tarayiciya asla gitmez.

const URL_ = process.env.SUPABASE_URL || 'https://hpxnektzsrdhqzwwkfau.supabase.co';
const SERVIS = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SURE = 8000; // veritabanı takılırsa istek 5 dakika asılı kalmasın

function basliklar(ekstra = {}) {
  return {
    apikey: SERVIS,
    Authorization: `Bearer ${SERVIS}`,
    'Content-Type': 'application/json',
    ...ekstra,
  };
}

async function sorgu(yol, { method = 'GET', body, prefer } = {}) {
  const r = await fetch(`${URL_}/rest/v1/${yol}`, {
    method,
    headers: basliklar(prefer ? { Prefer: prefer } : {}),
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(SURE),
  });
  if (!r.ok) throw new Error(`supabase ${method} ${yol}: ${r.status} ${await r.text()}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

// Tarayicidan gelen kullanici oturumunu dogrular, kullaniciyi dondurur (yoksa null).
async function kullanici(req) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  const r = await fetch(`${URL_}/auth/v1/user`, {
    headers: { apikey: SERVIS, Authorization: h },
    signal: AbortSignal.timeout(SURE),
  });
  return r.ok ? r.json() : null;
}

// Kapi: aktif abonelik ya da iptal edilmis ama donemi bitmemis abonelik.
// Eslesme: kullanici id, e-posta ya da plan id. Plan id sart: odeme ekraninda farkli e-posta yazan
// ve webhook geldiginde henuz giris yapmamis kullanici ancak plan id ile bulunur.
// E-postalar kucuk harfle saklanir; PostgREST or() icinde nokta iceren deger tirnakla verilir.
const UUID_ = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const gecerli = (s) => s.durum === 'aktif' ||
  (s.durum === 'iptal_edildi' && !!s.donem_sonu && Date.parse(s.donem_sonu) > Date.now());
// Gecerli abonelik satiri (email, plan_id) ya da null
async function abonelikBul(userId, email, planId) {
  const e = String(email || '').toLowerCase().replace(/"/g, '');
  const parca = [`email.eq."${e}"`];
  if (userId && UUID_.test(userId)) parca.push(`user_id.eq.${userId}`);
  if (planId && UUID_.test(planId)) parca.push(`plan_id.eq.${planId}`);
  const kosul = `(${parca.join(',')})`;
  const satirlar = await sorgu(`abonelikler?select=email,plan_id,durum,donem_sonu&or=${encodeURIComponent(kosul)}`);
  return (satirlar || []).find(gecerli) || null;
}
async function aboneMi(userId, email, planId) { return !!(await abonelikBul(userId, email, planId)); }

function durumCevir(tip, a) {
  if (tip === 'subscription.revoked') return 'sona_erdi';
  if (a.status === 'active') return a.cancel_at_period_end ? 'iptal_edildi' : 'aktif';
  if (a.status === 'canceled') return a.ended_at ? 'sona_erdi' : 'iptal_edildi';
  if (['past_due', 'unpaid', 'incomplete'].includes(a.status)) return 'odeme_bekliyor';
  return 'sona_erdi';
}

// Polar abonelik nesnesini abonelikler tablosuna yazar: webhook (api/polar-webhook.js) ve
// webhook gelmediginde dogrudan Polar'a soran plan sayfasi (api/plan.js) ayni yolu kullanir.
async function abonelikYaz(a, tip = '') {
  const planId = a.metadata?.plan_id;
  const satir = {
    polar_abonelik_id: a.id,
    email: String(a.customer?.email || '').toLowerCase(),
    plan_id: UUID_.test(planId || '') ? planId : null,
    durum: durumCevir(tip, a),
    donem_sonu: a.current_period_end || null,
    updated_at: new Date().toISOString(),
  };
  if (!satir.polar_abonelik_id || !satir.email) return null;
  if (satir.plan_id) {
    const [p] = await sorgu(`planlar?id=eq.${satir.plan_id}&select=user_id`);
    if (p?.user_id) satir.user_id = p.user_id;
  }
  await sorgu('abonelikler?on_conflict=polar_abonelik_id', { method: 'POST', prefer: 'resolution=merge-duplicates', body: satir });
  return satir;
}

module.exports = { sorgu, kullanici, aboneMi, abonelikBul, abonelikYaz, gecerli };
