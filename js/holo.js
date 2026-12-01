/* Holo Mosaic arka planı (önizleme, 1 Aralık 2026): React Bits "Holo Mosaic" (tileSize 2) düz WebGL2'ye uyarlandı.
   Kullanıcı: "arka plan olarak bunu yap, mouse etkileşimsiz; gümüş ve farklı renkler karışık, parlak ama göz yormasın,
   öne çıkmasın; parlak deri bordo da dene, araya uyumlu renkler at; premium renkler dene".
   Yalnızca ?arka=holo adresiyle çalışır (asıl site değişmez); renk seti ?holo=<ad> ile seçilir (aşağıdaki SETLER).
   Değişiklikler: fare izi, fareye eğilme, tıklama dalgası ve giriş çevirmesi yok. Gökkuşağı yerine her setin kendi
   4 rengi (uP0–uP3) ışığın kırıldığı renkler olarak kullanılır. Parlaklık, ışıltı ve hız göz yormasın diye kısık. */
(function () {
  const q = new URLSearchParams(location.search);
  if (q.get('arka') !== 'holo') return;
  const SETLER = {
    // gümüş: soğuk gümüş, buz mavisi, lila, şampanya
    gumus:   { zemin: '#121317', metal: '#dfe3ea', renk: ['#c9d1dc', '#9fb3c8', '#c3b6d6', '#e6dcc8'] },
    // parlak deri bordo: koyu şarap zemin, bordo ve vişne, altın ve krem parıltı
    bordo:   { zemin: '#1a0a0e', metal: '#e3c4b8', renk: ['#7a1424', '#b23a50', '#c9a26b', '#ecdccb'] },
    // şampanya: gümüş ile şampanya altını, sıcak inci
    sampanya:{ zemin: '#14130f', metal: '#ebe4d4', renk: ['#d6d6d4', '#cdb88a', '#a9b4bf', '#f1e7d3'] },
    // gece mavisi: lacivert zemin, çelik mavisi, gümüş, pirinç
    gece:    { zemin: '#0b1220', metal: '#d3dbe8', renk: ['#2a4a78', '#6f8fb8', '#c4cdd9', '#bfa57a'] },
    // zümrüt: sitenin bugünkü paleti (zümrüt, yeşim, altın, fildişi)
    zumrut:  { zemin: '#0f342d', metal: '#e8dcc4', renk: ['#1f6b5a', '#4f9c84', '#c49a45', '#e8dcc4'] }
  };
  const S = Object.assign({ tile: +q.get('kare') || 3.5, gap: .06, round: .15, bevel: .35, scatter: .3, tilt: .35, swirl: 1, ripple: .6, bands: 1.3,
    soft: .5, intensity: .42, glitter: .55, sheen: .6, grain: .06, speed: .22, opacity: 1 }, SETLER[q.get('holo')] || SETLER.gumus);

  const cv = document.createElement('canvas'); cv.id = 'holo'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  document.body.prepend(cv);
  document.body.style.backgroundColor = S.zemin;
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VS = `#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;
  const FS = `#version 300 es
precision highp float;
uniform vec2 uRes;uniform float uPixel,uTime,uTile,uGap,uRound,uBevel,uScatter,uTilt,uSwirl,uRipple,uBands,uSoft,uIntensity,uGlitter,uSheen,uGrain,uOpacity,uFrame;
uniform vec3 uColor,uMetal,uP0,uP1,uP2,uP3;uniform vec2 uLight;
out vec4 outColor;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 pal(float x){x=clamp(x,0.0,1.0)*3.0;if(x<1.0)return mix(uP0,uP1,x);if(x<2.0)return mix(uP1,uP2,x-1.0);return mix(uP2,uP3,x-2.0);}
vec3 band(float lam){float w=smoothstep(380.0,425.0,lam)*(1.0-smoothstep(680.0,780.0,lam));if(w<=0.0)return vec3(0.0);
 float x=clamp((lam-380.0)/400.0,0.0,1.0);return pal(x)*w*(0.35+0.65*sin(3.14159*x));}
float boxDist(vec2 p,float b,float r,out vec2 grad){vec2 q=abs(p)-b+r;vec2 m=max(q,0.0);float o=length(m);
 vec2 sg=vec2(p.x<0.0?-1.0:1.0,p.y<0.0?-1.0:1.0);grad=o>0.0?sg*m/o:sg*(q.x>q.y?vec2(1,0):vec2(0,1));return o+min(max(q.x,q.y),0.0)-r;}
void main(){
 vec2 frag=gl_FragCoord.xy,c=frag-0.5*uRes,s=c/uRes.y,g=c/uTile,id=floor(g),f=g-id-0.5;
 float h1=h21(id),h2=h21(id+19.7),h3=h21(id+41.3);
 float hf=0.5-0.5*uGap;vec2 grad;float d=boxDist(f,hf,uRound*hf,grad);
 float aa=1.2/uTile;float alpha=(1.0-smoothstep(-aa,aa,d))*uOpacity;
 if(alpha<=0.002){outColor=vec4(0.0);return;}
 float edge=smoothstep(-0.02-0.07*uBevel,0.0,d)*uBevel,inner=smoothstep(0.0,-0.09,d);
 vec3 N=normalize(vec3((vec2(h2,h3)-0.5)*(0.5*uTilt)+grad*edge*0.55,1.0));
 float t=uTime;
 float flow=vn3(vec3(s*(1.4*uSwirl),t*0.05));
 vec2 rc=vec2(0.15+0.22*sin(t*0.07),-0.05+0.16*cos(t*0.053));
 float rip=sin(length(s-rc)*26.0-t*1.2)*0.5+0.5;
 float phi=6.2831853*mix(flow,h1,uScatter)+uRipple*0.9*rip;
 vec3 T=vec3(cos(phi),sin(phi),0.0);T=normalize(T-dot(T,N)*N);
 vec3 V=normalize(vec3(-s,1.15)),L=normalize(vec3(uLight,1.0));
 float D=1450.0*uBands;vec3 sh=vec3(0.0);
 for(int k=0;k<3;k++){float a=float(k)*2.39996+0.7;
  vec3 Lk=normalize(vec3(uLight+vec2(cos(a),sin(a))*sqrt((float(k)+0.5)/3.0)*uSoft,1.0));
  float x=abs(dot(Lk+V,T))*D;sh+=band(x)+0.6*band(x*0.5);}
 sh*=(0.62+0.38*inner)/3.0;
 vec3 H=normalize(L+V);float ndh=max(dot(N,H),0.0),wide=pow(ndh,34.0),tight=pow(ndh,700.0);
 float pool=pow(max(1.0-length(s-uLight*1.15)*2.1,0.0),2.5)*uSheen;
 float spark=0.0;vec3 sc=vec3(1.0);
 if(uGlitter>0.0){vec2 gq=frag/(uPixel*6.0),gid=floor(gq);float gh=h21(gid+3.7);
  if(gh<0.05+0.25*uGlitter){vec2 off=vec2(h21(gid+1.3),h21(gid+5.9))-0.5;float r=length(fract(gq)-0.5-off*0.45);
   vec3 gn=normalize(vec3((vec2(h21(gid+9.1),h21(gid+2.2))-0.5)*0.7+N.xy,1.0));
   float tw=0.55+0.45*sin(t*(2.0+5.0*gh)+gh*70.0);
   spark=smoothstep(0.991,0.9995,dot(gn,H))*(1.0-smoothstep(0.07,0.24,r))*tw*uGlitter;sc=pal(h21(gid+7.7));}}
 float gn2=h31(vec3(floor(frag/uPixel),uFrame))-0.5;
 vec3 col=uColor+vec3(0.018,0.018,0.024);
 col+=uMetal*(0.025+0.07*wide+1.1*tight+0.2*pool)*(0.75+0.25*inner);
 col+=sh*(1.65*uIntensity);
 col+=mix(sc,vec3(1.0),0.45)*spark*2.4;
 col=col*(1.0+col/5.0)/(1.0+col*0.55);
 col+=gn2*uGrain*0.24;
 col=clamp(col,0.0,1.0);
 outColor=vec4(col*alpha,alpha);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return; }
  gl.useProgram(pr); const vao = gl.createVertexArray();
  const U = n => gl.getUniformLocation(pr, n);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
  const set1 = (n, v) => gl.uniform1f(U(n), v), set3 = (n, h) => gl.uniform3fv(U(n), rgb(h));
  set1('uGap', S.gap); set1('uRound', S.round); set1('uBevel', S.bevel); set1('uScatter', S.scatter); set1('uTilt', S.tilt);
  set1('uSwirl', S.swirl); set1('uRipple', S.ripple); set1('uBands', S.bands); set1('uSoft', .02 + .2 * S.soft);
  set1('uIntensity', S.intensity); set1('uGlitter', S.glitter); set1('uSheen', S.sheen); set1('uGrain', S.grain); set1('uOpacity', S.opacity);
  set3('uColor', S.zemin); set3('uMetal', S.metal); S.renk.forEach((h, i) => set3('uP' + i, h));
  const uRes = U('uRes'), uPixel = U('uPixel'), uTile = U('uTile'), uTime = U('uTime'), uLight = U('uLight'), uFrame = U('uFrame');

  let W = 1, Hh = 1, ratio = 1, time = 17, frameN = 0, last = 0, vis = !document.hidden;
  const resize = () => { W = innerWidth; Hh = innerHeight; ratio = Math.min(devicePixelRatio || 1, 1.25);   // hafif kalsın
    cv.width = Math.round(W * ratio); cv.height = Math.round(Hh * ratio); };
  resize(); addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { vis = !document.hidden; last = 0; });
  const draw = now => {
    requestAnimationFrame(draw); if (!vis) return;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
    if (!reduce) { time += dt * S.speed; frameN++; }
    const asp = W / Hh, lx = .46 * asp * Math.cos(time * .29 + .4), ly = .36 * Math.sin(time * .41 + 1.1);   // ışık kendi kendine dolaşır
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uRes, cv.width, cv.height); gl.uniform1f(uPixel, ratio); gl.uniform1f(uTile, 52 * S.tile * ratio);
    gl.uniform1f(uTime, time); gl.uniform2f(uLight, lx / 1.15, ly / 1.15); gl.uniform1f(uFrame, frameN % 613);
    gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(draw);
})();
