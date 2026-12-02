/* ハムスターの写真から背景を消して、透明な画像にする(ブラウザの中で自動処理)。
   しくみ: 写真のふちの色を「背景」、まん中あたりの色を「ハムスター」として覚え、
   1ピクセルずつ「どちらの色に近いか」を比べて分ける。何回か覚え直して精度を上げ、
   最後に、つながっていない小さなかけらを消し、ふちを少しぼかす。 */
(function () {
  'use strict';
  function lab(r, g, b) {
    // sRGB → Lab(だいたい)。人の目に近い色の差で比べるため
    var f = function (c) { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; };
    r = f(r); g = f(g); b = f(b);
    var x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
    var y = r * 0.2126 + g * 0.7152 + b * 0.0722;
    var z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    var t = function (v) { return v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; };
    x = t(x); y = t(y); z = t(z);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  // かんたんな k-means(色のグループ分け)
  function kmeans(pts, k) {
    if (pts.length < k) k = Math.max(1, pts.length);
    var cs = [], i, j, it;
    for (i = 0; i < k; i++) cs.push(pts[Math.floor((i + 0.5) * pts.length / k)].slice());
    for (it = 0; it < 8; it++) {
      var sum = cs.map(function () { return [0, 0, 0, 0]; });
      for (i = 0; i < pts.length; i++) {
        var p = pts[i], best = 0, bd = 1e9;
        for (j = 0; j < k; j++) { var d = dist(p, cs[j]); if (d < bd) { bd = d; best = j; } }
        sum[best][0] += p[0]; sum[best][1] += p[1]; sum[best][2] += p[2]; sum[best][3]++;
      }
      for (j = 0; j < k; j++) if (sum[j][3]) cs[j] = [sum[j][0] / sum[j][3], sum[j][1] / sum[j][3], sum[j][2] / sum[j][3]];
    }
    return cs;
  }
  function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return Math.sqrt(x * x * 0.6 + y * y + z * z); }
  function nearest(p, cs) { var bd = 1e9; for (var j = 0; j < cs.length; j++) { var d = dist(p, cs[j]); if (d < bd) bd = d; } return bd; }
  function blur(a, W, H, r) {
    var out = new Float32Array(a.length), tmp = new Float32Array(a.length), x, y, k, s, n;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { s = 0; n = 0; for (k = -r; k <= r; k++) { var xx = x + k; if (xx >= 0 && xx < W) { s += a[y * W + xx]; n++; } } tmp[y * W + x] = s / n; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { s = 0; n = 0; for (k = -r; k <= r; k++) { var yy = y + k; if (yy >= 0 && yy < H) { s += tmp[yy * W + x]; n++; } } out[y * W + x] = s / n; }
    return out;
  }

  /* im: 読みこみ済みの画像(crossOrigin 付き)
     hint: { cx, cy, rx, ry, w } ハムスターのだいたいの位置(0〜1)と、その位置をどれだけ信じるか(w)
     outW: できあがりの幅 */
  function cutout(im, hint, outW) {
    var W = 180, H = Math.round(W * im.naturalHeight / im.naturalWidth);
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, W, H);
    var px = g.getImageData(0, 0, W, H).data, N = W * H, L = new Array(N), i, x, y;
    for (i = 0; i < N; i++) L[i] = lab(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
    var band = Math.max(3, Math.round(W * 0.05));
    var pw = hint.w || 0.28;   // 位置のヒントをどれだけ信じるか
    var ell = function (x, y, s) { var dx = (x / W - hint.cx) / (hint.rx * s), dy = (y / H - hint.cy) / (hint.ry * s); return dx * dx + dy * dy; };
    // 1回め: ふち=背景、まん中=ハムスター
    var bgP = [], fgP = [];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x;
      var edge = x < band || y < band || x >= W - band || y >= H - band;
      if (edge && ell(x, y, 1) > 1) bgP.push(L[i]);
      else if (ell(x, y, 0.55) < 1) fgP.push(L[i]);
    }
    var score = new Float32Array(N), mask = new Uint8Array(N), round, bgC, fgC;
    for (round = 0; round < 3; round++) {
      bgC = kmeans(bgP, 6); fgC = kmeans(fgP, 6);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        i = y * W + x;
        var dB = nearest(L[i], bgC), dF = nearest(L[i], fgC);
        var p = dB / (dB + dF + 1e-6);
        var e = ell(x, y, 1);
        var prior = e < 1 ? 0.75 : Math.max(0, 0.75 - (Math.sqrt(e) - 1) * 0.9);
        score[i] = p * (1 - pw) + prior * pw;
      }
      score = blur(score, W, H, 2);
      bgP = []; fgP = [];
      for (i = 0; i < N; i++) {
        mask[i] = score[i] > 0.5 ? 1 : 0;
        if (i % 2 === 0) (mask[i] ? fgP : bgP).push(L[i]);
      }
    }
    // ハムスターのまん中とつながっている部分だけ残す
    var keep = new Uint8Array(N), st = [], c0 = Math.round(hint.cy * H) * W + Math.round(hint.cx * W);
    if (!mask[c0]) { var bi = -1, bs = -1; for (i = 0; i < N; i++) if (mask[i] && ell(i % W, (i / W) | 0, 0.5) < 1 && score[i] > bs) { bs = score[i]; bi = i; } c0 = bi; }
    if (c0 >= 0) { st.push(c0); keep[c0] = 1; }
    while (st.length) {
      var q = st.pop(), qx = q % W, qy = (q / W) | 0;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = qx + d[0], ny = qy + d[1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
        var n = ny * W + nx; if (mask[n] && !keep[n]) { keep[n] = 1; st.push(n); }
      });
    }
    // 中の穴をうめる(外側からつながっていない背景は、ハムスターの一部)
    var out = new Uint8Array(N);
    for (x = 0; x < W; x++) { st.push(x); st.push((H - 1) * W + x); }
    for (y = 0; y < H; y++) { st.push(y * W); st.push(y * W + W - 1); }
    while (st.length) {
      var o = st.pop(); if (out[o] || keep[o]) continue; out[o] = 1;
      var ox = o % W, oy = (o / W) | 0;
      if (ox > 0) st.push(o - 1); if (ox < W - 1) st.push(o + 1); if (oy > 0) st.push(o - W); if (oy < H - 1) st.push(o + W);
    }
    var alpha = new Float32Array(N); for (i = 0; i < N; i++) alpha[i] = out[i] ? 0 : 1;
    alpha = blur(alpha, W, H, 1);
    // 大きな画像に合わせて、透明度をかける
    var OW = outW, OH = Math.round(OW * im.naturalHeight / im.naturalWidth);
    var mc = document.createElement('canvas'); mc.width = W; mc.height = H;
    var mg = mc.getContext('2d'), md = mg.createImageData(W, H);
    var minX = W, minY = H, maxX = 0, maxY = 0;
    for (i = 0; i < N; i++) {
      var a = Math.max(0, Math.min(1, (alpha[i] - 0.3) / 0.4));
      md.data[i * 4 + 3] = Math.round(a * 255);
      if (a > 0.5) { x = i % W; y = (i / W) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    }
    mg.putImageData(md, 0, 0);
    var oc = document.createElement('canvas'); oc.width = OW; oc.height = OH;
    var og = oc.getContext('2d');
    og.drawImage(im, 0, 0, OW, OH);
    og.globalCompositeOperation = 'destination-in';
    og.filter = 'blur(' + (OW / W * 0.6).toFixed(1) + 'px)';
    og.drawImage(mc, 0, 0, OW, OH);
    // ハムスターのまわりだけを切り出す
    var k = OW / W, pad = 2;
    var sx = Math.max(0, (minX - pad) * k), sy = Math.max(0, (minY - pad) * k);
    var sw = Math.min(OW, (maxX + pad + 1) * k) - sx, sh = Math.min(OH, (maxY + pad + 1) * k) - sy;
    var fc = document.createElement('canvas'); fc.width = Math.round(sw); fc.height = Math.round(sh);
    fc.getContext('2d').drawImage(oc, sx, sy, sw, sh, 0, 0, fc.width, fc.height);
    return { url: fc.toDataURL('image/png'), ar: fc.height / fc.width, area: (maxX - minX) * (maxY - minY) / N };
  }
  window.ZUKAN = window.ZUKAN || {};
  ZUKAN.hamCut = cutout;
})();
