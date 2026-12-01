/* Dört yeni arka plan denemesi (önizleme, 1 Aralık 2026). Kullanıcı Holo Mosaic'ten sonra React Bits'ten şu dördünü
   "Gümüş ve Şampanya" ile "Deri Bordo" renklerinde denemek istedi: Silk (ipek), Micro Slats (çıta duvar),
   Gradient Blinds (jaluzi), Liquid Chrome (sıvı krom). Hepsi düz WebGL2'ye uyarlandı; fare etkileşimi, tıklama
   dalgası ve giriş animasyonu yok (sitenin kuralı). Jaluzideki ışık kendi kendine dolaşır.
   Yalnızca ?arka=silk | cita | jaluzi | krom adresiyle çalışır; renk ?renk=sampanya | bordo (asıl site değişmez). */
(function () {
  const q = new URLSearchParams(location.search), tur = q.get('arka');
  if (!['silk', 'cita', 'jaluzi', 'krom'].includes(tur)) return;
  const RENK = {
    sampanya: { zemin: '#14130f', silk: '#8f8676', parilti: '#f1e7d3', cita: '#a99c7e', citaIsik: '#f5ecd9',
      jaluzi: ['#24221d', '#8a7a58', '#cdb88a', '#b9bcbf'], isik: '#fff4e0', krom: '#e3d6b8' },
    bordo: { zemin: '#1a0a0e', silk: '#62101f', parilti: '#e8c9bc', cita: '#7e1a2c', citaIsik: '#e6c28a',
      jaluzi: ['#2a0710', '#6a1222', '#a0283e', '#c9a26b'], isik: '#ffe9dc', krom: '#b4374e' }
  };
  const R = RENK[q.get('renk')] || RENK.sampanya;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);

  const cv = document.createElement('canvas'); cv.id = 'arka2'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  document.body.prepend(cv); document.body.style.backgroundColor = R.zemin;
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VS = `#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;

  // ---------- Silk (ipek): saten kıvrımlar, parlak tepeler; ışık sol üstten ----------
  const SILK = `#version 300 es
precision highp float;
uniform vec2 uView,uStep;uniform float uTime;uniform vec3 uColor,uSheenColor;
out vec4 outColor;
const float e=2.71828182845904523536;
float noise(vec2 t){float G=e;vec2 r=(G*sin(G*t));return fract(r.x*r.y*(1.0+t.x));}
float silk(vec2 uv){vec2 tex=uv;float o=uTime;tex.y+=0.03*sin(8.0*tex.x-o);
 return 0.6+0.4*sin(5.0*(tex.x+tex.y+cos(3.0*tex.x+5.0*tex.y)+0.02*o)+sin(20.0*(tex.x+tex.y-0.1*o)));}
vec3 softClip(vec3 c){vec3 over=max(c-0.75,0.0);return min(c,0.75)+0.25*(1.0-exp(-over*4.0));}
void main(){
 vec2 uv=gl_FragCoord.xy/uView;float pattern=silk(uv);float rnd=noise(gl_FragCoord.xy);
 float n=clamp((pattern-0.2)/0.8,0.0,1.0);
 float gx=silk(uv+vec2(uStep.x,0.0))-pattern,gy=silk(uv+vec2(0.0,uStep.y))-pattern;
 vec3 normal=normalize(vec3(-gx*26.0,-gy*26.0,1.0));vec3 toLight=normalize(vec3(-0.55,0.7,0.85));
 float depth=0.5,sheen=0.55;
 float relief=1.0+(dot(normal,toLight)-toLight.z)*1.8*depth;
 vec3 halfway=normalize(toLight+vec3(0,0,1));
 float gloss=pow(max(dot(normal,halfway),0.0),48.0)*smoothstep(0.25,0.85,n);
 float shine=(gloss*0.85+pow(n,5.0)*0.4)*sheen;
 float grain=rnd/15.0*1.2;float floorV=mix(0.2,0.03,depth);
 float shade=floorV+(1.0-floorV)*pow(n,1.0+1.4*depth);
 vec3 tone=mix(uColor,pow(uColor,vec3(1.45)),(1.0-n)*depth);
 vec3 lit=tone*shade*relief-vec3(grain);
 vec3 tint=mix(uColor,uSheenColor,0.8);
 vec3 col=clamp(softClip(lit+tint*shine),0.0,1.0);
 outColor=vec4(col,1.0);}`;

  // ---------- Micro Slats (çıta duvar): küçük çıtalardan bir duvar; üstünde perspektifte dalgalar ve parıltılı tepeler ----------
  const CITA = `#version 300 es
precision highp float;
uniform vec2 uSize;uniform float uDpr,uTime;uniform vec4 uGrid;uniform vec2 uOrigin,uSlat;uniform vec3 uColor,uGlint;
out vec4 fragColor;
const float TURN[4]=float[4](0.0,-0.95,0.78,1.62);const float LEN[4]=float[4](2.6,1.7,1.12,0.76);
const float HGT[4]=float[4](1.0,0.75,0.5,0.3);const float SHIFT[4]=float[4](0.0,2.3,4.1,1.1);
float pill(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uSize.y*uDpr-gl_FragCoord.y)/uDpr;vec2 local=p-uOrigin;vec2 cell=floor(local/uGrid.zw);
 vec2 center=uOrigin+cell*uGrid.zw+uSlat*0.5;float v=clamp(center.y/uSize.y,0.0,1.0);
 // "swell" ayarı: scale 1.5, yön 250°, chop .55, glint .7, contrast 1.25, perspective .55, fog .55
 float horizon=mix(8.0,0.5,0.55);float depth=(1.0+horizon)/(v+horizon);
 vec2 world=vec2((center.x-uSize.x*0.5)/uSize.y*depth,(depth-1.0)*horizon*2.2)/1.5;
 float meander=0.55*sin(dot(world,vec2(0.23,0.41))*0.9+uTime*0.13)+0.3*sin(dot(world,vec2(-0.37,0.19))*1.4-uTime*0.09);
 float steep=0.55*0.45,height=0.0,total=0.0;
 for(int i=0;i<4;i++){float a=4.3633+TURN[i];vec2 hd=vec2(cos(a),sin(a));float k=6.2831853/LEN[i];float om=sqrt(9.81*k)*0.35;
  float th=k*dot(world,hd)-om*uTime+SHIFT[i]+meander*(0.6+0.3*float(i));height+=HGT[i]*(cos(th)+steep*cos(2.0*th));total+=HGT[i]*(1.0+steep);}
 float level=clamp(0.5+0.5*height/(total*0.85),0.0,1.0);float crest=smoothstep(0.6,1.0,level);float glint=crest*crest*0.7;
 float haze=mix(1.0,1.0-0.55,pow(1.0-v,1.4));
 float light=max(clamp((pow(level,1.25)+glint*0.8)*haze,0.0,1.0),0.045);
 float tint=clamp(glint*1.4,0.0,1.0);
 vec2 off=local-cell*uGrid.zw-uSlat*0.5;vec2 hs=uSlat*0.5;float rad=0.75*min(hs.x,hs.y);
 float alpha=clamp(0.5-pill(off,hs,rad)*uDpr,0.0,1.0)*light;
 fragColor=vec4(mix(uColor,uGlint,tint)*alpha,alpha);}`;

  // ---------- Gradient Blinds (jaluzi): renk geçişli saten şeritler hafifçe sallanır, üstünde dolaşan bir ışık ----------
  const JALUZI = `#version 300 es
