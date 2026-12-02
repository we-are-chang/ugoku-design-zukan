/* うごくデザインことば図鑑: 第3弾の見本 */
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
  function flip(stage) {
    stage.classList.add('flip');
    stage.addEventListener('click', function (e) {
      if (e.target.closest('button, input, a')) return;
      if (!stage.classList.contains('manual')) { manual(stage); stage.classList.add('is-bad'); }
      else stage.classList.toggle('is-bad');
    });
    onReset(stage, function () { stage.classList.remove('is-bad'); });
  }
  function pulse(el, cls, ms) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el['_t_' + cls]);
    el['_t_' + cls] = setTimeout(function () { el.classList.remove(cls); }, ms);
  }
  function pointerRatio(stage, e) {
    var r = stage.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2];
  }
  // 見本が何枚あっても、SVGの id がぶつからないようにする
  function uniqueIds(stage) {
    var n = Math.random().toString(36).slice(2, 7);
    each(stage.querySelectorAll('[id]'), function (el) {
      var old = el.id;
      el.id = old + n;
      each(stage.querySelectorAll('[filter="url(#' + old + ')"]'), function (u) { u.setAttribute('filter', 'url(#' + old + n + ')'); });
    });
  }
  // 中をスクロールできる見本
  function scrollable(stage) {
    var view = stage.querySelector('.sv-view');
    var start = function () { if (!stage.classList.contains('manual')) { manual(stage); view.scrollTop = 0; } };
    view.addEventListener('wheel', start, { passive: true });
    view.addEventListener('touchstart', start, { passive: true });
    view.addEventListener('pointerdown', start);
    onReset(stage, function () { view.scrollTop = 0; });
  }
  var interactive = function (fn) {
    return function (stage, opt) { if (opt.interactive) return fn(stage, opt); };
  };
  var lines = '<span class="d-bar"></span><span class="d-line"></span><span class="d-line s"></span>';
  var tags = function (bad, good, neutral) {
    var n = neutral ? ' n' : '';
    return '<span class="d-tag bad' + n + '">' + bad + '</span><span class="d-tag good' + n + '">' + good + '</span>';
  };

  /* ---------- アイソメトリックの図を作る ---------- */
  function isoCube(x, y, z, c, cls) {
    // 斜め上から見た立方体を、上・左・右の3面で描く
    var s = 16, cx = 100 + (x - y) * s * 0.866, cy = 70 + (x + y) * s * 0.5 - z * s;
    var p = function (a) { return a.map(function (v) { return v[0].toFixed(1) + ',' + v[1].toFixed(1); }).join(' '); };
    var w = s * 0.866, h = s * 0.5;
    var top = [[cx, cy - h], [cx + w, cy], [cx, cy + h], [cx - w, cy]];
    var left = [[cx - w, cy], [cx, cy + h], [cx, cy + h + s], [cx - w, cy + s]];
    var right = [[cx + w, cy], [cx, cy + h], [cx, cy + h + s], [cx + w, cy + s]];
    return '<g class="iso-cube ' + (cls || '') + '" data-k="' + ((x + y) * 10 + z) + '">' +
      '<polygon points="' + p(left) + '" fill="' + c[1] + '"/>' +
      '<polygon points="' + p(right) + '" fill="' + c[2] + '"/>' +
      '<polygon points="' + p(top) + '" fill="' + c[0] + '"/></g>';
  }
  var ISO_COLORS = [
    ['#ffd0e0', '#f59ab9', '#e07a9d'], ['#cfe9ff', '#8fc6f5', '#6aa6db'],
    ['#fff1b8', '#f5d26b', '#ddb54a'], ['#d6f5e3', '#8fdcb2', '#68c194'], ['#e6dbff', '#b9a3f5', '#9a82db']
  ];
  function isoScene() {
    var floor = '';
    for (var gx = -1; gx <= 3; gx++) {
      for (var gy = -1; gy <= 3; gy++) {
        var s = 16, cx = 100 + (gx - gy) * s * 0.866, cy = 70 + (gx + gy) * s * 0.5 + s;
        floor += '<polygon points="' + [[cx, cy - 8], [cx + 13.86, cy], [cx, cy + 8], [cx - 13.86, cy]].map(function (v) { return v.join(','); }).join(' ') +
          '" fill="' + ((gx + gy) % 2 ? '#ffffff' : '#f1ecff') + '" stroke="#d9d0f5" stroke-width=".4"/>';
      }
    }
    var cubes = [
      [0, 0, 0, 0, 'bob'], [0, 0, 1, 0, 'bob'], [1, 0, 0, 1, ''], [2, 0, 0, 2, 'bob b2'], [2, 0, 1, 2, 'bob b2'], [2, 0, 2, 2, 'bob b2'],
      [0, 1, 0, 3, ''], [0, 2, 0, 4, 'bob b3'], [1, 2, 0, 1, ''], [2, 2, 0, 0, 'bob b3']
    ];
    // 奥から手前の順に描く
    cubes.sort(function (a, b) { return (a[0] + a[1]) - (b[0] + b[1]) || a[2] - b[2]; });
    return '<svg class="iso-svg" viewBox="0 10 200 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g class="iso-floor">' + floor + '</g><g class="iso-cubes">' +
      cubes.map(function (c) { return isoCube(c[0], c[1], c[2], ISO_COLORS[c[3]], c[4]); }).join('') + '</g></svg>';
  }

  /* ---------- 見本 ---------- */
  var sketchHtml = '<div class="sk-text">はじめまして!</div><div class="sk-note">よろしくね →</div>' +
    '<svg class="sk-svg" viewBox="0 0 100 75" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><filter id="skw"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="1"><animate attributeName="seed" values="1;2;3;4" dur=".5s" repeatCount="indefinite" calcMode="discrete"/></feTurbulence>' +
    '<feDisplacementMap in="SourceGraphic" scale="1.2"/></filter></defs><g filter="url(#skw)">' +
    '<path pathLength="1" class="red" d="M22 24 C 30 14, 70 13, 80 22 C 90 31, 82 44, 60 46 C 40 48, 16 45, 15 34 C 14 27, 24 20, 36 19"/>' +
    '<path pathLength="1" d="M24 50 C 40 52, 60 49, 76 51"/>' +
    '<path pathLength="1" class="blue" d="M86 62 C 80 58, 74 56, 66 55 M66 55 L 70 52 M66 55 L 69 58.5"/>' +
    '<path pathLength="1" class="blue" d="M12 60 L 14 55 L 16 60 L 11 57 L 17 57 Z"/>' +
    '<path pathLength="1" class="red" d="M85 10 C 86 13, 88 14, 90 15 C 88 16, 86 17, 85 20 C 84 17, 82 16, 80 15 C 82 14, 84 13, 85 10"/>' +
    '</g></svg>';

  var kinHtml = '<div class="kn-stripes"></div><div class="kn-word">' +
    'MOVE'.split('').map(function (c, i) { return '<span style="--i:' + i + '">' + c + '</span>'; }).join('') +
    '</div><div class="kn-sub">FEEL THE RHYTHM</div>';

  var add = {
    /* 色 */
    't-darkmode': {
      cls: 'st-dark',
      html: '<div class="dm-app"><div class="dm-head"><b>MY NOTE</b><span class="dm-icon"><i class="dm-sun"></i><i class="dm-moon"></i></span></div>' +
        '<div class="dm-cards">' + [0, 1].map(function () { return '<div class="dm-card"><i></i><span><b></b><em></em></span></div>'; }).join('') + '</div>' +
        '<div class="dm-label"><span class="l">☀ ライトモード</span><span class="d">☾ ダークモード</span></div></div>',
      init: interactive(function (stage) {
        stage.addEventListener('click', function () {
          if (!stage.classList.contains('manual')) { manual(stage); stage.classList.add('is-dark'); }
          else stage.classList.toggle('is-dark');
        });
        onReset(stage, function () { stage.classList.remove('is-dark'); });
      })
    },

    /* 配置 */
    't-boxmodel': {
      cls: 'st-box',
      html: '<div class="d-paper">' + tags('マージン(外側)', 'パディング(内側)', true) +
        '<div class="bm-wrap"><div class="bm-margin"><span class="bm-name m">マージン</span>' +
        '<div class="bm-card"><span class="bm-pad"></span><span class="bm-name p">パディング</span>' +
        '<div class="bm-content"><span class="d-bar"></span><span class="d-line"></span></div></div></div>' +
        '<div class="bm-next"></div></div></div>',
      init: interactive(flip)
    },

    /* 動き */
    't-transition': {
      cls: 'st-trans',
      html: '<div class="tn-row"><div class="tn-col a"><span class="tn-box"></span><b>なし<small>パッと変わる</small></b></div>' +
        '<div class="tn-col b"><span class="tn-box"></span><b>あり<small>transition: .6s</small></b></div></div>',
      init: interactive(function (stage) {
        stage.addEventListener('click', function () {
          if (!stage.classList.contains('manual')) { manual(stage); stage.classList.add('on'); }
          else stage.classList.toggle('on');
        });
        onReset(stage, function () { stage.classList.remove('on'); });
      })
    },

    /* 移動する */
    't-tabs': {
      cls: 'st-tabs',
      html: '<div class="tb-bar" role="tablist"><button type="button" role="tab">お知らせ</button><button type="button" role="tab">イベント</button>' +
        '<button type="button" role="tab">作品</button><span class="tb-line"></span></div>' +
        '<div class="tb-panels"><div class="tb-panel"><span></span><span></span></div><div class="tb-panel"><span></span><span></span></div><div class="tb-panel"><span></span><span></span></div></div>',
      init: interactive(function (stage) {
        each(stage.querySelectorAll('.tb-bar button'), function (b, i) {
          b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
          b.addEventListener('click', function () {
            manual(stage);
            stage.dataset.ti = i;
            stage.style.setProperty('--ti', i);
            each(stage.querySelectorAll('.tb-bar button'), function (x, k) { x.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
          });
        });
        onReset(stage, function () { delete stage.dataset.ti; stage.style.removeProperty('--ti'); });
      })
    },

    /* ページの部位 */
    't-footer': {
      cls: 'st-foot',
      html: '<div class="sv-view"><div class="sv-page"><div class="ft-body"><span class="al-img"></span>' + lines + lines + '</div>' +
        '<footer class="ft-foot"><div class="ft-cols">' +
        '<div><b>学校</b><span>学校の紹介</span><span>アクセス</span><span>お知らせ</span></div>' +
        '<div><b>部活動</b><span>運動部</span><span>文化部</span><span>大会の記録</span></div>' +
        '<div><b>その他</b><span>お問い合わせ</span><span>サイトマップ</span><span>プライバシー</span></div>' +
        '</div><div class="ft-copy">© 2026 みどり中学校</div></footer></div></div>',
      init: interactive(scrollable)
    },

    /* 操作と入力 */
    't-form': {
      cls: 'st-form',
      html: '<form class="fm-box" onsubmit="return false"><span class="fm-label">メールアドレス</span>' +
        '<div class="fm-field"><input class="fm-input" type="email" autocomplete="off" aria-label="メールアドレス" placeholder="hanako@school.jp">' +
        '<div class="fm-fake" aria-hidden="true"><span>hanako@school.jp</span><i></i></div><span class="fm-mark" aria-hidden="true">✓</span></div>' +
        '<div class="fm-msg" aria-live="polite"><span class="ng">メールアドレスの形になっていません</span><span class="ok">OK! この形で送れます</span></div>' +
        '<span class="fm-btn">送信する</span></form>',
      init: interactive(function (stage) {
        var input = stage.querySelector('.fm-input');
        input.addEventListener('focus', function () { manual(stage); });
        input.addEventListener('input', function () {
          var v = input.value.trim();
          var ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
          stage.classList.toggle('ok', ok);
          stage.classList.toggle('ng', !!v && !ok);
        });
        onReset(stage, function () { input.value = ''; stage.classList.remove('ok', 'ng'); });
      })
    },

    /* 知らせる */
    't-badge': {
      cls: 'st-badge',
      html: '<div class="bd-row">' + [['🔔', 'お知らせ'], ['✉️', 'メール'], ['💬', 'チャット']].map(function (x) {
        return '<button class="bd-icon" type="button" aria-label="' + x[1] + '">' + x[0] + '<span class="bd-badge"></span></button>';
      }).join('') + '</div>',
      init: interactive(function (stage) {
        var counts = [3, 5, 9];
        each(stage.querySelectorAll('.bd-icon'), function (b, i) {
          var badge = b.querySelector('.bd-badge');
          b.addEventListener('click', function () {
            if (!stage.classList.contains('touched')) {
              stage.classList.add('touched');
              each(stage.querySelectorAll('.bd-badge'), function (x, k) { x.textContent = counts[k]; });
            }
            counts[i] += 1;
            badge.textContent = counts[i] > 99 ? '99+' : counts[i];
            pulse(badge, 'pop', 520);
          });
        });
      })
    },
    't-tooltip': {
      cls: 'st-tip',
      html: '<div class="tp-bar">' + [['💾', '保存'], ['🔗', '共有'], ['🗑️', '削除'], ['⚙️', '設定']].map(function (x) {
        return '<button class="tp-btn" type="button" aria-label="' + x[1] + '">' + x[0] + '<span class="tp-tip" role="tooltip">' + x[1] + '</span></button>';
      }).join('') + '</div>',
      init: interactive(function (stage) {
        stage.addEventListener('pointerenter', function () { stage.classList.add('touched'); });
        each(stage.querySelectorAll('.tp-btn'), function (b) {
          b.addEventListener('click', function () {
            stage.classList.add('touched');
            each(stage.querySelectorAll('.tp-btn'), function (x) { if (x !== b) x.classList.remove('show'); });
            b.classList.toggle('show');
          });
        });
      })
    },

    /* ページの種類 */
    't-lp': {
      cls: 'st-lp',
      html: '<div class="sv-view"><div class="sv-page">' +
        '<div class="lp-hero"><small>3年2組 文化祭</small><b>本気で<br>こわい<br>おばけ屋敷</b><span class="lp-btn">場所を見る ↓</span></div>' +
        '<div class="lp-sec"><h4>3つの見どころ</h4><div class="lp-feats"><span><em>🕯️</em>まっくら通路</span><span><em>👻</em>本物そっくり</span><span><em>🎧</em>立体の音</span></div></div>' +
        '<div class="lp-sec lp-info"><h4>場所と時間</h4>' + lines + lines + '</div>' +
        '<div class="lp-sec lp-cta"><h4>勇気のある人は、来てね</h4><span class="lp-btn">2階の教室へ</span></div>' +
        '</div></div>',
      init: interactive(scrollable)
    },
    't-404': {
      cls: 'st-404',
      html: '<i class="nf-star" style="left:12%;top:18%"></i><i class="nf-star" style="left:78%;top:12%;animation-delay:-.8s"></i>' +
        '<i class="nf-star" style="left:86%;top:70%;animation-delay:-1.6s"></i><i class="nf-star" style="left:20%;top:78%;animation-delay:-1.1s"></i>' +
        '<div class="nf-box"><div class="nf-num"><span>4</span><span>0</span><span>4</span></div>' +
        '<p>ページが見つかりませんでした</p><span class="nf-btn">トップへ戻る</span></div>',
      init: interactive(function (stage) {
        stage.addEventListener('click', function () { pulse(stage, 'fall', 1700); });
      })
    },
    't-responsive': {
      cls: 'st-resp',
      html: '<div class="rs-frame"><div class="rs-head"><b>MY SHOP</b><span class="rs-nav"><i></i><i></i><i></i></span><i class="rs-burger"></i></div>' +
        '<div class="rs-grid"><span></span><span></span><span></span><span></span><span></span><span></span></div></div><span class="rs-tag">パソコン</span>',
      init: function (stage) {
        // 枠の幅に合わせて、列の数とメニューの形を変える
        var frame = stage.querySelector('.rs-frame'), tag = stage.querySelector('.rs-tag');
        var last = '';
        var fit = function () {
          var r = frame.offsetWidth / (stage.offsetWidth || 1);
          var c = r > 0.7 ? 'c3' : r > 0.45 ? 'c2' : 'c1';
          if (c === last) return;
          last = c;
          frame.classList.remove('c2', 'c1');
          if (c !== 'c3') frame.classList.add(c);
          tag.textContent = c === 'c3' ? 'パソコン' : c === 'c2' ? 'タブレット' : 'スマホ';
        };
        var raf = 0;
        var loop = function () { fit(); raf = requestAnimationFrame(loop); };
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            cancelAnimationFrame(raf);
            if (en.isIntersecting) loop();
          });
        });
        io.observe(stage);
        return function () { cancelAnimationFrame(raf); io.disconnect(); };
      }
    },

    /* スタイル */
    't-kinetic': {
      cls: 'st-kin',
      html: kinHtml,
      init: interactive(function (stage) {
        stage.addEventListener('click', function () {
          each(stage.querySelectorAll('.kn-word span'), function (s) {
            s.style.setProperty('--sx', (Math.random() * 80 - 40) + 'cqw');
            s.style.setProperty('--sy', (Math.random() * 50 - 25) + 'cqw');
            s.style.setProperty('--sr', (Math.random() * 120 - 60) + 'deg');
          });
          stage.classList.add('scatter');
          clearTimeout(stage._kt);
          stage._kt = setTimeout(function () { stage.classList.remove('scatter'); }, 700);
        });
      })
    },
    't-holo': {
      cls: 'st-holo',
      html: '<div class="hl-card"><div class="hl-rainbow"></div><div class="hl-sheen"></div><div class="hl-glare"></div>' +
        '<div class="hl-inner"><b>HOLO</b><span class="hl-star"></span><small>★★★ RARE</small></div></div>',
      init: interactive(function (stage) {
        var move = function (e) {
          var p = pointerRatio(stage, e);
          stage.style.setProperty('--rx', p[0]);
          stage.style.setProperty('--ry', p[1]);
          stage.style.setProperty('--hx', (50 + p[0] * 40) + '%');
          stage.style.setProperty('--hy', (50 + p[1] * 40) + '%');
          stage.classList.add('tilt');
        };
        stage.addEventListener('pointermove', move);
        stage.addEventListener('pointerdown', move);
        stage.addEventListener('pointerleave', function () { stage.classList.remove('tilt'); });
      })
    },
    't-comic': {
      cls: 'st-comic',
      html: '<div class="cm-rays"></div><div class="cm-panel a"><i></i></div><div class="cm-panel b"><i></i></div>' +
        '<div class="cm-boom"><b>BOOM!</b></div>',
      init: interactive(function (stage) {
        var words = ['POW!', 'ZAP!', 'BAM!', 'WOW!', 'BANG!', 'ドカーン!', 'バシッ!'];
        stage.addEventListener('click', function (e) {
          var r = stage.getBoundingClientRect();
          var el = document.createElement('span');
          el.className = 'cm-fx';
          el.textContent = words[Math.floor(Math.random() * words.length)];
          el.style.left = (e.clientX - r.left) + 'px';
          el.style.top = (e.clientY - r.top) + 'px';
          el.style.setProperty('--r', (Math.random() * 30 - 15) + 'deg');
          stage.appendChild(el);
          setTimeout(function () { el.remove(); }, 1100);
        });
      })
    },
    't-glow': {
      cls: 'st-glow',
      html: '<div class="gw-dots"></div><div class="gw-spot"></div>' +
        '<div class="gw-card"><span class="gw-bg"></span><small>PRO PLAN</small><b>¥980<span>/月</span></b>' +
        '<ul><li>作品を無制限に保存</li><li>高画質で書き出し</li><li>チームで共有</li></ul><span class="gw-btn">はじめる</span></div>',
      init: interactive(function (stage) {
        var move = function (e) {
          var r = stage.getBoundingClientRect();
          stage.style.setProperty('--sx', ((e.clientX - r.left) / r.width * 100) + '%');
          stage.style.setProperty('--sy', ((e.clientY - r.top) / r.height * 100) + '%');
          stage.classList.add('track');
        };
        stage.addEventListener('pointermove', move);
        stage.addEventListener('pointerdown', move);
        stage.addEventListener('pointerleave', function () {
          stage.classList.remove('track');
          stage.style.removeProperty('--sx'); stage.style.removeProperty('--sy');
        });
      })
    },
    't-isometric': {
      cls: 'st-iso',
      html: isoScene(),
      init: interactive(function (stage) {
        var spots = [[1, 1, 0], [1, 1, 1], [3, 1, 0], [1, 0, 1], [0, 2, 1], [1, 1, 2], [3, 1, 1], [0, 0, 2]];
        var k = 0;
        stage.addEventListener('click', function () {
          var g = stage.querySelector('.iso-cubes');
          if (k >= spots.length) { stage.innerHTML = isoScene(); k = 0; return; }
          var s = spots[k++];
          var tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          tmp.innerHTML = isoCube(s[0], s[1], s[2], ISO_COLORS[k % ISO_COLORS.length], 'drop');
          var cube = tmp.firstChild;
          // 奥から手前の順になる位置に差し込む
          var keyNew = (s[0] + s[1]) * 10 + s[2];
          var placed = false;
          each(g.children, function (c) {
            if (placed) return;
            if ((+c.dataset.k || 0) > keyNew) { g.insertBefore(cube, c); placed = true; }
          });
          if (!placed) g.appendChild(cube);
        });
      })
    },
    't-sketch': {
      cls: 'st-sketch',
      html: sketchHtml,
      init: function (stage, opt) {
        uniqueIds(stage);
        if (!opt.interactive) return;
        stage.addEventListener('click', function () { stage.innerHTML = sketchHtml; uniqueIds(stage); });
      }
    },
    't-bauhaus': {
      cls: 'st-bau',
      html: '<i class="bh-s bh-bar"></i><i class="bh-s bh-circle"></i><i class="bh-s bh-square"></i><i class="bh-s bh-tri"></i><i class="bh-s bh-half"></i>' +
        '<div class="bh-title">FORM<br>FOLLOWS<small>BAUHAUS STYLE</small></div>',
      init: interactive(function (stage) {
        var k = 0;
        stage.addEventListener('click', function () {
          manual(stage);
          stage.classList.remove('l' + k);
          k = (k + 1) % 3;
          if (k) stage.classList.add('l' + k);
        });
        onReset(stage, function () { stage.classList.remove('l1', 'l2'); k = 0; });
      })
    },
    't-papercut': {
      cls: 'st-paper',
      html: '<i class="pc-star a"></i><i class="pc-star b"></i><i class="pc-star c"></i><div class="pc-moon"></div>' +
        [['l1', '#e9a66b', 'M0 30 Q 12 10 25 26 T 50 22 T 75 28 T 100 18 V 60 H 0 Z'],
         ['l2', '#c5735a', 'M0 24 Q 14 6 28 22 T 56 20 T 84 24 T 100 14 V 60 H 0 Z'],
         ['l3', '#7b4a6b', 'M0 22 Q 10 8 20 20 T 40 18 T 60 22 T 80 16 T 100 20 V 60 H 0 Z'],
         ['l4', '#3e3a6d', 'M0 20 Q 8 6 16 18 T 32 16 T 48 20 T 64 14 T 80 20 T 100 16 V 60 H 0 Z'],
         ['l5', '#1f2350', 'M0 18 Q 6 8 12 16 T 24 14 T 36 18 T 48 12 T 60 18 T 72 14 T 84 18 T 100 14 V 60 H 0 Z']
        ].map(function (l, i) {
          return (i === 3 ? '<div class="pc-boat"><i class="mast"></i><i class="sail"></i><i class="hull"></i></div>' : '') +
            '<div class="pc-layer ' + l[0] + '"><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="' + l[2] + '" fill="' + l[1] + '"/></svg></div>';
        }).join(''),
      init: interactive(function (stage) {
        var move = function (e) { manual(stage); stage.style.setProperty('--px', pointerRatio(stage, e)[0]); };
        stage.addEventListener('pointermove', move);
        stage.addEventListener('pointerdown', move);
        onReset(stage, function () { stage.style.removeProperty('--px'); });
      })
    }
  };
  Object.keys(add).forEach(function (k) { D[k] = add[k]; });
})();
