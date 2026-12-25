/* 英検で使える大学診断：結果ページ（12/21 のデザイン案A を、全部の結果に入れた版）
   ・URL の ?r=<鍵>（8けたの英数字）で、その人の結果を出す。鍵は LINE の［結果を見る］のボタンに入っている物（1219 版と同じ）。
   ・データは1つ：data.bin（gzip で縮めた物。ページの中で開く）を先に読み、開けない端末では data.js を読む。どちらも build_kekka_anA.py が作る。
   ・大学の一覧・校数・「次の目標」の方式は、全1,765方式から、ページの中で絞り込む
     （どの段階で使えるかの印は、作る時に LINE版と同じ判定で入れてある）。カードの短い文・次の目標の例・注意書きは LINE版の文をそのまま使う。
   ・12/22 夕（1222b）：「大学受験には、準1級が有利」のエリア（p1Html）を足し、「あと2問」の所を無料相談に変えた。データは build_kekka_1222b.py が作る。
   ・12/23（1223a）：「方式」が点数に見える、という声で、「次の目標」と「準1級が有利」の所の言い方を「入試」「大学」に変えた（goalHtml・tiersHtml・p1Html・listParts・exParts）。データは同じ物。
     「N校が新しく候補に」にすると、いまも使える大学まで「新しい」と読めるので、「N校の入試が新しく候補に」にしている（388通りのうち、全部の大学が新しいのは27通りだけ）
   ・12/25（1225a）：①一覧の上に大学名の検索欄（norm・hit・applyQ） ②「級ごとの点数」の表（lvHtml。行の 14 番目と D.V。リサーチタブのV列）
     ③大学名を大きく・太字は大学名と点数だけ・色は紺と黄だけ（得点換算などの区別は、しるしの絵と文字）。データは build_kekka_1225.py が作る。
   ・点検：node check_kekka_1225.js（出る大学・方式は 1223a と同じか・点数の表がV列と同じか・検索欄を、787通りで見る） */
