/* 英検で使える大学診断：結果ページ（LINEの［結果を見る］から開く）
   URL の ?r=<鍵>（8けたの英数字）で data/r/<鍵>.js を読み、その人の結果を出す。中身は build_hybrid.py が LINE版の文から作る。
   質問と、勉強のアドバイスは LINE のまま（このページには出さない）。 */
(function () {
  "use strict";
  var V = '1219';
  var LINE_CHAT = 'https://line.me/R/oaMessage/@316ojdhu/';                                              // 英検アカデミーの公式LINEのトーク
  var LINE_START = 'https://line.me/R/oaMessage/@316ojdhu/?%E3%80%90%E5%A4%A7%E5%AD%A6%E8%A8%BA%E6%96%AD%E3%80%91'; // 【大学診断】を入れた状態で開く
  var app = document.getElementById('app');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function em(s) { return esc(s).replace(/(\d+)(校|方式)/g, '<b>$1</b>$2'); }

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
  /* 結果のあとは LINE に戻ってもらう（次の質問・勉強のアドバイスは LINE で届く） */
  function backToLine(a) {
    return '<section class="back"><div class="back-t">📚 ' + esc(a.t) + '</div>'
      + '<p>LINEのトークに戻って、<span class="nw">「' + esc(a.b) + '」</span>にお答えください。</p>'
      + '<a class="line-btn" href="' + LINE_CHAT + '">LINEのトークに戻る</a></section>';
  }
  function renderR(r) {
    if (r.k === 'adult') {
      return '<section class="hero"><div class="greet">' + esc(r.main[0]) + '</div><div class="cap" style="margin-top:4px">' + esc(r.main[1]) + '</div></section>'
        + '<section class="panel">' + lines(r.main.slice(2)) + '</section>'
        + '<section class="disc">' + lines(r.disc) + '</section>'
        + '<section class="cta"><p>' + esc(r.cta.body) + '</p><a class="cta-btn" href="' + esc(r.cta.url) + '">' + esc(r.cta.label) + '</a></section>'
        + '<a class="line-btn ghost" href="' + LINE_CHAT + '">LINEのトークに戻る</a>';
    }
    var h = hero(r.hero) + '<section class="panel">' + lines(r.head) + '</section>';
    if (r.cards.length) h += '<div class="cards">' + r.cards.map(card).join('') + '</div>';
    h += goal(r.next) + '<section class="disc">' + lines(r.disc) + '</section>';
    return h + backToLine(r.ask);
  }
  function msg(text, buttons) {
    return '<div class="msg"><p>' + text + '</p>' + buttons + '</div>';
  }
  var START_BTN = '<a class="line-btn" href="' + LINE_START + '">LINEで診断する</a>';

  window.SHINDAN_APP = { html: renderR, LINE_CHAT: LINE_CHAT };   // 点検用
  if (window.SHINDAN_CHECK) return;

  var m = /[?&]r=([0-9a-f]{8})(?:[&#]|$)/.exec(location.search) || /^#([0-9a-f]{8})$/.exec(location.hash);
  if (!m) {
    app.innerHTML = msg('このページは、英検アカデミー公式LINEの<span class="nw">「英検で使える大学診断」</span>の結果を出すページです。LINEで<span class="nw">「大学診断」</span>と送ると、診断できます。', START_BTN);
    return;
  }
  var key = m[1];
  window.SHINDAN_R = function (k, data) {
    if (k !== key) return;
    app.innerHTML = renderR(data);
    window.scrollTo(0, 0);
  };
  function load() {
    app.innerHTML = '<div class="loading">結果を出しています…</div>';
    var s = document.createElement('script');
    s.src = 'data/r/' + key + '.js?v=' + V;
    s.onerror = function () {
      if (s.parentNode) s.parentNode.removeChild(s);
      app.innerHTML = msg('結果を読み込めませんでした。電波のよい所で、もう一度お試しください。<br>それでも出ないときは、お手数ですが、LINEでもう一度<span class="nw">「大学診断」</span>と送ってください。',
        '<button type="button" class="line-btn retry" data-retry>もう一度読み込む</button>' + START_BTN.replace('class="line-btn"', 'class="line-btn ghost"'));
    };
    document.head.appendChild(s);
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-retry]') : null;
    if (t) load();
  });
  load();
})();
