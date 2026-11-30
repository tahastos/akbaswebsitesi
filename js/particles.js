/* Sitenin arka planı (1 Aralık 2026'dan beri): "Particles" (React Bits, MIT + Commons Clause), "bokeh" ayarlarıyla düz WebGL2'ye uyarlandı.
   Kullanıcı önceki Molten Metal arka planını "çok göz yoruyor" dedi; önizlemede bunu beğenip asıl siteye aldı.
   Zemin rengi (#123F36, zümrüt) ve saydam bölümler molten.js'ten gelir; eski Molten Metal animasyonu yalnızca ?arka=molten ile görünür.
   Bokeh ayarları: 260 parça, renkler altın #C49A45, fildişi #E8DCC4, beyaz (bağlantıda #ffd9a8 #ff9e7a #ffffff idi), boy 140, ışıltı ,9, alan derinliği 1,1 (yakındakiler bulanık),
   hız ,1, hafif dönüş, pırıltı ,3, açılışta 1,8 sn'de belirme. Fare etkileşimi yok (sitenin kuralı): fareye kayma ve tıklama dalgası kapalı. */
(function () {
  { const a = new URLSearchParams(location.search).get('arka'); if (a && a !== 'particles') return; }   // asıl arka plan; ?arka=molten ile eskisi önizlenir
  const cv = document.createElement('canvas'); cv.id = 'particles'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return;
  const reduce = AKBAS.prefersReducedMotion();
  const S = { count: 260, spread: 10, size: 140, randomness: 1, speed: .1, glow: .9, twinkle: .3, dof: 1.1, camera: 20,
    colors: ['#C49A45', '#E8DCC4', '#ffffff'], opacity: 1 };   // Zümrüt ve Altın paleti: altın, fildişi, beyaz (bağlantıdaki şeftali/mercan yerine, 1 Aralık 2026)
  // önizleme ?palet=1: arka plan ışıkları kurumsal renklere yakın (altın, krem, beyaz)
  if (new URLSearchParams(location.search).get('palet')) S.colors = ['#D39D3F', '#F4EDE1', '#ffffff'];
  // önizleme ?tema=zemin,kart,vurgu,yazı: ışıklar o paletin vurgu ve yazı rengiyle beyaz
  { const t = (new URLSearchParams(location.search).get('tema') || '').split(',').filter(h => /^[0-9a-f]{6}$/i.test(h)); if (t.length === 4) S.colors = ['#' + t[2], '#' + t[3], '#ffffff']; }

  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aCorner;layout(location=1) in vec3 aPosition;layout(location=2) in vec4 aRandom;layout(location=3) in vec3 aColor;
uniform mat3 uRotation;uniform vec3 uOffset;uniform float uSpread;uniform float uTime;uniform float uCamera;uniform float uAspect;
uniform vec2 uView;uniform float uRatio;uniform float uSize;uniform float uRandomness;uniform float uBlur;uniform float uFocus;
uniform float uGlow;uniform float uTwinkle;uniform float uReveal;
out vec2 vLocal;out float vRadius;out float vBlur;out float vAlpha;out float vHalo;out float vSeed;out vec3 vColor;
vec3 bob(vec4 r,float t){return vec3(sin(t*r.z+6.28*r.w)*mix(0.1,1.5,r.x),sin(t*r.y+6.28*r.x)*mix(0.1,1.5,r.w),sin(t*r.w+6.28*r.y)*mix(0.1,1.5,r.z));}
void main(){
  vec3 pos=aPosition*uSpread;pos.z*=10.0;vec3 wobble=bob(aRandom,uTime);vec3 world=uRotation*pos+uOffset+wobble;float edge=1.0;
  vec3 view=world-vec3(0.0,0.0,uCamera);float dist=length(view);float ahead=-view.z;
  if(ahead<0.10||ahead>100.0){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}
  edge*=smoothstep(1.0,4.0,ahead);
  vec2 ndc=vec2(view.x*7.595754/uAspect,view.y*7.595754)/ahead;vec2 screen=(ndc*0.5+0.5)*uView;
  float diameter=(uRandomness<=0.0?uSize:uSize*(1.0+uRandomness*(aRandom.x-0.5))/dist);
  float device=diameter*uRatio;float radius=max(diameter,1.0/uRatio)*0.5;float coverage=min(1.0,device*device);
  float blur=uBlur*max(uFocus-dist,0.0)/max(dist,1.0);float halo=uGlow>0.0?radius*2.5+2.0:0.0;float extent=radius+blur+halo+1.5;
  float twinkle=1.0-uTwinkle*0.6*(0.5+0.5*sin(uTime*(6.0+aRandom.y*14.0)+aRandom.w*40.0));
  float far=smoothstep(100.0,90.0,ahead);float focus=radius/(radius+blur);float reveal=clamp(uReveal*1.6-aRandom.z*0.6,0.0,1.0);
  vLocal=aCorner*extent;vRadius=radius;vBlur=blur;vHalo=halo;vSeed=aRandom.y;
  vAlpha=min(1.0,coverage*twinkle)*far*edge*max(focus,0.35)*reveal*reveal;vColor=aColor;
  gl_Position=vec4((screen+aCorner*extent)/uView*2.0-1.0,0.0,1.0);}`;
  const FS = `#version 300 es
precision highp float;
uniform float uGlow;uniform float uRatio;uniform float uTime;uniform float uOpacity;
in vec2 vLocal;in float vRadius;in float vBlur;in float vAlpha;in float vHalo;in float vSeed;in vec3 vColor;out vec4 outColor;
void main(){
  float soft=vBlur+0.7/uRatio;float d=length(vLocal);float shape=1.0-smoothstep(vRadius-soft,vRadius+soft,d);
  float halo=vHalo>0.0?exp(-d/(vHalo*0.35))*uGlow*0.4:0.0;
  float alpha=clamp(shape+halo*(1.0-shape),0.0,1.0)*vAlpha*uOpacity;if(alpha<0.002)discard;
  vec2 uv=vLocal/max(vRadius*2.0,0.0001)+0.5;vec3 color=clamp(vColor+0.2*sin(uv.yxx+uTime+vSeed*6.28),0.0,1.0);
  outColor=vec4(color*alpha,alpha);}`;
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('particles', gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return;
  const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('particles', gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);
  const U = {}; ['uRotation', 'uOffset', 'uSpread', 'uTime', 'uCamera', 'uAspect', 'uView', 'uRatio', 'uSize', 'uRandomness', 'uBlur', 'uFocus',
    'uGlow', 'uTwinkle', 'uReveal', 'uOpacity'].forEach(n => U[n] = gl.getUniformLocation(prog, n));

  // parçacık bulutu: küre içinde eşit dağılım, her parçaya 4 rastgele değer ve paletten bir renk (sabit tohum: her açılışta aynı)
  let seed = 1; const next = () => { let t = (seed = (seed + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), sw = S.colors.map(hex);
  const N = S.count, P = new Float32Array(N * 3), R = new Float32Array(N * 4), C = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    let x, y, z, l; do { x = next() * 2 - 1; y = next() * 2 - 1; z = next() * 2 - 1; l = x * x + y * y + z * z; } while (l > 1 || l === 0);
    const r = Math.cbrt(next()); P.set([x * r, y * r, z * r], i * 3); R.set([next(), next(), next(), next()], i * 4); C.set(sw[Math.floor(next() * sw.length)], i * 3);
  }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const buf = (data, loc, w, inst) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, w, gl.FLOAT, false, 0, 0); if (inst) gl.vertexAttribDivisor(loc, 1); };
  buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 0, 2, false); buf(P, 1, 3, true); buf(R, 2, 4, true); buf(C, 3, 3, true);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const st = { clock: 0, spin: 0, reveal: reduce ? 1 : 0, last: 0, w: 0, h: 0, ratio: 1 };
  function resize() { const ratio = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(cv.clientWidth * ratio), h = Math.round(cv.clientHeight * ratio);
    if (w !== cv.width || h !== cv.height) { cv.width = w; cv.height = h; } st.ratio = ratio; st.w = cv.clientWidth; st.h = cv.clientHeight; }
  function rotation() {
    const e = st.clock * 1000, x = Math.sin(e * .0002) * .1, y = Math.cos(e * .0005) * .15, z = st.spin;
    const sx = Math.sin(x), cx = Math.cos(x), sy = Math.sin(y), cy = Math.cos(y), sz = Math.sin(z), cz = Math.cos(z);
    return [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx];
  }
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { st.last = 0; return; }
    const dt = st.last ? Math.min(Math.max((now - st.last) / 1000, .0005), .05) : 1 / 60; st.last = now;
    if (!reduce) { st.clock += dt * S.speed; st.spin += dt * S.speed * .6; }
    if (st.reveal < 1) st.reveal = Math.min(1, st.reveal + dt / 1.8);
    resize();
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix3fv(U.uRotation, false, rotation()); gl.uniform3f(U.uOffset, 0, 0, -(1 - easeOut(st.reveal)) * 70);
    gl.uniform1f(U.uSpread, S.spread); gl.uniform1f(U.uTime, st.clock); gl.uniform1f(U.uCamera, S.camera);
    gl.uniform1f(U.uAspect, st.w / Math.max(st.h, 1)); gl.uniform2f(U.uView, st.w, st.h); gl.uniform1f(U.uRatio, st.ratio);
    gl.uniform1f(U.uSize, S.size); gl.uniform1f(U.uRandomness, S.randomness); gl.uniform1f(U.uBlur, S.dof * 14); gl.uniform1f(U.uFocus, S.camera + 14);
    gl.uniform1f(U.uGlow, S.glow); gl.uniform1f(U.uTwinkle, S.twinkle); gl.uniform1f(U.uReveal, st.reveal); gl.uniform1f(U.uOpacity, S.opacity);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
  }
  requestAnimationFrame(frame);
})();