precision highp float;
uniform vec2 uResolution,uMouse;uniform float uSwayTime,uGrainTime,uCount;uniform vec3 uColors[4];uniform vec3 uLightColor;
out vec4 outColor;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 grad(float t){float s=clamp(t,0.0,1.0)*3.0;int seg=min(int(floor(s)),2);return mix(uColors[seg],uColors[seg+1],s-float(seg));}
void main(){
 vec2 frag=gl_FragCoord.xy,uv=frag/uResolution;float count=uCount;float stripe=uv.x*count;
 vec3 base=grad(uv.x);
 float r=0.5;float spot=(1.0-2.0*pow(length(uv-uMouse/uResolution)/r,1.0));
 float slat=floor(stripe),s=stripe-slat;
 float aa=clamp(count*1.25/min(uResolution.x,uResolution.y),0.001,0.12);
 float eb=1.0-smoothstep(0.0,aa,min(s,1.0-s));float ramp=mix(s,0.5,eb);
 float unit=min(uResolution.x,uResolution.y);vec2 tl=uMouse-frag;float near=exp(-dot(tl,tl)/(0.25*unit*unit));
 float tilt=0.35*0.5*sin(uSwayTime*0.9+slat*0.55)*(0.6+0.4*sin(uSwayTime*0.37+slat*0.21));
 float edge=ramp;ramp=pow(clamp(ramp,0.0,1.0),exp(tilt*0.9));
 float crease=0.5*0.38*smoothstep(0.62,1.0,ramp);
 float sheen=0.4*exp(-pow((edge-0.035)/0.07,2.0))*(0.3+0.7*near)*(1.0-eb);
 vec3 lit=spot>0.0?uLightColor*spot:vec3(spot);
 vec3 col=lit+base-vec3(ramp+crease);
 col+=base*0.4*0.4*smoothstep(0.0,1.0,spot)*(0.4+0.6*ramp)+mix(base,uLightColor,0.45)*sheen*0.7;
 vec3 over=max(col-0.8,0.0);col=min(col,vec3(0.8))+0.2*(1.0-exp(-over/0.2));
 float luma=dot(clamp(col,0.0,1.0),vec3(0.2126,0.7152,0.0722));
 col+=(0.5*(hash(frag+uGrainTime)+hash(frag.yx+uGrainTime*1.7))-0.5)*0.15*(0.45+0.55*smoothstep(0.0,0.5,luma));
 outColor=vec4(clamp(col,0.0,1.0),1.0);}`;

  // ---------- Liquid Chrome (sıvı krom): koyu bir havuzda yavaşça dönen krom şeritler, stüdyo ışığını yansıtır ----------
  const KROM = `#version 300 es
