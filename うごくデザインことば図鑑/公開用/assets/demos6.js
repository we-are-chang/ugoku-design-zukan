/* うごくデザインことば図鑑: 第5弾(100語までの11語)の見本 */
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

  // 自動で少しずつ進める(画面に見えていて、自分で操作していないときだけ)
  function autoTick(stage, ms, fn) {
    var t = setInterval(function () {
      if (stage.classList.contains('manual') || !stage.classList.contains('is-live')) return;
      fn();
    }, ms);
    return function () { clearInterval(t); };
  }
  var uid = function () { return Math.random().toString(36).slice(2, 7); };

  /* ---------- 絵の部品 ---------- */
  var cafeHtml = '<div class="mn-scene"><i class="mn-sun"></i><i class="mn-plant"><b></b><b></b><b></b></i>' +
    '<span class="mn-cup"><i class="steam s1"></i><i class="steam s2"></i><i class="body"></i><i class="handle"></i><i class="plate"></i></span>' +
    '<div class="mn-text"><small>BOOK CAFE</small><b>本と<br>コーヒー</b><span>毎週土曜 10時から</span></div></div>';
  var lighthouse = '<div class="tr-photo"><i class="tr-sun"></i><i class="tr-sea"></i><i class="tr-cliff"></i>' +
    '<span class="tr-lh"><i class="top"></i><i class="light"></i><i class="tower"></i></span>' +
    '<i class="tr-bird b1"></i><i class="tr-bird b2"></i><i class="tr-boat"></i></div>';
  var GN_PAGES = [['ホーム', 'ようこそ!', 210], ['お知らせ', 'お知らせ', 20], ['部活動', '部活動', 140], ['アクセス', 'アクセス', 280]];
  var WORDS = [['ねこ', '🐱'], ['ねずみ', '🐭'], ['ねぎ', '🥬'], ['いぬ', '🐶'], ['いるか', '🐬'], ['いちご', '🍓'], ['うさぎ', '🐰'], ['うま', '🐴']];
  var TYPE_SCRIPT = ['', 'ね', 'ねこ', 'ねこ', 'ねこ', '', 'い', 'いち', 'いちご', 'いちご', '', 'う', 'うさ', 'うさ', ''];
  var SEASONS = [['🌸', '春'], ['🌻', '夏'], ['🍁', '秋'], ['⛄', '冬']];
  var RUNS = [['あおい', 1, 7.8], ['けんた', 2, 7.2], ['さくら', 1, 8.4], ['ゆうと', 3, 7.5], ['みお', 2, 8.1]];

  var add = {
    /* ---------- 色 ---------- */
    't-monotone': {
      cls: 'st-mn',
      html: cafeHtml + '<span class="mn-btn">予約する</span>' + tags('カラー', 'モノトーン + 差し色', true),
      init: interactive(function (stage) { flip(stage, '--gs', 0, 1); })
    },

    /* ---------- 文字 ---------- */
    't-outlinetext': {
      cls: 'st-ot',
      html: '<div class="ot-bg">' + Array.apply(null, { length: 9 }).map(function (_, k) {
        return '<i class="ot-lan" style="left:' + (4 + k * 11.5) + '%;top:' + (8 + (k % 3) * 9) + '%;--d:' + (k * .3) + 's"></i>';
      }).join('') + '<i class="ot-rope"></i></div>' +
        '<div class="ot-text"><b>夏まつり</b><span>8.24 SAT</span></div>',
      init: interactive(function (stage) { cycle(stage, ['c2', 'c3', 'c1']); })
    },

    /* ---------- 配置 ---------- */
    't-trim': {
      cls: 'st-tr',
      html: lighthouse + '<div class="tr-frame"><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i></div>' +
        '<div class="tr-label"><span class="w">横長</span><span class="s">正方形</span><span class="u">アップ</span></div>',
      init: interactive(function (stage) { cycle(stage, ['cr-u', 'cr-w', 'cr-s']); })
    },

    /* ---------- ページの部位 ---------- */
    't-globalnav': {
      cls: 'st-gn',
      html: '<div class="gn-site"><div class="gn-top"><i class="gn-logo"></i><b>青空中学校</b></div>' +
        '<nav class="gn-nav" aria-label="グローバルナビ">' + GN_PAGES.map(function (p, i) {
          return '<button type="button" data-i="' + i + '">' + p[0] + '</button>';
        }).join('') + '<i class="gn-bar"></i></nav>' +
        '<div class="gn-body"><b class="gn-title"></b><span class="gn-pic"></span><span class="d-line"></span><span class="d-line s"></span></div></div>',
      init: function (stage, opt) {
        var title = stage.querySelector('.gn-title'), body = stage.querySelector('.gn-body');
        var btns = stage.querySelectorAll('.gn-nav button');
        var n = 0;
        var set = function (i) {
          n = i;
          stage.style.setProperty('--gx', i);
          stage.style.setProperty('--gh', GN_PAGES[i][2]);
          title.textContent = GN_PAGES[i][1];
          each(btns, function (b, k) { if (k === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
          pulse(body, 'in', 400);
        };
        set(0);
        var stop = autoTick(stage, 1800, function () { set((n + 1) % GN_PAGES.length); });
        if (opt.interactive) {
          each(btns, function (b) {
            b.addEventListener('click', function () { manual(stage); set(+b.dataset.i); });
          });
          onReset(stage, function () { set(0); });
        }
        return stop;
      }
    },

    /* ---------- 操作と入力 ---------- */
    't-cta': {
      cls: 'st-cta',
      html: '<div class="d-paper">' + tags('CTAが目立たない', 'CTAがはっきり', true) +
        '<div class="cta-box"><small>はじめてのプログラミング</small><b>春休み 体験会</b>' +
        '<span class="d-line"></span><span class="d-line s"></span>' +
        '<div class="cta-row"><span class="cta-main">無料で体験する<i>→</i></span><span class="cta-sub">くわしく見る</span></div></div></div>',
      init: interactive(function (stage) { flip(stage); })
    },
    't-checkradio': {
      cls: 'st-cr',
      html: '<div class="cr-card"><fieldset class="cr-col"><legend>トッピング<small>いくつでも</small></legend>' +
          ['チーズ', 'たまご', 'のり'].map(function (t) {
            return '<label class="cr-opt"><input type="checkbox"><i class="cr-box"></i>' + t + '</label>';
          }).join('') + '</fieldset><fieldset class="cr-col"><legend>サイズ<small>1つだけ</small></legend>' +
          ['小', '中', '大'].map(function (t, i) {
            return '<label class="cr-opt"><input type="radio" name="size"' + (i === 1 ? ' checked' : '') + '><i class="cr-dot"></i>' + t + '</label>';
          }).join('') + '</fieldset></div>',
      init: function (stage, opt) {
        var cbs = stage.querySelectorAll('input[type=checkbox]'), rs = stage.querySelectorAll('input[type=radio]');
        // 見本が何枚あっても、ラジオボタンのグループがまざらないようにする
        var name = 'size' + uid();
        each(rs, function (r) { r.name = name; });
        // 自動のときの順番: [チェックの状態, 選ぶサイズ]
        var steps = [[[0, 0, 0], 1], [[1, 0, 0], 1], [[1, 1, 0], 1], [[1, 1, 0], 2], [[1, 1, 1], 2], [[1, 1, 1], 0], [[0, 1, 1], 0], [[0, 0, 1], 1]];
        var k = 0;
        var show = function (s) {
          each(cbs, function (c, i) { c.checked = !!s[0][i]; });
          rs[s[1]].checked = true;
        };
        show(steps[0]);
        var stop = autoTick(stage, 1000, function () { k = (k + 1) % steps.length; show(steps[k]); });
        if (opt.interactive) {
          // 選んである物をもう一度押したときも、自動を止める
          each(stage.querySelectorAll('.cr-opt'), function (l) { l.addEventListener('click', function () { manual(stage); }); });
          onReset(stage, function () { k = 0; show(steps[0]); });
        }
        return stop;
      }
    },
    't-dropdown': {
      cls: 'st-dd',
      html: '<div class="dd-wrap"><b class="dd-label">好きな季節</b>' +
        '<button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span class="dd-val">えらんでください</span><i class="dd-arrow">▾</i></button>' +
        '<ul class="dd-list" role="listbox">' + SEASONS.map(function (s, i) {
          return '<li role="option" data-i="' + i + '"><em>' + s[0] + '</em>' + s[1] + '</li>';
        }).join('') + '</ul></div>',
      init: function (stage, opt) {
        var btn = stage.querySelector('.dd-btn'), val = stage.querySelector('.dd-val');
        var items = stage.querySelectorAll('.dd-list li');
        var open = function (on) { stage.classList.toggle('open', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false'); };
        var hl = function (i) { each(items, function (li, k) { li.classList.toggle('hl', k === i); }); };
        var pick = function (i) {
          val.textContent = i < 0 ? 'えらんでください' : SEASONS[i][0] + ' ' + SEASONS[i][1];
          stage.classList.toggle('picked', i >= 0);
          each(items, function (li, k) { li.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
          open(false); hl(-1);
        };
        // 自動のとき: 開く → 候補を下へなぞる → 選んで閉じる、をくり返す
        var targets = [2, 0, 3, 1], ti = 0, step = 0;
        var stop = autoTick(stage, 650, function () {
          var t = targets[ti];
          if (step === 0) open(true);
          else if (step <= t + 1) hl(step - 1);
          else if (step === t + 2) { pick(t); }
          else if (step >= t + 4) { step = -1; ti = (ti + 1) % targets.length; }
          step++;
        });
        if (opt.interactive) {
          btn.addEventListener('click', function () { manual(stage); open(!stage.classList.contains('open')); hl(-1); });
          each(items, function (li) {
            li.addEventListener('click', function () { manual(stage); pick(+li.dataset.i); });
            li.addEventListener('pointerenter', function () { if (stage.classList.contains('manual')) hl(+li.dataset.i); });
          });
          stage.addEventListener('click', function (e) { if (!e.target.closest('.dd-wrap')) open(false); });
          onReset(stage, function () { pick(-1); ti = 0; step = 0; });
        }
        return stop;
      }
    },
    't-search': {
      cls: 'st-sc',
      html: '<div class="sc-wrap"><label class="sc-box"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 L21 21"/></svg>' +
        '<input type="search" aria-label="どうぶつや食べ物をさがす" placeholder="ことばを入れてね" autocomplete="off"></label>' +
        '<ul class="sc-list"></ul></div>',
      init: function (stage, opt) {
        var input = stage.querySelector('input'), list = stage.querySelector('.sc-list');
        var draw = function (q) {
          q = q.trim();
          if (!q) { list.innerHTML = '<li class="sc-note">ひらがなで入れてみよう</li>'; stage.classList.remove('typing'); return; }
          stage.classList.add('typing');
          var hit = WORDS.filter(function (w) { return w[0].indexOf(q) >= 0; });
          list.innerHTML = hit.length ? hit.slice(0, 4).map(function (w) {
            var i = w[0].indexOf(q);
            return '<li><em>' + w[1] + '</em>' + w[0].slice(0, i) + '<mark>' + q + '</mark>' + w[0].slice(i + q.length) + '</li>';
          }).join('') : '<li class="sc-note">見つかりません</li>';
        };
        var k = 0;
        draw('');
        var stop = autoTick(stage, 520, function () {
          k = (k + 1) % TYPE_SCRIPT.length;
          input.value = TYPE_SCRIPT[k];
          draw(input.value);
        });
        if (opt.interactive) {
          input.addEventListener('focus', function () {
            // 自分で入れはじめるときは、自動で入っていた文字を消す
            if (!stage.classList.contains('manual')) { manual(stage); input.value = ''; draw(''); }
          });
          input.addEventListener('input', function () { manual(stage); draw(input.value); });
          onReset(stage, function () { k = 0; input.value = ''; draw(''); });
        }
        return stop;
      }
    },

    /* ---------- 移動する ---------- */
    't-pagination': {
      cls: 'st-pg',
      html: '<div class="pg-grid"></div><nav class="pg-nav" aria-label="ページ"><button type="button" class="pg-prev" aria-label="前のページ">‹</button>' +
        [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="pg-n" data-n="' + n + '">' + n + '</button>'; }).join('') +
        '<button type="button" class="pg-next" aria-label="次のページ">›</button></nav>',
      init: function (stage, opt) {
        var grid = stage.querySelector('.pg-grid'), nums = stage.querySelectorAll('.pg-n');
        var prev = stage.querySelector('.pg-prev'), next = stage.querySelector('.pg-next');
        var page = 1;
        var set = function (p) {
          page = Math.max(1, Math.min(5, p));
          grid.innerHTML = [0, 1, 2, 3].map(function (j) {
            var no = (page - 1) * 4 + j + 1;
            return '<span class="pg-card" style="--h:' + ((page * 70 + j * 18) % 360) + '"><i></i><b>記事 ' + no + '</b></span>';
          }).join('');
          each(nums, function (b) {
            if (+b.dataset.n === page) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
          });
          prev.disabled = page === 1; next.disabled = page === 5;
          pulse(grid, 'in', 400);
        };
        set(1);
        var stop = autoTick(stage, 1700, function () { set(page === 5 ? 1 : page + 1); });
        if (opt.interactive) {
          each(nums, function (b) { b.addEventListener('click', function () { manual(stage); set(+b.dataset.n); }); });
          prev.addEventListener('click', function () { manual(stage); set(page - 1); });
          next.addEventListener('click', function () { manual(stage); set(page + 1); });
          onReset(stage, function () { set(1); });
        }
        return stop;
      }
    },
    't-totop': {
      cls: 'st-tt',
      html: '<div class="sv-view"><div class="sv-page tt-page"><div class="tt-hero"><b>旅のしおり</b><small>3日間の予定</small></div>' +
        Array.apply(null, { length: 6 }).map(function (_, i) {
          return '<div class="tt-row"><i style="--h:' + (i * 52 + 10) + '"></i><span><span class="d-line"></span><span class="d-line s"></span></span></div>';
        }).join('') + '<div class="tt-foot">ページのいちばん下</div></div></div>' +
        '<button type="button" class="tt-btn" aria-label="トップへ戻る">↑</button><i class="tt-tap"></i>',
      init: interactive(function (stage) {
        var view = stage.querySelector('.sv-view'), btn = stage.querySelector('.tt-btn');
        var start = function () { manual(stage); };
        view.addEventListener('wheel', start, { passive: true });
        view.addEventListener('touchstart', start, { passive: true });
        view.addEventListener('pointerdown', start);
        view.addEventListener('scroll', function () {
          stage.classList.toggle('show', view.scrollTop > view.clientHeight * 0.3);
        });
        btn.addEventListener('click', function () { view.scrollTo({ top: 0, behavior: 'smooth' }); });
        onReset(stage, function () { view.scrollTop = 0; stage.classList.remove('show'); });
      })
    },

    /* ---------- まとめて見せる ---------- */
    't-table': {
      cls: 'st-tbl',
      html: '<table class="tbl"><caption>50m走の記録</caption><thead><tr>' +
        [['name', '名前'], ['cls', '組'], ['time', '記録(秒)']].map(function (h) {
          return '<th scope="col"><button type="button" data-k="' + h[0] + '">' + h[1] + '<i class="tbl-ar"></i></button></th>';
        }).join('') + '</tr></thead><tbody>' + RUNS.map(function (r, i) {
          return '<tr data-i="' + i + '"><td>' + r[0] + '</td><td>' + r[1] + '組</td><td>' + r[2].toFixed(1) + '</td></tr>';
        }).join('') + '</tbody></table>',
      init: function (stage, opt) {
        var tbody = stage.querySelector('tbody'), heads = stage.querySelectorAll('th button');
        var key = '', dir = 1;
        var val = function (tr, k) {
          var r = RUNS[+tr.dataset.i];
          return k === 'name' ? r[0] : k === 'cls' ? r[1] * 100 + r[2] : r[2];
        };
        var sort = function (k, d) {
          key = k; dir = d;
          var rows = Array.prototype.slice.call(tbody.rows);
          // 並べかえる前の位置を覚えておき、新しい位置からすべるように動かす
          var before = rows.map(function (tr) { return tr.getBoundingClientRect().top; });
          var sorted = rows.slice().sort(function (a, b) {
            if (!k) return +a.dataset.i - +b.dataset.i;
            var x = val(a, k), y = val(b, k);
            return (typeof x === 'string' ? x.localeCompare(y, 'ja') : x - y) * d;
          });
          sorted.forEach(function (tr) { tbody.appendChild(tr); });
          rows.forEach(function (tr, i) {
            var dy = before[i] - tr.getBoundingClientRect().top;
            tr.style.transition = 'none';
            tr.style.transform = 'translateY(' + dy + 'px)';
          });
          void tbody.offsetWidth;
          rows.forEach(function (tr) { tr.style.transition = ''; tr.style.transform = ''; });
          each(heads, function (h) {
            var th = h.parentNode;
            if (h.dataset.k === k) th.setAttribute('aria-sort', d > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort');
          });
        };
        var plan = [['time', 1], ['cls', 1], ['name', 1], ['', 1]], pi = -1;
        var stop = autoTick(stage, 1900, function () { pi = (pi + 1) % plan.length; sort(plan[pi][0], plan[pi][1]); });
        if (opt.interactive) {
          each(heads, function (h) {
            h.addEventListener('click', function () {
              manual(stage);
              sort(h.dataset.k, key === h.dataset.k ? -dir : 1);
            });
          });
          onReset(stage, function () { pi = -1; sort('', 1); });
        }
        return stop;
      }
    }
  };

  Object.keys(add).forEach(function (k) { D[k] = add[k]; });
})();
