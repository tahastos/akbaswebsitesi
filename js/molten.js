/* Sitenin arka planı (30 Kasım 2026'dan beri asıl sitede): hareketli "Molten Metal", React Bits (MIT + Commons Clause)
   bileşeninden düz WebGL2'ye uyarlandı. Önce deneme sayfasında denendi, kullanıcı "bu artık asıl sitemiz" dedi.
   Ayarlar kullanıcının paylaştığı koddan: scale 7, thickness 1.23, haze .77, offsetX .04, opacity .75, speed .38. Fare etkileşimi kapalı.
   Renkler kullanıcının gösterdiği React Bits görüntüsündeki gibi canlı: nane yeşili #19F59A ve sarı #EAB308, en sıcak yer beyaz;
   koyu zemin (lightMode kapalı). Bu, 4 kurumsal renk kuralının bilinçli bir istisnası (kullanıcı "daha canlı, fotodaki gibi" dedi).
   Katmanlar: çok koyu yeşil sayfa zemini (#0B1A14) → bu tuval → bölümler (zeminleri saydam, ızgara ve bölüm renkleri yok). */
(function () {
  document.documentElement.classList.add('molten');
  document.body.style.backgroundColor = "#123F36";   // zemin: zümrüt (1 Aralık 2026, "Zümrüt ve Altın" paleti; eskiden #0B1A14). WebGL2 yoksa da aynı
  // zemin rengi ve saydam bölümler (.molten sınıfı) her zaman bu dosyadan gelir
  if (new URLSearchParams(location.search).get('arka') !== 'molten') return;   // 1 Aralık 2026'dan beri asıl arka plan Particles (js/particles.js); bu animasyon yalnızca ?arka=molten ile görünür
  const cv = document.createElement('canvas'); cv.id = 'molten'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true });
  if (!gl) return;
  const reduce = AKBAS.prefersReducedMotion();

  const S = { colors: ['#19F59A', '#EAB308'], core: '#FEFEFE', light: 0, speed: .38, scale: 7, detail: 3, glow: 1.6, thickness: 1.23,
    swirl: 1, turbulence: .2, haze: .77, brightness: 1.3, balance: .5, offsetX: .04, offsetY: 0, drift: .3, grain: .05, opacity: .75, mouseStrength: .49 };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const palette = [...S.colors, S.core].map(hex);
  const TRAIL = 16, MAX_FLARES = 8, TRAIL_S = .9, FLARE_S = 1.8, INTRO_S = 2.4;

  const VS = '#version 300 es\nin vec2 aPosition;void main(){gl_Position=vec4(aPosition,0.0,1.0);}';
  const FS = `#version 300 es
precision highp float;
uniform vec2 uResolution;uniform float uTime;uniform float uClock;uniform float uScale;uniform float uDetail;uniform float uGlow;
uniform float uThickness;uniform float uSwirl;uniform float uFold;uniform float uBlackPoint;uniform float uBrightness;uniform float uBalance;
uniform float uGrain;uniform float uOpacity;uniform vec2 uOffset;uniform vec2 uDrift;uniform vec3 uColors[6];uniform int uColorCount;
uniform float uLight;uniform vec3 uReveal;uniform vec4 uTrail[${TRAIL}];uniform float uTrailWeight[${TRAIL}];uniform int uTrailCount;
uniform vec4 uFlares[${MAX_FLARES}];uniform int uFlareCount;uniform vec4 uHeat;
out vec4 outColor;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 palette(float g){if(uColorCount<=1)return uColors[0];
  float t=g<uBalance?0.5*g/uBalance:0.5+0.5*(g-uBalance)/(1.0-uBalance);float scaled=t*float(uColorCount-1);
  int index=int(min(floor(scaled),float(uColorCount-2)));return mix(uColors[index],uColors[index+1],smoothstep(0.0,1.0,scaled-float(index)));}
float warmth(float age,float weight,vec2 offset){float life=clamp(age/${TRAIL_S.toFixed(2)},0.0,1.0);
  vec2 spread=offset/(uHeat.z*(1.0+0.8*life));return weight*(1.0-life)*(1.0-life)*exp(-dot(spread,spread));}
float trailHeat(vec2 q){float heat=0.0;
  for(int k=0;k<${TRAIL};k++){if(k>=uTrailCount)break;vec4 a=uTrail[k];float weight=uTrailWeight[k];
    heat=max(heat,warmth(a.z,weight,q-a.xy));int next=min(k+1,${TRAIL - 1});if(next==k||next>=uTrailCount)continue;
    vec4 b=uTrail[next];float older=uTrailWeight[next];vec2 ab=b.xy-a.xy;float span=dot(ab,ab);
    float t=span>1e-10?clamp(dot(q-a.xy,ab)/span,0.0,1.0):0.0;float even=smoothstep(0.0,uHeat.z,sqrt(span));
    float age=mix(min(a.w,b.z),mix(a.w,b.z,t),even);float strength=mix(max(weight,older),mix(weight,older,t),even);
    heat=max(heat,warmth(age,strength,q-a.xy-ab*t));}
  return heat;}
float flareHeat(vec2 q){float heat=0.0;
  for(int k=0;k<${MAX_FLARES};k++){if(k>=uFlareCount)break;vec4 f=uFlares[k];float life=clamp(f.z/${FLARE_S.toFixed(2)},0.0,1.0);
    float rise=1.0-exp(-f.z/0.07);float fall=exp(-3.0*life)*(1.0-life)*(1.0-life);
    vec2 offset=(q-f.xy)/(uHeat.z*(0.9+1.6*sqrt(life)));heat+=rise*fall*exp(-dot(offset,offset));}
  return heat;}
void main(){
  float time=uTime;vec2 uv=(gl_FragCoord.xy-0.5*uResolution)/uResolution.y;vec2 q=uv-uOffset;
  vec2 p=uScale*q-0.5;p+=uDrift;
  float heat=0.0;float flare=0.0;if(uHeat.w>0.5){heat=trailHeat(uv)*uHeat.x;flare=flareHeat(uv)*uHeat.y;}
  float power=uThickness*(1.0+(heat+flare)*0.45);
  vec2 i=p;float c=0.0;float blurred=0.0;
  float r=length(p+vec2(sin(time),sin(time*0.3+5.0))*0.5);float d=length(p);float rot=d+time+p.x*uSwirl;float cosRot=cos(rot);
  mat2 warp=mat2(cos(rot-sin(time/5.0)),sin(rot),-sin(cosRot-time),cosRot)*uFold;float layers=ceil(uDetail);
  for(float n=0.0;n<8.0;n++){if(n>=layers)break;p*=warp;float t=r-time/(n+3.0);
    i-=p+vec2(cos(t-i.x-r)+sin(t+i.y),sin(t-i.y)+cos(t+i.x)+r);float l=length(vec2(sin(i.x+t),cos(i.y+t)));
    float footprint=0.5*length(vec2(dFdx(l),dFdy(l)));l=sqrt(l*l+footprint*footprint);float weight=clamp(uDetail-n,0.0,1.0);
    c+=weight*uGlow/(power==1.0?l:pow(max(l,1e-6),power));if(uReveal.y>0.5)blurred+=weight*uGlow/sqrt(l*l+0.0025);}
  c/=6.0;c*=1.0+heat*0.25+flare*0.6;
  float reveal=1.0;float front=0.0;
  if(uReveal.y>0.5){float level=log(max(blurred/6.0,1e-5))-uReveal.x;reveal=smoothstep(-1.0,1.0,level)*smoothstep(0.0,0.08,uReveal.z);
    front=0.2*exp(-level*level*1.5)*smoothstep(-2.6,-0.6,uReveal.x);}
  float g=clamp(max(c-uBlackPoint,0.0)*uBrightness+front,0.0,1.0);vec3 col=palette(g);
  float noise=hash(gl_FragCoord.xy+fract(uClock)*97.0)-0.5;float a;
  if(uLight<0.5){a=g+noise*uGrain;}else{float lift=max(g-0.03,0.0)/0.97;a=(1.0-exp(-6.0*lift))/(1.0-exp(-6.0))+noise*uGrain*g;}
  a=clamp(a+noise/255.0,0.0,1.0)*reveal*uOpacity;
  outColor=vec4(col*a,a);}`;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('molten', gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return;
  const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.bindAttribLocation(prog, 0, 'aPosition'); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('molten', gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uResolution', 'uTime', 'uClock', 'uScale', 'uDetail', 'uGlow', 'uThickness', 'uSwirl', 'uFold', 'uBlackPoint', 'uBrightness', 'uBalance',
    'uGrain', 'uOpacity', 'uOffset', 'uDrift', 'uColors', 'uColorCount', 'uLight', 'uReveal', 'uTrail', 'uTrailWeight', 'uTrailCount', 'uFlares', 'uFlareCount', 'uHeat']
    .forEach(n => U[n] = gl.getUniformLocation(prog, n));
  // sabit ayarlar bir kez
  const colorData = new Float32Array(18); palette.forEach((c, k) => colorData.set(c, k * 3));
  gl.uniform3fv(U.uColors, colorData); gl.uniform1i(U.uColorCount, palette.length);
  gl.uniform1f(U.uScale, S.scale); gl.uniform1f(U.uDetail, S.detail); gl.uniform1f(U.uGlow, S.glow * .1); gl.uniform1f(U.uThickness, S.thickness);
  gl.uniform1f(U.uSwirl, S.swirl); gl.uniform1f(U.uFold, -S.turbulence); gl.uniform1f(U.uBlackPoint, .2 * (1 - S.haze)); gl.uniform1f(U.uBrightness, S.brightness);
  gl.uniform1f(U.uBalance, S.balance); gl.uniform1f(U.uGrain, S.grain); gl.uniform1f(U.uOpacity, S.opacity); gl.uniform1f(U.uLight, S.light);

  // durum
  const st = { w: 0, h: 0, time: .4, clock: 0, last: 0, introAt: -1 };   // time .4: orijinaldeki FLOW_START
  const DPR = Math.min(devicePixelRatio || 1, 1.25);   // arka plan: düşük çözünürlük yeterli, site hafif kalsın
  function resize() { const w = Math.round(cv.clientWidth * DPR), h = Math.round(cv.clientHeight * DPR);
    if (w !== st.w || h !== st.h) { st.w = cv.width = w; st.h = cv.height = h; } }


  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) { st.last = now; return; }
    const dt = st.last ? Math.min((now - st.last) / 1000, .1) : 0; st.last = now;
    st.clock += dt; if (st.introAt < 0) st.introAt = st.clock;
    if (!reduce) st.time += dt * S.speed;
    // fareyle etkileşim yok (30 Kasım 2026, kullanıcı istedi): iz, tıklama parlaması ve fareye eğilme kapalı
    resize();
    gl.viewport(0, 0, st.w, st.h);
    gl.uniform2f(U.uResolution, st.w, st.h); gl.uniform1f(U.uTime, st.time); gl.uniform1f(U.uClock, st.clock);
    gl.uniform2f(U.uOffset, S.offsetX * st.w / Math.max(st.h, 1), -S.offsetY); gl.uniform2f(U.uDrift, 0, 0);
    const progress = reduce ? 1 : Math.min(1, (st.clock - st.introAt) / INTRO_S);
    gl.uniform3f(U.uReveal, Math.log(1.6) + Math.log(.01 / 1.6) * progress, progress < 1 ? 1 : 0, progress);
    gl.uniform1i(U.uTrailCount, 0); gl.uniform1i(U.uFlareCount, 0); gl.uniform4f(U.uHeat, 0, 0, .2, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(tick);
})();
