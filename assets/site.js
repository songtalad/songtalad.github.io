/* ส่องตลาดโลก – search, schedule and release gating (by date, Asia/Bangkok). ?today=YYYY-MM-DD previews another day. */
var ST = (function () {
  var DAY = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  var MON = ['', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var MONL = ['', 'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var SECT = { food: 'อาหารและเกษตร', beauty: 'ความงามและของใช้', home: 'บ้านและหัตถกรรม' };
  var LINE = 'https://songtalad.com/line', EMAIL = 'hello@songtalad.com';
  var p = new URLSearchParams(location.search).get('today');
  if (!p && document.documentElement.dataset.today) p = document.documentElement.dataset.today;
  var TODAY = /^\d{4}-\d{2}-\d{2}$/.test(p || '') ? p :
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  var keep = p && !document.documentElement.dataset.today ? '?today=' + p : '';
  var B = document.documentElement.dataset.base || '/';
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function d(iso) { var x = iso.split('-').map(Number); return new Date(Date.UTC(x[0], x[1] - 1, x[2])); }
  function th(iso, longday) { var t = d(iso); return (longday === false ? '' : DAY[t.getUTCDay()] + ' ') + t.getUTCDate() + ' ' + MON[t.getUTCMonth() + 1] + ' ' + (t.getUTCFullYear() + 543); }
  var HOUR = p ? 24 : +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', hourCycle: 'h23' }).format(new Date());
  function live(date) { return date < TODAY || (date === TODAY && HOUR >= 8); }   /* each issue goes live at 08:00 Bangkok */
  function out(it) { return it.ready && live(it.date); }
  function link(it) { return B + 'r/' + it.slug + '/index.html' + keep; }
  function sideChip(it) { return it.side ? '<span class="pill ' + it.side + '">' + (it.side === 'import' ? 'ฝั่งนำเข้า' : 'ฝั่งส่งออก') + '</span>' : ''; }
  function gcal(it) {
    var a = it.date.replace(/-/g, ''), n = d(it.date); n.setUTCDate(n.getUTCDate() + 1);
    var b = n.toISOString().slice(0, 10).replace(/-/g, '');
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('ส่องตลาดโลก: ' + it.name) +
      '&dates=' + a + '/' + b + '&details=' + encodeURIComponent('รายงานโอกาสการค้า ' + it.name + ' (พิกัด ' + it.hs + ') ฉบับที่ ' + it.issue + ' ออกวันนี้ที่ https://songtalad.com');
  }
  function icsLinks() {
    var feed = 'webcal://songtalad.com/assets/schedule.ics';
    var apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
    document.querySelectorAll('a.ics').forEach(function (a) {
      a.href = apple ? feed : 'https://calendar.google.com/calendar/render?cid=' + encodeURIComponent(feed);
    });
  }
  function norm(s) { return String(s).toLowerCase().replace(/[\s.\-–·,()\/]/g, '').replace(/[\u0E48-\u0E4C]/g, ''); }
  var DATA = null;
  function load(cb) {
    if (DATA) return cb(DATA);
    fetch(B + 'assets/data.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { DATA = j; cb(j); });
  }
  function upcoming(items, n) {
    return items.filter(function (it) { return !out(it) && it.date >= TODAY; }).slice(0, n || 1e9);
  }
  function released(items) { return items.filter(out).sort(function (a, b) { return a.date < b.date ? 1 : -1; }); }

  /* ---------- pieces ---------- */
  function card(it) {
    return '<a class="card" href="' + link(it) + '"><img loading="lazy" src="' + B + 'assets/img/' + it.slug + '-thumb.jpg" alt="">' +
      '<div><div class="meta">' + sideChip(it) + ' ' + th(it.date) + ' · ฉบับที่ ' + it.issue + '</div><h3>' + esc(it.name) + '</h3><p>' + esc(it.headline) + '</p></div></a>';
  }
  function row(it) {
    var pic = it.photo ? '<img class="rt" loading="lazy" src="' + B + 'assets/photo/' + it.hs + '-t.jpg" alt="">' : '<span class="rt"></span>';
    var name = it.name === 'จะประกาศ' ? '<span class="tbc">สินค้าจะประกาศภายหลัง</span>' : '<b>' + esc(it.name) + '</b> <span class="hs">พิกัด ' + it.hs + '</span> ' + sideChip(it);
    var cal = it.name === 'จะประกาศ' ? '' : '<a class="cal" href="' + gcal(it) + '" target="_blank" rel="noopener">+ ปฏิทิน</a>';
    return '<li>' + pic + '<span class="dt">' + th(it.date) + '</span><span class="nm">' + name + '</span>' + cal + '</li>';
  }
  function schedule(list) {
    if (!list.length) return '<p class="note">ยังไม่มีกำหนดออกใหม่</p>';
    var h = '', wk = '';
    list.forEach(function (it) {
      var t = d(it.date); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7));
      var k = t.toISOString().slice(0, 10);
      if (k !== wk) { if (wk) h += '</ul>'; wk = k; h += '<h3 class="wk">สัปดาห์ที่เริ่ม ' + th(k, false) + '</h3><ul class="sched">'; }
      h += row(it);
    });
    return h + '</ul>';
  }
  function search(items) {
    var q = $('#q'), box = $('#results'); if (!q) return;
    var init = new URLSearchParams(location.search).get('q'); if (init) q.value = init;
    function run() {
      var raw = q.value.trim(), s = norm(raw);
      if (!s) { box.innerHTML = ''; return; }
      var dig = /^\d{2,6}$/.test(s);
      var hits = items.filter(function (it) {
        if (it.name === 'จะประกาศ') return false;
        if (dig) return it.hs.indexOf(s) === 0 || (s.length >= 4 && it.hs.indexOf(s.slice(0, 4)) === 0);
        return norm(it.name + ' ' + it.en + ' ' + it.kw + ' ' + (it.headline || '')).indexOf(s) >= 0 ||
          it.kw.split(' ').some(function (w) { var n = norm(w); return n && n.length > 1 && s.indexOf(n) >= 0; });
      }).sort(function (a, b) { return (out(b) - out(a)) || (a.date < b.date ? -1 : 1); }).slice(0, 8);
      if (!hits.length) {
        box.innerHTML = '<div class="miss"><p>ยังไม่มีรายงาน “' + esc(raw) + '” ในแผน</p><p>บอกเราได้ว่าอยากให้เขียนถึงสินค้านี้ เราจะพิจารณาใส่ในกำหนดออก</p>' +
          '<a class="btn" href="' + LINE + '">บอกทาง LINE</a> <a class="btn ghost" href="mailto:' + EMAIL + '?subject=' + encodeURIComponent('อยากให้เขียนถึง: ' + raw) + '">อีเมลถึงเรา</a></div>';
        return;
      }
      box.innerHTML = '<ul class="hits">' + hits.map(function (it) {
        if (out(it)) return '<li><a href="' + link(it) + '"><b>' + esc(it.name) + '</b> <span class="hs">พิกัด ' + it.hs + '</span> ' + sideChip(it) +
          '<span class="when">ออกแล้ว ' + th(it.date) + ' · อ่านรายงาน →</span><span class="hl">' + esc(it.headline) + '</span></a></li>';
        return '<li class="soon"><div><b>' + esc(it.name) + '</b> <span class="hs">พิกัด ' + it.hs + '</span><span class="when">กำหนดออก ' + th(it.date) + ' · ฉบับที่ ' + it.issue + '</span></div>' +
          '<a class="cal" href="' + gcal(it) + '" target="_blank" rel="noopener">+ ปฏิทิน</a></li>';
      }).join('') + '</ul>';
    }
    q.addEventListener('input', run); run();
  }
  function prelaunch(items) {
    var first = items[0]; var el = $('#prelaunch');
    if (!el || TODAY >= first.date) return;
    var t = d(first.date);
    el.innerHTML = '<div class="soon-card">ฉบับแรกออก <b>' + DAY[t.getUTCDay()] + ' ' + t.getUTCDate() + ' ' + MONL[t.getUTCMonth() + 1] + ' ' + (t.getUTCFullYear() + 543) +
      '</b> · รายงานส่งออก–นำเข้า ฟรี ฉบับละ 2 หน้า ทุกวันจันทร์–ศุกร์</div>';
  }

  if (keep) document.querySelectorAll('a[href^="."]').forEach(function (x) { if (x.getAttribute('href').indexOf('?') < 0 && !/\.(pdf|webp|jpg|ics)$/.test(x.getAttribute('href'))) x.href = x.getAttribute('href') + keep; });
  /* ---------- pages ---------- */
  return {
    home: function () {
      icsLinks();
      load(function (items) {
        search(items); prelaunch(items);
        var mo = $('#mosaic'); if (mo) {
          var pool = released(items).concat(upcoming(items)).filter(function (it) { return it.photo; }).slice(0, 6);
          mo.innerHTML = pool.map(function (it) {
            var t0 = d(it.date), tag = t0.getUTCDate() + ' ' + MON[t0.getUTCMonth() + 1];
            var h = out(it) ? link(it) : B + 'schedule/index.html' + keep;
            return '<a href="' + h + '"><img src="' + B + 'assets/photo/' + it.hs + '-t.jpg" alt=""><span><b>' + esc(it.name) + '</b><small>' + (out(it) ? 'ฉบับที่ ' + it.issue : 'ออก ' + tag) + '</small></span></a>';
          }).join('');
        }
        var r = released(items).slice(0, 3);
        if (r.length) $('#latest').innerHTML = r.map(card).join(''); else $('#latestsec').style.display = 'none';
        $('#upcoming').innerHTML = schedule(upcoming(items, 10));
      });
    },
    archive: function () {
      load(function (items) {
        search(items);
        var r = released(items), f = 'all';
        var chips = [['all', 'ทั้งหมด'], ['export', 'ฝั่งส่งออก'], ['import', 'ฝั่งนำเข้า'], ['food', SECT.food], ['beauty', SECT.beauty], ['home', SECT.home]];
        function draw() {
          $('#chips').innerHTML = chips.map(function (c) { return '<button class="chip' + (c[0] === f ? ' on' : '') + '" data-f="' + c[0] + '">' + c[1] + '</button>'; }).join('');
          var l = r.filter(function (it) { return f === 'all' || it.side === f || it.sector === f; });
          if (!r.length) { $('#archive').innerHTML = '<p class="note">ฉบับแรกออก ' + th(items[0].date) + ' · <a href="' + B + 'schedule/index.html' + keep + '">ดูกำหนดออก</a></p>'; return; }
          $('#archive').innerHTML = l.length ? '<div class="cards">' + l.map(card).join('') + '</div>' : '<p class="note">ยังไม่มีรายงานในกลุ่มนี้</p>';
        }
        $('#chips').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { f = b.dataset.f; draw(); } });
        draw();
      });
    },
    glossary: function () {
      document.querySelectorAll('a.gi').forEach(function (a) { if (!live(a.dataset.date)) a.remove(); });
      document.querySelectorAll('.gl small').forEach(function (s) { if (!s.querySelector('a')) s.remove(); });
      var q = $('#gq'); q.addEventListener('input', function () {
        var v = q.value.trim().toLowerCase();
        document.querySelectorAll('.gl li').forEach(function (li) { li.style.display = !v || li.dataset.s.indexOf(v) >= 0 ? '' : 'none'; });
      });
    },
    schedule: function () { icsLinks(); load(function (items) { $('#upcoming').innerHTML = schedule(upcoming(items)); }); },
    report: function () {
      var a = $('article.rep');
      if (a && !live(a.dataset.date)) {
        a.querySelector('.gate').innerHTML = '<div class="soon-card">ฉบับนี้จะออก <b>' + th(a.dataset.date) + ' เวลา 08:00 น.</b> · <a href="' + LINE + '">เพิ่มเพื่อนใน LINE</a> เพื่อรับทันทีที่ออก</div>';
      }
      load(function (items) { var u = upcoming(items, 5); $('#upcoming').innerHTML = schedule(u); });
    }
  };
})();
