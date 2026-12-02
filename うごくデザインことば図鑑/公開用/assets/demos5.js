/* うごくデザインことば図鑑: 第4弾(後半10語)の見本 */
(function () {
  'use strict';
  var D = ZUKAN.DEMOS;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  /* ---------- 共通の小道具 ---------- */
  function manual(stage) {
    if (stage.classList.contains('manual')) return;
    stage.classList.add('manual');
    stage.dispatchEvent(new CustomEvent('zukan:manual'));
  }
  function onReset(stage, fn) { stage.addEventListener('zukan:reset', fn); }
  // タップで「悪い例」と「良い例」を切り替える。
  // 値のある見本(prop)は、値もじかに書きかえて、スライダーと合わせる
  function setValue(stage, prop, v) {
    stage.classList.remove('slid');
    stage.style.setProperty(prop, v);
    stage.dispatchEvent(new CustomEvent('zukan:value', { detail: v }));
  }
  function flip(stage, prop, bad, good) {
    stage.classList.add('flip');
    stage.addEventListener('click', function (e) {
      if (e.target.closest('button, input, a, label')) return;
      if (!stage.classList.contains('manual')) { manual(stage); stage.classList.add('is-bad'); }
      else stage.classList.toggle('is-bad');
      if (prop) setValue(stage, prop, stage.classList.contains('is-bad') ? bad : good);
    });
    onReset(stage, function () { stage.classList.remove('is-bad'); });
  }
  // タップするたびに、いくつかの段階を順番に切り替える。
  // prop があれば値を、無ければクラス名を切り替える
  function cycle(stage, steps, prop) {
    var i = -1;
    stage.style.cursor = 'pointer';
    stage.addEventListener('click', function () {
      manual(stage);
      if (!prop && i >= 0) stage.classList.remove(steps[i]);
      i = (i + 1) % steps.length;
      if (prop) setValue(stage, prop, steps[i]);
      else stage.classList.add(steps[i]);
    });
    onReset(stage, function () { if (!prop && i >= 0) stage.classList.remove(steps[i]); i = -1; });
  }
  // 見本の中のアニメーションを、すべてはじめからにする
  // (一覧用に途中から始めている見本は、offset ぶん戻して本当のはじめにする)
  function restart(stage, offset) {
    if (!stage.getAnimations) return;
    stage.getAnimations({ subtree: true }).forEach(function (a) {
      if (a.effect && a.effect.getTiming().iterations === Infinity) a.currentTime = -(offset || 0);
    });
  }
  function pulse(el, cls, ms) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el['_t_' + cls]);
    el['_t_' + cls] = setTimeout(function () { el.classList.remove(cls); }, ms);
  }
  var interactive = function (fn) {
    return function (stage, opt) { if (opt.interactive) return fn(stage, opt); };
  };
  var tags = function (bad, good, neutral) {
    var n = neutral ? ' n' : '';
    return '<span class="d-tag bad' + n + '">' + bad + '</span><span class="d-tag good' + n + '">' + good + '</span>';
  };
  var lines = '<span class="d-line"></span><span class="d-line"></span><span class="d-line s"></span>';

  /* ---------- 絵の部品 ---------- */
  // アイコン(24×24 の線画)。塗りのときは中も同じ色でぬる
  var ICONS = [
    ['ホーム', '<path d="M3.5 11 L12 3.5 L20.5 11 V20.5 H14.5 V15 H9.5 V20.5 H3.5 Z"/>'],
    ['お気に入り', '<path d="M12 20.5 C5.5 15.5 2.5 12.5 2.5 8.6 A4.8 4.8 0 0 1 12 6.6 A4.8 4.8 0 0 1 21.5 8.6 C21.5 12.5 18.5 15.5 12 20.5 Z"/>'],
    ['ランキング', '<path d="M12 2.8 L14.8 8.6 L21.2 9.4 L16.5 13.8 L17.8 20.2 L12 17 L6.2 20.2 L7.5 13.8 L2.8 9.4 L9.2 8.6 Z"/>'],
    ['お知らせ', '<path d="M6 16.5 V11 A6 6 0 0 1 18 11 V16.5 L20 18.5 H4 Z"/><path d="M10 21 H14"/>'],
    ['マイページ', '<circle cx="12" cy="8" r="4"/><path d="M4 21 C4 16.5 7.5 14 12 14 C16.5 14 20 16.5 20 21 Z"/>'],
    ['チャット', '<path d="M4 4.5 H20 V16 H10.5 L6 20 V16 H4 Z"/>']
  ];
  var zoomScene = '<div class="zm-scene"><i class="zm-sun"></i><i class="zm-sea"></i>' +
    '<i class="zm-glow"></i><span class="zm-boat"><i class="sail"></i><i class="hull"></i></span>' +
    '<i class="zm-bird b1"></i><i class="zm-bird b2"></i><i class="zm-bird b3"></i></div>';
  var SUBJECTS = ['国語', '数学', '理科', '社会', '英語', '音楽', '美術', '体育'];
  var AUTO_ON = { 1: 0, 2: 1, 6: 2 };   // 自動のときに選ばれていく教科と、その順番

  var add = {
    /* ---------- 整え方の原則 ---------- */
    't-hierarchy': {
      cls: 'st-hi',
      html: '<div class="d-paper">' + tags('ぜんぶ同じ強さ', '順番がはっきり', true) +
        '<div class="hi-card">' +
        '<div class="hi-row"><i class="hi-num">1</i><b class="hi-a">星空観察会</b></div>' +
        '<div class="hi-row"><i class="hi-num">2</i><b class="hi-b">12月20日(土) 夜7時</b></div>' +
        '<div class="hi-row"><i class="hi-num">3</i><span class="hi-c"><span class="d-line"></span><span class="d-line s"></span></span></div>' +
        '<span class="hi-btn">申しこむ</span></div></div>',
      init: interactive(function (stage) { flip(stage); })
    },

    /* ---------- 色 ---------- */
    't-analogous': {
      cls: 'st-ana',
      html: '<div class="ana-wheel"><i class="ana-veil"></i><i class="ana-hole"></i></div>' +
        '<div class="ana-card"><b>はじめての<br>水彩画</b><span class="ana-line"></span><span class="ana-line s"></span><span class="ana-btn">見てみる</span></div>' +
        '<div class="ana-chips">' + [-30, -15, 0, 15, 30].map(function (d) { return '<i style="--d:' + d + '"></i>'; }).join('') + '</div>',
      init: interactive(function (stage) { cycle(stage, [140, 330, 30, 210], '--hue'); })
    },
    't-pastel': {
      cls: 'st-pa',
      html: '<i class="pa-dot d1"></i><i class="pa-dot d2"></i><i class="pa-dot d3"></i><i class="pa-dot d4"></i>' +
        '<div class="pa-title">おやつの時間</div><div class="pa-row">' +
        [330, 190, 50, 270].map(function (h) { return '<span class="pa-mac" style="--h:' + h + '"><i class="t"></i><i class="m"></i><i class="b"></i></span>'; }).join('') +
        '</div>' + tags('ビビッド', 'パステル', true),
      init: interactive(function (stage) { flip(stage, '--pz', 0, 1); })
    },

    /* ---------- 文字 ---------- */
    't-headbody': {
      cls: 'st-hb',
      html: '<div class="d-paper">' + tags('ぜんぶ同じ文字', '見出しと本文', true) + '<div class="hb-doc">' +
        '<div class="hb-h1"><i class="hb-tag">h1</i>地域の歴史を調べよう</div>' +
        '<p class="hb-p"><i class="hb-tag">p</i>駅前の商店街を歩いて、お店の人に話を聞きました。</p>' +
        '<div class="hb-h2"><i class="hb-tag">h2</i>1. 分かったこと</div>' +
        '<p class="hb-p"><i class="hb-tag">p</i>商店街の道は、昔は小さな川だったそうです。</p>' +
        '</div></div>',
      init: interactive(function (stage) { flip(stage); })
    },

    /* ---------- 形と飾り ---------- */
    't-divider': {
      cls: 'st-dv',
      html: '<div class="dv-list">' + [['#ff8a5b', 82], ['#4fb3ff', 64], ['#7ad19a', 74], ['#b48cff', 56]].map(function (r) {
        return '<div class="dv-row"><i class="dv-ic" style="background:' + r[0] + '"></i><span class="dv-txt" style="width:' + r[1] + '%"></span><i class="dv-go">›</i></div>';
      }).join('') + '</div>' + tags('区切り線なし', '区切り線あり', true),
      init: interactive(function (stage) { flip(stage); })
    },
    't-icon': {
      cls: 'st-ic',
      html: '<div class="ic-grid">' + ICONS.map(function (x) {
        return '<span class="ic-item"><svg viewBox="0 0 24 24" aria-hidden="true">' + x[1] + '</svg><small>' + x[0] + '</small></span>';
      }).join('') + '</div>' + tags('線(アウトライン)', '塗り(フィル)', true),
      init: interactive(function (stage) {
        flip(stage);
        // さわったアイコンは、ぴょんと跳ねる
        stage.addEventListener('click', function (e) {
          var it = e.target.closest('.ic-item');
          if (it) pulse(it, 'hop', 500);
        });
      })
    },

    /* ---------- 動き ---------- */
    't-zoom': {
      cls: 'st-zm',
      html: '<div class="zm-card"><div class="zm-img">' + zoomScene + '<i class="zm-lens">＋</i></div>' +
        '<div class="zm-cap"><b>夕方の海</b><small>写真をさわると、大きくなります</small></div></div>',
      init: interactive(function (stage) {
        var img = stage.querySelector('.zm-img');
        var aim = function (e) {
          var r = img.getBoundingClientRect();
          stage.style.setProperty('--ox', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
          stage.style.setProperty('--oy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
        };
        img.addEventListener('pointerenter', function (e) {
          if (e.pointerType === 'touch') return;
          manual(stage); aim(e); stage.classList.add('zoomed');
        });
        img.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') aim(e); });
        img.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') stage.classList.remove('zoomed'); });
        // スマホでは、タップするたびに大きく/元どおり
        img.addEventListener('pointerdown', function (e) {
          if (e.pointerType !== 'touch') return;
          manual(stage); aim(e); stage.classList.toggle('zoomed');
        });
        onReset(stage, function () { stage.classList.remove('zoomed'); });
      })
    },
    't-loading': {
      cls: 'st-ld',
      html: '<div class="ld-title"><span class="a">読み込み中…</span><span class="b">完了!</span></div><div class="ld-row">' +
        '<div class="ld-box"><span class="ld-spin"></span><i class="ld-ok">✓</i><small>スピナー</small></div>' +
        '<div class="ld-box"><span class="ld-dots"><i></i><i></i><i></i></span><i class="ld-ok">✓</i><small>ドット</small></div>' +
        '<div class="ld-box"><span class="ld-bar"><i></i></span><i class="ld-ok">✓</i><small>プログレスバー</small></div>' +
        '</div>',
      init: interactive(function (stage) {
        stage.style.cursor = 'pointer';
        stage.addEventListener('click', function () { pulse(stage, 'done', 1800); });
      })
    },

    /* ---------- 状態 ---------- */
    't-selected': {
      cls: 'st-sel',
      html: '<div class="sel-title">好きな教科をえらぼう</div><div class="sel-chips">' + SUBJECTS.map(function (s, i) {
        var auto = i in AUTO_ON ? ' a" style="--k:' + AUTO_ON[i] : '';
        return '<button type="button" class="sel-chip' + auto + '" aria-pressed="false"><span class="ck">✓</span>' + s + '</button>';
      }).join('') + '</div><div class="sel-count">選んだものは、色と ✓ で分かる</div>',
      init: interactive(function (stage) {
        var count = stage.querySelector('.sel-count');
        var show = function () {
          var n = stage.querySelectorAll('.sel-chip.on').length;
          count.textContent = n ? n + 'つ 選択中' : 'まだ選んでいません';
        };
        each(stage.querySelectorAll('.sel-chip'), function (b) {
          b.addEventListener('click', function () {
            if (!stage.classList.contains('manual')) {
              manual(stage);
              // 自動で選ばれていた所から続ける
              each(stage.querySelectorAll('.sel-chip.a'), function (x) { x.classList.add('on'); x.setAttribute('aria-pressed', 'true'); });
            }
            var on = b.classList.toggle('on');
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
            show();
          });
        });
        onReset(stage, function () {
          each(stage.querySelectorAll('.sel-chip'), function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
          count.textContent = '選んだものは、色と ✓ で分かる';
        });
      })
    },
    't-error': {
      cls: 'st-er',
      html: tags('色だけで知らせる', '色・アイコン・文で知らせる', true) + '<div class="er-card">' +
        '<b class="er-label">メールアドレス</b>' +
        '<div class="er-input"><span>taro@</span><i class="er-caret"></i><i class="er-icon">!</i></div>' +
        '<div class="er-msg"><i>!</i>@のあとが足りません(例: taro@example.jp)</div>' +
        '<span class="er-btn">ログイン</span></div>',
      init: interactive(function (stage) {
        flip(stage);
        stage.addEventListener('click', function () {
          if (!stage.classList.contains('is-bad')) pulse(stage.querySelector('.er-input'), 'shake', 450);
        });
      })
    }
  };

  Object.keys(add).forEach(function (k) { D[k] = add[k]; });
})();
