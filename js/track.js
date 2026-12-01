/* Цепочка посетителя по сайту (без серверов и cookies третьих сторон, только localStorage этого сайта).
   first — самая первая метка s (из какого ролика/поста человек пришёл), живёт 60 дней;
   trail — последние страницы (h главная, a:<статья>, r:<преленд>, g:<тема роутера>).
   При заказе преленд отправляет в M1: s = first (источник), m = последняя метка + число страниц (~N). */
(function (w) {
  var KEY = 'ramon-track', TTL = 60 * 864e5;
  var q = new URLSearchParams(location.search);
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || '{}'); if (d.first && Date.now() - d.first.at > TTL) d = {}; return d; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  var d = load();
  var s = (q.get('s') || q.get('subid') || '').slice(0, 64);
  var internal = !s || s === 'blog' || /^blog-/.test(s);
  if (!internal) {
    if (!d.first) d.first = { s: s, at: Date.now() };
    d.last = s;
  }
  var p = location.pathname;
  var code = /\/articulo\//.test(p) ? 'a:' + (q.get('a') || '') : /\/receta\//.test(p) ? 'r:' + (q.get('p') || q.get('t') || '') : /\/go\//.test(p) ? 'g:' + (q.get('f') || '') : 'h';
  d.trail = (d.trail || []).concat(code).slice(-8);
  d.n = (d.n || 0) + 1;
  save(d);
  // GoatCounter: понятные пути страниц, источник (метка s) вместо реферера, события «клик по офферу» и «заказ»
  var gcPath = code === 'h' ? '/' : '/' + code.replace(':', '/');
  w.goatcounter = {
    path: function () { return gcPath; },
    referrer: function () { return !internal ? 'src:' + s : (document.referrer || ''); }
  };
  function event(name) {
    try { if (w.goatcounter && w.goatcounter.count) w.goatcounter.count({ path: name, title: (d.first && d.first.s) || '', event: true }); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="receta/"], a[href*="/go/"], a[href^="../go/"]');
    if (a) { var m = a.getAttribute('href').match(/[?&](?:p|f)=([^&]+)/); event('offer-click/' + (m ? m[1] : '') + '/from' + gcPath); }
  }, true);
  w.RamonTrack = {
    event: event,
    first: function () { return (d.first && d.first.s) || s || ''; },
    last: function () { return d.last || s || ''; },
    pages: function () { return d.n || 1; },
    trail: function () { return d.trail || []; },
    // метка m для заказа: как человек попал на этот преленд + сколько страниц посмотрел
    orderM: function (m) { return ((m || 'ig') + '~' + (d.n || 1)).slice(0, 64); }
  };
})(window);
