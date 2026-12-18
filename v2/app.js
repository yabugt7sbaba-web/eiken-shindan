/* 英検で使える大学診断（サイト版・テスト）
   中身は data/tree.js（質問・悩み別アドバイス）と data/r/r<番号>.js（結果1つずつ）。どちらも build_site.py が LINE版から作る。
   画面の切りかえは URL の # で行う（スマホの「戻る」で1つ前の質問に戻れる）。 */
(function () {
  "use strict";
  var T = window.SHINDAN_TREE;
  var app = document.getElementById('app');
  if (!T) {
    app.innerHTML = '<div class="err">読み込めませんでした。時間をおいて、もう一度開いてください。</div>';
    return;
  }
  var B = T.boxes, cache = {}, waiting = {};
  document.getElementById('h1').textContent = T.h1;
  document.getElementById('intro').textContent = T.intro[1];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function em(s) { return esc(s).replace(/(\d+)(校|方式)/g, '<b>$1</b>$2'); }
  /* 質問の補足の「…」は、途中で折り返さない */
  function nb(s) { return esc(s).replace(/「[^」]{1,14}」[ぁ-ん]?/g, '<span class="nw">$&</span>'); }

  /* LINE版の文（行の並び）を、そのまま見やすく出す */
  function lines(L) {
    var h = '', ul = [];
    function flush() { if (ul.length) { h += '<ul class="li">' + ul.join('') + '</ul>'; ul = []; } }
    for (var i = 0; i < L.length; i++) {
      var l = L[i], m;
      if (l.charAt(0) === '・') { ul.push('<li>' + em(l.slice(1)) + '</li>'); continue; }
      flush();
      if (l === '') continue;
      if ((m = /^■(.*)$/.exec(l))) h += '<h4 class="sub">' + em(m[1]) + '</h4>';
      else if ((m = /^【(.+?)】(.*)$/.exec(l))) h += '<p class="kv"><span class="k">' + esc(m[1]) + '</span><span class="v">' + em(m[2]) + '</span></p>';
      else if (l.charAt(0) === '※' || /^（.*）$/.test(l)) h += '<p class="note">' + em(l) + '</p>';
      else h += '<p>' + em(l) + '</p>';
    }
    flush();
    return h;
  }

  function opts(list, one) {
    var h = '<div class="opts' + (one || list.length <= 3 ? ' one' : '') + '">';
    for (var i = 0; i < list.length; i++) {
      h += '<button type="button" class="opt" data-go="' + esc(list[i][1]) + '">' + esc(list[i][0]) + '</button>';
    }
    return h + '</div>';
  }

  /* 質問 */
  function renderQ(id, q) {
    var h = '<section class="quiz">';
    if (q.of) {
      h += '<div class="prog">';
      for (var i = 1; i <= q.of; i++) h += '<i' + (i <= q.step ? ' class="on"' : '') + '></i>';
      h += '</div><div class="qnum">Q' + q.step + ' / ' + q.of + '</div>';
    }
    q.groups.forEach(function (g) {
      h += '<div class="grp"><h2 class="qtitle">' + esc(g.title) + '</h2>' + (g.sub ? '<p class="qsub">' + nb(g.sub) + '</p>' : '') + opts(g.opts) + '</div>';
    });
    if (id !== T.entry) h += '<div class="navrow"><button type="button" class="btn back" data-back>戻る</button></div>';
    return h + '</section>';
  }

  /* 結果 */
  var TAGC = { '英語免除': 'ex', '得点換算': 'cv', '加点': 'ad', '判定優遇': 'pr', '出願資格': 'el' };
  function card(c) {
    return '<article class="u"><div class="u-head"><h3 class="u-name">' + esc(c.t) + '</h3><span class="bf bf-' + (TAGC[c.g] || 'ot') + '">' + esc(c.g) + '</span></div>'
      + '<div class="u-way">' + esc(c.w) + '</div>'
      + (c.p ? '<div class="u-detail">' + esc(c.p) + '</div>' : '')
      + (c.o ? '<div class="u-oth">ほか' + c.o + '方式</div>' : '')
      + '</article>';
  }
  function hero(x) {
    var h = '<section class="hero"><div class="greet">診断おつかれさまでした！</div>';
    if (x.pairs) {
      h += '<div class="cap" style="margin-top:4px">' + esc(x.cap) + '</div><div class="pairs">';
      x.pairs.forEach(function (p) { h += '<div class="pair"><div class="pl">' + esc(p[0]) + '</div><div class="sc"><b>' + p[1] + '</b>校</div></div>'; });
      h += '</div>';
    } else {
      if (x.pre) h += '<div class="sub">' + esc(x.pre) + '</div>';
      if (x.num != null) h += '<div class="sc"><b>' + x.num + '</b>校</div>';
      h += '<div class="cap">' + esc(x.cap) + '</div>';
    }
    if (x.chips && x.chips.length) {
      h += '<div class="chips">' + x.chips.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
    }
    return h + '</section>';
  }
  function goal(L) {
    var m = /^【(.+?)】(.*)$/.exec(L[0]) || [null, '', L[0]];
    return '<section class="goal"><div class="t">' + (m[1] === 'いまの位置' ? '🏆 ' : '🎯 ') + esc(m[1]) + '</div>'
      + (m[2] ? '<div class="big">' + esc(m[2]) + '</div>' : '') + lines(L.slice(1)) + '</section>';
  }
  function cta(c) {
    return '<section class="cta"><p>' + esc(c.body) + '</p><a class="cta-btn" href="' + esc(c.url) + '">' + esc(c.label) + '</a></section>'
      + '<button type="button" class="redo" data-go="q0">' + esc(c.again) + '</button>';
  }
  function renderR(id, r) {
    if (r.k === 'adult') {
      return '<section class="hero"><div class="greet">' + esc(r.main[0]) + '</div><div class="cap" style="margin-top:4px">' + esc(r.main[1]) + '</div></section>'
        + '<section class="panel">' + lines(r.main.slice(2)) + '</section>'
        + '<section class="disc">' + lines(r.disc) + '</section>' + cta(r.cta);
    }
    var h = hero(r.hero) + '<section class="panel">' + lines(r.head) + '</section>';
    if (r.cards.length) h += '<div class="cards">' + r.cards.map(card).join('') + '</div>';
    h += goal(r.next) + '<section class="disc">' + lines(r.disc) + '</section>';
    h += '<section class="ask"><div class="ask-t">📚 ' + esc(r.ask.t) + '</div><h2 class="qtitle">' + esc(r.ask.b) + '</h2>' + opts(r.ask.opts, true) + '</section>';
    h += '<div class="navrow"><button type="button" class="btn back" data-back>答えを変える</button><button type="button" class="btn ghost" data-go="q0">もう一度診断する</button></div>';
    return h;
  }

  /* 悩み別アドバイス */
  function renderA(id, a) {
    var h = '<section class="panel"><h2 class="adv-t">' + esc(a.title) + '</h2>' + lines(a.body) + '</section>';
    var v = T.videos[a.w] || [];
    if (v.length) {
      h += '<h3 class="sec-t">📺 おすすめの動画</h3><div class="vids">';
      v.forEach(function (x) {
        var url = 'https://www.youtube.com/watch?v=' + x.id + (x.start ? '&t=' + x.start + 's' : '');
        h += '<a class="vid" href="' + esc(url) + '" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/' + esc(x.id) + '/mqdefault.jpg" alt="" width="320" height="180" loading="lazy">'
          + '<div><div class="vt">' + esc(x.t) + '</div><div class="vr">▶ ' + esc(x.label) + '</div></div></a>';
      });
      h += '</div>';
    }
    if (a.links.length) {
      h += '<div class="links">';
      a.links.forEach(function (l) { h += '<a class="lnk" href="' + esc(l[1]) + '" target="_blank" rel="noopener">▶ ' + esc(l[0]) + '</a>'; });
      h += '</div>';
    }
    return h + '<section class="disc">' + lines(a.disc) + '</section>' + cta(a.cta);
  }

  function html(id) {
    if (id.charAt(0) === 'r') return renderR(id, cache[id]);
    return B[id].t === 'a' ? renderA(id, B[id]) : renderQ(id, B[id]);
  }
  function render(id) {
    document.body.className = id === T.entry ? '' : 'compact';
    app.innerHTML = html(id);
    window.scrollTo(0, 0);
  }

  /* 結果のデータは、出すときに1つだけ読む */
  window.SHINDAN_R = function (id, data) {
    cache[id] = data;
    var cb = waiting[id];
    delete waiting[id];
    if (cb) cb();
  };
  function load(id, cb) {
    if (waiting[id]) { waiting[id] = cb; return; }
    waiting[id] = cb;
    var s = document.createElement('script');
    s.src = 'data/r/' + id + '.js';
    s.onerror = function () {
      delete waiting[id];
      if (s.parentNode) s.parentNode.removeChild(s);
      app.innerHTML = '<div class="err">結果を読み込めませんでした。電波のよい所で、もう一度お試しください。<button type="button" class="btn next" data-retry>もう一度読み込む</button></div>';
    };
    document.head.appendChild(s);
  }

  function route() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (/^r\d+$/.test(id) && +id.slice(1) < T.rcount) {
      if (!cache[id]) {
        document.body.className = 'compact';
        app.innerHTML = '<div class="loading">結果を出しています…</div>';
        load(id, route);
        return;
      }
    } else if (!B[id]) {
      id = T.entry;
    }
    render(id);
  }
  function go(id) {
    if (location.hash === '#' + id) route();
    else location.hash = id;
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go],[data-back],[data-retry]') : null;
    if (!t) return;
    if (t.hasAttribute('data-go')) go(t.getAttribute('data-go'));
    else if (t.hasAttribute('data-back')) history.back();
    else route();
  });
  window.addEventListener('hashchange', route);

  window.SHINDAN_APP = { html: html, cache: cache };   // 点検用（check.html）
  if (!window.SHINDAN_CHECK) route();
})();