precision highp float;
uniform vec2 uResolution;uniform float uUnit,uTime;uniform vec3 uTint;
out vec4 fragColor;
float lamp(vec2 p,vec2 c,vec2 size,float soft){vec2 g=size+soft;vec2 q=(p-c)/g;q*=q;float d=sqrt(sqrt(dot(q,q)));
 float edge=soft/min(g.x,g.y);float sh=(1.0-smoothstep(1.0-edge,1.0+edge,d))*(1.0-0.45*d*d);return sh*size.x*size.y/(g.x*g.y);}
vec3 studio(vec3 r,float blur){vec2 p=r.xy/max(r.z+1.0,0.05);float radius=length(p);float soft=0.008+blur;vec2 dir=p/max(radius,1e-3);
 float key=lamp(p,vec2(-0.25,0.42),vec2(0.3,0.12),soft),side=lamp(p,vec2(0.48,0.12),vec2(0.06,0.3),soft),ground=lamp(p,vec2(-0.1,-0.55),vec2(0.45,0.06),soft);
 float rise=smoothstep(-1.0,1.0,dir.y);float width=0.015+soft*2.0;
 float rim=exp(-abs(radius-1.0)/width)*0.031/width*(0.8+smoothstep(-0.5,0.8,p.y));
 float band=1.0-0.95*smoothstep(1.04-soft,1.12+soft,radius);float wall=smoothstep(1.25,1.55,radius)*(0.6+0.4*rise);
 float streak=smoothstep(0.2,0.8,0.5+0.5*sin(atan(dir.y,dir.x)*3.0+0.6));
 vec3 color=vec3(0.004,0.004,0.005)+0.02*smoothstep(-0.4,0.6,p.y);
 color+=vec3(1.0,0.97,0.94)*key*4.0+vec3(0.9,0.95,1.0)*side*3.0+ground*1.2+vec3(1.0,0.98,0.95)*rim;color*=band;
 return color+vec3(mix(0.45,1.8,streak))*wall;}