(function () {
  'use strict';
  var V = '1225a';
  var LINE_CHAT = 'https://line.me/R/oaMessage/@316ojdhu/';                                              // 英検アカデミーの公式LINEのトーク
  var LINE_START = 'https://line.me/R/oaMessage/@316ojdhu/?%E3%80%90%E5%A4%A7%E5%AD%A6%E8%A8%BA%E6%96%AD%E3%80%91'; // 【大学診断】を入れた状態で開く
  var CONTACT = 'https://eiken-academy.com/contact/?utm_source=line&utm_medium=daigaku_shindan&utm_campaign=line_daigaku_shindan&utm_content=kekka'; // 無料相談（結果ページから、と分かる印つき）
  var YEAR = '2027年度入試の情報';

  var D, R, S, UN, CI, BK;
  function setData(d) {
    D = d; R = d.rows; S = d.S; UN = d.unis; CI = {};
    d.ctx.forEach(function (c, i) { CI[c] = i; });
    BK = {};
    Object.keys(d.res).forEach(function (k) { BK[d.res[k].b] = k; });   // 答えの組み合わせ → 鍵（準1級のエリアで、同じ条件の「準1級に合格」の結果を引く）
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- しるしの絵（案Aと同じ。試験免除だけ足した） ---------- */
  var P = {
    cv: '<path d="M4 8.5h14.5l-3.6-3.6M20 15.5H5.5l3.6 3.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    ex: '<path d="M5 6.5l5.5 5.5L5 17.5M12.5 6.5L18 12l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    ad: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    el: '<path d="M6 3.5h8.5L19 8v12.5H6z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M9.2 13.6l2.3 2.3 4-4.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
    ref: '<path d="M6 3.5h12v17H6z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M9 9h6M9 13h6M9 17h3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    chev: '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    right: '<path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    arrow: '<path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
    star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="currentColor"/>',
    target: '<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/>',
    crown: '<path d="M3.5 8l4.5 4 4-6.5 4 6.5 4.5-4-1.8 10.5H5.3z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>',
    warn: '<path d="M12 3.5l9.5 16.5h-19z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M12 10v4.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M12 11v5.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.3" fill="currentColor"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.3" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M15.3 15.3l5 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    chat: '<path d="M12 4c-5 0-9 3.2-9 7.3 0 2.5 1.5 4.7 3.8 6l-.8 3 3.5-1.8c.8.2 1.6.3 2.5.3 5 0 9-3.3 9-7.5S17 4 12 4z" fill="currentColor"/>'
  };
  function ico(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>'; }
  function svgS(n, s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true">' + P[n] + '</svg>'; }
  var TAP = '<span class="tap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11.5m0-.8a1.5 1.5 0 0 1 3 0V16a5.5 5.5 0 0 1-5.5 5.5h-1a5 5 0 0 1-4-2l-3.2-4.6a1.5 1.5 0 0 1 2.4-1.8L9 14.5V11"/></svg>タップで条件を表示</span>';

  /* ---------- 使い方のしるし（行の 8 番目の数の印。build_kekka_anA.py の cats と同じ） ---------- */
  var BIT = { ex: 1, cv: 2, ad: 4, el: 8, ref: 16, tk: 32 };
  var ORDER = ['cv', 'ex', 'ad', 'el', 'ref', 'tk'];
  var CAT = {
    cv: { l: '得点換算', i: 'cv', d: '英検のスコアを、英語の点数に置きかえる方式です。' },
    ex: { l: '試験免除', i: 'ex', d: '英検の級やスコアによって、入試の試験（多くは英語）が免除される方式です。点数の扱いは大学ごとに違います。' },
    ad: { l: '加点', i: 'ad', d: '英検の級やスコアに応じて、入試の点数が足される方式です。' },
    el: { l: '出願資格', i: 'el', d: '英検の級やスコアが、出願の条件（または条件の1つ）になる方式です。' },
    ref: { l: '提出・参考', i: 'ref', d: '級やスコアの基準がなく、提出するだけ・参考にされるだけの方式です。出せば有利になる、とは限りません。' },
    tk: { l: '特待', i: 'star', d: '' }
  };
  var GCAT = { '得点換算': 'cv', '英語免除': 'ex', '加点': 'ad', '判定優遇': 'ad', '出願資格': 'el', '英検を活用': 'cv' };   // カードの札 → しるし
  var PLAIN = { '得点換算': 1, '加点': 1, '出願資格': 1, '英語試験の免除': 1, 'みなし得点': 1, '加算': 1 };   // しるしと同じことしか書いていない使い方は［］で出さない
  var KIND = ['私立', '国立', '公立', '国公立'];
  function cats(bits) { return ORDER.filter(function (c) { return bits & BIT[c]; }); }
  function pill(c) { return '<span class="pl">' + ico(CAT[c].i) + CAT[c].l + '</span>'; }   // 12/25：色を分けるのをやめて、絵と文字だけで見せる
  /* 大学名：入りきらない時に、変な所で折れないようにする（「…女子」「大学」などの前で折る） */
  function uname(n) {
    return esc(n).replace(/(.)(?=(?:外国語|女子|工業|商科|医科|薬科|理科|歯科|国際|文化|福祉|看護|保健|医療|科学|教育|経済|産業|学院|学園|県立|市立|専門職|アジア|太平洋|大学|（))/g, '$1<wbr>').replace(/（([^（）]*)）/g, '<span class="par">（$1）</span>');
  }
  /* 点数を太くする（「100点」「80%」「満点」。「200点満点」は配点なので太くしない） */
  function ptB(s) {
    return esc(s).replace(/((?:\d+(?:\.\d+)?〜)?\d+(?:\.\d+)?(?:点|%|％|割|倍|ポイント))(?!満点)/g, '<b>$1</b>').replace(/(^|[^点0-9])満点(?![のは])/g, '$1<b>満点</b>');
  }
  function txt(i, c) { return S[R[i][9 + c]]; }   // c：0 学部・学科／1 入試方式／2 使い方／3 必要な級・CSEスコア／4 級の合否
  function T(i) { return D.T[i]; }

  /* ---------- 答えの組み合わせ（箱の名前）と、絞り込み ---------- */
  var Q4C = { k: 'kokkou', s: 'shiritsu', a: 'all' };
  var Q6C = { b: 'bun', r: 'ri', i: 'intl', a: 'all' };
  function boxOf(b) {
    var m = /^(H|J)_([A-Za-z0-9]+)_([ksa])([0-4])([bria])$/.exec(b);
    if (!m) return { K: 'A', st: b.replace(/^社会人_/, '') };
    return { K: m[1], st: m[2], q4: Q4C[m[3]], q5: +m[4], q6: Q6C[m[5]] };   // q5：1 首都圏・2 関西・3 東海・4 その他の地域・0 こだわらない
  }
  function match(i, bx) {
    var r = R[i];
    if (bx.q4 === 'kokkou' && r[4] === 0) return false;
    if (bx.q4 === 'shiritsu' && r[4] !== 0) return false;
    if (bx.q5 && r[5] !== bx.q5) return false;
    if (bx.q6 === 'bun') return r[6] !== 2;            // 文系・文理両方
    if (bx.q6 === 'ri') return r[6] !== 1;             // 理系・文理両方
    if (bx.q6 === 'intl') return (r[3] & 1) === 1;     // 国際系（リサーチタブ T列）
    return true;
  }
  function elig(i, ctx) { return ((R[i][2] >> CI[ctx]) & 1) === 1; }
  /* 大学ごとにまとめる（shindan_logic.by_univ と同じ並び：表示順。国際系は国際優先の行を先に） */
  function byUniv(idx, intl) {
    var a = idx.slice().sort(function (x, y) {
      var rx = R[x], ry = R[y];
      if (intl) {
        var p = ((rx[3] & 2) ? 0 : 1) - ((ry[3] & 2) ? 0 : 1);
        if (p) return p;
      }
      return (rx[1] - ry[1]) || (x - y);
    });
    var out = [], at = {};
    a.forEach(function (i) {
      var u = R[i][0];
      if (!(u in at)) { at[u] = out.length; out.push([u, []]); }
      out[at[u]][1].push(i);
    });
    return out;
  }
  function model(key) {
    var res = D.res[key];
    if (!res) return null;
    var bx = boxOf(res.b), m = { key: key, res: res, bx: bx };
    if (bx.K === 'A') return m;
    var intl = bx.q6 === 'intl', i, n = R.length;
    if (bx.st === 'S0') {   // 準2級より前：準2級に合格すると／2級に合格すると（どちらも、そこまでに使える方式の全部）
      var a1 = [], a2 = [];
      for (i = 0; i < n; i++) {
        if (R[i][7] === 2 || !match(i, bx)) continue;
        if (elig(i, 'P2a')) a1.push(i);
        if (elig(i, 'G2a')) a2.push(i);
      }
      m.l1 = byUniv(a1, intl);
      m.l2 = byUniv(a2, intl);
      return m;
    }
    var cur = bx.st, nc = bx.K === 'H' ? D.next[cur] : null, u = [], tk = [], nx = [];
    for (i = 0; i < n; i++) {
      if (!match(i, bx)) continue;
      var now = elig(i, cur);
      if (now) (R[i][7] === 2 ? tk : u).push(i);
      if (nc && R[i][7] !== 2 && !now && elig(i, nc)) nx.push(i);   // 次の目標で新しく使える方式（shindan_logic.newly と同じ）
    }
    m.u = byUniv(u, intl);
    m.tk = byUniv(tk, intl);
    if (nc) m.nx = byUniv(nx, intl);
    return m;
  }

  /* ---------- 画面に出す物をそろえる ---------- */
  function kindOf(i) { return KIND[R[i][4]]; }
  function uniObjs(groups, tkMap) {
    return groups.map(function (g) {
      var c = 0;
      g[1].forEach(function (i) { c |= R[i][8]; });
      return { id: g[0], n: UN[g[0]], k: kindOf(g[1][0]), ways: g[1], tk: (tkMap && tkMap[g[0]]) || null, c: c };
    });
  }
  function nWays(us) { return us.reduce(function (n, u) { return n + u.ways.length; }, 0); }
  function splitLabel(s) {   // 「2級に合格（CSE 1980以上）」→［2級に合格, CSE 1980以上］
    var m = /^(.+?)（(.+)）$/.exec(s);
    return m ? [m[1], m[2]] : [s, ''];
  }
  var NOW = {
    P2a: ['準2級・準2級プラス', 'CSE 1728以上'], P2b: ['準2級・準2級プラス', 'CSE 1950以上'],
    G2f: ['2級は不合格', 'CSE 1728以上'],
    G2a: ['2級', 'CSE 1980以上'], G2b: ['2級', 'CSE 2100以上'], G2c: ['2級', 'CSE 2200以上'],
    PG1a: ['準1級', 'CSE 2304以上'], PG1b: ['準1級', 'CSE 2500以上'], G1: ['1級', 'CSE 2630以上']
  };
  function prep(m) { return addP1(prepBase(m)); }
  function prepBase(m) {
    var res = m.res, bx = m.bx, x = { m: m, res: res, bx: bx, sc: {} };
    if (bx.K === 'A') return x;
    x.head = res.h.map(T); x.next = res.n.map(T); x.disc = res.d.map(T);
    x.shibou = (x.head.filter(function (l) { return /^【志望】/.test(l); })[0] || '').replace(/^【志望】/, '');
    function pick(re) { return x.head.filter(function (l) { return re.test(l); })[0] || ''; }
    x.unknown = pick(/^（スコアが分からない方は/);
    x.warn = pick(/^（合格していなくても/).replace(/^（|）$/g, '');
    x.area = pick(/^※エリアを/).replace(/^※/, '');
    x.nara = pick(/^※カードの「〜なら」/).replace(/^※/, '').replace('カードの', '');
    x.jhs = pick(/^大学入試で使える英検は/);
    x.s0intro = pick(/^大学入試で英検を使える方式の多くは/);
    var lab0 = /^【(.+?)】(.*)$/.exec(x.next[0] || '') || [null, '', ''];
    x.goalKind = lab0[1]; x.goal = lab0[2];
    x.qall = bx.q4 === 'all';
    if (bx.st === 'S0') {
      x.L = [uniObjs(m.l1), uniObjs(m.l2)];
      x.tiers = [];
      x.next.forEach(function (l) {
        var t = /^■(.+?)すると…/.exec(l);
        if (t) x.tiers.push({ label: t[1], notes: [] });
        else if (l.charAt(0) === '※' && x.tiers.length) x.tiers[x.tiers.length - 1].notes.push(l);
        else if (/^早めに/.test(l)) x.s0end = l;
      });
      x.ex = [res.x1, res.x2];
      [0, 1].forEach(function (k) {
        x.sc['l' + (k + 1)] = { k: 'l' + (k + 1), unis: x.L[k], lead: exLeads(x.ex[k]), label: x.tiers[k].label };
      });
      return x;
    }
    var tkMap = {};
    m.tk.forEach(function (g) { tkMap[g[0]] = g[1]; });
    x.U = uniObjs(m.u, tkMap);
    x.byId = {};
    x.U.forEach(function (u) { x.byId[u.id] = u; });
    x.TONLY = m.tk.filter(function (g) { return !x.byId[g[0]]; }).map(function (g) {   // 特待の方式だけがある大学（校数には入れない）
      return { id: g[0], n: UN[g[0]], k: kindOf(g[1][0]), ways: [], tk: g[1], c: BIT.tk, tOnly: true };
    });
    x.ntoku = m.tk.length;
    x.nkok = x.U.filter(function (u) { return u.k !== '私立'; }).length;
    x.MAIN = res.c.map(function (c) {
      var card = D.C[c[0]], u = x.byId[c[3]], dep = card[0].indexOf(u.n) === 0 ? card[0].slice(u.n.length).trim() : '';
      return { card: card, o: c[1], u: u, lead: { row: c[2], c: GCAT[card[2]] || 'ref', w: card[1], e: card[3], d: dep ? [dep] : [] } };
    });
    var leadU = {};
    x.MAIN.forEach(function (mm) { leadU[mm.u.id] = mm.lead; });
    x.sc.u = { k: 'u', unis: x.U, extra: x.TONLY, lead: leadU, toku: true };
    if (m.nx) {
      x.NX = uniObjs(m.nx);
      x.ex = [res.x || []];
      x.sc.nx = { k: 'nx', unis: x.NX, lead: exLeads(res.x || []), label: x.goal };
    }
    return x;
  }
  /* 12/22：準1級がまだ次の目標に出ていない人（D.p1 の段階）に、「大学受験には、準1級が有利」のエリアを足す。
     大学の一覧・主な10校は、同じ条件の「準1級に合格（CSE 2304以上）」の結果（H_PG1a）と同じ物。点が上がる例は D.up・D.upc（build_kekka_1222b.py が、要項と突き合わせた方式だけから選ぶ） */
  function addP1(x) {
    var bx = x.bx, on = D.p1 && D.p1[bx.K];
    if (!on || on.indexOf(bx.st) < 0) return x;
    var code = x.res.b.slice(-3), p = prepBase(model(BK['H_PG1a_' + code])), has2 = bx.K === 'H' && (bx.st === 'G2a' || bx.st === 'G2b');
    p.from = has2 ? 'いま' : '2級';
    p.fromN = has2 ? nWays(x.U) : model(BK['H_G2a_' + code]).u.reduce(function (n, g) { return n + g[1].length; }, 0);
    p.toN = nWays(p.U);
    p.up = D.upc[code][0].map(function (j) { return D.up[j]; });
    p.upOut = D.upc[code][1];
    x.p1 = p;
    x.sc.p1 = { k: 'p1', unis: p.U, extra: p.TONLY, lead: p.sc.u.lead, toku: true, label: '準1級に合格（CSE 2304以上）' };
    return x;
  }
  function exLeads(list) {   // 「たとえば」の例（LINE版の1行を分けた物）→ 大学ごとの、いちばん上に出す短い文
    var o = {};
    (list || []).forEach(function (e) {
      o[R[e[0]][0]] = { row: e[0], c: cats(R[e[0]][8])[0], w: e[2], e: e[3], d: e[1] ? [e[1]] : [] };
    });
    return o;
  }

  /* ---------- 級ごとの点数（12/25。リサーチタブのV列。1つの文を、前置き h・段 t［条件, 点］・補足 n か、文だけ p に分けて持っている） ---------- */
  function lvRow(c, v, wide) {
    c = c.replace(/(^|[^\d〜E×.])(\d{4})(?!\d)/g, '$1CSE$2');   // 2つめからの段は「2300」のように数字だけなので、CSE を付ける
    var m = /^([^（）]+)（([^（）]+)）$/.exec(c), a = m ? m[1] : c, b = m ? m[2] : '';
    return '<div class="lv-r' + (v == null || wide ? ' w' : '') + '"><span class="lv-c">' + esc(a) + (b ? '<small>' + esc(b) + '</small>' : '') + '</span>'
      + (v == null ? '' : '<span class="lv-v">' + (/^\d+点満点$/.test(v) ? '<b>' + v + '</b>' : ptB(v)) + '</span>') + '</div>';
  }
  function lvHtml(v) {
    if (!v) return '';
    var B = D.V[v - 1], one = B.length === 1, h1 = one && B[0].h && B[0].h.length <= 14 && B[0].h.indexOf('（') < 0 ? B[0].h : '';
    var self = one && B[0].p && /^級ごとの点数/.test(B[0].p);   // 「級ごとの点数は、募集要項で確認」は、見出しと同じ言葉なので見出しを出さない
    return '<div class="lv">' + (self ? '' : '<div class="lv-h">級ごとの点数' + (h1 ? '<small>（' + esc(h1) + '）</small>' : '') + '</div>') + B.map(function (x) {
      if (x.p) return '<p class="lv-p">' + ptB(x.p) + '</p>';
      var wide = x.t.some(function (r) { return r[1] && (r[1].length > 13 || (r[1].length > 9 && r[0].length > 24)); });   // 点の所が長い文の表は、条件の下に点を出す（段ごとに形が混ざらないように、表ごとにそろえる）
      return (x.h && !h1 ? '<div class="lv-s">' + esc(x.h) + '</div>' : '') + x.t.map(function (r) { return lvRow(r[0], r[1], wide); }).join('')
        + (x.n ? '<p class="lv-n">' + x.n.map(function (n) { return esc(n.replace(/^（|）$/g, '')); }).join('。') + '</p>' : '');
    }).join('') + '</div>';
  }
  function ptsOf(s) {
    var o = {}, m, re = /(\d+(?:\.\d+)?)\s*(点|%|％|割|倍|ポイント)/g;
    while ((m = re.exec(s))) o[m[1] + m[2]] = 1;
    return o;
  }
  /* 表の点数が、その文にもう全部出ているか（出ていれば、同じ所に表は重ねない） */
  function covered(v, s) {
    var T = ptsOf(s);
    return D.V[v - 1].every(function (x) {
      return !x.p && x.t.every(function (r) {
        var k = Object.keys(ptsOf(r[1] || ''));
        return k.length ? k.every(function (z) { return T[z]; }) : !!r[1] && s.indexOf(r[1]) > -1;
      });
    });
  }

  /* ---------- 方式の出し方（案Aの wayHtml・shortHtml を、行の番号で） ---------- */
  function wayHtml(i, noV) {
    var r = R[i], tk = r[7] === 2, ref = r[7] === 1, u = txt(i, 2), p = txt(i, 4);
    var plain = !ref && !tk && u.split('・').every(function (x) { return PLAIN[x]; });
    var useNote = plain ? '' : u.replace(/^【特待】/, '');
    var need = /^合格が必要/.test(p), free = /問わない/.test(p);
    // 12/22：「合格が必要」「問わない」のどちらでもない文（取得した級で点が決まる・要項に記載なし など）は、かっこの中だけでなく全文を「級の合否：」を付けて出す
    var pNote = (need || free) ? ((/（(.+)）$/.exec(p) || [])[1] || '') : (p ? '級の合否：' + p : '');
    var q = '';
    if (need) q += '<span class="pp need">級の合格が必要</span>';
    else if (free) q += '<span class="pp">級の合否は問わない</span>';
    if (r[3] & 4) q += '<span class="pp need">英語の受験も必要</span>';   // 12/22：換算・加点を使っても、当日か共通テストの英語を受ける方式
    if (pNote) q += '<span>' + esc(pNote) + '</span>';
    if (useNote) q += '<span>［' + esc(useNote) + '］</span>';
    return '<div class="wy' + (ref ? ' ref' : '') + (tk ? ' tkw' : '') + '"><div class="wy-t">' + cats(r[8]).map(pill).join('') + '</div>'
      + '<div class="wy-w">' + esc(txt(i, 1)) + '</div><div class="wy-d">' + esc(txt(i, 0)) + '</div>'
      + '<div class="wy-n"><i>条件</i>' + esc(txt(i, 3)) + '</div>' + (noV === true ? '' : lvHtml(r[14])) + (q ? '<div class="wy-p">' + q + '</div>' : '') + '</div>';
  }
  /* 短い文の札。「級ごとの点数」は、短い文に点数がもう全部出ている時は重ねない（その時は、中の「くわしく見る」の方に出る）。
     s.v は、V列の代わりに出す表（立教） */
  function shortHtml(s, raw) {
    var d = (s.d || []).concat(s.m || []), v0 = R[raw[0]][14];
    var v = s.v || (v0 && raw.every(function (i) { return R[i][14] === v0; }) && !covered(v0, [s.e, s.n, s.x].join(' ')) ? v0 : 0);
    return '<div class="sc' + (s.c === 'ref' ? ' ref' : '') + '"><div class="sc-h">' + pill(s.c) + '<span>' + esc(s.w) + '</span></div>'
      + (s.e ? '<div class="sc-e">' + ptB(s.e) + '</div>' : '')
      + (s.n ? '<div class="sc-n">' + ico('el') + '<span>' + esc(s.n) + '</span></div>' : '')
      + lvHtml(v)
      + (d.length ? '<div class="sc-d">' + d.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '')
      + (s.x ? '<div class="sc-x">' + esc(s.x) + '</div>' : '')
      + '<details class="sc-r"><summary>募集要項の条件をくわしく見る' + ico('chev') + '</summary>' + raw.map(function (i) { return wayHtml(i, !!v); }).join('') + '</details></div>';
  }
  /* 大学の方式：特待 → 主な10校の短い文（案A。その結果に全部の方式がそろう時だけ）→ カードや例の短い文 → 残りの方式（要項の条件） */
  function waysHtml(u, lead) {
    var left = u.ways.slice(), h = '';
    if (u.tk && u.tk.length) {
      var tw = u.tk.map(function (i) { return wayHtml(i); }).join('');
      h += u.tOnly ? '<div class="tk">' + ico('star') + '<span>特待のチャンス（内容は募集要項で確認）</span></div>' + tw
        : '<details class="tkd"><summary class="tk">' + ico('star') + '<span>特待のチャンスあり（' + u.tk.length + '方式・内容は募集要項で確認）</span>' + ico('chev') + '</summary>' + tw + '</details>';
    }
    (D.short[u.n] || []).forEach(function (s) {
      if (!s.r.every(function (i) { return left.indexOf(i) > -1; })) return;
      h += shortHtml(s, s.r);
      left = left.filter(function (i) { return s.r.indexOf(i) < 0; });
    });
    if (lead && left.indexOf(lead.row) > -1) {
      h += shortHtml(lead, [lead.row]);
      left = left.filter(function (i) { return i !== lead.row; });
    }
    return h + left.map(function (i) { return wayHtml(i); }).join('');
  }
  function uniRow(u, sc) {
    return '<details class="un" data-u="' + u.id + '"' + (u.c === BIT.ref ? ' data-ref' : '') + '><summary><span class="un-m"><b class="un-n">' + uname(u.n) + '</b>'
      + '<span class="un-k">' + (u.k !== '私立' ? '<span class="bdg">' + esc(u.k) + '</span>' : '') + cats(u.c | (u.tk && u.tk.length ? BIT.tk : 0)).map(pill).join('') + '</span></span>'
      + '<span class="un-c">' + (u.tOnly ? '' : '<span class="num">' + u.ways.length + '</span>方式') + '</span><span class="chev">' + svgS('chev', 20) + '</span></summary>'
      + '<div class="un-b">' + waysHtml(u, sc.lead && sc.lead[u.id]) + '</div></details>';
  }
  function refHead(n) { return '<div class="ref-h" data-refh><p>提出のみ・参考扱いの大学　<span class="num" data-refn>' + n + '</span>校</p><span>' + CAT.ref.d + '</span></div>'; }

  /* ---------- 結果のページ ---------- */
  function heroTop() {
    return '<div class="h-top"><span class="h-ttl">英検で使える大学診断</span><span class="yr">' + YEAR + '</span></div>';
  }
  function chips(list) {
    return '<div class="h-cond">' + list.filter(Boolean).map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
  }
  function statBtn(list, small, num, unit) {
    return '<button type="button" data-list="' + list + '"><small>' + small + '</small><b class="num">' + num + '<i>' + unit + '</i></b>' + ico('right') + '</button>';
  }
  function heroHtml(x) {
    var bx = x.bx, h = '<section class="hero" id="hero">' + heroTop();
    if (bx.st === 'S0') {
      h += '<p class="h-lead">準2級・2級に合格すると、<br>この条件で英検を使える大学</p><div class="h-st n2">'
        + statBtn('l1:all', '準2級に合格すると', x.L[0].length, '校') + statBtn('l2:all', '2級に合格すると', x.L[1].length, '校') + '</div>'
        + chips(['準2級以上の合格なし', x.shibou]);
      return h + '</section>';
    }
    if (bx.K === 'J') h += '<p class="h-pre">' + esc(x.goal) + 'を取ると</p>';
    h += '<div class="h-main"><div class="h-num num"><b>' + x.U.length + '</b><span>校</span></div><div class="h-cap">' + (bx.K === 'J' ? '目指せる大学' : '英検を使える大学') + '</div></div>';
    if (bx.K === 'J') h += chips([x.shibou]);
    else {
      var nw = NOW[bx.st];
      h += chips([bx.st === 'G2f' ? '2級は不合格・準2級以上の合格なし' : nw[0] + 'に合格', nw[1], x.shibou]);
    }
    if (x.unknown) h += '<p class="h-note">' + esc(x.unknown) + '</p>';
    var b = [];
    if (x.ntoku) b.push(statBtn('u:toku', '特待のチャンス', x.ntoku, '校'));
    if (x.qall && x.nkok) b.push(statBtn('u:kok', '国公立', x.nkok, '校'));
    if (x.U.length) b.push(statBtn('u:all', '入試方式', nWays(x.U), '方式'));
    if (b.length) h += '<div class="h-st n' + b.length + '">' + b.join('') + '</div>';
    return h + '</section>';
  }
  function boxHtml(cls, icon, text) {
    return '<div class="' + cls + '">' + ico(icon) + '<p>' + esc(text) + '</p></div>';
  }
  function mainHtml(x) {
    var h = '';
    if (x.MAIN.length) {
      h += '<div class="sh has-tap"><h2>主な' + x.MAIN.length + '校</h2>' + TAP + '</div><div class="grid">';
      x.MAIN.forEach(function (m, i) {
        h += tileHtml(m, i, 'data-main');
      });
      h += '</div>';
    } else if (!x.U.length) {
      h += '<div class="empty">この条件では、いまの英検で使える大学は見つかりませんでした。</div>';
    } else {   // 提出・参考の方式だけの大学しかない（2級不合格・東海・国公立の3通り。LINE版は「見つかりませんでした」）
      h += '<div class="empty">この条件では、英検の点数や出願資格として使える大学は見つかりませんでした。<span>提出するだけ・参考にされるだけの方式がある大学は、下の一覧で見られます。</span></div>';
    }
    if (x.area) h += boxHtml('hint', 'info', x.area);
    if (x.U.length) h += '<button type="button" class="all" data-list="u:all"><b class="num">' + x.U.length + '</b>校すべて見る' + ico('right') + '</button>';
    return h;
  }
  function exButtons(sc, list) {
    return '<div class="ex">' + list.map(function (e, i) {
      return '<button type="button" data-ex="' + sc + ':' + i + '"><b>' + uname(UN[R[e[0]][0]]) + '</b>' + ico('right') + '</button>';
    }).join('') + '</div>';
  }
  function notesHtml(notes) {
    if (!notes.length) return '';
    return '<details class="g-note"><summary>この目標についての補足' + ico('chev') + '</summary>' + notes.map(function (l) { return '<p>' + esc(l.replace(/^※/, '')) + '</p>'; }).join('') + '</details>';
  }
  /* 「たとえば」に出していない大学が、ほかにもあるか（ない時は「他の大学をすべて見る」を出さない） */
  function nxMore(x) {
    var s = {};
    x.ex[0].forEach(function (e) { s[R[e[0]][0]] = 1; });
    return x.NX.some(function (u) { return !s[u.id]; });
  }
  var NX_ALL = '他の大学をすべて見る';
  function goalHtml(x) {
    var bx = x.bx, h = '<section class="goal">';
    if (x.goalKind === 'いまの位置') {   // 1級
      return h + '<div class="g-h">' + ico('crown') + 'いまの位置</div><p class="g-pos">' + esc(x.goal) + '</p>'
        + x.next.slice(1).filter(Boolean).map(function (l) { return '<p class="g-sub">' + esc(l) + '</p>'; }).join('') + '</section>';
    }
    var g = splitLabel(x.goal);
    if (bx.K === 'J') {
      return h + '<div class="g-h">' + ico('target') + '次の目標</div><div class="g-big">' + esc(g[0]) + (g[1] ? '<span class="num">' + esc(g[1]) + '</span>' : '') + '</div>'
        + x.next.slice(1).filter(Boolean).map(function (l) { return '<p class="g-sub">' + esc(l) + '</p>'; }).join('') + '</section>';
    }
    var nw = NOW[bx.st];
    h += '<div class="g-h">' + ico('target') + '次の目標</div>'
      + '<div class="g-step"><div class="g-st"><small>いま</small><i>' + esc(nw[0]).replace(/・/g, '・<wbr>') + '</i><span class="num">' + esc(nw[1]) + '</span></div>'
      + '<div class="g-arr">' + ico('arrow') + '</div>'
      + '<div class="g-st nx"><small>次の目標</small><i>' + esc(g[0]) + '</i>' + (g[1] ? '<span class="num">' + esc(g[1]) + '</span>' : '') + '</div></div>';
    if (x.NX.length) {
      var had = x.NX.filter(function (u) { return x.byId[u.id]; }).length;   // いまも使える大学（別の入試が増える）
      h += '<div class="g-gain"><b class="num">' + x.NX.length + '</b><em>校</em><span>の入試が新しく候補に</span></div>'
        + (had ? '<p class="g-sub">' + (had === x.NX.length ? 'いま使える大学の、別の入試です' : 'いま使える大学の、別の入試も含みます') + '</p>' : '')
        + '<div class="g-eh">たとえば' + TAP + '</div>' + exButtons('nx', x.ex[0])
        + (nxMore(x) ? '<button type="button" class="tolist" data-list="nx:all">' + NX_ALL + ico('right') + '</button>' : '');
    } else {
      var none = x.next.filter(function (l) { return /^この条件で新しく増える/.test(l); })[0];
      if (none) h += '<p class="g-none">' + esc(none) + '</p>';
    }
    return h + notesHtml(x.next.filter(function (l) { return l.charAt(0) === '※'; })) + '</section>';
  }
  function tiersHtml(x) {
    var h = '';
    x.tiers.forEach(function (t, k) {
      var us = x.L[k];
      h += '<section class="goal tier"><div class="g-h">' + ico('target') + '<span>' + esc(t.label).replace(/（.+）$/, '<small>$&</small>') + '<span class="nb">すると</span></span></div>'
        + '<div class="g-gain"><b class="num">' + us.length + '</b><em>校</em><span>で使える</span></div>';
      if (x.ex[k] && x.ex[k].length) h += '<div class="g-eh">たとえば' + TAP + '</div>' + exButtons('l' + (k + 1), x.ex[k]);
      if (us.length) h += '<button type="button" class="tolist" data-list="l' + (k + 1) + ':all">' + us.length + '校をすべて見る' + ico('right') + '</button>';
      h += notesHtml(t.notes) + '</section>';
    });
    if (x.s0end) h += '<p class="s0-end">' + esc(x.s0end) + '</p>';
    return h;
  }
  function val(v) {   // 「100点」「70%」の数字を大きく、単位を小さく
    var m = /^(\d+)(.*)$/.exec(v);
    return m ? '<b>' + m[1] + '</b>' + esc(m[2]) : '<b class="w">' + esc(v) + '</b>';
  }
  function tileHtml(m, i, attr) {
    var k = m.lead.c;
    return '<button type="button" class="tile" ' + attr + '="' + i + '"><b>' + uname(m.u.n) + '</b><span class="tr">' + pill(k)
      + '<span class="go">' + (m.o ? '<span class="mo">ほか' + m.o + '方式</span>' : '') + ico('right') + '</span></span></button>';
  }
  /* CSEスコアの満点：2級 2600・準1級 3000（4技能の合計。英検協会「英検CSEスコア」の技能ごとの満点 650・750 の4つ分）。準1級の合格基準 2304 */
  var CSE = { line: 2304, g2: 2600, p1: 3000 };
  function cseRow(cls, name, max, tail) {
    var r = CSE.line / max * 100;
    return '<div class="cb ' + cls + '"><div class="cb-l"><i>' + name + '</i>を受けるなら</div>'
      + '<div class="cb-v">満点の<b class="num">約' + Math.round(r) + '<small>%</small></b>' + tail + '</div><div class="cb-t"><i style="width:' + r.toFixed(1) + '%"></i></div></div>';
  }
  function p1Html(x) {
    var p = x.p1;
    if (!p) return '';
    var h = '<section class="p1" id="p1"><div class="p1-top"><span class="p1-tag">' + ico('target') + 'その先の目標</span>'
      + '<h2>大学受験には、<span class="nw"><i>準1級</i>が有利です</span></h2></div><div class="p1-in">';
    h += '<div class="mr"><h3 class="mr-h"><i class="num">1</i><span>' + (p.toN > p.fromN ? 'もらえる点も、<span class="nw">使える入試も増える</span>' : '同じ入試でも、<span class="nw">もらえる点が上がる</span>') + '</span></h3>'
      + '<div class="ut"><div class="ut-h"><span>同じ入試でもらえる点の例</span><span>2級</span><span></span><span>準1級</span></div>'
      + p.up.map(function (e) {
        return '<div class="ut-r"><div class="ut-n"><b>' + uname(UN[R[e[0]][0]]) + '</b><span>' + esc([e[1], e[2]].filter(Boolean).join('｜')) + '</span><em>' + pill(e[5]) + (e[6] ? esc(e[6]) : '') + '</em></div>'
          + '<div class="ut-a num">' + val(e[3]) + '</div><div class="ut-y">' + ico('arrow') + '</div><div class="ut-b num">' + val(e[4]) + '</div></div>';
      }).join('') + '</div>'
      + (p.toN > p.fromN ? '<p class="mr-c"><span>この条件で使える入試の数</span><span class="nw">' + p.from + ' <b class="num">' + p.fromN + '</b> → 準1級 <b class="num">' + p.toN + '</b></span></p>' : '')
      + '<p class="mr-n">2級（CSE 1980）と準1級（CSE 2304）の合格者で比べた例です。' + (p.upOut ? '選んだ条件の外の大学も入れています。' : '') + '英語の試験も受ける入試や、評定などの条件がある入試もあります。</p></div>';
    h += '<div class="mr"><h3 class="mr-h"><i class="num">2</i><span>高いCSEスコアも、<span class="nw">準1級の方が効率的</span></span></h3>'
      + '<p class="mr-l"><b class="num">CSE 2304</b>（準1級の合格ライン）を取るには</p>'
      + cseRow('c2', '2級', CSE.g2, 'が必要') + cseRow('c1', '準1級', CSE.p1, 'で届く')
      + '<p class="mr-p">準1級は問題が難しくなりますが、スコアの上限も高い級です。2級で満点近くをねらうより、届くまでに余裕があります。</p>'
      + '<p class="mr-p">2級は何点取っても、CEFR（英語力のめやす）はB1まで。B2は準1級からです。</p>'
      + '<p class="mr-n">％は、CSEスコアの満点（2級2600・準1級3000）に対する割合です。正答率とは違います。</p></div></div>';
    h += '<div class="sh has-tap"><h2>準1級で使える<span class="nw">主な' + p.MAIN.length + '校</span></h2>' + TAP + '</div><div class="grid">'
      + p.MAIN.map(function (m, i) { return tileHtml(m, i, 'data-p1'); }).join('') + '</div>'
      + '<button type="button" class="all" data-list="p1:all"><span>準1級で使える</span><b class="num">' + p.U.length + '</b>校すべて見る' + ico('right') + '</button></section>';
    return h;
  }
  /* 12/22：LINE の「あと2問」がなくなったので、結果のすぐ下は無料相談。LINE に戻ると、4つのボタンの札が届いている */
  function backHtml(x) {
    var toP1 = x.p1 || (x.bx.K === 'H' && x.bx.st === 'G2c') || (x.bx.K === 'J' && x.bx.st === 'PG1a');   // 準1級がまだの人。LINE の最後の札（build_hybrid_1222b.py の HAS_P1）と同じ分け方
    var t = toP1 ? ['準1級までの計画を<span class="nw">立てませんか？</span>', '志望校から逆算した学習計画を、<span class="nw">無料相談で一緒に立てます。</span><span class="nw">保護者の方も歓迎です。</span>']
      : ['志望校までの計画を<span class="nw">立てませんか？</span>', '英検の使い方も、これからの学習計画も、無料相談でご相談いただけます。<span class="nw">保護者の方も歓迎です。</span>'];
    return '<section class="back" id="cta"><h2>' + t[0] + '</h2><p>' + t[1] + '</p>'
      + '<a class="cta-btn" href="' + CONTACT + '">無料相談を申し込む</a>'
      + '<a class="line-btn" href="' + LINE_CHAT + '">' + ico('chat') + 'LINEのトークに戻る</a>'
      + '<p class="back-s">コース一覧・インタビュー動画は、<span class="nw">LINEのトークから。</span><br>LINEでの個別のお返事はしていません。</p></section>';
  }
  function stickHtml() {
    return '<div class="stick" id="stick"><a class="line-btn" href="' + LINE_CHAT + '">' + ico('chat') + 'LINEに戻る<small>無料相談・コース一覧</small></a></div>';
  }

  /* おすすめ動画（前のテスト版の pickVideos と同じ分け方。段階の下のスコアで選ぶ。中学生は「高校で取る級」で選ぶ） */
  var VID = {
    matome: ['uM3sISu3wy8', '2027年の大学受験の英検利用はこれを見れば全てわかる', '9.2万回再生の総まとめ'],
    nittou: ['fXuxEd0-ZmA', '日東駒専に最短で合格する方法／必要な級とスコア換算の落とし穴', '日東駒専を狙うなら'],
    seisei: ['RyD5dY3oTgw', '成成明学獨國武が難化。攻略法と穴場大学ランキング', '1.6万回再生・穴場がわかる'],
    anaba2: ['eRSWP1y-nfs', 'MARCH・日東駒専・成成明学獨國武で英検2級が活きる穴場5選', '2級ホルダー向け'],
    march: ['Ye2Gtl90fPc', 'MARCH英検利用で必要な級とCSEスコアを大学・学部別に解説', 'MARCH志望なら必見'],
    chuo: ['w2zJzFkVr6c', '中央大学の英検利用｜学部別の級とスコア・2027年度の変更点', '英語免除の使い方'],
    rikkyo: ['jQfSyAs4Ipg', '立教大学の英検利用で失敗しないためのCSEスコアと攻略法', '準1級ホルダー向け'],
    sophia: ['WbJ6tiw3kJA', '上智のTEAP利用入試で英検が使えるように！変更点と攻略法', '最難関を狙うなら'],
    study2: ['SwBHMBe_f9U', '英検2級に最短合格するための勉強法を徹底解説', 'まず2級を取るなら'],
    studyP2: ['lzYLtA8o9jY', '英語が苦手でも3ヶ月で英検準2級に合格する方法', '準2級を最短で'],
    listen: ['oIuvT7aDOlk', '英検2級はリスニングで9割取ればほぼ合格。2週間の勉強法', 'スコアを上積みしたい人へ']
  };
  var LB = { S0: 0, P2a: 1728, P2b: 1950, G2f: 1728, G2a: 1980, G2b: 2100, G2c: 2200, PG1a: 2304, PG1b: 2500, G1: 2630 };
  function pickVideos(bx) {
    var st = bx.st, c = LB[st], v = [];
    if (st === 'G2f') v.push('listen');     // 2級に不合格（前のテスト版の「不合格・2級を受けた」）
    if (st === 'S0') v.push('studyP2');     // 準2級より前は、まず準2級（前のテスト版にない段階。3本にそろえるため）
    if (c < 1950) v.push('study2', 'matome');
    else if (c < 2150) v.push('matome', 'nittou', 'seisei');
    else if (c < 2304) v.push('anaba2', 'march', 'chuo');
    else v.push('rikkyo', 'march', 'sophia');
    if (st === 'P2a') v.push('listen');     // 3本にそろえる（2級をめざす人向け）
    var seen = {}, out = [];
    v.forEach(function (k) { if (!seen[k] && out.length < 3) { seen[k] = 1; out.push(VID[k]); } });
    return out;
  }
  function vidsHtml(bx) {
    var vs = pickVideos(bx);
    return '<div class="sh"><h2>あなたにおすすめの動画</h2><span>' + vs.length + '本</span></div><div class="vsec">' + vs.map(function (v) {
      return '<a class="vid" href="https://www.youtube.com/watch?v=' + v[0] + '" target="_blank" rel="noopener"><span class="th"><img src="https://i.ytimg.com/vi/' + v[0]
        + '/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><i>' + ico('play') + '</i></span>'
        + '<span class="vx"><span class="vr">' + esc(v[2]) + '</span><span class="vt">' + esc(v[1]) + '</span></span></a>';
    }).join('') + '</div>';
  }
  function discHtml(x) {
    var d = x.disc.map(function (l) { return l.replace(/^・/, ''); });
    var rest = d.slice(1);
    var nara = x.nara || (x.p1 && x.p1.nara);
    if (nara) rest.push(nara);
    return '<section class="disc"><div class="disc-m">' + ico('warn') + '<span>' + esc(d[0]) + '</span></div>'
      + (rest.length ? '<details><summary>そのほかの注意（' + rest.length + '）' + ico('chev') + '</summary><ul>' + rest.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></details>' : '')
      + '</section>';
  }
  var FOOT = '<footer>英検アカデミー｜英検で使える大学診断<br>英検®は、公益財団法人 日本英語検定協会の登録商標です。</footer>';
  var SHEET = '<div class="sw" id="sw" hidden><div class="sw-bd" data-close></div><div class="sp" role="dialog" aria-modal="true" aria-labelledby="spT">'
    + '<div class="sp-h"><h2 id="spT"></h2><button type="button" class="ib" data-close aria-label="閉じる">' + ico('close') + '</button></div>'
    + '<form class="sp-q" id="spQ" action="#" hidden><label class="q-b">' + ico('search') + '<input type="search" id="spI" placeholder="大学名で探す" aria-label="大学名で探す" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></label>'
    + '<button type="button" class="q-x" id="spX" data-qx aria-label="入力を消す" hidden>' + ico('close') + '</button></form>'
    + '<div class="sp-f" id="spF"></div><div class="sp-d" id="spD"></div><div class="sp-b" id="spB"></div></div></div>';

  function adultHtml(x) {
    var r = x.res, main = r.m.map(T), disc = r.d.map(T), body = '';
    main.slice(2).forEach(function (l) {
      var m = /^【(.+?)】(.*)$/.exec(l);
      if (!l) return;
      body += m ? '<p class="kv"><span class="k">' + esc(m[1]) + '</span><span class="v">' + esc(m[2]) + '</span></p>' : '<p>' + esc(l) + '</p>';
    });
    return '<section class="hero" id="hero"><div class="h-top"><span class="h-ttl">英検で使える大学診断</span></div>'
      + '<p class="h-greet">' + esc(main[0]) + '</p><p class="h-lead">' + esc(main[1]).replace('、', '、<br>') + '</p></section>'
      + '<section class="panel">' + body + '</section>'
      + '<section class="cta"><p>' + esc(r.cta.body) + '</p><a class="cta-btn" href="' + esc(r.cta.url) + '">' + esc(r.cta.label) + '</a></section>'
      + '<section class="disc">' + disc.map(function (l) { return '<div class="disc-m">' + ico('info') + '<span>' + esc(l.replace(/^・/, '').replace('下の［無料相談を申し込む］', '［無料相談を申し込む］')) + '</span></div>'; }).join('') + '</section>'
      + '<a class="line-btn ghost" href="' + LINE_CHAT + '">LINEのトークに戻る</a>' + FOOT;
  }
  function pageHtml(x) {
    if (x.bx.K === 'A') return adultHtml(x);
    var h = heroHtml(x);
    if (x.warn) h += boxHtml('warn', 'warn', x.warn);
    if (x.jhs) h += boxHtml('info', 'info', x.jhs);
    if (x.bx.st === 'S0') {
      if (x.s0intro) h += boxHtml('info', 'info', x.s0intro);
      h += tiersHtml(x);
    } else {
      h += mainHtml(x) + goalHtml(x);
    }
    return h + p1Html(x) + backHtml(x) + vidsHtml(x.bx) + discHtml(x) + FOOT + stickHtml() + SHEET;
  }

  /* ---------- 大学名の検索（12/25）。漢字・ひらがな・カタカナ・略称で探せる。D.y は読みがなと略称（空白区切り） ---------- */
  var OLD = { '應': '応', '學': '学', '國': '国', '獨': '独', '龍': '竜', '澤': '沢', '鷗': '鴎', '藝': '芸', '濱': '浜', '佛': '仏', '廣': '広', '關': '関', '櫻': '桜', '舘': '館', '髙': '高', '﨑': '崎', '德': '徳', '瀧': '滝', '壽': '寿',
    '眞': '真', '惠': '恵', '邊': '辺', '圓': '円', '醫': '医', '藥': '薬', '豐': '豊', '榮': '栄', '實': '実', '寶': '宝', '靜': '静', '淨': '浄', '萬': '万', '與': '与' };
  var OLDRE = new RegExp('[' + Object.keys(OLD).join('') + ']', 'g');
  var SML = { 'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お', 'っ': 'つ', 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ゎ': 'わ' };
  /* 書き方の違いをそろえる：全角半角・大文字小文字・カタカナ・旧字・「にっぽん」。打っている途中でも外れないように、濁点・小さい字・のばす棒の違いも見ない */
  function norm(s) {
    s = String(s == null ? '' : s);
    if (s.normalize) s = s.normalize('NFKC');
    s = s.toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).replace(OLDRE, function (c) { return OLD[c]; }).replace(/にっぽん/g, 'にほん');
    if (s.normalize) s = s.normalize('NFD').replace(/[\u3099\u309a]/g, '');
    return s.replace(/[ぁぃぅぇぉっゃゅょゎ]/g, function (c) { return SML[c]; }).replace(/[\s・･.,、。()「」'’\-‐－ー―〜~|]/g, '');
  }
  var KEY = {};
  function keyOf(id) {
    if (!KEY[id]) KEY[id] = norm(UN[id]) + '|' + String((D.y || [])[id] || '').split(' ').map(norm).join('|');
    return KEY[id];
  }
  function hit(id, q) { return !q || keyOf(id).indexOf(q) > -1; }
  var NOHIT = 'この条件では見つかりませんでした';

  /* ---------- 下から出る一覧（案Aの list・single） ---------- */
  var FIL = {
    all: function (u) { return !u.tOnly; },
    cv: function (u) { return !u.tOnly && !!(u.c & BIT.cv); },
    ex: function (u) { return !u.tOnly && !!(u.c & BIT.ex); },
    ad: function (u) { return !u.tOnly && !!(u.c & BIT.ad); },
    el: function (u) { return !u.tOnly && !!(u.c & BIT.el); },
    toku: function (u) { return !!(u.tk && u.tk.length); },
    kok: function (u) { return !u.tOnly && u.k !== '私立'; }
  };
  var CH = [['all', 'すべて', ''], ['cv', '得点換算', 'cv'], ['ex', '試験免除', 'ex'], ['ad', '加点', 'ad'], ['el', '出願資格', 'el'], ['toku', '特待', 'star'], ['kok', '国公立', '']];
  function listParts(x, k, f) {   // 一覧の見出し・絞り込みの札・説明・中身（点検でも使う）
    var sc = x.sc[k], pool = sc.unis.concat(sc.extra || []);
    var us = pool.filter(FIL[f]);
    var title;
    if (k === 'u') title = (f === 'toku' ? '特待のチャンスがある大学' : f === 'kok' ? '国公立の大学' : x.bx.K === 'J' ? '目指せる大学' : '英検を使える大学') + ' <b class="num">' + us.length + '</b>校';
    else if (k === 'nx') title = '使える入試が増える大学 <b class="num">' + us.length + '</b>校';
    else if (k === 'p1' && (f === 'toku' || f === 'kok')) title = '準1級で' + (f === 'toku' ? '特待のチャンスがある大学' : '使える国公立の大学') + ' <b class="num">' + us.length + '</b>校';
    else title = esc(sc.label.replace(/（.+）$/, '')) + 'すると <b class="num">' + us.length + '</b>校';
    var chips = CH.filter(function (c) {
      if (c[0] === 'toku' && !sc.toku) return false;
      if (c[0] === 'kok' && !x.qall) return false;
      return c[0] === 'all' || c[0] === f || pool.filter(FIL[c[0]]).length > 0;
    }).map(function (c) {
      return '<button type="button" class="fc" data-f="' + c[0] + '" aria-pressed="' + (c[0] === f) + '">' + (c[2] ? ico(CAT[c[2]] ? CAT[c[2]].i : c[2]) : '') + c[1] + ' <i class="num">' + pool.filter(FIL[c[0]]).length + '</i></button>';
    }).join('');
    var d = CAT[f] ? CAT[f].d : f === 'toku' ? '特待の内容や条件は大学ごとに違います。募集要項でご確認ください。'
      : k === 'nx' ? x.goal + 'に届くと、新しく使える入試がある大学です。「○方式」は、その入試の数です。'
      : (k === 'l1' || k === 'l2' || k === 'p1') ? sc.label + 'すると使える方式です。' : '';
    var a = us.filter(function (u) { return u.c !== BIT.ref; }), b = us.filter(function (u) { return u.c === BIT.ref; });
    var body = a.map(function (u) { return uniRow(u, sc); }).join('') + (b.length ? refHead(b.length) + b.map(function (u) { return uniRow(u, sc); }).join('') : '');
    if (!us.length) body = '<p class="sp-none">あてはまる大学はありません。</p>';
    return { title: title, chips: chips, desc: d, body: body };
  }
  function mainParts(x, i) {
    var m = x.MAIN[i];
    return { title: m.u.n, body: '<div class="lbl">この大学で使える方式（' + m.u.ways.length + '）</div>' + waysHtml(m.u, m.lead), list: 'u:all', listLabel: x.U.length + '校の一覧を見る' };
  }
  function p1Parts(x, i) {
    var p = x.p1, m = p.MAIN[i];
    return { title: m.u.n, body: '<div class="lbl">準1級に合格すると使える方式（' + m.u.ways.length + '）</div>' + waysHtml(m.u, m.lead), list: 'p1:all', listLabel: '準1級で使える' + p.U.length + '校を見る' };
  }
  function exParts(x, k, i) {
    var sc = x.sc[k], e = (k === 'nx' ? x.ex[0] : x.ex[+k.slice(1) - 1])[i], uid = R[e[0]][0];
    var u = sc.unis.filter(function (z) { return z.id === uid; })[0];
    var lab = k === 'nx' ? esc(x.goal) + 'に届くと、新しく使える入試（' + u.ways.length + '）' : esc(sc.label) + 'すると使える方式（' + u.ways.length + '）';
    return { title: u.n, body: '<div class="lbl">' + lab + '</div>' + waysHtml(u, sc.lead[uid]), list: k === 'nx' && !nxMore(x) ? '' : k + ':all',
      listLabel: k === 'nx' ? NX_ALL : sc.unis.length + '校の一覧を見る' };
  }

  /* ---------- 点検用（node で読み込んだとき） ---------- */
  function html(key) { var m = model(key); return m ? pageHtml(prep(m)) : null; }
  function allSheets(key) {   // その結果で開ける一覧・大学の中身をすべて作る
    var m = model(key);
    if (!m) return [];
    var x = prep(m), out = [];
    Object.keys(x.sc).forEach(function (k) {
      CH.forEach(function (c) { out.push(listParts(x, k, c[0])); });
    });
    (x.MAIN || []).forEach(function (mm, i) { out.push(mainParts(x, i)); });
    if (x.p1) x.p1.MAIN.forEach(function (mm, i) { out.push(p1Parts(x, i)); });
    if (x.sc.nx) x.ex[0].forEach(function (e, i) { out.push(exParts(x, 'nx', i)); });
    if (x.sc.l1) [0, 1].forEach(function (k) { (x.ex[k] || []).forEach(function (e, i) { out.push(exParts(x, 'l' + (k + 1), i)); }); });
    return out;
  }
  function find(key, k, f, q) {   // 点検用：一覧 k（u・nx・l1・l2・p1）を f で絞り込んで、q で探した大学名
    var x = prep(model(key)), sc = x.sc[k];
    return sc.unis.concat(sc.extra || []).filter(FIL[f]).filter(function (u) { return hit(u.id, norm(q)); }).map(function (u) { return u.n; });
  }
  var api = { V: V, setData: function (d) { KEY = {}; setData(d); }, model: model, prep: prep, html: html, sheets: allSheets, find: find, hit: hit, norm: norm, lv: lvHtml, covered: covered, ptB: ptB, uname: uname };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  window.SHINDAN_APP = api;

  /* ---------- ページで動かす ---------- */
  var app = document.getElementById('app');
  function msg(text, buttons) { return '<div class="msg"><p>' + text + '</p>' + buttons + '</div>'; }
  var START_BTN = '<a class="line-btn" href="' + LINE_START + '">LINEで診断する</a>';
  var km = /[?&]r=([0-9a-f]{8})(?:[&#]|$)/.exec(location.search) || /^#([0-9a-f]{8})$/.exec(location.hash);
  if (!km) {
    app.innerHTML = msg('このページは、英検アカデミー公式LINEの<span class="nw">「英検で使える大学診断」</span>の結果を出すページです。LINEで<span class="nw">「大学診断」</span>と送ると、診断できます。', START_BTN);
    return;
  }
  var key = km[1];

  function loadScript(cb, fail) {
    if (window.SHINDAN_DATA) return cb(window.SHINDAN_DATA);
    var s = document.createElement('script');
    s.src = 'data.js?v=' + V;
    s.onload = function () { window.SHINDAN_DATA ? cb(window.SHINDAN_DATA) : fail(); };
    s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); fail(); };
    document.head.appendChild(s);
  }
  function loadData(cb, fail) {
    // 縮めた data.bin を先に（eiken-academy.com は縮めて送らないため）。開けない端末・読めない時は data.js
    if (typeof DecompressionStream === 'undefined' || typeof fetch !== 'function' || typeof Response !== 'function') return loadScript(cb, fail);
    fetch('data.bin?v=' + V).then(function (res) {
      if (!res.ok || !res.body) throw new Error('http ' + res.status);
      return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).text();
    }).then(function (t) {
      cb(JSON.parse(t));
    }).catch(function () { loadScript(cb, fail); });
  }
  function start() {
    app.innerHTML = '<div class="loading">結果を出しています…</div>';
    loadData(function (d) {
      if (d.v !== V) { /* 古い控えが残っていても動くように、そのまま使う */ }
      setData(d);
      var m = model(key);
      if (!m) {
        app.innerHTML = msg('この結果は見つかりませんでした。お手数ですが、LINEでもう一度<span class="nw">「大学診断」</span>と送ってください。', START_BTN);
        return;
      }
      mount(prep(m));
    }, function () {
      app.innerHTML = msg('結果を読み込めませんでした。電波のよい所で、もう一度お試しください。<br>それでも出ないときは、お手数ですが、LINEでもう一度<span class="nw">「大学診断」</span>と送ってください。',
        '<button type="button" class="line-btn retry" data-retry>もう一度読み込む</button>' + START_BTN.replace('class="line-btn"', 'class="line-btn ghost"'));
    });
  }

  function mount(x) {
    app.innerHTML = pageHtml(x);
    window.scrollTo(0, 0);
    if (x.bx.K === 'A') return;
    var sw = document.getElementById('sw'), spT = document.getElementById('spT'), spF = document.getElementById('spF'),
      spD = document.getElementById('spD'), spB = document.getElementById('spB'), opened = false, curList = 'u',
      spQ = document.getElementById('spQ'), spI = document.getElementById('spI'), spX = document.getElementById('spX'), comp = false, sp = spQ.parentNode, vv = window.visualViewport;
    /* 検索欄：いま出ている一覧の行を、出す・隠すだけ（作り直さないので速い） */
    function applyQ() {
      var raw = spI.value, q = norm(raw);
      if (comp) q = q.replace(/[a-z]+$/, '');   // 変換の途中のローマ字（「わs」など）は見ない
      var rows = spB.querySelectorAll('.un'), n = 0, nr = 0, i;
      for (i = 0; i < rows.length; i++) {
        var ok = hit(+rows[i].getAttribute('data-u'), q);
        rows[i].hidden = !ok;
        if (ok) { n++; if (rows[i].hasAttribute('data-ref')) nr++; }
      }
      var rh = spB.querySelector('[data-refh]'), old = spB.querySelector('.q-r'), none = spB.querySelector('.sp-none');
      if (rh) { rh.hidden = !nr; rh.querySelector('[data-refn]').textContent = nr; }
      if (none) none.hidden = !!q;
      if (old) old.parentNode.removeChild(old);
      spX.hidden = !raw;
      if (q) {
        var more = n || curF === 'all' ? 0 : x.sc[curList].unis.filter(function (u) { return hit(u.id, q); }).length;
        spB.insertAdjacentHTML('afterbegin', '<div class="q-r" role="status">' + (n ? '<p>見つかった大学 <b class="num">' + n + '</b>校</p>'
          : '<p class="q-0">' + NOHIT + '</p>' + (more ? '<button type="button" class="tolist" data-f="all">「すべて」の中から見る（' + more + '校）</button>'
            : '<p class="q-s">エリアや文系・理系などの条件を変えて診断すると、出ることがあります。</p>')) + '</div>');
      }
      spB.scrollTop = 0;
      tall();
    }
    function resetQ() { spI.value = ''; comp = false; }
    /* 検索している間は、一覧の高さを変えない（数が減ると縮んで、キーボードに隠れるため）。キーボードが出ている間は、見えている範囲に合わせる */
    function tall() { sp.classList.toggle('tall', !spQ.hidden && (document.activeElement === spI || !!spI.value)); fit(); }
    function fit() {
      var on = vv && !sw.hidden && document.activeElement === spI && Math.abs(vv.scale - 1) < 0.02;
      sw.style.height = on ? vv.height + 'px' : '';
      sw.style.top = on ? vv.offsetTop + 'px' : '';
      sw.style.bottom = on ? 'auto' : '';
    }
    var curF = 'all';
    spI.addEventListener('input', applyQ);
    spI.addEventListener('compositionstart', function () { comp = true; });
    spI.addEventListener('compositionend', function () { comp = false; applyQ(); });
    spI.addEventListener('focus', tall);
    spI.addEventListener('blur', function () { setTimeout(tall, 60); });
    spQ.addEventListener('submit', function (e) { e.preventDefault(); spI.blur(); });
    if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
    function show() {
      sw.hidden = false; document.body.classList.add('lock'); spB.scrollTop = 0;
      if (!opened) { opened = true; try { history.pushState({ sheet: 1 }, ''); } catch (e) { /* 戻るで閉じられないだけ */ } }
    }
    function hide(fromPop) {
      if (sw.hidden) return;
      sw.hidden = true; document.body.classList.remove('lock'); spI.blur(); resetQ(); fit();
      if (opened && !fromPop) { try { history.back(); } catch (e) { /* なにもしない */ } }
      opened = false;
    }
    window.addEventListener('popstate', function () { hide(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
    function list(k, f) {
      if (!x.sc[k]) return;
      curList = k; curF = f;
      var p = listParts(x, k, f);
      spQ.hidden = false; sp.classList.remove('one');
      spT.innerHTML = p.title;
      spF.hidden = false; spF.innerHTML = p.chips;
      spD.textContent = p.desc; spD.hidden = !p.desc;
      spB.className = 'sp-b';
      spB.innerHTML = p.body;
      applyQ();
      show();
      var on = spF.querySelector('[aria-pressed=true]');
      if (on) spF.scrollLeft = Math.max(0, on.offsetLeft - 60);
    }
    function single(p) {
      resetQ(); spQ.hidden = true; sp.classList.add('one'); sp.classList.remove('tall');
      spT.innerHTML = uname(p.title); spF.hidden = true; spD.hidden = true;
      spB.className = 'sp-b single';
      spB.innerHTML = p.body + (p.list ? '<button type="button" class="tolist" data-list="' + p.list + '">' + esc(p.listLabel) + ico('right') + '</button>' : '');
      show();
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-close],[data-list],[data-f],[data-main],[data-p1],[data-ex],[data-qx]') : null;
      if (!t) return;
      if (t.hasAttribute('data-close')) return hide();
      if (t.hasAttribute('data-qx')) { resetQ(); applyQ(); return spI.focus(); }
      if (t.hasAttribute('data-list')) { var a = t.getAttribute('data-list').split(':'); resetQ(); return list(a[0], a[1]); }
      if (t.hasAttribute('data-f')) return list(curList, t.getAttribute('data-f'));
      if (t.hasAttribute('data-main')) return single(mainParts(x, +t.getAttribute('data-main')));
      if (t.hasAttribute('data-p1')) return single(p1Parts(x, +t.getAttribute('data-p1')));
      if (t.hasAttribute('data-ex')) { var b = t.getAttribute('data-ex').split(':'); return single(exParts(x, b[0], +b[1])); }
    });
    initStick();
  }
  /* 下の固定ボタン：いちばん上と、ページ内のLINEボタンが見えている間は出さない（案Aと同じ） */
  function initStick() {
    var st = document.getElementById('stick'), cta = document.getElementById('cta'), top = document.getElementById('hero'), vis = { top: true, cta: false };
    if (!st || !cta || !top || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target === cta ? 'cta' : 'top'] = e.isIntersecting; });
      st.classList.toggle('on', !vis.top && !vis.cta);
    });
    io.observe(top); io.observe(cta);
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-retry]') : null;
    if (t) start();
  });
  start();
})();
