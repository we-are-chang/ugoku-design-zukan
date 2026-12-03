/* うごくデザインことば図鑑: 第6弾 アプリの画面(12語)の見本
   どの見本も、まん中に小さなスマホの画面を置いて、その中で動かす。
   自分でさわっているあいだも動くように、動きは transition と element.animate で作る */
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
  var interactive = function (fn) {
    return function (stage, opt) { if (opt.interactive) return fn(stage, opt); };
  };
  var tags = function (bad, good, neutral) {
    var n = neutral ? ' n' : '';
    return '<span class="d-tag bad' + n + '">' + bad + '</span><span class="d-tag good' + n + '">' + good + '</span>';
  };
  // 自動で少しずつ進める(画面に見えていて、自分で操作していないときだけ)
  function autoTick(stage, ms, fn) {
    var t = setInterval(function () {
      if (stage.classList.contains('manual') || !stage.classList.contains('is-live')) return;
      fn();
    }, ms);
    return function () { clearInterval(t); };
  }
  // 見本が消えたあとに動かないようにする setTimeout
  function later(stage, fn, ms) {
    return setTimeout(function () { if (stage.isConnected) fn(); }, ms);
  }
  // element.animate(使えないブラウザでは何もしない)
  function anim(el, kf, opt) {
    if (!el || !el.animate) return null;
    return el.animate(kf, opt);
  }
  var EASE = 'cubic-bezier(.2,.8,.2,1)';

  // スマホの外わく。inner が画面の中身
  function phone(inner, extra) {
    return '<div class="ap-phone' + (extra ? ' ' + extra : '') + '"><div class="ap-scr">' +
      '<div class="ap-stat"><b>9:41</b><i class="ap-isl"></i><span class="ap-ico"><i class="ap-wave"></i><i class="ap-bat"></i></span></div>' +
      inner + '<i class="ap-home"></i></div></div>';
  }

  /* ---------- データ ---------- */
  var TABS = [['🏠', 'ホーム', '#2b47f5', 'おすすめ'], ['🔍', 'さがす', '#0a9d84', 'さがす'], ['❤️', 'お気に入り', '#e5405e', 'お気に入り'], ['👤', 'マイページ', '#e07b00', 'マイページ']];
  var ANIMALS = [['🐱', 'ねこ', '#ffd7a8', 'ひげで、すきまの広さをはかります。'], ['🐶', 'いぬ', '#cfe3ff', '鼻は、人の何千倍もにおいに敏感です。'],
    ['🐰', 'うさぎ', '#ffd6e4', '長い耳で、遠くの音を聞き分けます。'], ['🐹', 'ハムスター', '#ffe9b8', 'ほっぺに、食べ物をためこみます。'], ['🐧', 'ペンギン', '#d6f2ff', '空は飛べないけれど、泳ぎの名人です。']];
  var SETTINGS = [['🔔', '#ff5a4f', '通知'], ['🔊', '#ff4f8a', 'サウンド'], ['🌙', '#6a5cff', '集中モード'], ['☀️', '#2f8cff', '画面の明るさ'], ['🔒', '#7d8696', 'プライバシー'], ['❓', '#2fbf71', 'ヘルプ']];
  var TODOS = ['英語の宿題', '体操服を持っていく', '図書館の本を返す', '部活の連絡を見る', '歯医者の予約'];
  var NEWS = [['🟦', '体育祭の写真をのせました'], ['🟧', '図書室に新しい本が入りました'], ['🟩', '明日は1時間目から体育です'], ['🟪', '合唱コンクールのお知らせ'], ['🟥', '給食の献立が変わりました']];
  var SEG = [['日', '8,240', '歩', [22, 48, 80, 36, 62, 92, 30]], ['週', '7,910', '歩/日', [70, 55, 86, 42, 96, 60, 76]], ['月', '7,150', '歩/日', [58, 74, 50, 88, 66, 80, 62]]];
  var NOTIS = [['📣', '#ff8a00', '部活の連絡', '明日の朝練', '7時に体育館に集合です。'], ['📚', '#22a06b', '単語帳', '今日の復習', '10語の復習が待っています。'],
    ['☔', '#3a86ff', 'おてんき', '雨のお知らせ', '16時ごろから雨がふりそうです。'], ['🎂', '#e8475f', 'カレンダー', '今日の予定', '友だちの誕生日です。']];
  var HOME_APPS = [['📅', '#ff6b5e', '時間割'], ['📝', '#ffd23f', 'メモ'], ['🌤️', '#4aa8ff', 'おてんき'], ['📷', '#7d8696', 'カメラ'],
    ['🗺️', '#3ccf8e', '地図'], ['🎵', '#ff4f8a', '音楽'], ['🧮', '#5c6378', '計算'], ['🌼', '#ffb3c7', '写真'],
    ['⏰', '#1d2140', '時計'], [null, null, '単語帳'], ['🎮', '#8b5cf6', 'ゲーム'], ['⚙️', '#9aa1b2', '設定']];

  var add = {
    /* ---------- タブバー ---------- */
    't-tabbar': {
      cls: 'st-ap st-tv',
      html: phone('<div class="tv-page"><b class="ap-large tv-title">おすすめ</b><span class="tv-hero"><i></i></span>' +
        '<span class="tv-tiles"><i></i><i></i><i></i><i></i></span><span class="ap-line"></span><span class="ap-line s"></span></div>' +
        '<nav class="tv-bar" aria-label="タブバー">' + TABS.map(function (t, i) {
          return '<button type="button" data-i="' + i + '" style="--tc:' + t[2] + '"><em>' + t[0] + '</em>' + t[1] + '</button>';
        }).join('') + '</nav>'),
      init: function (stage, opt) {
        var page = stage.querySelector('.tv-page'), title = stage.querySelector('.tv-title');
        var btns = stage.querySelectorAll('.tv-bar button');
        var n = 0;
        var set = function (i, quiet) {
          n = i;
          stage.style.setProperty('--tc', TABS[i][2]);
          title.textContent = TABS[i][3];
          page.dataset.tab = i;
          each(btns, function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
          if (!quiet) anim(page, [{ opacity: 0, transform: 'translateY(1.5cqw)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
        };
        set(0, true);
        var stop = autoTick(stage, 1600, function () { set((n + 1) % TABS.length); });
        if (opt.interactive) {
          each(btns, function (b) { b.addEventListener('click', function () { manual(stage); set(+b.dataset.i); }); });
          onReset(stage, function () { set(0, true); });
        }
        return stop;
      }
    },

    /* ---------- 画面遷移 ---------- */
    't-push': {
      cls: 'st-ap st-pu',
      html: phone('<div class="pu-a"><b class="ap-large">どうぶつ</b><ul class="ap-group pu-list">' + ANIMALS.map(function (a, i) {
          return '<li><button type="button" data-i="' + i + '"><em>' + a[0] + '</em>' + a[1] + '<i class="ap-chev">›</i></button></li>';
        }).join('') + '</ul></div><i class="pu-dim"></i>' +
        '<div class="pu-b"><div class="ap-bar"><button type="button" class="ap-back">‹ どうぶつ</button><b class="pu-name"></b></div>' +
        '<span class="pu-face"><em></em></span><b class="pu-big"></b><p class="pu-text"></p><span class="ap-line"></span><span class="ap-line s"></span></div>'),
      init: function (stage, opt) {
        var rows = stage.querySelectorAll('.pu-list button');
        var face = stage.querySelector('.pu-face'), em = face.querySelector('em');
        var name = stage.querySelector('.pu-name'), big = stage.querySelector('.pu-big'), text = stage.querySelector('.pu-text');
        var k = 0;
        var fill = function (i) {
          var a = ANIMALS[i];
          em.textContent = a[0]; face.style.background = a[2];
          name.textContent = a[1]; big.textContent = a[1]; text.textContent = a[3];
        };
        var open = function (i) {
          fill(i);
          rows[i].classList.add('hl');
          later(stage, function () { stage.classList.add('open'); }, 180);
          later(stage, function () { rows[i].classList.remove('hl'); }, 700);
        };
        var close = function () { stage.classList.remove('open'); };
        fill(0);
        var stop = autoTick(stage, 1500, function () {
          if (stage.classList.contains('open')) close();
          else { open(k); k = (k + 1) % ANIMALS.length; }
        });
        if (opt.interactive) {
          each(rows, function (r) { r.addEventListener('click', function () { manual(stage); open(+r.dataset.i); }); });
          stage.querySelector('.ap-back').addEventListener('click', function () { manual(stage); close(); });
          onReset(stage, function () { close(); k = 0; });
        }
        return stop;
      }
    },

    /* ---------- ナビゲーションバー ---------- */
    't-navbar': {
      cls: 'st-ap st-nb',
      html: phone('<div class="nb-bar"><b class="nb-small">設定</b><span class="nb-edit">編集</span></div>' +
        '<div class="nb-body"><b class="ap-large nb-large">設定</b>' +
        '<span class="nb-search">🔍 検索</span>' +
        '<ul class="ap-group">' + SETTINGS.map(function (s) {
          return '<li><span><i class="nb-ic" style="background:' + s[1] + '">' + s[0] + '</i>' + s[2] + '<i class="ap-chev">›</i></span></li>';
        }).join('') + '</ul></div>'),
      init: function (stage, opt) {
        var toggle = function () { stage.classList.toggle('scrolled'); };
        var stop = autoTick(stage, 1800, toggle);
        if (opt.interactive) {
          stage.style.cursor = 'pointer';
          stage.addEventListener('click', function () { manual(stage); toggle(); });
          onReset(stage, function () { stage.classList.remove('scrolled'); });
        }
        return stop;
      }
    },

    /* ---------- シート ---------- */
    't-sheet': {
      cls: 'st-ap st-sh',
      html: phone('<div class="sh-back"><div class="sh-map"><i class="r1"></i><i class="r2"></i><i class="r3"></i><i class="sh-park"></i><i class="sh-pin">📍</i></div>' +
        '<b class="sh-title">さんぽマップ</b><button type="button" class="sh-open">くわしく</button></div>' +
        '<i class="sh-dim"></i>' +
        '<div class="sh-sheet"><button type="button" class="sh-grab" aria-label="高さを変える"><i></i></button>' +
        '<b class="sh-name">みどり公園</b><small class="sh-sub">★4.5 ・ 歩いて8分</small>' +
        '<span class="sh-btns"><span class="sh-go">ルート</span><span class="sh-save">保存</span></span>' +
        '<span class="sh-photo"></span><span class="ap-line"></span><span class="ap-line s"></span><span class="ap-line"></span></div>'),
      init: function (stage, opt) {
        var steps = ['', 'half', 'full', 'half', ''], k = 0;
        var set = function (s) {
          stage.classList.toggle('half', s === 'half');
          stage.classList.toggle('full', s === 'full');
        };
        var stop = autoTick(stage, 1400, function () { k = (k + 1) % steps.length; set(steps[k]); });
        if (opt.interactive) {
          stage.querySelector('.sh-open').addEventListener('click', function () { manual(stage); set('half'); });
          stage.querySelector('.sh-grab').addEventListener('click', function () { manual(stage); set(stage.classList.contains('full') ? 'half' : 'full'); });
          stage.querySelector('.sh-dim').addEventListener('click', function () { manual(stage); set(''); });
          onReset(stage, function () { k = 0; set(''); });
        }
        return stop;
      }
    },

    /* ---------- アラート ---------- */
    't-alert': {
      cls: 'st-ap st-al',
      html: phone('<div class="al-page"><div class="ap-bar"><span class="ap-back">‹ アルバム</span><b>写真</b></div>' +
        '<div class="al-photo"><i class="al-sun"></i><i class="al-m1"></i><i class="al-m2"></i></div>' +
        '<p class="al-none">写真はありません</p>' +
        '<div class="al-tool"><span>♡</span><button type="button" class="al-trash">🗑 削除</button></div></div>' +
        '<i class="al-dim"></i><div class="al-box" role="alertdialog" aria-label="確認"><b>この写真を削除しますか?</b><p>この操作は取り消せません。</p>' +
        '<span class="al-btns"><button type="button" class="al-cancel">キャンセル</button><button type="button" class="al-del">削除</button></span></div>'),
      init: function (stage, opt) {
        var del = stage.querySelector('.al-del'), cancel = stage.querySelector('.al-cancel');
        var show = function () { stage.classList.add('show'); };
        var hide = function () { stage.classList.remove('show'); };
        var remove = function () { hide(); stage.classList.add('gone'); };
        var restore = function () { hide(); stage.classList.remove('gone'); };
        // 自動のときの順番(1回めは消す、2回めはキャンセル)
        var k = 0, round = 0;
        var stop = autoTick(stage, 1000, function () {
          k = (k + 1) % 7;
          var btn = round % 2 ? cancel : del;
          if (k === 1) show();
          else if (k === 3) { btn.classList.add('hl'); later(stage, function () { btn.classList.remove('hl'); }, 300); }
          else if (k === 4) { if (round % 2) hide(); else remove(); }
          else if (k === 6) { restore(); round++; }
        });
        if (opt.interactive) {
          stage.querySelector('.al-trash').addEventListener('click', function () { manual(stage); if (!stage.classList.contains('gone')) show(); });
          cancel.addEventListener('click', function () { manual(stage); hide(); });
          del.addEventListener('click', function () { manual(stage); remove(); });
          onReset(stage, function () { k = 0; round = 0; restore(); });
        }
        return stop;
      }
    },

    /* ---------- セーフエリア ---------- */
    't-safearea': {
      cls: 'st-ap st-sa',
      html: tags('無視した例', '内側に置いた例', true) + '<div class="sa-wrap">' +
        phone('<div class="sa-bg"><i class="sa-cloud c1"></i><i class="sa-cloud c2"></i></div>' +
          '<i class="sa-zone top"></i><i class="sa-zone bottom"></i><i class="sa-safe"></i>' +
          '<b class="sa-title">きょうの天気</b><div class="sa-mid"><em>☀️</em><b>24°</b><small>晴れ ・ 降水 10%</small></div>' +
          '<span class="sa-btn">1週間の天気を見る</span>') + '</div>',
      init: interactive(function (stage) { flip(stage, '--sa', 0, 1); })
    },

    /* ---------- アプリアイコン ---------- */
    't-appicon': {
      cls: 'st-ap st-ai',
      html: '<div class="ai-big"><span class="ai-icon"><i class="ai-card c1"></i><i class="ai-card c2"></i></span>' +
        '<small>1024×1024 の正方形</small><em class="ai-arrow">→</em></div>' +
        phone('<div class="ai-home">' + HOME_APPS.map(function (a, i) {
          if (!a[0]) return '<button type="button" class="ai-app mine" data-i="' + i + '"><span class="ai-icon"><i class="ai-card c1"></i><i class="ai-card c2"></i><b class="ai-badge">3</b></span>' + a[2] + '</button>';
          return '<button type="button" class="ai-app" data-i="' + i + '"><span class="ai-icon" style="background:' + a[1] + '"><em>' + a[0] + '</em></span>' + a[2] + '</button>';
        }).join('') + '</div><div class="ai-dock"><span style="background:#34c759">📞</span><span style="background:#2f8cff">💬</span><span style="background:#ff9f0a">🧭</span></div>' +
        '<div class="ai-open"><div class="ai-in"><b>単語帳</b><span class="ai-word">apple<small>りんご</small></span><span class="ai-next">つぎへ</span></div></div>', 'r'),
      init: function (stage, opt) {
        var scr = stage.querySelector('.ap-scr'), mine = stage.querySelector('.ai-app.mine .ai-icon');
        var win = stage.querySelector('.ai-open');
        var isOpen = false, busy = false, openA = null;
        var from = function () {
          var s = scr.getBoundingClientRect(), r = mine.getBoundingClientRect();
          if (!s.width) return 'scale(.2)';
          return 'translate(' + (r.left - s.left) + 'px,' + (r.top - s.top) + 'px) scale(' + (r.width / s.width) + ',' + (r.height / s.height) + ')';
        };
        var open = function () {
          if (isOpen || busy) return;
          isOpen = true; busy = true;
          stage.classList.add('open');
          openA = anim(win, [{ transform: from(), borderRadius: '22%', opacity: 1 }, { transform: 'none', borderRadius: '5cqw', opacity: 1 }], { duration: 420, easing: EASE, fill: 'both' });
          if (openA) later(stage, function () { busy = false; }, 440);
          else busy = false;
        };
        var close = function () {
          if (!isOpen || busy) return;
          busy = true;
          var a = anim(win, [{ transform: 'none', borderRadius: '5cqw', opacity: 1 }, { transform: from(), borderRadius: '22%', opacity: 0 }], { duration: 380, easing: EASE, fill: 'both' });
          var done = function () {
            isOpen = false; busy = false; stage.classList.remove('open');
            if (openA) openA.cancel();
            if (a) a.cancel();
          };
          if (a) later(stage, done, 400); else done();
        };
        var stop = autoTick(stage, 1700, function () { if (isOpen) close(); else open(); });
        if (opt.interactive) {
          each(stage.querySelectorAll('.ai-app'), function (b) {
            b.addEventListener('click', function () {
              manual(stage);
              if (b.classList.contains('mine')) open();
              else anim(b, [{ rotate: '0deg' }, { rotate: '-8deg' }, { rotate: '8deg' }, { rotate: '0deg' }], { duration: 360 });
            });
          });
          win.addEventListener('click', function () { manual(stage); close(); });
          onReset(stage, function () { close(); });
        }
        return stop;
      }
    },

    /* ---------- スワイプ操作 ---------- */
    't-swipe': {
      cls: 'st-ap st-sw',
      html: phone('<b class="ap-large">やること</b><ul class="ap-group sw-list">' + TODOS.map(function (t, i) {
          return '<li class="sw-row" data-i="' + i + '"><button type="button" class="sw-del" tabindex="-1">削除</button>' +
            '<span class="sw-front"><i class="sw-check"></i>' + t + '</span></li>';
        }).join('') + '</ul>'),
      init: function (stage, opt) {
        var rows = stage.querySelectorAll('.sw-row');
        var actW = function (row) { return row.querySelector('.sw-del').offsetWidth || 40; };
        var setX = function (row, x, instant) {
          var f = row.querySelector('.sw-front');
          f.style.transition = instant ? 'none' : '';
          f.style.transform = x ? 'translateX(' + x + 'px)' : '';
          row.classList.toggle('open', x < 0);
          row._x = x;
        };
        var closeAll = function (except) { each(rows, function (r) { if (r !== except && r._x) setX(r, 0); }); };
        var remove = function (row) { setX(row, 0); row.classList.add('gone'); };
        var restore = function () { each(rows, function (r) { r.classList.remove('gone', 'press'); setX(r, 0, true); }); };
        // 自動: 2行めを開く → 削除 → しばらくして元にもどす
        var k = 0;
        var stop = autoTick(stage, 900, function () {
          k = (k + 1) % 6;
          var row = rows[1];
          if (k === 1) setX(row, -actW(row));
          else if (k === 2) row.classList.add('press');
          else if (k === 3) { row.classList.remove('press'); remove(row); }
          else if (k === 5) restore();
        });
        if (opt.interactive) {
          each(rows, function (row) {
            var front = row.querySelector('.sw-front'), sx = 0, base = 0, drag = false, moved = false;
            front.addEventListener('pointerdown', function (e) {
              manual(stage); closeAll(row);
              drag = true; moved = false; sx = e.clientX; base = row._x || 0;
              front.setPointerCapture(e.pointerId);
            });
            front.addEventListener('pointermove', function (e) {
              if (!drag) return;
              var dx = e.clientX - sx;
              if (Math.abs(dx) > 4) moved = true;
              var w = actW(row), x = Math.min(0, base + dx);
              if (x < -w) x = -w + (x + w) * 0.3;   // 行きすぎたら、ゴムのように重くする
              setX(row, x, true);
            });
            var end = function () {
              if (!drag) return;
              drag = false;
              var w = actW(row);
              if (!moved) setX(row, row._x ? 0 : -w);   // タップでも開け閉めできる
              else setX(row, (row._x || 0) < -w / 2 ? -w : 0);
            };
            front.addEventListener('pointerup', end);
            front.addEventListener('pointercancel', end);
            row.querySelector('.sw-del').addEventListener('click', function () { manual(stage); remove(row); });
          });
          onReset(stage, function () { k = 0; restore(); });
        }
        return stop;
      }
    },

    /* ---------- プルして更新 ---------- */
    't-refresh': {
      cls: 'st-ap st-pr',
      html: phone('<b class="ap-large">お知らせ</b><div class="pr-zone"><span class="pr-spin">' +
        Array.apply(null, { length: 8 }).map(function (_, i) { return '<i style="--i:' + i + '"></i>'; }).join('') + '</span>' +
        '<ul class="ap-group pr-list">' + NEWS.slice(0, 4).map(function (n) {
          return '<li><em>' + n[0] + '</em><span>' + n[1] + '</span><small>きのう</small></li>';
        }).join('') + '</ul></div>'),
      init: function (stage, opt) {
        var zone = stage.querySelector('.pr-zone'), list = stage.querySelector('.pr-list'), spin = stage.querySelector('.pr-spin');
        var first = list.innerHTML, next = 4, busy = false, spinA = null;
        var setP = function (p, instant) {
          zone.classList.toggle('drag', !!instant);
          zone.style.setProperty('--pp', p);
        };
        var refresh = function () {
          if (busy) return;
          busy = true;
          setP(1);
          later(stage, function () {
            zone.classList.add('spin');
            spinA = anim(spin, [{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 800, iterations: Infinity, easing: 'steps(8)' });
          }, 350);
          later(stage, function () {
            zone.classList.remove('spin');
            if (spinA) spinA.cancel();
            var n = NEWS[next % NEWS.length]; next++;
            var li = document.createElement('li');
            li.className = 'new';
            li.innerHTML = '<em>' + n[0] + '</em><span>' + n[1] + '</span><small>いま</small>';
            list.insertBefore(li, list.firstChild);
            while (list.children.length > 5) list.removeChild(list.lastChild);
            anim(li, [{ opacity: 0, transform: 'translateY(-60%)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: EASE });
            setP(0);
            later(stage, function () { li.classList.remove('new'); busy = false; }, 900);
          }, 1500);
        };
        var stop = autoTick(stage, 3200, refresh);
        if (opt.interactive) {
          var sy = 0, drag = false, moved = false;
          var unit = function () { return (zone.offsetWidth || 100) * 0.38; };   // 引っぱりきる長さ
          zone.addEventListener('pointerdown', function (e) {
            if (busy) return;
            manual(stage);
            drag = true; moved = false; sy = e.clientY;
            zone.setPointerCapture(e.pointerId);
          });
          zone.addEventListener('pointermove', function (e) {
            if (!drag) return;
            var dy = Math.max(0, e.clientY - sy);
            if (dy > 4) moved = true;
            var p = dy / unit();
            if (p > 1) p = 1 + (p - 1) * 0.3;
            setP(Math.min(p, 1.4), true);
          });
          var end = function () {
            if (!drag) return;
            drag = false;
            var p = parseFloat(zone.style.getPropertyValue('--pp')) || 0;
            if (!moved || p >= 1) refresh(); else setP(0);
          };
          zone.addEventListener('pointerup', end);
          zone.addEventListener('pointercancel', end);
          onReset(stage, function () { list.innerHTML = first; next = 4; setP(0); });
        }
        return stop;
      }
    },

    /* ---------- セグメントコントロール ---------- */
    't-segment': {
      cls: 'st-ap st-sg',
      html: phone('<b class="ap-large">歩いた歩数</b><div class="sg-ctl" role="group" aria-label="期間"><i class="sg-thumb"></i>' +
        SEG.map(function (s, i) { return '<button type="button" data-i="' + i + '">' + s[0] + '</button>'; }).join('') + '</div>' +
        '<p class="sg-num"><b></b><small></small></p><div class="sg-chart">' +
        SEG[0][3].map(function (_, i) { return '<i style="--i:' + i + '"></i>'; }).join('') + '</div>'),
      init: function (stage, opt) {
        var btns = stage.querySelectorAll('.sg-ctl button'), bars = stage.querySelectorAll('.sg-chart i');
        var num = stage.querySelector('.sg-num b'), unit = stage.querySelector('.sg-num small');
        var n = 0;
        var set = function (i) {
          n = i;
          stage.style.setProperty('--seg', i);
          each(btns, function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
          num.textContent = SEG[i][1]; unit.textContent = SEG[i][2];
          each(bars, function (b, k) { b.style.height = SEG[i][3][k] + '%'; });
        };
        set(0);
        var stop = autoTick(stage, 1700, function () { set((n + 1) % SEG.length); });
        if (opt.interactive) {
          each(btns, function (b) { b.addEventListener('click', function () { manual(stage); set(+b.dataset.i); }); });
          onReset(stage, function () { set(0); });
        }
        return stop;
      }
    },

    /* ---------- ダイナミックタイプ ---------- */
    't-dynamictype': {
      cls: 'st-ap st-dt',
      html: '<div class="dt-wrap"><div class="dt-set"><b>文字の大きさ</b><span class="dt-track"><small>あ</small><i class="dt-rail"><i class="dt-knob"></i></i><em>あ</em></span></div>' +
        phone('<div class="ap-bar"><span class="ap-back">‹ レシピ</span></div><div class="dt-body">' +
          '<small class="dt-cap">おやつ ・ 2人分</small><b class="dt-h">ふわふわパンケーキ</b>' +
          '<p class="dt-p">ボウルに卵と牛乳を入れて、よくまぜます。粉をふるい入れて、さっくりまぜたら、弱火のフライパンでじっくり焼きます。</p>' +
          '<span class="dt-step"><i>1</i>卵と牛乳をまぜる</span><span class="dt-step"><i>2</i>粉を入れてまぜる</span><span class="dt-step"><i>3</i>弱火で焼く</span></div>', 'r') + '</div>',
      init: interactive(function (stage) {
        var steps = [1.35, 1.7, 0.85, 1], i = -1;
        stage.style.cursor = 'pointer';
        stage.addEventListener('click', function () {
          manual(stage);
          i = (i + 1) % steps.length;
          setValue(stage, '--dt', steps[i]);
        });
        onReset(stage, function () { i = -1; });
      })
    },

    /* ---------- 通知 ---------- */
    't-notification': {
      cls: 'st-ap st-nt',
      html: phone('<div class="nt-wall"></div><div class="nt-lock"><small class="nt-date"></small><b class="nt-time">9:41</b></div>' +
        '<div class="nt-stack"></div><span class="nt-corner l">🔦</span><span class="nt-corner r">📷</span>'),
      init: function (stage, opt) {
        var stack = stage.querySelector('.nt-stack');
        var d = new Date();
        stage.querySelector('.nt-date').textContent = (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + '日月火水木金土'.charAt(d.getDay()) + '曜日';
        var k = 0;
        var card = function (n) {
          var el = document.createElement('div');
          el.className = 'nt-card';
          el.innerHTML = '<i class="nt-app" style="background:' + n[1] + '">' + n[0] + '</i><span class="nt-txt"><small><b>' + n[2] + '</b>いま</small>' +
            '<b>' + n[3] + '</b>' + n[4] + '</span>';
          return el;
        };
        var arrive = function () {
          var n = NOTIS[k % NOTIS.length]; k++;
          // 今ある通知の位置を覚えておき、新しい通知が入ったあと、下へすべらせる
          var olds = Array.prototype.slice.call(stack.children);
          var tops = olds.map(function (o) { return o.offsetTop; });
          var el = card(n);
          stack.insertBefore(el, stack.firstChild);
          olds.forEach(function (o, i) {
            var dy = tops[i] - o.offsetTop;
            if (dy) anim(o, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 380, easing: EASE });
          });
          anim(el, [{ opacity: 0, transform: 'translateY(-70%) scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
          while (stack.children.length > 3) stack.removeChild(stack.lastChild);
        };
        arrive();
        var stop = autoTick(stage, 2200, arrive);
        if (opt.interactive) {
          stage.style.cursor = 'pointer';
          stage.addEventListener('click', function () { manual(stage); arrive(); });
          onReset(stage, function () { stack.innerHTML = ''; k = 0; arrive(); });
        }
        return stop;
      }
    }
  };
  Object.keys(add).forEach(function (id) { D[id] = add[id]; });
})();
