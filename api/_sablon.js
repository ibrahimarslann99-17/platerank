// Yemek ve liste sayfalarının ortak görünümü: CSS, sayfa iskeleti, liste satırı, yanıt.
const { esc, LIG_RENK, SITE } = require('./_veri.js');

const ONBELLEK = 'public, max-age=0, s-maxage=21600, stale-while-revalidate=604800';

function satir(x) {
  const kucuk = x.gorsel ? `<img class="kc" src="/img/yemek/k/${x.slug}.webp" alt="" width="48" height="36" loading="lazy" decoding="async">` : '';
  return `<li><a href="/yemek/${x.slug}">${kucuk}<span class="lg" style="background:${LIG_RENK[x.lig]}">${x.lig}</span>`
    + `<span class="ad">${esc(x.ad)}</span><span class="dg">${x.doyuruculuk} puan · ${x.kcal} kcal</span></a></li>`;
}

const CSS = `
:root{--paper:#E6EFE8;--card:#fff;--line:#D6E3D9;--ink:#0F1A13;--muted:#5B6B60;--forest:#0E2217;--teal:#1F5C3B;--lime:#D5EC62}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:Figtree,system-ui,-apple-system,'Segoe UI',sans-serif;font-size:17px;line-height:1.55}
a{color:var(--teal)}
.wrap{max-width:720px;margin:0 auto;padding:0 16px 48px}
header.top{display:flex;align-items:center;justify-content:space-between;padding:16px 0}
.logo{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:22px;color:var(--forest);text-decoration:none}
.logo i{font-style:normal;color:var(--teal)}
.btn{display:inline-block;background:var(--forest);color:var(--lime);text-decoration:none;font-weight:600;padding:10px 18px;border-radius:999px;font-size:15px}
.halk{background:var(--forest);color:#fff;border-radius:18px;padding:16px 18px;margin:18px 0}.halk b{color:var(--lime);font-size:17px}.halk p{margin:6px 0 12px;color:#cfe0d4}.halk .btn{background:var(--lime);color:var(--forest)}
nav.yol{font-size:14px;color:var(--muted);margin:4px 0 12px}
nav.yol a{color:var(--muted)}
h1{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:34px;line-height:1.1;margin:0 0 6px;letter-spacing:-.01em}
h2{font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:22px;margin:32px 0 10px}
h3{font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:18px;margin:20px 0 4px}
h3+p{margin-top:0}
.alt{color:var(--muted);margin:0 0 18px}
.kart{background:var(--card);border-radius:22px;padding:20px;box-shadow:0 1px 2px rgba(14,34,23,.05),0 10px 24px -14px rgba(14,34,23,.2)}
.skor{display:flex;align-items:center;gap:18px}
.harf{flex:0 0 84px;height:84px;border-radius:20px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Bricolage Grotesque',sans-serif}
.harf b{font-size:40px;line-height:1}
.harf span{font-size:12px;line-height:1.1;font-weight:600;text-align:center;padding:2px 4px 0}
.puan{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:44px;line-height:1}
.puan small{font-size:16px;font-weight:600;color:var(--muted);margin-left:6px}
.izah{color:var(--muted);font-size:15px;margin-top:4px}
.makro{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:18px}
.makro div{background:var(--paper);border-radius:14px;padding:10px 6px;text-align:center}
.makro b{display:block;font-family:'Bricolage Grotesque',sans-serif;font-size:20px}
.makro span{font-size:12px;color:var(--muted)}
.cevap{font-size:18px}
ul.sebep{padding-left:20px;margin:8px 0 0}
ul.sebep li{margin:4px 0}
ul.liste{list-style:none;padding:0;margin:0}
ul.liste li a{display:flex;align-items:center;gap:12px;padding:11px 4px;border-bottom:1px solid var(--line);text-decoration:none;color:var(--ink)}
ul.liste .lg{flex:0 0 28px;height:28px;border-radius:8px;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-family:'Bricolage Grotesque',sans-serif}
ul.liste .ad{flex:1;min-width:0}
ul.liste .dg{color:var(--muted);font-size:14px;white-space:nowrap}
.not{font-size:14px;color:var(--muted);margin-top:28px}
.cta{margin:32px 0 0;text-align:center}
figure.foto{margin:0 0 16px;border-radius:22px;overflow:hidden;position:relative;background:#cfd9d1;aspect-ratio:4/3}
figure.foto img{display:block;width:100%;height:100%;object-fit:cover}
figure.foto figcaption{position:absolute;right:10px;bottom:8px;font-size:12px;color:#fff;background:rgba(14,34,23,.55);padding:2px 8px;border-radius:999px}
ul.liste img.kc{flex:0 0 48px;height:36px;border-radius:8px;object-fit:cover}
footer{margin-top:40px;font-size:14px;color:var(--muted);text-align:center}
.mutfak-nav{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 8px}
.mutfak-nav a{background:var(--card);border-radius:999px;padding:6px 12px;text-decoration:none;font-size:14px;color:var(--ink)}
/* Tokluk sürgüsü: yemek sayfasının tepesindeki büyük gösterge (1-5 saat) */
.surgu{background:var(--card);border-radius:22px;padding:16px 20px 22px;margin:0 0 16px;box-shadow:0 1px 2px rgba(14,34,23,.05),0 10px 24px -14px rgba(14,34,23,.2)}
.surgu .lab{display:flex;align-items:flex-end;gap:10px;font-size:11px;font-weight:700;color:#9AA59D;letter-spacing:.06em}
.surgu .bars{flex:1;display:flex;align-items:flex-end;gap:4px;height:36px}
.surgu .bars i{flex:1;border-radius:2px;background:#E2E7E3;display:block}
.surgu .sl{position:relative;height:22px;border-radius:12px;background:#EEF1EE;box-shadow:inset 0 1px 3px rgba(0,0,0,.18),0 1px 0 #fff;margin-top:10px}
.surgu .fl{position:absolute;left:0;top:0;bottom:0;border-radius:12px}
.surgu .kb{position:absolute;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:linear-gradient(180deg,#fff,#E9ECE9);box-shadow:0 3px 8px rgba(0,0,0,.25),inset 0 0 0 1px #fff;display:grid;place-items:center;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:17px}
@media (max-width:480px){h1{font-size:28px}.makro b{font-size:16px}.makro div{padding:9px 2px}.harf{flex-basis:76px;height:76px}.harf b{font-size:32px}.harf span{font-size:11.5px}.puan{font-size:38px}}
`;

