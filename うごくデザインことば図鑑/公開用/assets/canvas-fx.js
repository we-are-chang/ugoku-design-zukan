/* =====================================================
   スタイルの「進化版」(HTML-in-Canvas + WebGL)
   本物のHTMLをcanvasに写しとり、シェーダーで光らせたり、ゆがませたりする。
   パソコンの Chrome 157 以上だけで動き、ほかのブラウザでは、かんたん版のまま。

   使えるもの(どのシェーダーにも渡す値)
     uTex   … 写しとったHTML
     uRes   … 画面の大きさ(ピクセル)   uDpr … 画面の細かさ
     uTime  … 経過時間(秒)            uKick … 最後にタップした時刻
     uMouse … マウスの位置(0〜1)       uHover … マウスが乗っている度合い(0〜1)

   opt
     smooth … マウスの位置をなめらかに追いかける
     drift  … マウスが乗っていないときは、光や虫めがねが自分でゆっくり動く
     auto   … マウスがなくても、この秒数ごとに自動でタップしたことにする
   ===================================================== */
(function () {
  'use strict';
  var HEAD = [
    'precision mediump float;',
    'uniform sampler2D uTex; uniform vec2 uRes; uniform float uTime; uniform float uDpr;',
    'uniform float uKick; uniform vec2 uMouse; uniform float uHover;',
    'varying vec2 vUv;',
    'float h1(float n){ return fract(sin(n) * 43758.5453); }',
    'float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'float kickAmt(float speed){ return exp(-max(uTime - uKick, 0.) * speed) * step(0., uTime - uKick); }',
    'vec2 toMouse(vec2 uv){ vec2 m = uv - uMouse; m.x *= uRes.x / uRes.y; return m; }',
    ''
  ].join('\n');

  var FX = {
    /* グリッチ: 行ごとのズレ、RGBのずれ、ブロック状のこわれ */
    glitch: {
      opt: { smooth: true },
      say: 'マウスを乗せるとこわれ方が強くなり、タップすると大きくバグります。',
      frag: [
        'void main(){',
        '  vec2 uv = vUv; float t = uTime;',
        '  float burst = step(.8, h1(floor(t * 4.))) * .55 + kickAmt(2.2) * 1.2 + uHover * .35;',
        '  float row = floor(uv.y * 26.);',
        '  float on = step(.55, h1(floor(uv.y * 9.) * 3.1 + floor(t * 9.)));',
        '  uv.x += (h1(row + floor(t * 14.) * 7.) - .5) * .14 * burst * on;',
        '  float s = .004 + .022 * burst;',
        '  vec3 c = vec3(texture2D(uTex, uv + vec2(s, 0.)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(s, .002 * burst)).b);',
        '  vec2 g = vec2(18., 11.); vec2 cell = floor(vUv * g);',
        '  float m = step(.95 - burst * .1, h2(cell + floor(t * 7.)));',
        '  c = mix(c, texture2D(uTex, (cell + .5 + vec2(h1(cell.y + t) * 3., 0.)) / g).rgb * vec3(.4, 1.3, 1.2), m * .85);',
        '  c += (h2(vUv * uRes + t * 60.) - .5) * .12 * burst;',
        '  c *= .93 + .07 * sin(vUv.y * uRes.y / uDpr * 1.6);',
        '  gl_FragColor = vec4(c, 1.);',
        '}'
      ].join('\n')
    },

    /* ネオン: 明るい所だけをにじませて光らせる(ブルーム) + ちらつき */
    neon: {
      opt: { smooth: true, drift: true },
      say: '光がにじんで広がります。マウスを近づけた所が強く光り、タップでバチッと明るくなります。',
      frag: [
        'void main(){',
        '  vec2 uv = vUv; float asp = uRes.x / uRes.y;',
        '  vec3 c = texture2D(uTex, uv).rgb;',
        '  vec3 b = vec3(0.);',
        '  for (int i = 0; i < 24; i++) {',
        '    float fi = float(i); float a = fi * 2.399; float r = .006 + .0016 * fi;',
        '    b += max(texture2D(uTex, uv + vec2(cos(a), sin(a) * asp) * r).rgb - .3, 0.);',
        '  }',
        '  b /= 24.;',
        '  float flick = .86 + .14 * step(.08, h1(floor(uTime * 18.))) ;',
        '  float spot = exp(-dot(toMouse(uv), toMouse(uv)) * 9.);',
        '  float k = kickAmt(2.5);',
        '  c = c * flick + b * (2.6 + spot * (1.5 + uHover * 2.5) + k * 5.) * flick;',
        '  c += vec3(.9, .2, .7) * .05 * spot * (.5 + uHover);',
        '  float floorY = smoothstep(.18, 0., uv.y);',
        '  c += texture2D(uTex, vec2(uv.x + sin(uv.y * 80. + uTime * 3.) * .004, .36 - uv.y)).rgb * floorY * .35;',
        '  gl_FragColor = vec4(c, 1.);',
        '}'
      ].join('\n')
    },

    /* グラスモーフィズム: 本物のレンズのように、マウスの下を拡大して虹色のふちをつける */
    glass: {
      opt: { smooth: true, drift: true },
      say: 'ガラスの虫めがねが、マウスの下を大きく見せます。タップするとレンズがぷるんとゆれます。',
      frag: [
        'void main(){',
        '  vec2 m = toMouse(vUv); float r = length(m);',
        '  float k = kickAmt(3.);',
        '  float R = .2 + .03 * sin(uTime * 1.3) + k * .05 * sin((uTime - uKick) * 25.);',
        '  float inside = smoothstep(R, R - .006, r);',
        '  float z = sqrt(max(1. - (r * r) / (R * R), 0.));',
        '  float mag = mix(.55, 1., 1. - z);',
        '  vec2 d = (vUv - uMouse) * mag;',
        '  vec3 lens = vec3(',
        '    texture2D(uTex, uMouse + d * 1.03).r,',
        '    texture2D(uTex, uMouse + d).g,',
        '    texture2D(uTex, uMouse + d * .97).b);',
        '  vec3 c = texture2D(uTex, vUv).rgb;',
        '  vec3 blur = vec3(0.);',
        '  for (int i = 0; i < 8; i++) { float a = float(i) * .785; blur += texture2D(uTex, vUv + vec2(cos(a), sin(a)) * .004).rgb; }',
        '  c = mix(c, blur / 8., .35);',
        '  c = mix(c, lens, inside);',
        '  float rim = smoothstep(.012, 0., abs(r - R));',
        '  c += rim * (.5 + .5 * cos(6.283 * (atan(m.y, m.x) / 6.283 + vec3(0., .33, .67) + uTime * .1))) * .7;',
        '  vec2 sp = m - vec2(-.06, .07); c += inside * exp(-dot(sp, sp) * 900.) * .9;',
        '  c += inside * .05;',
        '  gl_FragColor = vec4(c, 1.);',
        '}'
      ].join('\n')
    },

    /* ヴェイパーウェイヴ: 古いビデオテープ。横ゆれ、色のにじみ、ノイズ、走るトラッキング帯 */
    vapor: {
      opt: { smooth: true, auto: 4.5 },
      say: '古いビデオテープのように、ゆれてにじみます。タップするとテープが大きくみだれます。',
      frag: [
        'void main(){',
        '  vec2 uv = vUv; float t = uTime;',
        '  float k = kickAmt(1.8);',
        '  float y = fract(t * .11 + .3);',
        '  float band = smoothstep(.07, 0., abs(uv.y - y));',
        '  uv.x += sin(uv.y * 5. + t * 1.7) * .003 + (h1(floor(uv.y * 140.) + floor(t * 24.)) - .5) * (.003 + k * .05);',
        '  uv.x += band * .025 * sin(uv.y * 180. + t * 30.);',
        '  uv.y += k * .02 * sin(t * 40.);',
        '  vec3 c;',
        '  c.r = texture2D(uTex, uv + vec2(.007, 0.)).r;',
        '  c.g = texture2D(uTex, uv).g;',
        '  c.b = texture2D(uTex, uv - vec2(.005, .002)).b;',
        '  vec3 bleed = vec3(0.);',
        '  for (int i = 1; i < 6; i++) { bleed += texture2D(uTex, uv - vec2(float(i) * .004, 0.)).rgb; }',
        '  c = mix(c, bleed / 5., .3);',
        '  c += band * vec3(.25, .18, .3);',
        '  c += (h2(vUv * uRes * .5 + t * 50.) - .5) * (.1 + band * .3 + k * .3);',
        '  c = c * vec3(1.06, .92, 1.12) + vec3(.03, 0., .05);',
        '  c *= .88 + .12 * sin(vUv.y * uRes.y / uDpr * 3.14);',
        '  vec2 v = vUv * (1. - vUv); c *= pow(v.x * v.y * 16., .18);',
        '  gl_FragColor = vec4(c, 1.);',
        '}'
      ].join('\n')
    },

    /* ピクセルアート: 本物のドット絵に変換。マウスの所だけ、元のなめらかなHTMLが見える */
    pixel: {
      opt: { smooth: true, drift: true, auto: 3.5 },
      // canvasの中のcanvasは写しとれないので、ハートを画像に置きかえておく
      prep: function (stage) {
        var cv = stage.querySelector('canvas.px-heart');
        if (!cv) return;
        var img = document.createElement('img');
        img.className = cv.className; img.alt = ''; img.setAttribute('aria-hidden', 'true');
        img.src = cv.toDataURL();
        cv.replaceWith(img);
      },
      say: '画面全体を本物のドット絵に変えています。マウスの所だけ元のなめらかな画面が見え、タップするとドットが大きくなります。',
      frag: [
        'void main(){',
        '  float k = kickAmt(2.2);',
        '  float px = floor(5. * uDpr * (1. + k * 2.) + .5);',
        '  vec2 g = uRes / px;',
        '  vec2 cell = floor(vUv * g);',
        '  vec3 c = texture2D(uTex, (cell + .5) / g).rgb;',
        '  float bay = mod(mod(cell.x, 2.) * 2. + mod(cell.y, 2.) * 3., 4.) / 4. - .375;',
        '  c = floor(c * 5. + bay * .6 + .5) / 5.;',
        '  vec2 f = fract(vUv * g);',
        '  c *= .9 + .1 * step(.1, f.x) * step(.1, f.y);',
        '  vec2 cm = (cell + .5) / g;',
        '  float r = length(toMouse(cm));',
        '  float R = .17 * (.35 + uHover * .65);',
        '  float lens = step(r, R);',
        '  c = mix(c, texture2D(uTex, vUv).rgb, lens);',
        '  c = mix(c, vec3(1.), step(r, R) * step(R - .012, r) * .9);',
        '  gl_FragColor = vec4(c, 1.);',
        '}'
      ].join('\n')
    },

    /* ホログラフィック: 見る角度で色が変わる虹の膜 + キラキラ */
    holo: {
      opt: { smooth: true, drift: true },
      say: '虹色の膜とキラキラは、本物の光の計算です。マウスを動かすと色が流れ、タップで光の輪が広がります。',
      frag: [
        'void main(){',
        '  vec2 uv = vUv;',
        '  vec3 c = texture2D(uTex, uv).rgb;',
        '  vec2 tilt = uMouse - .5;',
        '  float phase = dot(uv - .5, vec2(1.2, .7)) * 2.2 + tilt.x * 2.4 + tilt.y * 1.6 + uTime * .06;',
        '  vec3 film = .5 + .5 * cos(6.283 * (phase + vec3(0., .33, .67)));',
        '  float lum = dot(c, vec3(.299, .587, .114));',
        '  float mask = smoothstep(.12, .45, lum);',
        '  c = mix(c, c * .45 + film * (.55 + lum * .5), .6 * mask + .06);',
        '  vec2 g = floor(uv * uRes / uDpr / 5.);',
        '  float s = h2(g);',
        '  float tw = step(.982, s) * pow(.5 + .5 * sin(uTime * 3. + s * 80. + tilt.x * 20.), 10.);',
        '  c += tw * 1.2 * (.25 + mask);',
        '  vec2 q = toMouse(uv); c += exp(-dot(q, q) * 7.) * (.18 + uHover * .25);',
        '  float k = kickAmt(1.5);',
        '  float ring = exp(-pow(length(q) - (1. - k) * .8, 2.) * 160.) * k;',
        '  c += ring * film * 1.3;',
        '  gl_FragColor = vec4(c, 1.);',
        '}'
      ].join('\n')
    },

    /* アメコミ風: 影を網点(ハーフトーン)にし、ふちに黒いインクの線を引く */
    comic: {
      opt: { smooth: true },
      say: '影を網点に、ふちを黒いインクの線に変えています。タップすると集中線が出ます。',
      frag: [
        'float L(vec2 uv){ return dot(texture2D(uTex, uv).rgb, vec3(.3, .59, .11)); }',
        'void main(){',
        '  vec2 uv = vUv; vec2 px = 1.6 * uDpr / uRes;',
        '  vec3 c = texture2D(uTex, uv).rgb;',
        '  float l = dot(c, vec3(.3, .59, .11));',
        '  float gx = L(uv + vec2(px.x, 0.)) - L(uv - vec2(px.x, 0.));',
        '  float gy = L(uv + vec2(0., px.y)) - L(uv - vec2(0., px.y));',
        '  float edge = smoothstep(.12, .35, length(vec2(gx, gy)));',
        '  vec2 p = uv * uRes / (7. * uDpr);',
        '  vec2 q = vec2(p.x + p.y, p.y - p.x) * .7071;',
        '  float r = sqrt(max(1. - l, 0.)) * .62;',
        '  float dots = smoothstep(r + .08, r - .08, length(fract(q) - .5));',
        '  vec3 pc = floor(c * 3. + .5) / 3.;',
        '  vec3 col = mix(pc, pc * .3, dots * .8);',
        '  col = mix(col, vec3(.05, .03, .08), edge);',
        '  float k = kickAmt(2.);',
        '  vec2 m = toMouse(uv); float a = atan(m.y, m.x); float rr = length(m);',
        '  float rays = step(.55, fract(a * 4.456 + h1(floor(a * 4.456)) * .3));',
        '  float area = smoothstep(.08, .16, rr);',
        '  col = mix(col, vec3(1.), rays * area * k * .85);',
        '  gl_FragColor = vec4(col, 1.);',
        '}'
      ].join('\n')
    },

    /* サイバーパンク: かげろう、走査線、色ずれ、マウスの所だけ見える「スキャナー」 */
    cyber: {
      opt: { smooth: true, drift: true },
      say: 'マウスの所は、熱を見るスキャナーで見たような色に変わります。タップするとハッキングのノイズが走ります。',
      frag: [
        'void main(){',
        '  vec2 uv = vUv; float t = uTime;',
        '  float k = kickAmt(1.8);',
        '  uv.x += sin(uv.y * 38. + t * 3.) * .0012 * (1. + k * 6.);',
        '  float sy = fract(t * .22);',
        '  float sb = smoothstep(.025, 0., abs(uv.y - sy));',
        '  uv.x += sb * .02 * sin(uv.y * 320.);',
        '  float blk = step(.7, h1(floor(uv.y * 14.) + floor(t * 20.))) * k;',
        '  uv.x += blk * (h1(floor(uv.y * 14.)) - .5) * .12;',
        '  vec2 off = vec2(.0025 + k * .02, 0.);',
        '  vec3 c = vec3(texture2D(uTex, uv + off).r, texture2D(uTex, uv).g, texture2D(uTex, uv - off).b);',
        '  vec2 m = toMouse(vUv); float r = length(m); float R = .2;',
        '  float lens = smoothstep(R, R - .01, r);',
        '  float l = dot(c, vec3(.3, .59, .11));',
        '  vec3 heat = mix(vec3(.02, .0, .2), vec3(1., .1, .5), smoothstep(.0, .45, l));',
        '  heat = mix(heat, vec3(1., .95, .2), smoothstep(.45, .9, l));',
        '  vec2 gp = fract(vUv * uRes / uDpr / 9.);',
        '  heat += (step(.93, gp.x) + step(.93, gp.y)) * vec3(0., .25, .25);',
        '  c = mix(c, heat, lens);',
        '  c += smoothstep(.006, 0., abs(r - R)) * vec3(0., 1., .9);',
        '  c += sb * vec3(0., .5, .55) * .5;',
        '  c += (h2(vUv * uRes + t * 40.) - .5) * (.05 + k * .25);',
        '  c *= .92 + .08 * sin(vUv.y * uRes.y / uDpr * 2.);',
        '  gl_FragColor = vec4(c, 1.);',
        '}'
      ].join('\n')
    }
  };

  // どの見本を進化させるか(見本の id → 効果の名前)
  var MAP = {
    't-glitch': 'glitch', 't-neon': 'neon', 't-glass': 'glass', 't-vapor': 'vapor',
    't-pixel': 'pixel', 't-holo': 'holo', 't-cyber': 'cyber'
    // アメコミ風(comic)は表示がくずれるので、進化版にしない
  };
  ZUKAN.FX = {};
  Object.keys(FX).forEach(function (k) { ZUKAN.FX[k] = { frag: HEAD + FX[k].frag, opt: FX[k].opt, say: FX[k].say, prep: FX[k].prep }; });
  Object.keys(MAP).forEach(function (id) {
    var d = ZUKAN.DEMOS[id];
    if (d) d.hic = MAP[id];
    ZUKAN.TERMS.forEach(function (t) { if (t.id === id) t.evo = true; });
  });
})();
