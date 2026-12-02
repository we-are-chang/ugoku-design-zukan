/* うごくデザインことば図鑑: 第2弾の見本と、前からある見本に足す「触ったときの反応」
   demos.js のあとに読み込む。 */
(function () {
  'use strict';
  var D = ZUKAN.DEMOS;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  /* ---------- 共通の小道具 ---------- */
  // 自分で操作し始めたことを、ページ側に知らせる(自動の動きが止まり「自動で動かす」ボタンが出る)
  function manual(stage) {
    if (stage.classList.contains('manual')) return;
    stage.classList.add('manual');
    stage.dispatchEvent(new CustomEvent('zukan:manual'));
  }
  function onReset(stage, fn) { stage.addEventListener('zukan:reset', fn); }
  // タップで「悪い例」と「良い例」を切り替える
  function flip(stage) {
    stage.classList.add('flip');
    stage.addEventListener('click', function (e) {
      if (e.target.closest('button, input, a')) return;
      if (!stage.classList.contains('manual')) { manual(stage); stage.classList.add('is-bad'); }
      else stage.classList.toggle('is-bad');
    });
    onReset(stage, function () { stage.classList.remove('is-bad'); });
  }
  // 中身を作り直して、アニメーションを最初から流し直す
  function replay(stage, html) {
    stage.style.cursor = 'pointer';
    stage.addEventListener('click', function () {
      var keep = stage.querySelectorAll('.hic-cap, .hic-out');
      if (keep.length) return;
      stage.innerHTML = html;
    });
  }
  // 一瞬だけクラスを付ける(タップしたときの反応)
  function pulse(stage, cls, ms) {
    stage.classList.remove(cls);
    void stage.offsetWidth;
    stage.classList.add(cls);
    clearTimeout(stage['_t_' + cls]);
    stage['_t_' + cls] = setTimeout(function () { stage.classList.remove(cls); }, ms);
  }
  // タップした場所から、小さな飾りを飛ばす
  function burst(stage, ev, cls, n, spread) {
    var r = stage.getBoundingClientRect();
    var x = ev.clientX - r.left, y = ev.clientY - r.top;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i');
      s.className = cls;
      var a = Math.random() * Math.PI * 2, d = spread * (0.4 + Math.random() * 0.6);
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'cqw');
      s.style.setProperty('--dy', Math.sin(a) * d + 'cqw');
      stage.appendChild(s);
      setTimeout(function (el) { el.remove(); }.bind(null, s), 1800);
    }
  }
  var lines = '<span class="d-bar"></span><span class="d-line"></span><span class="d-line s"></span>';
  var tags = function (bad, good, neutral) {
    var n = neutral ? ' n' : '';
    return '<span class="d-tag bad' + n + '">' + bad + '</span><span class="d-tag good' + n + '">' + good + '</span>';
  };
  var interactive = function (fn) {
    return function (stage, opt) { if (opt.interactive) return fn(stage, opt); };
  };

  /* ---------- 前からある見本に、触ったときの反応を足す ---------- */
  function extend(id, fn) {
    var d = D[id], old = d.init;
    d.init = function (stage, opt) {
      var a = old ? old(stage, opt) : null;
      var b = opt.interactive ? fn(stage, opt) : null;
      return function () { if (typeof a === 'function') a(); if (typeof b === 'function') b(); };
    };
  }
  extend('t-proximity', flip);
  extend('t-alignment', flip);
  extend('t-grid', flip);
  D['t-gradient'].html = '<div class="gr-bg"></div><div class="gr-lin"></div><div class="gr-rad"></div><div class="gr-soft"></div>' +
    '<div class="gr-text">GRADIENT</div><div class="gr-kind">conic-gradient</div>';
  extend('t-gradient', function (stage) {
    var kinds = ['conic-gradient', 'linear-gradient', 'radial-gradient'], i = 0;
    stage.addEventListener('click', function () {
      stage.classList.remove('m' + i);
      i = (i + 1) % 3;
      if (i) stage.classList.add('m' + i);
      stage.querySelector('.gr-kind').textContent = kinds[i];
    });
  });
  extend('t-easing', function (stage) { replay(stage, D['t-easing'].html); });
  extend('t-glitch', function (stage) {
    stage.style.cursor = 'pointer';
    stage.addEventListener('click', function () { pulse(stage, 'burst', 650); });
  });
  extend('t-neon', function (stage) {
    stage.style.cursor = 'pointer';
    stage.addEventListener('click', function () {
      if (stage.classList.toggle('off')) return;
      pulse(stage, 'boot', 950);
    });
  });
  extend('t-glass', function (stage) {
    var move = function (e) {
      var r = stage.getBoundingClientRect();
      stage.style.setProperty('--rx', ((e.clientX - r.left) / r.width - 0.5) * 2);
      stage.style.setProperty('--ry', ((e.clientY - r.top) / r.height - 0.5) * 2);
      stage.classList.add('tilt');
    };
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerdown', move);
    stage.addEventListener('pointerleave', function () { stage.classList.remove('tilt'); });
  });
  extend('t-vapor', function (stage) {
    stage.style.cursor = 'pointer';
    stage.addEventListener('click', function () { stage.classList.toggle('night'); });
  });
  D['t-pixel'].html = D['t-pixel'].html + '<div class="px-score">SCORE 0000</div>';
  extend('t-pixel', function (stage) {
    var score = 0, el = stage.querySelector('.px-score');
    stage.style.cursor = 'pointer';
    stage.addEventListener('click', function () {
      score += 100;
      el.textContent = 'SCORE ' + ('0000' + score).slice(-4);
      pulse(stage, 'jump', 520);
    });
  });
  extend('t-crt', function (stage) {
    stage.addEventListener('click', function () { if (!stage.classList.contains('is-hic')) pulse(stage, 'kick', 520); });
  });
  extend('t-liquid', function (stage) {
    stage.addEventListener('click', function () { pulse(stage, 'splash', 720); });
  });

  /* ---------- 第2弾の見本 ---------- */
  var fadeHtml = '<div class="d-paper"><div class="fi-card">' +
    '<span class="d-bar" style="--d:0"></span><span class="al-img" style="--d:1"></span>' +
    '<span class="d-line" style="--d:2"></span><span class="d-line s" style="--d:3"></span>' +
    '<span class="al-btn" style="--d:4">くわしく見る</span></div></div>';

  var add = {
    /* 整え方の原則 */
    't-contrast': {
      cls: 'st-contrast',
      html: '<div class="d-paper">' + tags('ぼんやり', 'メリハリ') +
        '<div class="ct-box"><div class="ct-h">定期演奏会</div><p class="ct-p">12月20日(土) 14時から 体育館</p>' +
        '<span class="ct-btn">チケットを見る</span></div></div>',
      init: interactive(flip)
    },
    't-repetition': {
      cls: 'st-rep',
      html: '<div class="d-paper">' + tags('バラバラ', 'くり返し') +
        '<div class="rp-row">' +
        '<div class="rp-card"><i></i><b></b><span class="d-line"></span></div>' +
        '<div class="rp-card"><i></i><b></b><span class="d-line"></span></div>' +
        '<div class="rp-card"><i></i><b></b><span class="d-line"></span></div></div></div>',
      init: interactive(flip)
    },
    't-gaze': {
      cls: 'st-gaze',
      html: '<div class="d-paper">' + tags('F型', 'Z型', true) +
        '<div class="gz-page">' +
        '<div class="gz-z"><span class="gz-logo"></span><span class="gz-nav"><i></i><i></i><i></i></span>' +
        '<span class="gz-img"></span><span class="gz-copy">' + lines + '</span><span class="gz-btn">申し込む</span>' +
        '<svg class="gz-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
        '<path id="gzz" d="M6 6 L94 6 L8 92 L92 92"/><circle r="2.6"><animateMotion dur="4s" repeatCount="indefinite" rotate="auto"><mpath href="#gzz"/></animateMotion></circle></svg></div>' +
        '<div class="gz-f"><div class="gz-rows"><span class="d-bar"></span><span class="d-line"></span><span class="d-line s"></span>' +
        '<span class="d-bar" style="width:52%"></span><span class="d-line"></span><span class="d-line s"></span><span class="d-line"></span></div>' +
        '<svg class="gz-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
        '<path id="gzf" d="M4 6 L90 6 M4 6 L4 44 L60 44 M4 44 L4 96"/><circle r="2.6"><animateMotion dur="4s" repeatCount="indefinite"><mpath href="#gzf"/></animateMotion></circle></svg></div>' +
        '</div></div>',
      init: function (stage, opt) {
        // 見本が何枚あっても、SVGの id がぶつからないようにする
        var n = Math.random().toString(36).slice(2, 7);
        each(stage.querySelectorAll('path[id]'), function (p) {
          var old = p.id; p.id = old + n;
          var m = stage.querySelector('mpath[href="#' + old + '"]');
          if (m) m.setAttribute('href', '#' + old + n);
        });
        if (opt.interactive) flip(stage);
      }
    },

    /* 色 */
    't-ratio': {
      cls: 'st-ratio',
      html: '<div class="rt-bg"></div>' + tags('色がバラバラ', '70:25:5') +
        '<div class="rt-head"><i></i></div><span class="rt-title"></span>' +
        '<div class="rt-cards"><span></span><span></span><span></span></div><span class="rt-btn">申し込む</span>' +
        '<div class="rt-bar"><span>70</span><span>25</span><span>5</span></div>',
      init: interactive(flip)
    },
    't-complement': {
      cls: 'st-comp',
      html: '<div class="cp-wheel"></div><div class="cp-axis"><span class="cp-dot a"></span><span class="cp-dot b"></span></div>' +
        '<div class="cp-banner"><b>冬のセール</b><span class="cp-btn">今すぐ見る</span></div>'
    },

    /* 文字 */
    't-typeface': {
      cls: 'st-typeface',
      html: '<span class="tf-tags">' + tags('ゴシック体', '明朝体', true) + '</span>' +
        '<div class="tf-box"><div class="tf-h">夜明けの物語</div><p class="tf-p">第一章 はじまりの朝</p></div>',
      init: interactive(flip)
    },
    't-tracking': {
      cls: 'st-track',
      html: '<div class="tr-box"><div class="tr-en">SUMMER FES</div><div class="tr-jp">夏の音楽祭 2026</div></div>'
    },

    /* 配置 */
    't-columns': {
      cls: 'st-cols',
      html: '<div class="cl-grid"><span></span><span></span><span></span><span></span><span></span><span></span></div>'
    },

    /* 形と飾り */
    't-blur': {
      cls: 'st-blur',
      html: '<div class="bl-scene"><i></i><i></i><i></i><i></i></div><div class="bl-text">ぼかし<small>うしろをぼかすと、文字が読みやすい</small></div>'
    },

    /* 動き */
    't-fadein': {
      cls: 'st-fade',
      html: fadeHtml,
      init: interactive(function (stage) { replay(stage, fadeHtml); })
    },
    't-parallax': {
      cls: 'st-plx',
      html: '<div class="plx-sun"></div><div class="plx-layer plx-far"></div><div class="plx-text">PARALLAX</div>' +
        '<div class="plx-layer plx-mid"></div><div class="plx-layer plx-near"></div>',
      init: interactive(function (stage) {
        var move = function (e) {
          manual(stage);
          var r = stage.getBoundingClientRect();
          stage.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5) * 2);
          stage.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5) * 2);
        };
        stage.addEventListener('pointermove', move);
        stage.addEventListener('pointerdown', move);
        onReset(stage, function () { stage.style.removeProperty('--px'); stage.style.removeProperty('--py'); });
      })
    },
    't-scrollanim': {
      cls: 'st-sa',
      html: '<div class="sv-view"><div class="sv-page"><div class="sa-hero">スクロールしてね ↓</div>' +
        '<div class="sa-item"><i></i><span>' + lines + '</span></div>' +
        '<div class="sa-item"><i></i><span>' + lines + '</span></div>' +
        '<div class="sa-item"><i></i><span>' + lines + '</span></div>' +
        '<div class="sa-item"><i></i><span>' + lines + '</span></div></div></div>',
      init: interactive(function (stage) { return scrollable(stage, true); })
    },

    /* 状態 */
    't-active': {
      cls: 'st-press',
      html: '<button class="pr-btn" type="button">送信する<span class="pr-auto"></span></button><span class="pr-finger"></span>',
      init: interactive(function (stage) {
        var btn = stage.querySelector('.pr-btn');
        btn.addEventListener('pointerdown', function (e) {
          stage.classList.add('touched');
          var r = btn.getBoundingClientRect();
          var rip = document.createElement('span');
          rip.className = 'pr-ripple';
          rip.style.left = (e.clientX - r.left) + 'px';
          rip.style.top = (e.clientY - r.top) + 'px';
          btn.appendChild(rip);
          setTimeout(function () { rip.remove(); }, 700);
        });
      })
    },
    't-focus': {
      cls: 'st-focus',
      html: '<form class="fc-form" onsubmit="return false">' +
        '<label>名前<input class="fc-in fc-a" type="text" autocomplete="off" placeholder="山田 花子"></label>' +
        '<label>メール<input class="fc-in fc-b" type="text" autocomplete="off" placeholder="hanako@example.com"></label>' +
        '<button class="fc-btn" type="button">送信</button></form><span class="fc-tab" aria-hidden="true">Tab ⇥</span>',
      init: interactive(function (stage) {
        stage.addEventListener('focusin', function () { manual(stage); });
      })
    },

    /* ページの部位 */
    't-header': {
      cls: 'st-hd',
      html: '<header class="hd-bar"><b>MY SITE</b><nav><i></i><i></i><i></i></nav></header>' +
        '<div class="sv-view"><div class="sv-page"><span class="al-img"></span>' + lines + lines +
        '<span class="al-img"></span>' + lines + lines + '</div></div>',
      init: interactive(function (stage) { return scrollable(stage, false); })
    },
    't-firstview': {
      cls: 'st-fv',
      html: '<div class="fv-frame"><div class="fv-chrome"><i></i><i></i><i></i></div>' +
        '<div class="sv-view"><div class="sv-page"><div class="fv-hero"><b>好きを<br>デザインしよう</b><span>くわしく見る</span></div>' +
        '<div class="fv-more">' + lines + lines + lines + '</div></div></div></div>',
      init: interactive(function (stage) { return scrollable(stage, false); })
    },

    /* 操作と入力 */
    't-button': {
      cls: 'st-btns',
      html: '<div class="bt-col"><button class="bt bt-1" type="button" data-b="1">申し込む</button>' +
        '<button class="bt bt-2" type="button" data-b="2">くわしく見る</button>' +
        '<button class="bt bt-3" type="button" data-b="3">あとで</button></div>' +
        '<div class="bt-cap"><span class="s0">大事な順に、塗り → 線 → 文字だけ</span>' +
        '<span class="s1">塗りボタン: いちばん押してほしい操作に1つだけ</span>' +
        '<span class="s2">線ボタン: 2番目に大事な操作</span>' +
        '<span class="s3">文字ボタン: 控えめな操作(あとで、キャンセルなど)</span></div>',
      init: interactive(function (stage) {
        each(stage.querySelectorAll('.bt'), function (b) {
          b.addEventListener('click', function () { manual(stage); stage.dataset.b = b.dataset.b; });
        });
        onReset(stage, function () { delete stage.dataset.b; });
      })
    },
    't-toggle': {
      cls: 'st-tg',
      html: '<div class="tg-card">' +
        '<div class="tg-row">ダークモード<button class="tg-sw dark" type="button" role="switch" aria-checked="false" aria-label="ダークモード"></button></div>' +
        '<div class="tg-row">通知<button class="tg-sw on" type="button" role="switch" aria-checked="true" aria-label="通知"></button></div>' +
        '<div class="tg-row">効果音<button class="tg-sw" type="button" role="switch" aria-checked="false" aria-label="効果音"></button></div></div>',
      init: interactive(function (stage) {
        each(stage.querySelectorAll('.tg-sw'), function (sw) {
          sw.addEventListener('click', function () {
            manual(stage);
            var on = sw.classList.toggle('on');
            sw.setAttribute('aria-checked', on ? 'true' : 'false');
            if (sw.classList.contains('dark')) stage.classList.toggle('is-dark', on);
          });
        });
        onReset(stage, function () {
          stage.classList.remove('is-dark');
          var d = stage.querySelector('.tg-sw.dark'); d.classList.remove('on'); d.setAttribute('aria-checked', 'false');
        });
      })
    },

    /* まとめて見せる */
    't-card': {
      cls: 'st-cardx',
      html: '<div class="cd-row">' + [['旅', '海の見える町を歩く'], ['料理', 'はじめてのパン作り']].map(function (c, i) {
        return '<article class="cd"><div class="cd-img"></div><div class="cd-body"><span class="cd-cat">' + c[0] + '</span>' +
          '<span class="cd-title">' + c[1] + '</span><span class="cd-meta">12月' + (3 + i * 5) + '日' +
          '<button class="cd-like" type="button" aria-pressed="false" aria-label="いいね"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.6 5c2.2 0 3.6 1.3 5.4 3.2C13.8 6.3 15.2 5 17.4 5 21 5 23 8.6 21.6 11.8 19.5 16.4 12 21 12 21z"/></svg><b>' + (12 + i * 7) + '</b></button></span></div></article>';
      }).join('') + '</div>',
      init: interactive(function (stage) {
        each(stage.querySelectorAll('.cd-like'), function (b) {
          b.addEventListener('click', function () {
            var on = b.classList.toggle('on');
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
            var n = b.querySelector('b'); n.textContent = +n.textContent + (on ? 1 : -1);
          });
        });
      })
    },
    't-carousel': {
      cls: 'st-car',
      html: '<div class="car-view"><div class="car-track"><div>春のおすすめ</div><div>夏のイベント</div><div>秋の新作</div></div></div>' +
        '<button class="car-arrow prev" type="button" aria-label="前へ">‹</button><button class="car-arrow next" type="button" aria-label="次へ">›</button>' +
        '<div class="car-dots"><button type="button" aria-label="1枚目"></button><button type="button" aria-label="2枚目"></button><button type="button" aria-label="3枚目"></button></div>',
      init: interactive(function (stage) {
        var track = stage.querySelector('.car-track'), dots = stage.querySelectorAll('.car-dots button'), i = 0;
        var go = function (n) {
          manual(stage);
          i = (n + 3) % 3;
          track.style.transform = 'translateX(' + (-100 * i) + '%)';
          each(dots, function (d, k) { d.classList.toggle('on', k === i); });
        };
        stage.querySelector('.prev').addEventListener('click', function () { go(i - 1); });
        stage.querySelector('.next').addEventListener('click', function () { go(i + 1); });
        each(dots, function (d, k) { d.addEventListener('click', function () { go(k); }); });
        var x0 = null;
        var view = stage.querySelector('.car-view');
        view.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
        view.addEventListener('pointerup', function (e) {
          if (x0 === null) return;
          var dx = e.clientX - x0; x0 = null;
          if (Math.abs(dx) > 30) go(i + (dx < 0 ? 1 : -1));
        });
        onReset(stage, function () { i = 0; track.style.transform = ''; each(dots, function (d) { d.classList.remove('on'); }); });
      })
    },

    /* スタイル(追加) */
    't-y2k': {
      cls: 'st-y2k',
      html: '<i class="y2k-star a"></i><i class="y2k-star b"></i><i class="y2k-star c"></i><i class="y2k-star d"></i>' +
        '<div class="y2k-word">Y2K</div><div class="y2k-sub">CYBER ✦ CUTE</div>',
      init: interactive(function (stage) {
        stage.style.cursor = 'pointer';
        stage.addEventListener('click', function (e) { burst(stage, e, 'fx-spark', 8, 16); });
      })
    },
    't-flat': {
      cls: 'st-flat',
      html: '<div class="fl-sun"></div><div class="fl-cloud"></div><div class="fl-hill1"></div><div class="fl-hill2"></div>' +
        '<div class="fl-tree"></div><div class="fl-house"></div>',
      init: interactive(function (stage) {
        var k = 0;
        stage.addEventListener('click', function () {
          stage.classList.remove('p' + k);
          k = (k + 1) % 3;
          if (k) stage.classList.add('p' + k);
        });
      })
    },
    't-minimal': {
      cls: 'st-min',
      html: tags('ごちゃごちゃ', 'ミニマル') +
        '<span class="mn-x a">期間限定!!</span><span class="mn-x b">NEW</span><span class="mn-x c">今だけ<br>50%</span>' +
        '<span class="mn-x d">★★★★★ 大人気</span><span class="mn-x e"></span>' +
        '<div class="mn-main"><div class="mn-h">Less is more.</div><p class="mn-p">本当に必要なものだけを。</p><span class="mn-link">見てみる →</span></div>',
      init: interactive(flip)
    },
    't-wa': {
      cls: 'st-wa',
      html: '<div class="wa-sun"></div><div class="wa-title">四季</div><div class="wa-sub">和のこころ</div>' +
        '<div class="wa-hanko">和</div><div class="wa-wave"></div>' +
        '<i class="wa-petal a"></i><i class="wa-petal b"></i><i class="wa-petal c"></i><i class="wa-petal d"></i>',
      init: interactive(function (stage) {
        stage.style.cursor = 'pointer';
        stage.addEventListener('click', function (e) { burst(stage, e, 'fx-petal', 10, 20); });
      })
    },
    't-clay': {
      cls: 'st-clay',
      html: '<div class="cy-grid">' + ['🏠', '🎵', '📷', '💬', '⭐', '⚙️'].map(function (ic, i) {
        return '<button class="cy-btn" type="button" aria-label="ボタン' + (i + 1) + '">' + ic + '</button>';
      }).join('') + '</div>',
      init: interactive(function (stage) {
        each(stage.querySelectorAll('.cy-btn'), function (b) {
          b.addEventListener('click', function () { pulse(b, 'squish', 180); });
        });
      })
    },
    't-cyber': {
      cls: 'st-cyber',
      html: '<div class="cy-sky"></div><div class="cy-far"></div><div class="cy-holo">2099</div>' +
        '<div class="cy-sign a">電脳街</div><div class="cy-sign b">夜市</div><div class="cy-sign c">ラーメン</div>' +
        '<div class="cy-near"></div><div class="cy-rain"></div>' +
        '<div class="cy-hud"><i class="cy-corner tl"></i><i class="cy-corner tr"></i><i class="cy-corner bl"></i><i class="cy-corner br"></i>' +
        '<div class="cy-top"><span><i></i>SYS://NEON_DISTRICT // SECTOR-07</span><span class="cy-warn">▲ WARNING</span></div>' +
        '<div class="cy-code">LAT 35.6812<br>LON 139.7671<br><b>NET: ONLINE</b></div>' +
        '<div class="cy-title"><span data-t="NEON">NEON</span><span data-t="DISTRICT">DISTRICT</span></div>' +
        '<div class="cy-panel"><b>電脳街 第七区</b><small>ACCESS LEVEL 03 // v2.0.99</small><i class="cy-bar"></i></div>' +
        '<div class="cy-side"><div class="cy-meter"><span>SIGNAL<em>72%</em></span><i></i></div>' +
        '<div class="cy-meter red"><span>HEAT<em>58%</em></span><i></i></div></div></div>' +
        '<div class="cy-scan"></div><div class="cy-lines"></div><div class="cy-flash"></div>',
      init: interactive(function (stage) {
        stage.style.cursor = 'crosshair';
        var words = stage.querySelectorAll('.cy-title span');
        var status = stage.querySelector('.cy-code b');
        var timer;
        var set = function (a, b, s) {
          words[0].textContent = a; words[0].dataset.t = a;
          words[1].textContent = b; words[1].dataset.t = b;
          status.textContent = s;
        };
        // マウスや指の位置で、街とHUDが逆向きにずれて奥行きが出る
        var move = function (e) {
          var r = stage.getBoundingClientRect();
          stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5) * 2);
          stage.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5) * 2);
        };
        stage.addEventListener('pointermove', move);
        stage.addEventListener('pointerleave', function () { stage.style.setProperty('--mx', 0); stage.style.setProperty('--my', 0); });
        // タップすると、侵入されたように画面が乱れる
        stage.addEventListener('click', function (e) {
          move(e);
          pulse(stage, 'breach', 900);
          set('ACCESS', 'GRANTED', 'NET: BREACHED');
          clearTimeout(timer);
          timer = setTimeout(function () { set('NEON', 'DISTRICT', 'NET: ONLINE'); }, 1600);
        });
        return function () { clearTimeout(timer); };
      })
    }
  };
  Object.keys(add).forEach(function (k) { D[k] = add[k]; });

  /* 中をスクロールできる見本(スクロールアニメーション / ヘッダー / ファーストビュー) */
  function scrollable(stage, reveal) {
    var view = stage.querySelector('.sv-view');
    var io = null;
    var start = function () {
      if (stage.classList.contains('manual')) return;
      manual(stage);
      view.scrollTop = 0;
      if (reveal && 'IntersectionObserver' in window) {
        io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { en.target.classList.toggle('in', en.isIntersecting); });
        }, { root: view, threshold: 0.25 });
        each(stage.querySelectorAll('.sa-item'), function (el) { io.observe(el); });
      }
    };
    view.addEventListener('wheel', start, { passive: true });
    view.addEventListener('touchstart', start, { passive: true });
    view.addEventListener('pointerdown', start);
    view.addEventListener('scroll', function () { stage.classList.toggle('scrolled', view.scrollTop > 8); });
    onReset(stage, function () {
      if (io) { io.disconnect(); io = null; }
      view.scrollTop = 0;
      stage.classList.remove('scrolled');
      each(stage.querySelectorAll('.sa-item'), function (el) { el.classList.remove('in'); });
    });
    return function () { if (io) io.disconnect(); };
  }
})();