// alternatlar: [{ dil: 'en', href }] → hreflang bağlantıları (İngilizce karşılığı olan sayfalarda)
// Tokluk sürgüsü HTML'i. saat: 1-5, renk: lig rengi, etiket: [sol, sağ, ondalık ayırıcı]
function surgu(saat, renk, etiket = ['1 SA', '5 SA', ',']) {
  if (saat == null) return '';
  const p = ((saat - 1) / 4) * 100, n = 16;
  const bars = Array.from({ length: n }, (_, k) => `<i style="height:${(6 + k * 1.9).toFixed(1)}px${(k + 0.5) / n * 100 <= p ? `;background:${renk}` : ''}"></i>`).join('');
  const yaz = String(saat).replace('.', etiket[2]);
  return `<div class="surgu" aria-hidden="true"><div class="lab"><span>${etiket[0]}</span><div class="bars">${bars}</div><span>${etiket[1]}</span></div>`
    + `<div class="sl"><span class="fl" style="width:${Math.max(4, p)}%;background:${renk}"></span><span class="kb" style="left:${Math.min(96, Math.max(4, p))}%;color:${renk}">${yaz}</span></div></div>`;
}

// SEO sayfalarından (yemek, liste, kıyas...) site içi geçişleri ölçer: Vercel Analytics'te "seo_gecis".
// nereye: ana_site | ramazan | bildir | yemek | yemek_dizini | kiyas | liste | tok_plan | dil | diger. yer: ust | govde | alt.
// Pro planda event başına en çok 2 alan var; çıkılan sayfa zaten requestPath olarak kaydediliyor.
const GECIS = `<script>document.addEventListener('click',function(e){try{
var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
var u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname)return;
var p=u.pathname,n='diger';
if(a.hreflang)n='dil';
else if(p==='/'||p==='/en')n=u.searchParams.has('bildir')?'bildir':'ana_site';
else if(p==='/yemek'||p==='/en/food')n='yemek_dizini';
else if(p.indexOf('/yemek/')===0||p.indexOf('/en/food/')===0)n='yemek';
else if(p.indexOf('/kiyas')===0||p.indexOf('/en/vs/')===0)n='kiyas';
else if(p.indexOf('/ramazan')===0)n='ramazan';
else if(p.indexOf('/liste')===0)n='liste';
else if(p==='/tok-plan'||p==='/en/plan')n='tok_plan';
window.va('event',{name:'seo_gecis',data:{nereye:n,yer:a.closest('header.top')?'ust':a.closest('footer')?'alt':'govde'}});
}catch(x){}});</script>`;

function sayfa({ baslik, aciklama, kanonik, govde, jsonld, ogGorsel, ekCss, alternatlar, robots }) {
  const og = ogGorsel ? SITE + ogGorsel : `${SITE}/og-v2.png`;
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(baslik)}</title>
<meta name="description" content="${esc(aciklama)}">
<link rel="canonical" href="${kanonik}">
${robots ? `<meta name="robots" content="${robots}">\n` : ''}${(alternatlar || []).map((a) => `<link rel="alternate" hreflang="${a.dil}" href="${a.href}">`).join('\n')}
<meta name="theme-color" content="#E6EFE8">
<meta property="og:type" content="article">
<meta property="og:site_name" content="PlateRank">
<meta property="og:locale" content="tr_TR">
<meta property="og:title" content="${esc(baslik)}">
<meta property="og:description" content="${esc(aciklama)}">
<meta property="og:url" content="${kanonik}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${og}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;600&display=swap">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='44' fill='%23227A54' stroke='%23F5F5F2' stroke-width='6'/%3E%3Ctext x='50' y='66' text-anchor='middle' font-family='Arial Black' font-size='44' font-weight='900' fill='%23FFFFFF'%3ES%3C/text%3E%3C/svg%3E">
<style>${CSS}${ekCss || ''}</style>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};window.va('beforeSend',function(e){try{if(localStorage.getItem('pr_ben')==='1')return null;}catch(x){}return e;});</script>
<script defer src="/_vercel/insights/script.js"></script>
${GECIS}
</head>
<body>
<div class="wrap">
<header class="top"><a class="logo" href="/">Plate<i>Rank</i></a><a class="btn" href="/">Tüm liste</a></header>
${govde}
<footer><a href="/ramazan">Ramazan</a> · <a href="/liste">Listeler</a> · <a href="/yemek">Tüm yemekler</a> · <a href="/kiyas">Karşılaştırmalar</a> · <a href="/yontem">Yöntem</a> · <a href="/">PlateRank ana sayfa</a> · <a href="/en" hreflang="en" lang="en">English</a> · iletisim@platerank.dev</footer>
</div>
</body>
</html>`;
}

function yanit(html, durum = 200, onbellek = ONBELLEK) {
  return new Response(html, {
    status: durum,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': onbellek },
  });
}

module.exports = { ONBELLEK, satir, sayfa, yanit, surgu, CSS, GECIS };
