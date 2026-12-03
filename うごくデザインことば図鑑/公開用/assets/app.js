/* うごくデザインことば図鑑: 画面を組み立てる処理
   URLの # で画面を切り替える。
     #            トップ(検索と棚の入口)
     #s-color     棚のページ
     #t-proximity 用語のページ */
(function () {
  'use strict';
  var Z = window.ZUKAN;
  var SITE = 'うごくデザインことば図鑑';
  var TAIL = 'HTMLとCSSを1つのファイルにまとめて、そのまま開けば動くようにしてください。';
  // アプリの用語(app: true)は、iPhoneアプリ(SwiftUI)で作る前提にする
  var APP_TAIL = 'SwiftUIで書いて、Xcodeのプレビューでそのまま動くようにしてください。';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var app = document.getElementById('app');

  /* ---------- データの下準備 ---------- */
  var termById = {}, termByName = {}, shelfById = {}, groupById = {};
  Z.GROUPS.forEach(function (g) { groupById[g.id] = g; });
  Z.SHELVES.forEach(function (s) { s.terms = []; shelfById[s.id] = s; });
  Z.TERMS.forEach(function (t, i) {
    t.order = i;
    termById[t.id] = t;
    termByName[t.name] = t;
    shelfById[t.shelf].terms.push(t);
  });
  // 大きな棚(A〜D)ごとに、小さな棚と用語をまとめる。並び順は棚の順、その中は用語の順
  Z.GROUPS.forEach(function (g) {
    g.shelves = Z.SHELVES.filter(function (s) { return s.group === g.id; });
    g.terms = [];
    g.shelves.forEach(function (s) { g.terms = g.terms.concat(s.terms); });
    groupById['g-' + g.id.toLowerCase()] = g;
  });

  // 関連する用語は、別名で書かれていてもリンクできるようにする
  var termByAlias = {};
  Z.TERMS.forEach(function (t) {
    (t.aliases || []).forEach(function (a) { if (!termByName[a] && !termByAlias[a]) termByAlias[a] = t; });
  });

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- 見本(デモ)を置く・片づける ---------- */
  var cleanups = [];
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { en.target.classList.toggle('is-live', en.isIntersecting); });
  }, { rootMargin: '80px' }) : null;

  function mountDemo(slot, term, interactive) {
    var demo = Z.DEMOS[term.id];
    var stage = document.createElement('div');
    stage.className = 'stage ' + (demo.cls || '');
    stage.innerHTML = demo.html;
    if (!interactive) {
      // 一覧の見本は飾り。さわれないようにして、読み上げもしない
      stage.setAttribute('aria-hidden', 'true');
      stage.inert = true;
    }
    var wrap = document.createElement('div');
    wrap.className = 'stage-wrap';
    wrap.appendChild(stage);
    slot.appendChild(wrap);
    if (io) {
      io.observe(stage);
      cleanups.push(function () { io.unobserve(stage); });
    } else {
      stage.classList.add('is-live');
    }
    if (demo.init) {
      var done = demo.init(stage, { interactive: interactive });
      if (typeof done === 'function') cleanups.push(done);
    }
    if (interactive && demo.hic && canHic) {
      var stop = upgrade(stage, demo.hic);
      if (stop) cleanups.push(stop);
    }
    return stage;
  }
  // 一覧の見本は、画面に近づいたときに初めて作る(語数が増えても最初の表示を軽くするため)
  var lazyIo = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var slot = en.target;
      lazyIo.unobserve(slot);
      var fn = slot._mount;
      slot._mount = null;
      if (fn) fn();
    });
  }, { rootMargin: '400px 0px' }) : null;
  function lazyDemo(slot, term) {
    if (!lazyIo) { mountDemo(slot, term, false); return; }
    slot._mount = function () { mountDemo(slot, term, false); };
    lazyIo.observe(slot);
    cleanups.push(function () { lazyIo.unobserve(slot); slot._mount = null; });
  }
  function cleanup() {
    cleanups.concat(listCleanups).forEach(function (fn) { try { fn(); } catch (e) { /* 片づけの失敗は無視 */ } });
    cleanups = [];
    listCleanups = [];
    topReady = false;
  }

  /* ---------- 検索 ---------- */
  // ひらがな・カタカナ、全角・半角、大文字・小文字の違いを気にせず探せるようにする
  function norm(s) {
    s = String(s || '');
    if (s.normalize) s = s.normalize('NFKC');
    return s.toLowerCase()
      .replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); })
      .replace(/[\s・、。]/g, '');
  }
  Z.TERMS.forEach(function (t) {
    t._strong = [t.name, t.en, t.yomi].concat(t.aliases || []).map(norm);
    t._weak = norm(t.desc);
  });
  function search(q) {
    var n = norm(q);
    if (!n) return [];
    var out = [];
    Z.TERMS.forEach(function (t) {
      var score = 0, hit = '';
      t._strong.forEach(function (w, i) {
        var s = 0;
        if (w === n) s = 100;
        else if (w.indexOf(n) === 0) s = 80;
        else if (w.indexOf(n) !== -1) s = 60;
        if (i < 3) s += s ? 5 : 0; // 呼び名・英語・よみでの一致を少し上に
        if (s > score) { score = s; hit = i < 3 ? '' : t.aliases[i - 3]; }
      });
      if (!score && t._weak.indexOf(n) !== -1) { score = 20; hit = '説明文'; }
      if (score) out.push({ term: t, score: score, hit: hit });
    });
    out.sort(function (a, b) { return b.score - a.score || a.term.order - b.term.order; });
    return out;
  }

  /* ---------- 部品 ---------- */
  function termCard(t, note) {
    var shelf = shelfById[t.shelf];
    var el = document.createElement('article');
    el.className = 'card';
    el.innerHTML =
      '<div class="slot"></div>' +
      '<div class="card-body">' +
      '<span class="card-shelf">' + esc(shelf.name) + '</span>' +
      '<h3 class="card-name"><a class="card-link" href="#' + t.id + '">' + esc(t.name) + '</a><small>' + esc(t.en) + '</small></h3>' +
      (note ? '<p class="card-hit">' + esc(note) + '</p>' : '<p class="card-desc">' + esc(t.desc) + '</p>') +
      '</div>';
    lazyDemo(el.querySelector('.slot'), t);
    // 押してもページを移らず、その場で何かが起きるカード(おまけ)
    if (t.cardAction) {
      el.querySelector('.card-link').addEventListener('click', function (e) {
        e.preventDefault();
        t.cardAction(el);
      });
    }
    return el;
  }
  var footHtml =
    '<footer class="wrap foot">' +
    '<p>「Chromeで進化」の印がある用語は、パソコンのChrome(バージョン157以上)で開くと、HTML-in-Canvasという新しい仕組みを使った見本に切り替わります。</p>' +
    '<p>ChatGPTは13歳以上が対象で、18歳未満の人はおうちの人に確認してから使ってください。</p>' +
    '<p>もっとすごい演出を見たい人は <a href="https://canvasui.dev/" target="_blank" rel="noopener">Canvas UI</a> へ。</p>' +
    '</footer>';

  /* ---------- トップ ----------
     操作するもの(検索窓と分類の切り替え)は、検索バーのまわりだけに集める。
     下の一覧は、分類を切り替えても用語を減らさず、その分類の全部を並べる。 */
  var query = '', filter = 'all', topReady = false, listCleanups = [];
  function renderTop() {
    document.title = SITE;
    var btn = function (f, label, n) {
      return '<button class="chip-btn" type="button" data-f="' + f + '" aria-pressed="false">' + label + '<small>' + n + '</small></button>';
    };
    app.innerHTML =
      '<header class="wrap head">' +
      '<h1 tabindex="-1"><b>うごくデザイン</b><span>ことば図鑑</span></h1>' +
      '<p class="lead">デザインには名前があります。名前を知れば、自分で作るときにも、AIに頼むときにも、ほしい見た目をはっきり伝えられます。</p>' +
      '</header>' +
      '<div class="finder"><div class="wrap finder-in">' +
      '<div class="search" role="search"><label class="vh" for="q">言葉や見た目で探す</label>' +
      '<input id="q" type="search" autocomplete="off" placeholder="例: 影、ふわっと、hover">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>' +
      '</div>' +
      '<div class="filters" role="group" aria-label="分類で切り替える">' +
      btn('all', 'すべて', Z.TERMS.length) +
      Z.GROUPS.map(function (g) { return btn(g.id, '<b>' + g.id + '</b>' + esc(g.name), g.terms.length); }).join('') +
      '</div></div></div>' +
      '<main class="wrap"><div id="list"></div></main>' + footHtml;

    var input = document.getElementById('q');
    input.value = query;
    input.addEventListener('input', function () { query = input.value; renderList(); });
    Array.prototype.forEach.call(app.querySelectorAll('.chip-btn'), function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.f;
        var h = f === 'all' ? '' : 'g-' + f.toLowerCase();
        if ((location.hash || '').replace(/^#/, '') === h) return;
        location.hash = h;
      });
    });
    topReady = true;
  }
  function setFilter(f) {
    filter = f;
    Array.prototype.forEach.call(app.querySelectorAll('.chip-btn'), function (b) {
      b.setAttribute('aria-pressed', b.dataset.f === f ? 'true' : 'false');
    });
    document.title = f === 'all' ? SITE : groupById[f].name + ' | ' + SITE;
    renderList();
  }
  function renderList() {
    listCleanups.forEach(function (fn) { fn(); });
    listCleanups = [];
    var box = document.getElementById('list');
    var before = cleanups.length;
    var inFilter = function (t) { return filter === 'all' || shelfById[t.shelf].group === filter; };
    var where = filter === 'all' ? '' : groupById[filter].id + ' ' + groupById[filter].name + 'の中';
    if (query.trim()) {
      var list = search(query).filter(function (r) { return inFilter(r.term); });
      box.innerHTML =
        '<section class="results"><div class="results-head"><h2>「' + esc(query.trim()) + '」の検索結果</h2>' +
        '<p>' + (where ? esc(where) + 'で ' : '') + list.length + '件</p></div>' +
        (list.length ? '<div class="grid"></div>'
          : '<p class="empty">見つかりませんでした。ほかの言い方や、ひらがなでも探してみてください。' +
            (where ? '「すべて」に切り替えると、ほかの分類からも探せます。' : '') + '</p>') +
        '</section>';
      var grid = box.querySelector('.grid');
      list.forEach(function (r) {
        var note = r.hit === '説明文' ? '説明文に「' + query.trim() + '」があります' : (r.hit ? '別の呼び方:「' + r.hit + '」' : '');
        grid.appendChild(termCard(r.term, note));
      });
    } else {
      box.innerHTML = '';
      var groups = filter === 'all' ? Z.GROUPS : [groupById[filter]];
      groups.forEach(function (g) {
        var many = g.shelves.length > 1;
        var ready = g.shelves.filter(function (s) { return s.terms.length; });
        var soon = g.shelves.filter(function (s) { return !s.terms.length; });
        var sec = document.createElement('section');
        sec.className = 'group-block';
        sec.id = 'sec-g-' + g.id.toLowerCase();
        sec.innerHTML =
          '<div class="group-head"><h2><b>' + g.id + '</b>' + esc(g.name) + '</h2><p>' + esc(g.desc) + ' / ' + g.terms.length + '語</p></div>';
        ready.forEach(function (s) {
          var part = document.createElement('div');
          part.className = 'section';
          part.id = 'sec-' + s.id;
          part.innerHTML = (many ? '<h3 class="section-title">' + esc(s.name) + '<span>' + esc(s.desc) + '</span></h3>' : '') + '<div class="grid"></div>';
          var grid = part.querySelector('.grid');
          s.terms.forEach(function (t) { grid.appendChild(termCard(t)); });
          sec.appendChild(part);
        });
        if (soon.length) {
          var p = document.createElement('p');
          p.className = 'soon-note';
          p.textContent = 'これから追加する分類: ' + soon.map(function (s) { return s.name; }).join('、');
          sec.appendChild(p);
        }
        box.appendChild(sec);
      });
    }
    listCleanups = cleanups.splice(before);
  }

  /* ---------- 用語のページ ---------- */
  function renderTerm(t) {
    var s = shelfById[t.shelf], g = groupById[s.group];
    var many = g.shelves.length > 1;
    var i = g.terms.indexOf(t);
    var prev = g.terms[i - 1], next = g.terms[i + 1];
    document.title = t.name + ' | ' + SITE;
    var related = (t.related || []).map(function (name) {
      var r = termByName[name] || termByAlias[name];
      return r
        ? '<li><a class="chip" href="#' + r.id + '">' + esc(name) + '</a></li>'
        : '<li><span class="chip is-soon">' + esc(name) + '<small>準備中</small></span></li>';
    }).join('');
    app.innerHTML =
      '<div class="wrap">' +
      '<nav class="crumbs" aria-label="現在の場所"><a href="#">トップ</a><span aria-hidden="true">›</span>' +
      '<a href="#g-' + g.id.toLowerCase() + '">' + esc(g.id + ' ' + g.name) + '</a>' +
      (many ? '<span aria-hidden="true">›</span><a href="#' + s.id + '">' + esc(s.name) + '</a>' : '') + '</nav>' +
      '<div class="term-main">' +
      '<div class="term-stage"><div class="term-slot"></div>' +
      (t.hint ? '<p class="hint">' + esc(t.hint) + '</p>' : '') +
      (t.control ? controlHtml(t.control) : '') +
      '<button class="reset" type="button" hidden>自動で動かす</button>' +
      (t.evo ? '<p class="evo-state" data-evo>かんたん版で表示中です。パソコンのChrome(157以上)で開くと進化します。</p>' : '') +
      '</div>' +
      '<div class="term-info">' +
      '<span class="eyebrow">' + esc(g.id + ' ' + g.name + (many ? ' / ' + s.name : '')) + '</span>' +
      '<h1 class="term-name" tabindex="-1">' + esc(t.name) + '</h1>' +
      '<div class="term-sub"><span class="term-en">' + esc(t.en) + '</span><span class="term-yomi">' + esc(t.yomi) + '</span>' +
      (t.evo ? '<span class="tag tag--evo">Chromeで進化</span>' : '') + '</div>' +
      '<p class="desc">' + esc(t.desc) + '</p>' +
      '<div class="block"><h2>ほかの呼び方</h2><ul class="chips">' +
      t.aliases.map(function (a) { return '<li><span class="chip">' + esc(a) + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="block"><h2>' + (t.app ? 'アプリ(SwiftUI)で作るときの手がかり' : 'Webで作るときの手がかり') + '</h2><p>' + t.web + '</p></div>' +
      '<div class="block"><h2>関連する用語</h2><ul class="chips">' + related + '</ul></div>' +
      '<div class="ask block"><h2>AIへの頼み方</h2><p class="ask-text" id="ask"></p>' +
      '<button class="copy" type="button" id="copy">頼み方をコピー</button></div>' +
      '</div></div>' +
      '<nav class="pager" aria-label="同じ分類の前後の用語">' +
      (prev ? '<a class="prev" href="#' + prev.id + '"><small>← 前</small><span>' + esc(prev.name) + '</span></a>' : '') +
      (next ? '<a class="next" href="#' + next.id + '"><small>次 →</small><span>' + esc(next.name) + '</span></a>' : '') +
      '</nav></div>' + footHtml;

    var stage = mountDemo(app.querySelector('.term-slot'), t, true);
    var askText = t.ask + (t.tail || (t.app ? APP_TAIL : TAIL));
    document.getElementById('ask').textContent = askText;
    setupCopy(document.getElementById('copy'), askText);

    // 自分で操作しはじめたら「自動で動かす」ボタンを出す
    var reset = app.querySelector('.reset');
    var slider = app.querySelector('.control input');
    var out = app.querySelector('.control output');
    stage.addEventListener('zukan:manual', function () { reset.hidden = false; });
    reset.addEventListener('click', function () {
      stage.classList.remove('manual', 'slid');
      stage.dispatchEvent(new CustomEvent('zukan:reset'));
      if (t.control) {
        stage.style.removeProperty(t.control.prop);
        slider.value = t.control.value;
        out.textContent = '自動';
      }
      reset.hidden = true;
    });
    if (t.control) {
      slider.addEventListener('input', function () {
        stage.classList.add('manual', 'slid');
        stage.style.setProperty(t.control.prop, slider.value);
        out.textContent = showValue(t.control, +slider.value);
        reset.hidden = false;
      });
      // 見本をタップして値が変わったときは、スライダーもその値に合わせる
      stage.addEventListener('zukan:value', function (e) {
        slider.value = e.detail;
        out.textContent = showValue(t.control, +slider.value);
      });
    }
    if (t.evo) {
      var evo = app.querySelector('[data-evo]');
      stage.addEventListener('zukan:evo', function () {
        evo.dataset.on = '1';
        var d = ZUKAN.DEMOS[t.id], fx = d && ZUKAN.FX && ZUKAN.FX[d.hic];
        evo.textContent = '進化版で表示中です。' + (fx && fx.say ? fx.say : '見本をさわってみよう。');
      });
    }
  }
  function controlHtml(c) {
    return '<div class="control"><label for="ctl">' + esc(c.label) + '</label>' +
      '<input id="ctl" type="range" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.value + '">' +
      '<output for="ctl">自動</output>' +
      '</div>';
  }
  function showValue(c, v) {
    if (c.ratio) return '×' + ((4.2 + v * 11) / 4.2).toFixed(1);
    if (c.scale) return Math.round(v * c.scale) + c.unit;
    return v.toFixed(c.digits || 0) + c.unit;
  }

  /* ---------- コピー ---------- */
  function setupCopy(btn, text) {
    var timer;
    var done = function (label) {
      btn.textContent = label;
      btn.dataset.done = '1';
      clearTimeout(timer);
      timer = setTimeout(function () { btn.textContent = '頼み方をコピー'; delete btn.dataset.done; }, 2200);
    };
    btn.addEventListener('click', function () {
      var fallback = function () {
        var el = document.getElementById('ask');
        var range = document.createRange();
        range.selectNodeContents(el);
        var sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(range);
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        done(ok ? 'コピーしました' : '文章を選びました。コピーしてね');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done('コピーしました'); }, fallback);
      } else {
        fallback();
      }
    });
    cleanups.push(function () { clearTimeout(timer); });
  }

  /* ---------- 画面の切り替え ---------- */
  var topScroll = 0;
  var started = false;
  function route() {
    var h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    // 前の版のURL(#glitch など)から来た人を、新しいURLへ案内する
    if (h && !termById[h] && !shelfById[h] && !groupById[h] && termById['t-' + h]) { location.replace('#t-' + h); return; }
    var first = !started;
    started = true;
    if (termById[h]) {
      if (topReady) topScroll = window.scrollY || 0;
      cleanup();
      renderTerm(termById[h]);
      window.scrollTo(0, 0);
      if (!first) focusH1();
      return;
    }
    // トップ(分類の切り替えもここ)
    var f = 'all', target = null;
    if (h.indexOf('g-') === 0 && groupById[h]) f = groupById[h].id;
    else if (shelfById[h]) { f = shelfById[h].group; target = 'sec-' + h; }
    var fresh = !topReady;
    if (fresh) { cleanup(); renderTop(); }
    setFilter(f);
    // 検索バーが本来ある位置(固定されて上に残る前の位置)
    var head = app.querySelector('.head');
    var listTop = head ? head.offsetTop + head.offsetHeight : 0;
    if (target) {
      var el = document.getElementById(target);
      if (el) el.scrollIntoView();
    } else if (fresh) {
      window.scrollTo(0, first ? 0 : topScroll);
      if (!first) focusH1();
    } else if (window.scrollY > listTop) {
      // 分類を切り替えたら、一覧の先頭が見える位置に戻す
      window.scrollTo(0, listTop);
    }
  }
  function focusH1() {
    var h1 = app.querySelector('h1');
    if (h1) { try { h1.focus({ preventScroll: true }); } catch (e) { /* 古いブラウザ */ } }
  }
  window.addEventListener('hashchange', route);

  /* =====================================================
     進化版: HTML-in-Canvas
     本物のHTMLをcanvasに写しとり、WebGLのシェーダーでゆがませる。
     使えないブラウザでは何もしないので、かんたん版のまま動く。
     ===================================================== */
  var canHic = false;
  try { canHic = 'drawElementImage' in CanvasRenderingContext2D.prototype; } catch (e) { canHic = false; }

  var VERT = 'attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
  var FRAG = {
    crt: [
      'precision mediump float;',
      'uniform sampler2D uTex; uniform vec2 uRes; uniform float uTime; uniform float uDpr; uniform float uKick;',
      'varying vec2 vUv;',
      'vec2 barrel(vec2 uv){ vec2 c = uv * 2. - 1.; float r = dot(c, c); c *= 1. + .11 * r; return c * .5 + .5; }',
      'void main(){',
      '  vec2 uv = barrel(vUv);',
      '  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) { gl_FragColor = vec4(0., 0., 0., 1.); return; }',
      '  float kick = exp(-max(uTime - uKick, 0.) * 3.5);',
      '  float band = step(.93, fract(uv.y * 1.3 - uTime * .22));',
      '  float jit = (band * .006 + kick * .03) * sin(uTime * 70. + uv.y * 90.);',
      '  uv.x += jit;',
      '  vec2 off = vec2(.0028 + kick * .012, 0.);',
      '  vec3 col = vec3(texture2D(uTex, uv + off).r, texture2D(uTex, uv).g, texture2D(uTex, uv - off).b);',
      '  col += .22 * texture2D(uTex, uv + vec2(0., .006)).rgb;',
      '  float line = .78 + .22 * sin(uv.y * uRes.y / uDpr * 2.094);',
      '  col *= line;',
      '  float roll = smoothstep(.12, 0., abs(fract(uv.y + uTime * .13) - .5));',
      '  col += roll * vec3(.02, .07, .04);',
      '  vec2 v = uv * (1. - uv);',
      '  col *= pow(v.x * v.y * 16., .2);',
      '  col *= .95 + .05 * sin(uTime * 95.);',
      '  gl_FragColor = vec4(col, 1.);',
      '}'
    ].join('\n'),
    liquid: [
      'precision mediump float;',
      'uniform sampler2D uTex; uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uKick;',
      'varying vec2 vUv;',
      'void main(){',
      '  vec2 uv = vUv;',
      '  float asp = uRes.x / uRes.y;',
      '  vec2 d = vec2(',
      '    sin(uv.y * 9. + uTime * 1.3) + .5 * sin(uv.y * 17. - uTime * .9),',
      '    cos(uv.x * 8. + uTime * 1.1) + .5 * cos(uv.x * 15. + uTime * .7)) * .0045;',
      '  vec2 m = uv - uMouse; m.x *= asp;',
      '  float dist = length(m);',
      '  float t = max(uTime - uKick, 0.);',
      '  float ring = sin(dist * 42. - t * 10.) * exp(-dist * 4.5) * exp(-t * 1.3) * smoothstep(0., .08, t);',
      '  d += normalize(m + 1e-5) * ring * .032;',
      '  vec3 col = vec3(',
      '    texture2D(uTex, uv + d * 1.25).r,',
      '    texture2D(uTex, uv + d).g,',
      '    texture2D(uTex, uv + d * .75).b);',
      '  col += max(ring, 0.) * .22 + max(d.x + d.y, 0.) * 9.;',
      '  gl_FragColor = vec4(col, 1.);',
      '}'
    ].join('\n')
  };

  // 見本ごとの動かし方。新しい効果は canvas-fx.js の ZUKAN.FX にある
  var FXOPT = { crt: {}, liquid: { moveKick: true, auto: 3.2 } };
  // 写しとる対象(.hic-src)が無い見本は、中身を1つの箱にまとめる。
  // 見本の外わく(.stage)の背景や並べ方も、その箱に写しておく
  var COPY = ['backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat',
    'display', 'alignItems', 'justifyItems', 'alignContent', 'justifyContent', 'flexDirection', 'gap',
    'gridTemplateColumns', 'gridTemplateRows', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'perspective', 'perspectiveOrigin'];
  function wrapForHic(stage) {
    var box = document.createElement('div');
    box.className = 'hic-src';
    var cs = getComputedStyle(stage);
    COPY.forEach(function (k) { box.style[k] = cs[k]; });
    while (stage.firstChild) box.appendChild(stage.firstChild);
    stage.appendChild(box);
    return box;
  }

  function upgrade(stage, kind) {
    var fx = (ZUKAN.FX && ZUKAN.FX[kind]) || null;
    var frag = FRAG[kind] || (fx && fx.frag);
    if (!frag) return null;
    var opt = FXOPT[kind] || (fx && fx.opt) || {};
    if (fx && fx.prep) { try { fx.prep(stage); } catch (e) { /* そのまま進める */ } }
    var src = stage.querySelector('.hic-src') || wrapForHic(stage);
    var cap = document.createElement('canvas');
    var out = document.createElement('canvas');
    var gl = null, ro = null;
    var dead = false, ready = false, dirty = false, painted = false;
    var start = performance.now(), waitFrom = start;
    var kick = -10, mouse = [0.5, 0.5], lastAuto = 0;

    function stop() {
      if (dead) return;
      dead = true;
      if (ro) ro.disconnect();
      window.removeEventListener('resize', resize);
      if (gl) { var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); }
    }
    function revert() {
      if (dead) return;
      stop();
      stage.classList.remove('is-hic');
      src.removeAttribute('drawable');
      src.style.width = src.style.height = src.style.transform = '';
      if (cap.parentNode) { stage.insertBefore(src, cap); cap.remove(); }
      out.remove();
    }
    var resize = function () {};

    try {
      cap.className = 'hic-cap';
      cap.setAttribute('layoutsubtree', '');   // Chrome 156まで
      cap.setAttribute('content', 'drawable'); // Chrome 157から
      src.setAttribute('drawable', '');
      out.className = 'hic-out';
      stage.insertBefore(cap, src);
      cap.appendChild(src);
      stage.appendChild(out);

      var ctx = cap.getContext('2d');
      gl = out.getContext('webgl', { antialias: false, alpha: false });
      if (!ctx || !gl) throw new Error('no context');
      var sh = function (type, code) {
        var s = gl.createShader(type);
        gl.shaderSource(s, code); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      var prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      var U = {};
      ['uRes', 'uTime', 'uDpr', 'uKick', 'uMouse', 'uHover'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

      var dpr = 1;
      resize = function () {
        if (dead) return;
        var w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
        if (cap.width !== pw || cap.height !== ph) {
          cap.width = out.width = pw; cap.height = out.height = ph;
          gl.viewport(0, 0, pw, ph);
        }
        src.style.width = w + 'px'; src.style.height = h + 'px';
        if (cap.requestPaint) cap.requestPaint();
      };

      // HTMLをcanvasに写しとる。ここが新しい仕組みの中心
      var capture = function () {
        if (dead) return;
        ctx.clearRect(0, 0, cap.width, cap.height);
        var m = ctx.drawElementImage(src, 0, 0);
        // Chrome 154までは、要素の位置を合わせるための行列が返ってくる
        if (m && typeof m === 'object' && 'a' in m) src.style.transform = m.toString();
        dirty = true; painted = true;
      };
      cap.addEventListener('paint', function () { try { capture(); } catch (e) { /* まだ写せない */ } });

      // マウスやタッチの位置。target を、mouse がなめらかに追いかける
      var target = [0.5, 0.5], hover = 0, inside = false, touchTimer = 0;
      var where = function (ev) {
        var r = stage.getBoundingClientRect();
        return r.width ? [(ev.clientX - r.left) / r.width, 1 - (ev.clientY - r.top) / r.height] : target;
      };
      var poke = function (ev) {
        if (ev) { target = where(ev); if (!opt.smooth) mouse = target.slice(); }
        kick = (performance.now() - start) / 1000;
      };
      var lastMove = 0;
      stage.addEventListener('pointerdown', function (ev) {
        poke(ev);
        if (opt.smooth) mouse = target.slice();
        if (ev.pointerType === 'touch') {
          inside = true; clearTimeout(touchTimer);
          touchTimer = setTimeout(function () { inside = false; }, 1600);
        }
      });
      stage.addEventListener('pointermove', function (ev) {
        if (ev.pointerType !== 'touch') inside = true;
        target = where(ev);
        if (opt.moveKick) {
          var now = performance.now();
          if (now - lastMove > 420) { lastMove = now; poke(ev); }
        }
      });
      stage.addEventListener('pointerleave', function (ev) { if (ev.pointerType !== 'touch') inside = false; });

      var frame = function () {
        if (dead) return;
        requestAnimationFrame(frame);
        var now = performance.now();
        if (!stage.clientWidth) { waitFrom = now; return; }
        if (!painted) {
          // paintイベントが来ない古い版のために、直接ためしてみる
          try { capture(); } catch (e) { /* 次のフレームでもう一度 */ }
          if (!painted && now - waitFrom > 2500) { revert(); return; }
        }
        if (ready && !stage.classList.contains('is-live')) return;
        if (dirty) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cap);
          dirty = false;
          if (!ready) {
            ready = true;
            stage.classList.add('is-hic');
            stage.dispatchEvent(new CustomEvent('zukan:evo'));
          }
        }
        if (!ready) return;
        var t = reduceMotion ? 0 : (now - start) / 1000;
        // マウスが乗っていないときは、自分で動いたり、ときどき自動でタップしたりする
        if (!reduceMotion && opt.auto && !inside && t - kick > opt.auto && t - lastAuto > opt.auto) {
          lastAuto = t; kick = t;
          target = [0.25 + 0.5 * Math.random(), 0.3 + 0.4 * Math.random()];
          if (!opt.smooth) mouse = target.slice();
        }
        if (opt.drift && !inside && !reduceMotion) target = [0.5 + 0.3 * Math.sin(t * 0.55), 0.5 + 0.22 * Math.cos(t * 0.73)];
        if (opt.smooth) { mouse[0] += (target[0] - mouse[0]) * 0.14; mouse[1] += (target[1] - mouse[1]) * 0.14; }
        hover += ((inside ? 1 : 0) - hover) * 0.08;
        gl.uniform2f(U.uRes, out.width, out.height);
        gl.uniform1f(U.uTime, t);
        gl.uniform1f(U.uDpr, dpr);
        gl.uniform1f(U.uKick, kick);
        gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
        gl.uniform1f(U.uHover, hover);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      if ('ResizeObserver' in window) { ro = new ResizeObserver(resize); ro.observe(stage); }
      window.addEventListener('resize', resize);
      resize();
      requestAnimationFrame(frame);
      return stop;
    } catch (e) {
      revert();
      return null;
    }
  }

  route();
})();
