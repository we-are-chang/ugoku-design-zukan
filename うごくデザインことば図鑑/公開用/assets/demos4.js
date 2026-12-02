/* うごくデザインことば図鑑: 第4弾(前半10語)の見本 */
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
  // 彩度の見本: 色がすべて hsl(色相 var(--sat)% 明度) で描かれた町の絵
  var townHtml = '<div class="sat-sky"></div><i class="sat-sun"></i>' +
    '<i class="sat-hill a"></i><i class="sat-hill b"></i>' +
    '<span class="sat-house h1"><i class="roof"></i><i class="wall"></i></span>' +
    '<span class="sat-house h2"><i class="roof"></i><i class="wall"></i></span>' +
    '<span class="sat-house h3"><i class="roof"></i><i class="wall"></i></span>' +
    '<span class="sat-btn">見に行く</span>';

  // 写真のかわりの風景(わざとごちゃごちゃさせて、文字が読みにくい背景にする)
  var photoHtml = '<div class="ov-photo"><i class="ov-sun"></i><i class="ov-cloud c1"></i><i class="ov-cloud c2"></i>' +
    '<i class="ov-mt m1"></i><i class="ov-mt m2"></i><i class="ov-field"></i>' +
    Array.apply(null, { length: 14 }).map(function (_, k) {
      return '<i class="ov-fl" style="left:' + ((k * 37) % 96 + 2) + '%;top:' + (60 + (k * 23) % 36) + '%;--c:' + ['#ff7aa8', '#ffd23f', '#ffffff', '#ff9a4d'][k % 4] + '"></i>';
    }).join('') + '</div><div class="ov-shade"></div>';

  var slideHtml = '<div class="si-page"><div class="si-head"></div>' +
    '<div class="si-title"><b>夏の自由研究</b><small>しらべて、まとめよう</small></div>' +
    '<div class="si-photo"><i></i></div><span class="si-btn">はじめる</span>' +
    '<span class="si-arrow a1">→</span><span class="si-arrow a2">←</span><span class="si-arrow a3">↑</span></div>';

  var CRUMBS = ['ホーム', '部活動', '美術部', '作品展'];
  var PAGES = [
    { t: 'ようこそ!', go: '部活動を見る' },
    { t: '部活動', go: '美術部を見る' },
    { t: '美術部', go: '作品展を見る' },
    { t: '作品展', go: '' }
  ];

  var add = {
    /* ---------- 色 ---------- */
    't-saturation': {
      cls: 'st-sat',
      html: townHtml + tags('くすんだ色', 'あざやかな色', true) + '<span class="sat-val"></span>',
      init: interactive(function (stage) { flip(stage, '--sat', 15, 90); })
    },
    't-lightness': {
      cls: 'st-lum',
      html: '<div class="lum-card"><span class="lum-chip"></span><span class="lum-name"><b>同じ青</b><small>明度だけを変える</small></span></div>' +
        '<div class="lum-scale">' + [10, 20, 30, 40, 50, 60, 70, 80, 90].map(function (l) {
          return '<i style="background:hsl(220 70% ' + l + '%)"></i>';
        }).join('') + '<span class="lum-mark"></span></div><span class="lum-val"></span>',
      init: interactive(function (stage) { cycle(stage, [18, 50, 85], '--lum'); })
    },

    /* ---------- 文字 ---------- */
    't-weight': {
      cls: 'st-wg',
      html: '<div class="wg-box"><div class="wg-big">太さ</div><div class="wg-en">Weight</div></div>' +
        '<div class="wg-bar"><i></i></div><span class="wg-val"></span>',
      init: interactive(function (stage) { cycle(stage, [300, 500, 700, 900], '--wg'); })
    },
    't-textalign': {
      cls: 'st-ta',
      html: '<div class="d-paper"><div class="ta-box"><i class="ta-guide"></i>' +
        '<span class="ta-h" style="--lw:62%"></span><span class="ta-l" style="--lw:100%"></span>' +
        '<span class="ta-l" style="--lw:84%"></span><span class="ta-l" style="--lw:92%"></span>' +
        '<span class="ta-l" style="--lw:48%"></span><span class="ta-btn" style="--lw:34%">詳しく見る</span></div>' +
        '<div class="ta-label"><span class="l">左揃え</span><span class="c">中央揃え</span><span class="r">右揃え</span></div></div>',
      init: interactive(function (stage) { cycle(stage, ['al-l', 'al-c', 'al-r']); })
    },

    /* ---------- 形と飾り ---------- */
    't-overlay': {
      cls: 'st-ov',
      html: photoHtml + '<div class="ov-text"><small>8月10日(土) 朝6時 集合</small><b>夏の山へ行こう</b></div>' +
        tags('オーバーレイなし', 'オーバーレイあり', true),
      init: interactive(function (stage) { flip(stage, '--ov', 0, 0.7); })
    },

    /* ---------- 動き ---------- */
    't-slidein': {
      cls: 'st-si',
      html: slideHtml,
      init: interactive(function (stage) {
        stage.style.cursor = 'pointer';
        stage.addEventListener('click', function () { restart(stage, 1200); });
      })
    },
    't-stagger': {
      cls: 'st-sg',
      html: '<div class="sg-grid">' + Array.apply(null, { length: 12 }).map(function (_, i) {
        return '<span style="--i:' + i + '"><i></i></span>';
      }).join('') + '</div><span class="sg-label"><b class="on">時間差あり</b><b class="off">いっせいに</b></span>',
      init: interactive(function (stage) {
        stage.style.cursor = 'pointer';
        stage.addEventListener('click', function () {
          stage.classList.toggle('same');
          restart(stage, 1400);
        });
      })
    },

    /* ---------- 状態 ---------- */
    't-disabled': {
      cls: 'st-ds',
      html: '<div class="ds-card"><b class="ds-title">申しこみ</b>' +
        '<label class="ds-check"><input type="checkbox"><i class="ds-box"></i><span>きまりに同意する</span></label>' +
        '<span class="ds-wrap"><button class="ds-btn" type="button">送信する</button></span>' +
        '<span class="ds-state"><em class="off">無効(押せない)</em><em class="on">押せる</em></span>' +
        '<span class="ds-done">送信しました!</span></div>',
      init: interactive(function (stage) {
        var box = stage.querySelector('input'), btn = stage.querySelector('.ds-btn');
        var sync = function () {
          stage.classList.toggle('checked', box.checked);
          btn.disabled = !box.checked;
        };
        box.addEventListener('change', function () { manual(stage); sync(); });
        // 無効のボタンはクリックを受け取れないので、まわりの枠で受け取って「ぶるっ」と知らせる
        stage.querySelector('.ds-wrap').addEventListener('click', function () {
          manual(stage);
          if (btn.disabled) pulse(btn, 'shake', 450);
          else pulse(stage, 'sent', 1400);
        });
        sync();
        onReset(stage, function () { box.checked = false; stage.classList.remove('sent'); sync(); });
      })
    },

    /* ---------- 移動する ---------- */
    't-breadcrumb': {
      cls: 'st-bc',
      html: '<div class="bc-page"><nav class="bc-nav" aria-label="パンくずリスト"></nav>' +
        '<div class="bc-body"><b class="bc-title"></b>' + lines + '<button class="bc-go" type="button"></button></div></div>',
      init: function (stage, opt) {
        var nav = stage.querySelector('.bc-nav'), title = stage.querySelector('.bc-title'), go = stage.querySelector('.bc-go');
        var level = 0;
        var draw = function () {
          nav.innerHTML = CRUMBS.slice(0, level + 1).map(function (c, i) {
            return i < level ? '<button type="button" class="bc-c" data-i="' + i + '">' + c + '</button><span class="bc-sep">›</span>'
              : '<span class="bc-c now">' + c + '</span>';
          }).join('');
          title.textContent = PAGES[level].t;
          go.textContent = PAGES[level].go ? PAGES[level].go + ' →' : '';
          go.style.visibility = PAGES[level].go ? 'visible' : 'hidden';
          pulse(stage.querySelector('.bc-body'), 'in', 400);
        };
        draw();
        // 自動のときは、少しずつ奥のページへ進む(画面に見えているときだけ)
        var timer = setInterval(function () {
          if (stage.classList.contains('manual') || !stage.classList.contains('is-live')) return;
          level = (level + 1) % CRUMBS.length;
          draw();
        }, 1700);
        if (opt.interactive) {
          nav.addEventListener('click', function (e) {
            var c = e.target.closest('button.bc-c');
            if (!c) return;
            manual(stage);
            level = +c.dataset.i;
            draw();
          });
          go.addEventListener('click', function () {
            manual(stage);
            if (level < CRUMBS.length - 1) level++;
            draw();
          });
          onReset(stage, function () { level = 0; draw(); });
        }
        return function () { clearInterval(timer); };
      }
    },

    /* ---------- 知らせる ---------- */
    't-skeleton': {
      cls: 'st-sl',
      html: '<div class="sl-list">' + [['🍙', 'おにぎり', '120円'], ['🍞', 'メロンパン', '150円'], ['🧃', 'りんごジュース', '100円']].map(function (x, i) {
        return '<div class="sl-item" style="--i:' + i + '"><div class="sl-ghost"><i class="sq"></i><span><i></i><i class="s"></i></span></div>' +
          '<div class="sl-real"><em>' + x[0] + '</em><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></div></div>';
      }).join('') + '</div><span class="sl-state"><b class="a">読み込み中…</b><b class="b">表示できました</b></span>',
      init: interactive(function (stage) {
        stage.style.cursor = 'pointer';
        stage.addEventListener('click', function () { restart(stage); });
      })
    }
  };

  Object.keys(add).forEach(function (k) { D[k] = add[k]; });
})();
