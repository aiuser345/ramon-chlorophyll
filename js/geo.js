/* Общие функции блога: страна посетителя и выбор преленда по теме (та же логика, что в роутере go/). */
(function (w) {
  var q = new URLSearchParams(location.search);
  var memo = null;
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, r) { setTimeout(function () { r(new Error('timeout')); }, ms); })]); }
  function detectGeo() {
    if (memo) return memo;
    var forced = (q.get('geo') || '').toUpperCase();
    if (/^[A-Z]{2}$/.test(forced)) return (memo = Promise.resolve(forced));
    try { var c = sessionStorage.getItem('ramon-geo'); if (c) return (memo = Promise.resolve(c)); } catch (e) {}
    var sources = [
      function () { return fetch('https://get.geojs.io/v1/ip/country.json').then(function (r) { return r.json(); }).then(function (j) { return j.country; }); },
      function () { return fetch('https://api.country.is/').then(function (r) { return r.json(); }).then(function (j) { return j.country; }); }
    ];
    memo = (async function () {
      for (var i = 0; i < sources.length; i++) {
        try { var cc = await withTimeout(sources[i](), 1800); if (/^[A-Z]{2}$/.test(cc || '')) { try { sessionStorage.setItem('ramon-geo', cc); } catch (e) {} return cc; } } catch (e) {}
      }
      var m = (navigator.language || '').match(/-([A-Z]{2})$/i);
      return m ? m[1].toUpperCase() : '';
    })();
    return memo;
  }
  // страница-преленд для темы в стране, с запасными темами (fallback) — как go/
  function pickPage(R, topic, cc) {
    var seen = {};
    function pick(fid) {
      var f = R.funnels[fid];
      if (!f || seen[fid]) return null;
      seen[fid] = 1;
      var opts = (f.geo && f.geo[cc]) || [];
      for (var i = 0; i < opts.length; i++) {
        var pg = opts[i].page && R.pages[opts[i].page];
        if (pg && pg.ready) return { funnel: fid, page: opts[i].page };
      }
      var fb = f.fallback || [];
      for (var j = 0; j < fb.length; j++) { var r = pick(fb[j]); if (r) return r; }
      return null;
    }
    return topic ? pick(topic) : null;
  }
  w.RamonGeo = { detectGeo: detectGeo, pickPage: pickPage, q: q };
})(window);
