// Live AI창작학과 application count from the published Google Sheet (분야,인원).
// The numbers already in the page stay as a fallback if the sheet cannot be read.
(function () {
  var URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSYxum5ED29mgz4X7WveNL3vRD9ImJBhzT7z_gtZst_orWaBGQJ9RxaMA5yKrEI_ukWOvIOQhCLNEUo/pub?gid=1001&single=true&output=csv';
  // display order and color slot (as-0 … as-3); other categories follow in sheet order
  var ORDER = ['영상', '기타 자유 창작물', '포스터, 일러스트', '미정'];
  var box = document.querySelector('[data-apply-status]');
  var badges = document.querySelectorAll('[data-apply-badge]');
  if (!box && !badges.length) return;

  function label(t) { return t.trim().replace(/\s*\/\s*/g, ', '); }
  function esc(t) { return t.replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function parse(csv) {
    var rows = [];
    csv.split(/\r?\n/).slice(1).forEach(function (line) {
      var m = line.match(/^"?(.*?)"?,\s*"?(\d+)"?\s*$/);
      if (m && m[1].trim()) rows.push([label(m[1]), +m[2]]);
    });
    return rows;
  }

  // home badge starts hidden with no number, so a stale count never flashes;
  // it appears with the live count, or without a number if the sheet cannot be read
  function showBadges(total) {
    badges.forEach(function (b) {
      var pill = b.closest('.pill--apply') || b.parentNode;
      if (total == null) b.remove(); else b.textContent = total + '명';
      pill.classList.remove('is-loading');
    });
    badges = [];
  }
  document.querySelectorAll('.pill--apply.is-loading').forEach(function (p) {
    if (!p.querySelector('[data-apply-badge]')) p.classList.remove('is-loading');
  });
  // the post's numbers also wait for the sheet; on failure the built-in numbers show, without a date label
  function showBox() { if (box) box.classList.remove('is-loading'); }
  var timer = setTimeout(function () { showBadges(null); showBox(); }, 5000);

  fetch(URL).then(function (r) { if (!r.ok) throw r.status; return r.text(); }).then(function (csv) {
    var rows = parse(csv);
    if (!rows.length) throw 'empty';
    rows.sort(function (a, b) {
      var x = ORDER.indexOf(a[0]), y = ORDER.indexOf(b[0]);
      return (x < 0 ? 99 : x) - (y < 0 ? 99 : y);
    });
    var total = rows.reduce(function (s, r) { return s + r[1]; }, 0);
    clearTimeout(timer);
    if (badges.length) showBadges(total);
    if (!box) return;
    var slot = function (t, i) { var k = ORDER.indexOf(t); return 'as-' + (k < 0 ? 4 + (i % 2) : k); };
    box.querySelector('[data-apply-total]').textContent = total;
    box.querySelector('[data-apply-bar]').innerHTML = rows.filter(function (r) { return r[1] > 0; }).map(function (r, i) {
      return '<span class="as-seg ' + slot(r[0], i) + '" style="flex:' + r[1] + '" title="' + esc(r[0]) + ' ' + r[1] + '명"></span>';
    }).join('');
    box.querySelector('[data-apply-list]').innerHTML = rows.map(function (r, i) {
      return '<li><i class="as-dot ' + slot(r[0], i) + '" aria-hidden="true"></i><span>' + esc(r[0]) + '</span><strong>' + r[1] + '명</strong></li>';
    }).join('');
    var asof = box.querySelector('[data-apply-asof]');
    asof.innerHTML = '<i class="live-dot" aria-hidden="true"></i>실시간 집계';
    asof.classList.add('is-live');
    showBox();
  }).catch(function () { clearTimeout(timer); if (badges.length) showBadges(null); showBox(); });
})();
