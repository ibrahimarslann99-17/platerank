// Ana sayfadaki Ramazan kartı (yalnız Türkçe sayfa). Ramazan'dan önce gün sayar, oruç saatinde iftara,
// gece imsaka kalan süreyi gösterir; bayramda kendiliğinden kaybolur ve yerine Tok Plan kartı döner.
(function () {
  if (!window.Vakit || document.documentElement.lang !== 'tr') return;
  var V = window.Vakit;
  function sehir() { try { var s = Number(localStorage.getItem('pr_sehir')); return V.ILLER[s] ? s : 34; } catch (e) { return 34; } }
  function sure(dk) { var s = Math.floor(dk / 60), d = Math.round(dk % 60); return (s ? s + ' sa ' : '') + (d || !s ? d + ' dk' : ''); }
  // oran: güneşin yaydaki yeri (0 imsak, 1 iftar); gece ya da Ramazan öncesinde null
  function durum() {
    var simdi = new Date(Date.now() + 3 * 3600000), bugun = V.bugunTr(), n = V.ramazanGunu(bugun);
    if (n >= V.RAMAZAN.gun) return null;
    if (n < 0) return { ust: n === -1 ? 'Bu gece ilk sahur' : 'Ramazan’a ' + (-n) + ' gün', oran: null };
    var dk = simdi.getUTCHours() * 60 + simdi.getUTCMinutes(), v = V.vakit(bugun, sehir()), il = V.ILLER[sehir()][0];
    if (dk < v.imsak) return { ust: 'İmsaka yaklaşık ' + sure(v.imsak - dk) + ' · ' + il, oran: null };
    if (dk < v.iftar) return { ust: 'İftara yaklaşık ' + sure(v.iftar - dk) + ' · ' + il, oran: (dk - v.imsak) / (v.iftar - v.imsak) };
    if (n === V.RAMAZAN.gun - 1) return null;
    return { ust: 'İmsaka yaklaşık ' + sure(1440 - dk + V.vakit(V.gunEkle(bugun, 1), sehir()).imsak) + ' · ' + il, oran: null };
  }
  function yay(oran) {
    var a = Math.PI * (1 - (oran == null ? 0 : oran)), x = 40 + 34 * Math.cos(a), y = 40 - 34 * Math.sin(a);
    return '<svg class="rk-yay" viewBox="0 0 80 46" aria-hidden="true"><path d="M6 40A34 34 0 0 1 74 40" fill="none" stroke="rgba(246,235,221,.28)" stroke-width="5" stroke-linecap="round"/>' +
      (oran == null ? '<path d="M46 14a13 13 0 1 0 7 20 11 11 0 0 1-7-20z" fill="#F2B35E"/>' :
        '<path d="M6 40A34 34 0 0 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" stroke="#F2B35E" stroke-width="5" stroke-linecap="round"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" fill="#FFE2B0"/>') + '</svg>';
  }
  window.ramazanKarti = function () {
    var d = durum(); if (!d) return '';
    return '<a class="rk" href="/ramazan" data-tus="ramazan">' + yay(d.oran) + '<div><small id="rk-ust">' + d.ust + '</small><b>Sahurda ne yersen kaçta acıkırsın?</b><span>Tabağını seç, gör. Ramazan planı da burada.</span></div><i aria-hidden="true">→</i></a>';
  };
  setInterval(function () { var e = document.getElementById('rk-ust'), d = e && durum(); if (d) e.textContent = d.ust; }, 30000);
  var st = document.createElement('style');
  st.textContent = '.rk{margin:0 0 16px;display:flex;align-items:center;gap:14px;padding:16px;border-radius:20px;text-decoration:none;color:#F6EBDD;font-family:Figtree,system-ui,sans-serif;background:linear-gradient(168deg,#0C1D2E 0%,#173448 58%,#7A4A38 118%);-webkit-tap-highlight-color:transparent;transition:transform .12s ease}' +
    '.rk:active{transform:scale(.98)}.rk-yay{width:70px;flex:none}.rk div{flex:1;min-width:0}.rk small{display:block;color:#F2B35E;font-weight:700;font-size:13px}' +
    '.rk b{display:block;font:800 18px/1.2 "Bricolage Grotesque",Figtree,sans-serif;margin:2px 0 4px}.rk span{display:block;font-size:13px;line-height:1.35;color:rgba(246,235,221,.8)}.rk i{font-style:normal;font-size:20px;font-weight:800}';
  document.head.appendChild(st);
  if (document.body.classList.contains('ev') && typeof evTuslariCiz === 'function') evTuslariCiz();
})();
