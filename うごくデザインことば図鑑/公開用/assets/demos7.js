/* うごくデザインことば図鑑: 101語め ジャンガリアンハムスター
   ホームのカードを押すと、画面には移らず、ハムスターの写真がカードから大量に飛び出す。
   写真は Wikimedia Commons の自由に使えるもの(下の PHOTOS に撮った人とライセンス) */
(function () {
  'use strict';
  var D = ZUKAN.DEMOS;
  var BASE = 'https://commons.wikimedia.org/wiki/Special:FilePath/';
  // ar は写真の縦横比(高さ÷幅)。写真は切り抜かず、そのままの形で出す
  var PHOTOS = [
    { file: 'Maria close-up - Flickr - jpockele.jpg', ar: 236 / 330 },
    { file: 'DjungarianHamster Diesel.jpg', ar: 221 / 330 },
    { file: 'Musu grauzikas1 resize.jpg', ar: 345 / 330 },
    { file: 'PhodopusSungorus 1.jpg', ar: 220 / 330 },
    { file: 'PhodopusSungorus 2.jpg', ar: 221 / 330 },
    { file: 'Djungarian hamster Świr eating pumpkin seed.JPG', ar: 220 / 330 },
    { file: 'Give me more - Flickr - jpockele.jpg', ar: 248 / 330 },
    { file: 'Pearl Winter White Russian Dwarf Hamster - Rear.jpg', ar: 173 / 330 }
  ];
  var CREDIT = '写真: Wikimedia Commons ― Jannes Pockele (CC BY 2.0)、Philipp Salzgeber (CC BY 2.5)、Mar lena (CC BY 3.0)、ほかはパブリックドメイン';
  PHOTOS.forEach(function (p) { p.src = BASE + encodeURIComponent(p.file) + '?width=330'; });
  var VOICES = ['ハム!', 'キュッ', 'もぐもぐ', 'わー', 'ハムー', 'ぴゃ', '!?', 'ころころ'];
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function photo(p, cls) {
    var im = document.createElement('img');
    im.className = cls;
    im.alt = '';
    im.decoding = 'async';
    im.src = p.src;
    return im;
  }

  /* ---------- 画面いっぱいに飛び出す(物理のまねごと) ---------- */
  var layer = null, credit = null, items = [], raf = 0, last = 0;
  function ensureLayer() {
    if (layer && layer.isConnected) return;
    layer = document.createElement('div');
    layer.className = 'ham-layer';
    layer.setAttribute('aria-hidden', 'true');
    credit = document.createElement('p');
    credit.className = 'ham-credit';
    credit.textContent = CREDIT;
    layer.appendChild(credit);
    document.body.appendChild(layer);
  }
  function spawn(x, y, n, power) {
    for (var i = 0; i < n; i++) {
      if (items.length > 260) return;
      var p = pick(PHOTOS);
      var s = rnd(58, 142) * (window.innerWidth < 600 ? 0.75 : 1);   // 写真の幅
      var hh = s * p.ar;                                                // 写真の高さ
      var wrap = document.createElement('div');
      wrap.className = 'ham-fly';
      wrap.style.width = s + 'px';
      wrap.style.height = hh + 'px';
      wrap.appendChild(photo(p, 'ham-ph'));
      if (Math.random() < 0.22) {
        var v = document.createElement('span');
        v.className = 'ham-voice';
        v.textContent = pick(VOICES);
        wrap.appendChild(v);
      }
      layer.appendChild(wrap);
      var a = rnd(-Math.PI * 0.92, -Math.PI * 0.08);   // 上向きに広がる
      var sp = rnd(9, 24) * power;
      items.push({
        el: wrap, s: s, hh: hh, x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: rnd(-40, 40), vr: rnd(-18, 18),
        sq: 0, age: 0, life: rnd(5, 8.5),
        runner: Math.random() < 0.3, dir: Math.random() < 0.5 ? -1 : 1
      });
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function tick(now) {
    var dt = Math.min((now - last) / 16.67, 3);
    last = now;
    var W = window.innerWidth, H = window.innerHeight;
    for (var i = items.length - 1; i >= 0; i--) {
      var h = items[i], half = h.s / 2, halfH = h.hh / 2;
      h.age += dt / 60;
      h.vy += 0.75 * dt;
      h.x += h.vx * dt; h.y += h.vy * dt; h.r += h.vr * dt;
      // 床ではねる
      if (h.y > H - halfH) {
        h.y = H - halfH;
        if (h.vy > 3) h.sq = Math.min(h.vy / 30, 0.45);
        h.vy *= -0.58; h.vx *= 0.82; h.vr *= 0.7;
        if (Math.abs(h.vy) < 2.5) {
          h.vy = 0;
          // 着地したら、走り去るハムスターもいる
          if (h.runner) { h.vx += (h.dir * 7 - h.vx) * 0.15; h.vr = h.dir * 9; }
          else h.vx *= 0.9;
        }
      }
      // 左右の壁で、はねかえる(走り去るハムスターは、そのまま出ていく)
      if (!h.runner || h.vy !== 0) {
        if (h.x < half) { h.x = half; h.vx = Math.abs(h.vx) * 0.8; }
        if (h.x > W - half) { h.x = W - half; h.vx = -Math.abs(h.vx) * 0.8; }
      }
      h.sq *= 0.82;
      var fade = h.age > h.life ? Math.max(0, 1 - (h.age - h.life) * 2.5) : 1;
      var out = h.x < -h.s * 2 || h.x > W + h.s * 2;
      if (fade <= 0 || out) { h.el.remove(); items.splice(i, 1); continue; }
      h.el.style.transform = 'translate(' + (h.x - half).toFixed(1) + 'px,' + (h.y - halfH).toFixed(1) + 'px) rotate(' + h.r.toFixed(1) + 'deg) scale(' + (1 + h.sq).toFixed(3) + ',' + (1 - h.sq).toFixed(3) + ')';
      h.el.style.opacity = fade;
    }
    if (items.length) { raf = requestAnimationFrame(tick); }
    else { raf = 0; if (layer) { layer.remove(); layer = null; } }
  }
  // fromEl(ホームのカードや見本)の位置から飛び出させる
  function burst(fromEl) {
    ensureLayer();
    var r = fromEl.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height * 0.4;
    if (reduce) { spawn(x, y, 12, 0.6); return; }
    spawn(x, y, 30, 1.15);
    setTimeout(function () { spawn(x, y, 25, 1); }, 180);
    setTimeout(function () { spawn(x, y, 25, 1.25); }, 420);
    setTimeout(function () { spawn(x, y, 15, 0.8); }, 700);
    fromEl.classList.remove('ham-pop'); void fromEl.offsetWidth; fromEl.classList.add('ham-pop');
    setTimeout(function () { fromEl.classList.remove('ham-pop'); }, 700);
  }
  ZUKAN.hamsterBurst = burst;

  /* ---------- カードと詳細ページの見本 ---------- */
  D['t-hamster'] = {
    cls: 'st-ham',
    html: '<div class="ham-sun"></div><div class="ham-floor"></div>' +
      '<div class="ham-sign" aria-hidden="true">' + 'さわるな キケン!!'.split('').map(function (ch, i) { return '<span style="--i:' + i + '">' + ch + '</span>'; }).join('') + '</div>' +
      '<div class="ham-crowd"></div><p class="ham-mini-credit"></p>',
    init: function (stage, opt) {
      // 飛び出すときに白い丸にならないよう、写真を先に全部読みこんでおく
      PHOTOS.forEach(function (p) { if (!p.pre) { p.pre = new Image(); p.pre.src = p.src; } });
      var crowd = stage.querySelector('.ham-crowd');
      // 見本の中のハムスター(写真をそのまま)。いちばん大きい子がまん中
      var spots = [
        [50, 58, 41, 0, 'big'], [15, 72, 23, 1, 'hop'], [85, 72, 23, 2, 'hop'],
        [30, 88, 18, 3, 'peek'], [70, 88, 18, 4, 'peek'], [10, 38, 16, 5, 'wob'], [90, 38, 16, 6, 'wob']
      ];
      spots.forEach(function (sp, i) {
        var d = document.createElement('div');
        d.className = 'ham-stk ' + sp[4];
        d.style.cssText = '--x:' + sp[0] + '%;--y:' + sp[1] + '%;--s:' + sp[2] + 'cqw;--ar:' + PHOTOS[sp[3]].ar.toFixed(3) + ';--d:' + (-i * 0.37).toFixed(2) + 's';
        d.appendChild(photo(PHOTOS[sp[3]], 'ham-ph'));
        crowd.appendChild(d);
      });
      stage.querySelector('.ham-mini-credit').textContent = opt.interactive ? CREDIT : '';
      if (!opt.interactive) return;
      // 詳細ページでは、見本をタップすると飛び出す
      stage.style.cursor = 'pointer';
      stage.addEventListener('click', function () { burst(stage); });
    }
  };

  // ホームのカードを押したら、ページを移らずに飛び出させる
  ZUKAN.TERMS.forEach(function (t) {
    if (t.id === 't-hamster') t.cardAction = function (card) { burst(card); };
  });
})();