vec3 shade(vec2 slope,vec3 v,float blur,vec3 f0){float st=length(slope);slope*=3.0*tanh(st/3.0)/max(st,1e-6);
 vec3 n=normalize(vec3(-slope,1.0));vec3 r=reflect(v,n);float facing=clamp(dot(n,-v),0.0,1.0);
 return studio(r,blur)*(f0+(1.0-f0)*pow(1.0-facing,5.0));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
void main(){
 vec2 frag=gl_FragCoord.xy,uv=(2.0*frag-uResolution)/uUnit,p=uv,rowX=vec2(1,0),rowY=vec2(0,1);
 float amp=0.3;vec2 fr=vec2(3.0);
 for(float i=1.0;i<5.0;i++){float a=amp/i;float soften=exp(0.3-0.3*i);
  float ax=i*fr.x*p.y+uTime;p.x+=a*cos(ax);rowX-=a*sin(ax)*i*fr.x*soften*rowY;
  float ay=i*fr.y*p.x+uTime;p.y+=a*cos(ay);rowY-=a*sin(ay)*i*fr.y*soften*rowX;}
 float phase=uTime-p.x-p.y;vec2 field=-(rowX+rowY);float density=max(length(field),1e-3);vec2 across=field/density;
 float k=5.0/3.0,sn=sin(phase),cs=cos(phase),th=tanh(k*sn),bevel=(1.0-th*th)/tanh(k);
 float fade=smoothstep(3.0,9.0,3.14159*uUnit/density);
 vec2 slope=k*cs*bevel*fade*across;
 vec2 sweep=-k*bevel*(sn+2.0*k*cs*cs*th)*fade*density*2.0/uUnit*across;
 vec2 sx=dFdx(slope),sy=dFdy(slope);vec2 crease=dot(sx,sx)>dot(sy,sy)?sx:sy;if(dot(crease,crease)>dot(sweep,sweep))sweep=crease;
 float bend=length(sweep);float alpha=smoothstep(0.0,0.1,length(slope));
 vec3 f0=mix(vec3(1.0),uTint,smoothstep(0.05,0.6,length(slope)))*0.92;
 vec3 v=normalize(vec3(uv*0.08,-1.0));float blur=0.3*0.35;vec3 light;
 if(bend<0.01)light=shade(slope,v,blur+bend*0.5,f0);
 else{light=vec3(0.0);for(float t=-0.375;t<0.4;t+=0.25)light+=shade(slope+sweep*t,v,blur+bend*0.15,f0);light*=0.25;}
 vec3 color=pow(aces(light*0.5),vec3(1.0/2.2))*0.85;   // React Bits'ten kısık: öne çıkmasın
 fragColor=vec4(clamp(color,0.0,1.0)*alpha,alpha);}`;

  const FS = { silk: SILK, cita: CITA, jaluzi: JALUZI, krom: KROM }[tur];
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return; }
  gl.useProgram(pr); const vao = gl.createVertexArray();
  const U = n => gl.getUniformLocation(pr, n);
  if (tur === 'silk') { gl.uniform3fv(U('uColor'), rgb(R.silk)); gl.uniform3fv(U('uSheenColor'), rgb(R.parilti)); }
  if (tur === 'cita') { gl.uniform3fv(U('uColor'), rgb(R.cita)); gl.uniform3fv(U('uGlint'), rgb(R.citaIsik)); }
  if (tur === 'jaluzi') { gl.uniform3fv(U('uColors'), R.jaluzi.flatMap(rgb)); gl.uniform3fv(U('uLightColor'), rgb(R.isik)); }
  if (tur === 'krom') gl.uniform3fv(U('uTint'), rgb(R.krom));

  let W = 1, H = 1, ratio = 1, t = 0, last = 0, vis = !document.hidden;
  const resize = () => { W = innerWidth; H = innerHeight; ratio = Math.min(devicePixelRatio || 1, 1.25);
    cv.width = Math.round(W * ratio); cv.height = Math.round(H * ratio);
    if (tur === 'cita') {   // çıta ızgarası: 10 × 25 px çıtalar, 3 px ara (React Bits varsayılanı)
      const sw = 10, sH = 25, g = 3, px = sw + g, py = sH + g, cols = Math.ceil((W + g) / px) + 1, rows = Math.ceil((H + g) / py) + 1;
      gl.uniform4f(U('uGrid'), cols, rows, px, py); gl.uniform2f(U('uOrigin'), (W - (cols * px - g)) / 2, (H - (rows * py - g)) / 2);
      gl.uniform2f(U('uSlat'), sw, sH); }
  };
  resize(); addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { vis = !document.hidden; last = 0; });
  const HIZ = { silk: .35, cita: .45, jaluzi: .8, krom: .15 }[tur];   // React Bits'ten biraz yavaş: sakin dursun
  const draw = now => {
    requestAnimationFrame(draw); if (!vis) return;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; if (!reduce) t += dt * HIZ;
    gl.viewport(0, 0, cv.width, cv.height);
    if (tur === 'silk') { gl.uniform2f(U('uView'), cv.width, cv.height); gl.uniform2f(U('uStep'), 1 / W, 1 / H); gl.uniform1f(U('uTime'), t); }
    if (tur === 'cita') { gl.uniform2f(U('uSize'), W, H); gl.uniform1f(U('uDpr'), ratio); gl.uniform1f(U('uTime'), t); }
    if (tur === 'jaluzi') {
      gl.uniform2f(U('uResolution'), cv.width, cv.height); gl.uniform1f(U('uCount'), Math.max(6, Math.min(16, Math.floor(W / 60))));
      gl.uniform1f(U('uSwayTime'), t); gl.uniform1f(U('uGrainTime'), Math.floor(now / 1000 * 24) * 17.13);
      const lx = W * (.5 + .22 * Math.sin(t * .23) + .05 * Math.sin(t * .61 + 1.3)), ly = H * (.5 + .16 * Math.sin(t * .31 + .7) + .04 * Math.sin(t * .83));
      gl.uniform2f(U('uMouse'), lx * ratio, (H - ly) * ratio); }
    if (tur === 'krom') { gl.uniform2f(U('uResolution'), cv.width, cv.height); gl.uniform1f(U('uUnit'), Math.min(cv.width, cv.height)); gl.uniform1f(U('uTime'), t); }
    gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(draw);
})();
