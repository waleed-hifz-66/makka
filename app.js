(function () {
  'use strict';
  var APP = window.APP_NAME || 'تحفيظ القرآن';
  var PAGE = 10, HOSTS = [
    function (n) { return 'https://everyayah.com/data/Minshawy_Murattal_128kbps/' + n + '.mp3'; },
    function (n) { return 'https://mirrors.quranicaudio.com/everyayah/Minshawy_Murattal_128kbps/' + n + '.mp3'; },
    function (n) { return 'https://verses.quran.com/Minshawi/Murattal/mp3/' + n + '.mp3'; }
  ];
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function pad(n) { return ('000' + n).slice(-3); }
  function url(s, a, h) { return HOSTS[h || 0](pad(s) + pad(a)); }
  var Q = null, NAMES = window.NAMES;
  var store = (function () { try { localStorage.setItem('t', '1'); localStorage.removeItem('t'); return localStorage; } catch (e) { return null; } })();
  function load(k, d) { try { var v = store && store.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { if (store) store.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var mem = load('hifz.mem.v1.' + (window.APP_ID || ''), {});
  var S = { view: 'list', s: 1, page: 0, level: '0', filter: 'all', q: '', repeat: 3, auto: true, shown: {}, reps: {}, cur: -1, round: 0, loading: false, err: '', failedIdx: null, installEvt: null, installed: false };
  var app = document.getElementById('app');
  var audio = new Audio(), timer = 0;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bitsOf(s) { var n = Q[s - 1].length, b = (mem[s] || ''); while (b.length < n) b += '0'; return b; }
  function count(s) { return (mem[s] || '').split('1').length - 1; }
  function total() { var t = 0; for (var k in mem) t += count(k); return t; }
  var TOTAL = 6236;
  function hidden(i, n, lv) { if (lv === '1') return i % 3 === 1; if (lv === '2') return i % 3 !== 0; if (lv === '3') return n === 1 ? true : i > 0; if (lv === '4') return true; return false; }
  function btn(label, act, cls, extra) { return '<button class="btn ' + (cls || '') + '" data-a="' + act + '" ' + (extra || '') + '>' + label + '</button>'; }
  function opts(items, cur, act) { return '<div class="row">' + items.map(function (o) { return btn(o[1], act + ':' + o[0], String(cur) === String(o[0]) ? 'sel' : ''); }).join('') + '</div>'; }
  function srcBlock() {
    return '<div class="src"><p>نص القرآن (الرسم العثماني، رواية حفص) من مشروع <a href="https://tanzil.net" target="_blank" rel="noopener">تنزيل (tanzil.net)</a>، الإصدار ١٫١. النص منقول كما هو بدون أي تعديل، والبسملة اتفصلت عن أول آية في السور بس عشان تتعرض لوحدها.</p>' +
      '<p>© ٢٠٠٧–٢٠٢٦ Tanzil Project، رخصة Creative Commons Attribution 3.0. التعديل على النص غير مسموح.</p>' +
      '<p>اتطابق النص مع مصدر تاني (Quran.com) على كل الـ ' + ar(TOTAL) + ' آية. للمراجعة النهائية قبل الحفظ اعتمد على مصحف مطبوع موثوق، والتطبيق مش بديل عن التلقي من شيخ.</p>' +
      '<p>الصوت: تلاوة الشيخ محمد صديق المنشاوي (مرتّل) من <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah.com</a> (ولو وقف بيجرب نسخ تانية من نفس الملفات على Quran.com)، بيتشغل من النت. ما اتأكدتش من مطابقة الصوت للنص كلمة كلمة.</p>' +
      (store ? '' : '<p>تنبيه: المتصفح مش بيسمح بحفظ التقدم هنا.</p>') + '</div>';
  }
  function installBlock() {
    if (S.installed) return '';
    if (S.installEvt) return '<div class="inst">' + btn('ثبّت التطبيق على الموبايل', 'install', 'pri') + '</div>';
    return '';
  }
  function renderList() {
    var t = total();
    var items = NAMES.map(function (n, i) { return { n: n, i: i + 1 }; }).filter(function (x) {
      if (S.filter === 'amma' && x.i < 78) return false;
      if (S.filter === 'mine' && count(x.i) === 0) return false;
      var q = S.q.trim();
      return !q || x.n.indexOf(q) >= 0 || String(x.i) === q;
    });
    var h = '<h1>' + esc(APP) + '</h1><div class="sub">' + (t ? 'محفوظ ' : '') + ar(t) + ' من ' + ar(TOTAL) + ' آية' + (t ? '' : ' محفوظة') + '</div>' +
      '<div class="bar"><i style="width:' + (t / TOTAL * 100) + '%"></i></div>' + installBlock() +
      '<span class="lbl">عرض</span>' + opts([['all', 'كل السور'], ['amma', 'جزء عمّ'], ['mine', 'اللي بدأت فيها']], S.filter, 'filter') +
      '<input type="search" id="q" placeholder="دوّر باسم السورة أو رقمها" value="' + esc(S.q) + '">' +
      '<ul class="list">' + items.map(function (x) {
        var c = count(x.i), n = Q[x.i - 1].length;
        return '<li><button class="item" data-a="open:' + x.i + '"><span class="n">' + ar(x.i) + '</span><span class="nm">' + esc(x.n) + '</span><span class="m' + (c === n ? ' done' : '') + '">' + (c ? ar(c) + ' / ' + ar(n) : ar(n) + ' آية') + '</span></button></li>';
      }).join('') + '</ul>' + (items.length ? '' : '<div class="warn">مفيش نتيجة، جرّب اسم تاني.</div>') + srcBlock();
    app.innerHTML = h;
    var q = document.getElementById('q');
    q.addEventListener('input', function () { S.q = q.value; var p = q.selectionStart; renderList(); var q2 = document.getElementById('q'); q2.focus(); try { q2.setSelectionRange(p, p); } catch (e) {} });
  }
  function renderSurah() {
    var s = S.s, ay = Q[s - 1], pages = Math.ceil(ay.length / PAGE), from = S.page * PAGE, bits = bitsOf(s);
    var h = '<div class="top">' + btn('كل السور', 'back') + '<span class="sub">محفوظ ' + ar(count(s)) + ' من ' + ar(ay.length) + ' آية</span></div>' +
      '<h2>سورة ' + esc(NAMES[s - 1]) + '</h2><span class="lbl">غطّي كلمات الآيات واستذكرها</span>' +
      opts([['0', 'بدون تغطية'], ['1', 'خفيفة'], ['2', 'متوسطة'], ['3', 'أول كلمة بس'], ['4', 'كله مخفي']], S.level, 'level') +
      '<span class="lbl">الاستماع، تكرار كل آية</span>' + opts([[1, '١'], [3, '٣'], [5, '٥'], [10, '١٠']], S.repeat, 'repeat') +
      '<span class="lbl">بعد الآية</span>' + opts([['on', 'كمّل للي بعدها'], ['off', 'وقّف']], S.auto ? 'on' : 'off', 'auto') +
      '<div class="row">' + (S.cur >= 0 ? btn('إيقاف الصوت', 'stop', 'dark') : btn('شغّل من أول الصفحة', 'play:' + from, 'dark')) + '</div>';
    if (S.cur >= 0) h += '<div class="sub">' + (S.loading ? 'جاري تحميل الصوت…' : 'الآية ' + ar(S.cur + 1) + '، المرة ' + ar(S.round) + ' من ' + ar(S.repeat)) + '</div>';
    if (S.err) h += '<div class="warn"><b>الصوت مش شغال</b><br>' + esc(S.err) + '</div><div class="row">' + btn('جرّب تاني', 'play:' + S.failedIdx, 'pri') + btn('افتح الصوت لوحده', 'openaudio:' + S.failedIdx) + '</div>';
    if (s !== 1 && s !== 9) h += '<div class="bism">' + esc(Q[0][0]) + '</div>';
    for (var k = 0; k < PAGE && from + k < ay.length; k++) {
      var idx = from + k, isMem = bits[idx] === '1', words = ay[idx].split(' '), rev = !!S.shown[idx];
      var txt = words.map(function (w, i) { return (!rev && hidden(i, words.length, S.level)) ? '<span class="hide">' + esc(w) + '</span>' : esc(w); }).join(' ');
      h += '<div class="ayah' + (isMem ? ' mem' : '') + (S.cur === idx ? ' play' : '') + '"><p class="t" data-a="reveal:' + idx + '">' + txt + ' <span class="end">﴿' + ar(idx + 1) + '﴾</span></p><div class="row">' +
        btn(isMem ? '✓ حفظتها' : 'حفظتها', 'mem:' + idx, isMem ? 'pri' : '') + btn('كررتها ' + ar(S.reps[idx] || 0), 'rep:' + idx) +
        btn(S.cur === idx ? '■ إيقاف' : '▶ استمع', S.cur === idx ? 'stop' : 'play:' + idx) +
        (S.level !== '0' ? btn(rev ? 'غطّيها' : 'اكشفها', 'reveal:' + idx) : '') + '</div></div>';
    }
    h += '<div class="pager">' + btn('السابق', 'page:' + (S.page - 1), '', S.page === 0 ? 'disabled' : '') + '<span class="sub">الآيات ' + ar(from + 1) + ' إلى ' + ar(Math.min(from + PAGE, ay.length)) + ' من ' + ar(ay.length) + '</span>' + btn('التالي', 'page:' + (S.page + 1), '', S.page >= pages - 1 ? 'disabled' : '') + '</div>' + srcBlock();
    var y = window.scrollY; app.innerHTML = h; window.scrollTo(0, y);
  }
  function render() { if (!Q) return; if (S.view === 'list') renderList(); else renderSurah(); }
  function clearAudio() { clearTimeout(timer); audio.pause(); audio.onended = audio.onerror = audio.onplaying = null; }
  function stop() { clearAudio(); S.cur = -1; S.round = 0; S.loading = false; }
  function play(idx, r, h) {
    h = h || 0; clearAudio();
    S.cur = idx; S.round = r; S.err = ''; S.failedIdx = null; S.loading = true; S.page = Math.floor(idx / PAGE);
    function fail() { clearTimeout(timer); if (h + 1 < HOSTS.length) { play(idx, r, h + 1); return; } stop(); S.failedIdx = idx; S.err = 'الصوت مش شغال دلوقتي. اتأكد إن النت شغال، وبعدين اضغط "جرّب تاني". ولو لسه مش شغال، افتح الصوت لوحده بالزرار.'; render(); }
    audio.onplaying = function () { clearTimeout(timer); if (S.loading) { S.loading = false; render(); } };
    audio.onended = function () { if (r < S.repeat) play(idx, r + 1); else if (S.auto && idx + 1 < Q[S.s - 1].length) play(idx + 1, 1); else { stop(); render(); } };
    audio.onerror = fail;
    timer = setTimeout(fail, 10000);
    audio.src = url(S.s, idx + 1, h); audio.load();
    var p = audio.play(); if (p && p.catch) p.catch(function () { if (S.cur === idx) fail(); });
    render();
  }
  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]'); if (!el) return;
    var a = el.getAttribute('data-a').split(':'), c = a[0], v = a[1];
    if (c === 'filter') S.filter = v;
    else if (c === 'open') { S.s = +v; S.view = 'surah'; S.page = 0; S.shown = {}; S.reps = {}; window.scrollTo(0, 0); }
    else if (c === 'back') { stop(); S.view = 'list'; S.err = ''; window.scrollTo(0, 0); }
    else if (c === 'level') { S.level = v; S.shown = {}; }
    else if (c === 'repeat') S.repeat = +v;
    else if (c === 'auto') S.auto = v === 'on';
    else if (c === 'page') { S.page = +v; S.shown = {}; window.scrollTo(0, 0); }
    else if (c === 'reveal') S.shown[v] = !S.shown[v];
    else if (c === 'rep') S.reps[v] = (S.reps[v] || 0) + 1;
    else if (c === 'mem') { var b = bitsOf(S.s).split(''); b[+v] = b[+v] === '1' ? '0' : '1'; var str = b.join(''); if (str.indexOf('1') < 0) delete mem[S.s]; else mem[S.s] = str; save('hifz.mem.v1.' + (window.APP_ID || ''), mem); }
    else if (c === 'play') { play(+v, 1); return; }
    else if (c === 'stop') stop();
    else if (c === 'openaudio') { window.open(url(S.s, +v + 1, 0), '_blank', 'noopener'); return; }
    else if (c === 'install') { if (S.installEvt) { S.installEvt.prompt(); S.installEvt.userChoice.then(function () { S.installEvt = null; render(); }); } return; }
    render();
  });
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.installEvt = e; render(); });
  window.addEventListener('appinstalled', function () { S.installed = true; S.installEvt = null; render(); });
  if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) S.installed = true;
  app.innerHTML = '<p class="sub">جاري التحميل…</p>';
  (function load(n) { return fetch('quran.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { NAMES = window.NAMES; if (!NAMES) throw 0; Q = d; render(); }).catch(function (e) { if (n < 2) return new Promise(function (ok) { setTimeout(ok, 800); }).then(function () { return load(n + 1); }); throw e; }); })(0).catch(function () { app.innerHTML = '<div class="warn">مقدرتش أحمّل نص القرآن. اتأكد من النت وافتح الصفحة تاني.</div>'; });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
