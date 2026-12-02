/* うごくデザインことば図鑑: 見本(デモ)の中身
   cls  : 見本の外枠に付けるクラス
   html : 見本の中身
   init : 見本を置いたあとに動かす処理(なくてもよい)。片づけの関数を返せる
   hic  : 対応ブラウザで「進化版」(HTML-in-Canvas)に切り替える種類 */
window.ZUKAN = window.ZUKAN || {};

(function () {
  'use strict';

  var tags = function (bad, good) {
    return '<span class="d-tag bad">' + bad + '</span><span class="d-tag good">' + good + '</span>';
  };
  var lines = '<span class="d-bar"></span><span class="d-line"></span><span class="d-line s"></span>';

  // 自分で操作し始めたことを、ページ側に知らせる
  function manual(stage) {
    if (stage.classList.contains('manual')) return;
    stage.classList.add('manual');
    stage.dispatchEvent(new CustomEvent('zukan:manual'));
  }
  // 「自動で動かす」に戻されたときの片づけを登録する
  function onReset(stage, fn) {
    stage.addEventListener('zukan:reset', fn);
  }

  ZUKAN.DEMOS = {
    /* ---------- 整え方の原則 ---------- */
    't-proximity': {
      cls: 'st-prox',
      html: '<div class="d-paper">' + tags('バラバラ', 'まとめた') +
        '<div class="prox-col">' +
        '<span class="d-bar"></span><span class="d-line"></span><span class="d-line s"></span>' +
        '<span class="d-bar g2"></span><span class="d-line"></span><span class="d-line s"></span>' +
        '</div></div>'
    },
    't-alignment': {
      cls: 'st-align',
      html: '<div class="d-paper">' + tags('ガタガタ', 'そろえた') +
        '<span class="al-guide"></span>' +
        '<div class="al-col">' +
        '<span class="d-bar" style="--x:7cqw"></span>' +
        '<span class="d-line" style="--x:-4cqw"></span>' +
        '<span class="d-line s" style="--x:10cqw"></span>' +
        '<span class="al-img" style="--x:-6cqw"></span>' +
        '<span class="al-btn" style="--x:14cqw">もっと見る</span>' +
        '</div></div>'
    },
    't-whitespace': {
      cls: 'st-space',
      html: '<div class="d-paper">' + tags('きゅうくつ', 'ゆったり') +
        '<div class="sp-card"><div class="sp-h">新入部員 募集中</div>' +
        '<p class="sp-p">毎週 水曜と金曜に 理科室で活動しています。</p>' +
        '<span class="sp-btn">見学する</span></div></div>'
    },

    /* ---------- 色 ---------- */
    't-accent': {
      cls: 'st-accent',
      html: '<div class="d-paper d-accent">' + tags('全部グレー', '1色だけ') +
        '<div class="ac-head"><span class="ac-logo"></span><span class="ac-bell"><i class="ac-dot acc"></i></span></div>' +
        '<div class="ac-body">' + lines + '<span class="ac-btn acc">登録する</span></div>' +
        '<div class="ac-cards"><span></span><span></span><span></span></div></div>',
      init: function (stage, opt) {
        if (!opt.interactive) return;
        var colors = ['#ff5a36', '#2b8cff', '#14b37d', '#ff3ea5', '#8a4dff', '#f5b400'];
        var i = 0;
        var paper = stage.querySelector('.d-accent');
        stage.addEventListener('click', function () {
          manual(stage);
          i = (i + 1) % colors.length;
          paper.style.setProperty('--acc', colors[i]);
        });
        onReset(stage, function () { i = 0; paper.style.removeProperty('--acc'); });
      }
    },
    't-gradient': {
      cls: 'st-grad',
      html: '<div class="gr-bg"></div><div class="gr-soft"></div><div class="gr-text">GRADIENT</div>'
    },

    /* ---------- 文字 ---------- */
    't-lineheight': {
      cls: 'st-lh',
      html: '<div class="d-paper">' + tags('つまっている', '読みやすい') +
        '<p class="lh-p">放課後の音楽室から、ピアノの音が聞こえてきた。だれが弾いているのだろう。そっとドアを開けてみると、そこにいたのは</p></div>'
    },
    't-jump': {
      cls: 'st-jump',
      html: '<div class="d-paper">' + tags('差が小さい', '差が大きい') +
        '<div class="jr-box"><div class="jr-h">夏まつり</div>' +
        '<p class="jr-p">8月20日 18時から、中央公園で開きます。</p></div></div>'
    },

    /* ---------- 配置 ---------- */
    't-grid': {
      cls: 'st-grid',
      html: '<div class="d-paper">' + tags('ばらばら', 'マス目に') +
        '<div class="gd-area"><div class="gd-guide"><span></span><span></span><span></span><span></span><span></span><span></span></div>' +
        '<div class="gd-tiles"><span></span><span></span><span></span><span></span><span></span><span></span></div></div></div>'
    },

    /* ---------- 形と飾り ---------- */
    't-radius': {
      cls: 'st-radius',
      html: '<div class="d-paper d-radius"><div class="rd-wrap">' +
        '<div class="rd-card"><span class="rd-av"></span><span class="rd-txt"><span class="d-bar" style="width:80%"></span><span class="d-line"></span></span></div>' +
        '<span class="rd-btn">フォローする</span></div></div>'
    },
    't-shadow': {
      cls: 'st-shadow',
      html: '<div class="sh-card"><span class="sh-img"></span><span class="d-bar"></span><span class="d-line"></span></div>'
    },

    /* ---------- 動き ---------- */
    't-easing': {
      cls: 'st-ease',
      html: '<div class="ez-rows">' +
        '<div class="ez-row"><span class="ez-name">一定の速さ<small>linear</small></span><span class="ez-track"><i class="ez-ball"></i></span></div>' +
        '<div class="ez-row"><span class="ez-name">ゆっくり止まる<small>ease-out</small></span><span class="ez-track"><i class="ez-ball"></i></span></div>' +
        '<div class="ez-row"><span class="ez-name">ゆっくり始まり止まる<small>ease-in-out</small></span><span class="ez-track"><i class="ez-ball"></i></span></div>' +
        '<div class="ez-row"><span class="ez-name">行きすぎて戻る<small>cubic-bezier</small></span><span class="ez-track"><i class="ez-ball"></i></span></div>' +
        '</div>'
    },

    /* ---------- 状態 ---------- */
    't-hover': {
      cls: 'st-hover',
      html: '<div class="d-paper d-hover"><div class="hv-row">' +
        '<button class="hv-btn" type="button">くわしく見る</button><button class="hv-btn2" type="button">もどる</button></div>' +
        '<svg class="hv-cursor" viewBox="0 0 20 28" aria-hidden="true"><path d="M2 2 L2 22 L7.5 17 L11 25 L14 23.6 L10.6 15.8 L18 15.6 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
        '<span class="hv-cap">マウスを乗せると、ボタンが変わる</span></div>',
      init: function (stage, opt) {
        if (!opt.interactive) return;
        // マウスが見本に入っているあいだは、自動の動きを止めて本物のホバーを見せる
        stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') stage.classList.add('manual'); });
        stage.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') stage.classList.remove('manual'); });
      }
    },

    /* ---------- 移動する ---------- */
    't-hamburger': {
      cls: 'st-hamb',
      html: '<div class="hb-head"><b class="hb-logo">MY SITE</b>' +
        '<button class="hb-icon" type="button" aria-label="メニューを開く"><i></i><i></i><i></i></button></div>' +
        '<div class="hb-hero"><span class="al-img"></span>' + lines + '</div>' +
        '<nav class="hb-menu" aria-label="見本のメニュー"><span>ホーム</span><span>ニュース</span><span>活動のようす</span><span>お問い合わせ</span></nav>',
      init: function (stage, opt) {
        if (!opt.interactive) return;
        var btn = stage.querySelector('.hb-icon');
        btn.addEventListener('click', function () {
          manual(stage);
          var open = stage.classList.toggle('is-open');
          btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
        });
        onReset(stage, function () { stage.classList.remove('is-open'); });
      }
    },

    /* ---------- まとめて見せる ---------- */
    't-accordion': {
      cls: 'st-acc',
      html: '<div class="acd-list">' +
        '<div class="acd-item"><button class="acd-q" type="button">部活は何時までですか？<i></i></button><div class="acd-a"><div><p>平日は17時30分まで、土曜は12時までです。</p></div></div></div>' +
        '<div class="acd-item"><button class="acd-q" type="button">見学はできますか？<i></i></button><div class="acd-a"><div><p>いつでもできます。理科室に来てください。</p></div></div></div>' +
        '<div class="acd-item"><button class="acd-q" type="button">道具は必要ですか？<i></i></button><div class="acd-a"><div><p>白衣だけ用意してください。ほかは部で貸します。</p></div></div></div>' +
        '</div>',
      init: function (stage, opt) {
        if (!opt.interactive) return;
        Array.prototype.forEach.call(stage.querySelectorAll('.acd-item'), function (item) {
          var q = item.querySelector('.acd-q');
          q.setAttribute('aria-expanded', 'false');
          q.addEventListener('click', function () {
            manual(stage);
            var open = item.classList.toggle('open');
            q.setAttribute('aria-expanded', open ? 'true' : 'false');
          });
        });
        onReset(stage, function () {
          Array.prototype.forEach.call(stage.querySelectorAll('.acd-item'), function (item) {
            item.classList.remove('open');
            item.querySelector('.acd-q').setAttribute('aria-expanded', 'false');
          });
        });
      }
    },

    /* ---------- 知らせる ---------- */
    't-modal': {
      cls: 'st-modal',
      html: '<div class="md-page"><span class="al-img"></span>' + lines +
        '<button class="md-open" type="button">応募する</button></div>' +
        '<div class="md-back"></div>' +
        '<div class="md-box" role="dialog" aria-label="応募の確認"><b class="md-title">応募しますか？</b>' +
        '<p>あとから取り消すこともできます。</p>' +
        '<div class="md-actions"><button class="md-cancel" type="button">やめる</button><button class="md-ok" type="button">応募する</button></div></div>',
      init: function (stage, opt) {
        if (!opt.interactive) return;
        var close = function () { stage.classList.remove('is-open'); };
        stage.querySelector('.md-open').addEventListener('click', function () { manual(stage); stage.classList.add('is-open'); });
        stage.querySelector('.md-cancel').addEventListener('click', close);
        stage.querySelector('.md-ok').addEventListener('click', close);
        stage.querySelector('.md-back').addEventListener('click', close);
        onReset(stage, close);
      }
    },
    't-toast': {
      cls: 'st-toast',
      html: '<div class="ts-head"><b>メモ帳</b><button class="ts-save" type="button">保存</button></div>' +
        '<div class="ts-note">' + lines + '<span class="d-line"></span><span class="d-line s"></span></div>' +
        '<div class="ts-toast" role="status"><span class="ts-check">✓</span>保存しました</div>',
      init: function (stage, opt) {
        if (!opt.interactive) return;
        var timer;
        stage.querySelector('.ts-save').addEventListener('click', function () {
          manual(stage);
          stage.classList.add('is-show');
          clearTimeout(timer);
          timer = setTimeout(function () { stage.classList.remove('is-show'); }, 2400);
        });
        onReset(stage, function () { clearTimeout(timer); stage.classList.remove('is-show'); });
        return function () { clearTimeout(timer); };
      }
    },

    /* ---------- ふんいき(前の版からの8件) ---------- */
    't-glitch': {
      cls: 'st-glitch',
      html: '<div class="glitch" data-text="GLITCH">GLITCH</div><div class="glitch-sub">SIGNAL LOST</div>'
    },
    't-neon': {
      cls: 'st-neon',
      html: '<div class="neon-box"><div class="neon-main">NEON</div><div class="neon-sub">OPEN</div></div>'
    },
    't-glass': {
      cls: 'st-glass',
      html: '<i class="blob blob-a"></i><i class="blob blob-b"></i><i class="blob blob-c"></i>' +
        '<div class="glass"><div class="glass-now">NOW PLAYING</div><div class="glass-title">夜のプレイリスト</div><div class="glass-bar"><i></i></div></div>'
    },
    't-brutal': {
      cls: 'st-brutal',
      html: '<div class="brutal"><span class="brutal-badge">NEW!</span>' +
        '<div class="brutal-title">太い線と<br>ずらした影</div>' +
        '<button class="brutal-btn" type="button">おす <span class="brutal-count">0</span></button></div>',
      init: function (stage, opt) {
        if (!opt.interactive) return;
        var n = 0;
        var count = stage.querySelector('.brutal-count');
        stage.querySelector('.brutal-btn').addEventListener('click', function () { n++; count.textContent = n; });
      }
    },
    't-vapor': {
      cls: 'st-vapor',
      html: '<div class="vw-sky"></div><div class="vw-sun"></div><div class="vw-floor"></div>' +
        '<div class="vw-text">VAPORWAVE</div><div class="vw-jp">夢の夕暮れ</div>'
    },
    't-pixel': {
      cls: 'st-pixel',
      html: '<i class="px-cloud c1"></i><i class="px-cloud c2"></i>' +
        '<canvas class="px-heart" width="13" height="11" aria-hidden="true"></canvas>' +
        '<div class="px-text">PRESS START</div><div class="px-ground"></div>',
      init: function (stage) {
        var map = [
          '..XXX...XXX..', '.XoooX.XoooX.', 'XowoooXoooooX', 'XowoooooooooX',
          'XoooooooooooX', '.XoooooooooX.', '..XoooooooX..', '...XoooooX...',
          '....XoooX....', '.....XoX.....', '......X......'
        ];
        var colors = { X: '#3a0a1e', o: '#ff3b6b', w: '#ffffff' };
        var c = stage.querySelector('.px-heart').getContext('2d');
        map.forEach(function (row, y) {
          row.split('').forEach(function (ch, x) {
            if (colors[ch]) { c.fillStyle = colors[ch]; c.fillRect(x, y, 1, 1); }
          });
        });
      }
    },
    't-crt': {
      cls: 'st-crt', hic: 'crt',
      html: '<div class="hic-src crt-screen"><p>&gt; HELLO, WORLD</p><p class="crt-l2">&gt; デザインに なまえを</p>' +
        '<p class="crt-l3">&gt; READY<span class="crt-cursor"></span></p><button class="crt-btn" type="button">RUN</button></div>' +
        '<div class="crt-overlay"></div>'
    },
    't-liquid': {
      cls: 'st-liquid', hic: 'liquid',
      html: '<div class="hic-src liq-screen"><i class="liq-blob b1"></i><i class="liq-blob b2"></i>' +
        '<div class="liq-card"><div class="liq-title">LIQUID</div><p class="liq-text">この文字は画像ではなく、本物のHTMLです。</p>' +
        '<button class="liq-btn" type="button">波紋をおこす</button></div></div>'
    }
  };
})();
