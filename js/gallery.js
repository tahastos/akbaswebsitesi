/* 3. Projeler Bölümü (#projeler): afiş gibi bir grid. Kaydırmalı gösteri yok; sayfa normal kayar.
   Grid: bordo zemin üstünde her hücrede tek bir render, kendi oranında (kırpılmaz, bölünmez). Satırlar tam genişliği
   doldurur; hücre boyları renderlara göre hesaplanır. Yazı hücreleri sırayla araya girer (oranları data-a, telefonda data-am).
   Renderlar ekrana girince alttan yukarı açılır (perde), solma yok. Tıklanınca büyüyerek açılır (Proje penceresi), Kapat ile kapanır.

   Süreç → Projeler geçişi (ekranın T katı kaydırma, ORYZO'daki büyüyen çerçeveden uyarlandı):
     s 0–.40   Süreç başlığı, Adım şeridi ve ipucu sola kayıp çıkar, Süreç kartı aşağı iner (--out)
     s .05–.40 Montaj ve Teslim'in yerini poster alır: çerçevenin içi yukarıdan aşağı, net bir kenarla değişir
               (Ev → Süreç geçişindeki Ön Görüşme perdesiyle aynı dil). Çerçeve artık bir pencere.
     s .40–1   pencere hızlıca ekranı kaplayana dek açılır; kesik çizgili çerçeve onunla büyüyüp ekranın dışına çıkar.
               İçerik büyümez (kullanıcı "çerçeve içi dolu şekilde ve yavaş büyüyor" demişti), yalnızca pencere açılır.
   Geçiş sırasında poster ekrana sabittir (sticky), sonra normal kayar. Ortasında bırakılırsa yöne göre başa ya da sona oturur. */
(function () {
  const sec = document.getElementById('projeler'), surec = document.getElementById('surec'); if (!sec) return;
  const { clamp } = AKBAS, reduce = AKBAS.prefersReducedMotion();
  const poster = sec.querySelector('.gposter'), grid = sec.querySelector('.ggrid'), tail = sec.querySelector('.gtail'), win = sec.querySelector('.gwin');
  const pstage = surec && surec.querySelector('.pstage'), pcv = pstage && pstage.querySelector('canvas'), ss = surec ? surec.style : null;
  const items = [...grid.children];
  const sm = x => x * x * x * (x * (x * 6 - 15) + 10);   // smootherstep
  const T = .8;                                           // geçiş uzunluğu (ekran katı)

  // ---- grid yerleşimi ----
  // Her hücrede tek bir render, kendi en-boy oranında (kırpılmaz). Hücreler satır satır dizilir; her satırdaki hücreler
  // aynı yükseklikte olur ve satır genişliği tam doldurur (ölçek renderlara göre ayarlanır). Hedef satır yüksekliği büyük:
  // geniş ekranda ekranın ~%30'u kadar, böylece satırda 2–3 render olur. Yazı hücrelerinin de kendi oranı var (data-a).
  // Telefonda yazı hücreleri kendi satırında durur.
  const aspect = el => el.classList.contains('gt')
    ? el.querySelector('img').getAttribute('width') / el.querySelector('img').getAttribute('height')
    : (+(narrowNow && el.dataset.am || el.dataset.a) || 1);
  let laidW = 0, narrowNow = false;
  function layout() {
    const w = poster.clientWidth, narrow = w < 700; narrowNow = narrow;
    const pad = Math.round(clamp(w * .03, 16, 40)), gap = narrow ? 8 : 12, W = w - 2 * pad;
    const H = narrow ? W * .56 : clamp(w * .3, 260, 520);
    const ps = poster.style;
    ps.setProperty('--pad', pad + 'px'); ps.setProperty('--cell', Math.round(narrow ? W * .45 : H * .62) + 'px');
    if (w === laidW) return; laidW = w;
    let y = 0, row = [];
    const place = (list, h) => { let x = 0; list.forEach(el => { const cw = aspect(el) * h;
      Object.assign(el.style, { left: x.toFixed(1) + 'px', top: y.toFixed(1) + 'px', width: cw.toFixed(1) + 'px', height: h.toFixed(1) + 'px' }); x += cw + gap; });
      y += h + gap; };
    const flush = last => { if (!row.length) return; const sumA = row.reduce((s, el) => s + aspect(el), 0);
      let h = (W - (row.length - 1) * gap) / sumA; if (last) h = Math.min(h, H); place(row, h); row = []; };
    items.forEach(el => {
      if (narrow && !el.classList.contains('gt')) { flush(false); row = [el]; flush(false); return; }
      row.push(el);
      const sumA = row.reduce((s, e) => s + aspect(e), 0);
      if (sumA * H + (row.length - 1) * gap >= W) flush(false);
    });
    flush(true);
    grid.style.height = Math.round(y - gap) + 'px';
  }

  // ---- renderlar ekrana girince perde gibi açılır ----
  const tiles = items.filter(el => el.classList.contains('gt'));
  const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' }) : null;

  // ---- geçiş ----
  let vw = 0, vh = 0, yS = 0, yT = 0, last = performance.now(), dirY = 1, lastY = scrollY, state = '';
  const TL = () => T * vh;
  function measure() {
    vw = innerWidth; vh = document.documentElement.clientHeight;
    layout(); tail.style.height = Math.round(TL()) + 'px';
    yT = yS = -sec.getBoundingClientRect().top;
    // ilk ekrandaki renderlar geçişte zaten açık dursun (pencere açılırken içerik hareket etmesin)
    tiles.forEach(t => { if (!t.classList.contains('in') && t.offsetTop < vh) { t.classList.add('in', 'now'); } else if (io && !t.classList.contains('in')) io.observe(t); });
    if (!io) tiles.forEach(t => t.classList.add('in'));
    requestAnimationFrame(() => tiles.forEach(t => t.classList.remove('now')));
  }
  function setState(s) { if (s === state) return; state = s;
    poster.style.visibility = s === 'before' ? 'hidden' : '';
    if (s !== 'open') poster.style.clipPath = s === 'done' ? '' : 'inset(0 0 100% 0)';
  }
  function apply(y) {
    const s = y / TL();
    const out = sm(clamp(s / .4)), wipe = sm(clamp((s - .05) / .35)), g = sm(clamp((s - .4) / .6));
    if (ss) ss.setProperty('--out', out.toFixed(4));
    if (s <= 0) { setState('before'); hideStage(false); win.style.visibility = 'hidden'; return; }
    if (s >= 1) { setState('done'); hideStage(true); win.style.visibility = 'hidden'; return; }
    setState('open');
    // pencere: çerçevenin içi (Süreç sahnesinin tuvali) → bütün ekran
    const r = pcv ? pcv.getBoundingClientRect() : { left: vw * .3, top: vh * .1, right: vw * .7, bottom: vh * .9 };
    const L = r.left * (1 - g), Tp = r.top * (1 - g), R = r.right + (vw - r.right) * g, B = r.bottom + (vh - r.bottom) * g;
    const Bw = Tp + (B - Tp) * wipe;                         // perde: üstten aşağı
    const pr = poster.getBoundingClientRect();
    poster.style.clipPath = 'inset(' + (Tp - pr.top).toFixed(1) + 'px ' + (pr.right - R).toFixed(1) + 'px ' + (pr.bottom - Bw).toFixed(1) + 'px ' + (L - pr.left).toFixed(1) + 'px)';
    // kesik çizgili çerçeve: perde bitince Süreç çerçevesinin yerini alır ve pencereyle büyür
    const showWin = g > 0;
    hideStage(showWin);
    win.style.visibility = showWin ? 'visible' : 'hidden';
    if (showWin) { const p = 9; win.style.transform = 'translate(' + (L - p).toFixed(1) + 'px,' + (Tp - p).toFixed(1) + 'px)';
      win.style.width = (R - L + 2 * p).toFixed(1) + 'px'; win.style.height = (B - Tp + 2 * p).toFixed(1) + 'px'; }
  }
  let stageHidden = false;
  function hideStage(h) { if (h === stageHidden) return; stageHidden = h; AKBAS.covered = h; if (pstage) pstage.style.visibility = h ? 'hidden' : ''; }

  // ---- kaydırma: geçiş kaydırmayı yumuşak bir gecikmeyle izler; ortada bırakılırsa yöne göre oturur ----
  let idleT = 0, softRaf = 0;
  function stopSoft() { if (softRaf) { cancelAnimationFrame(softRaf); softRaf = 0; } }
  function softScroll(dy) { stopSoft(); const y0 = scrollY, dur = clamp(Math.abs(dy) / vh * 1100, 450, 900), t0 = performance.now();
    if (reduce) { scrollTo(0, y0 + dy); return; }
    const step = now => { const p = clamp((now - t0) / dur); scrollTo(0, y0 + dy * sm(p)); softRaf = p < 1 ? requestAnimationFrame(step) : 0; };
    softRaf = requestAnimationFrame(step); }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(ev => addEventListener(ev, stopSoft, { passive: true }));
  function settle() { if (softRaf) return; const s = yT / TL(); if (s <= .02 || s >= .98) return;
    softScroll((dirY >= 0 ? TL() : 0) - yT); }
  addEventListener('scroll', () => {
    const y = scrollY; if (y !== lastY) { dirY = y > lastY ? 1 : -1; lastY = y; }
    yT = -sec.getBoundingClientRect().top; if (reduce) yS = yT;
    clearTimeout(idleT); idleT = setTimeout(settle, 140);
  }, { passive: true });
  addEventListener('resize', () => { measure(); apply(yS); });
  function tick(now) {
    requestAnimationFrame(tick);
    const k = Math.min(4, (now - last) / 16.7); last = now;
    const d = yT - yS; if (d === 0) return;
    // geçişin dışında gecikmeye gerek yok (poster normal kayar)
    if ((yT > TL() && yS > TL()) || (yT < -vh && yS < -vh) || Math.abs(d) < .3) yS = yT; else yS += d * Math.min(1, (AKBAS.lenis ? .6 : .2) * k);
    apply(yS);
  }

  // ---- Proje penceresi: render tıklanınca yerinden büyüyerek açılır; Kapat (ya da Esc) ile yerine küçülerek kapanır ----
  // Pencere açıkken sayfa kaymaz; oklarla ya da ← → tuşlarıyla renderlar arasında gezilir. Solma yok: zemin ve render
  // birlikte büyür (zemin render'ın kutusundan ekrana açılır), düğmeler yukarıdan aşağı açılır.
  const ico = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const lb = document.createElement('div'); lb.className = 'glb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Proje görseli'); lb.setAttribute('data-lenis-prevent', '');
  lb.innerHTML = '<div class="glb-bg"></div><img class="glb-img" alt="">' +
    '<button type="button" class="glb-ui glb-close">Kapat' + ico('M5 5l14 14M19 5 5 19') + '</button>' +
    '<button type="button" class="glb-ui glb-nav glb-prev" aria-label="Önceki">' + ico('M15 5l-7 7 7 7') + '</button>' +
    '<button type="button" class="glb-ui glb-nav glb-next" aria-label="Sonraki">' + ico('M9 5l7 7-7 7') + '</button>' +
    '<div class="glb-ui glb-count" aria-hidden="true"></div>';
  document.body.appendChild(lb);
  const lbBg = lb.querySelector('.glb-bg'), lbImg = lb.querySelector('.glb-img'), lbCount = lb.querySelector('.glb-count'), lbClose = lb.querySelector('.glb-close');
  let cur = -1, anim = 0, lastFocus = null;
  const DUR = reduce ? 0 : 550, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function fitRect(i) {   // render'ın ekrandaki büyük hâli: kenarlarda düğmelere yer bırakır, oranı korur
    const im = tiles[i].querySelector('img'), a = im.getAttribute('width') / im.getAttribute('height');
    const narrow = innerWidth < 700, mx = narrow ? 12 : 88, my = narrow ? 70 : 72;
    const bw = innerWidth - 2 * mx, bh = innerHeight - 2 * my; let w = bw, h = w / a; if (h > bh) { h = bh; w = h * a; }
    return { left: (innerWidth - w) / 2, top: (innerHeight - h) / 2, width: w, height: h };
  }
  function draw(from, to, p) {   // from → to arası (p 0..1); zemin render kutusundan bütün ekrana açılır
    const L = from.left + (to.left - from.left) * p, T = from.top + (to.top - from.top) * p,
      W = from.width + (to.width - from.width) * p, Hh = from.height + (to.height - from.height) * p;
    lbImg.style.transform = 'translate(' + L.toFixed(1) + 'px,' + T.toFixed(1) + 'px) scale(' + (W / to.width).toFixed(4) + ',' + (Hh / to.height).toFixed(4) + ')';
    lbBg.style.clipPath = 'inset(' + (T * (1 - p)).toFixed(1) + 'px ' + ((innerWidth - L - W) * (1 - p)).toFixed(1) + 'px ' + ((innerHeight - T - Hh) * (1 - p)).toFixed(1) + 'px ' + (L * (1 - p)).toFixed(1) + 'px)';
  }
  function run(from, to, back, done) {   // to: büyük hâlin kutusu (img boyutu buna göre); back: kapanış
    cancelAnimationFrame(anim); const t0 = performance.now();
    const step = now => { const p = DUR ? clamp((now - t0) / DUR) : 1, e = ease(p); draw(from, to, back ? 1 - e : e);
      if (p < 1) anim = requestAnimationFrame(step); else { anim = 0; done && done(); } };
    anim = requestAnimationFrame(step);
  }
  function setImg(i) {
    const im = tiles[i].querySelector('img'), r = fitRect(i);
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
    Object.assign(lbImg.style, { width: r.width + 'px', height: r.height + 'px' });
    lbCount.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(tiles.length).padStart(2, '0');
    return r;
  }
  function open(i) {
    if (cur >= 0) return; cur = i; lastFocus = document.activeElement;
    const r = setImg(i), from = tiles[i].getBoundingClientRect();
    tiles[i].style.visibility = 'hidden'; lb.classList.add('on'); draw(from, r, 0);
    run(from, r, false, () => { lb.classList.add('ready'); lbClose.focus({ preventScroll: true }); });
  }
  function close() {
    if (cur < 0 || !lb.classList.contains('on')) return; const i = cur;
    lb.classList.remove('ready');
    const r = fitRect(i), to = tiles[i].getBoundingClientRect();
    run(to, r, true, () => { lb.classList.remove('on'); tiles[i].style.visibility = ''; cur = -1; lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); });
  }
  function go(d) {   // önceki / sonraki: yeni render yandan net bir kenarla açılır
    if (cur < 0 || anim) return; tiles[cur].style.visibility = ''; cur = (cur + d + tiles.length) % tiles.length; tiles[cur].style.visibility = 'hidden';
    const r = setImg(cur); draw(r, r, 1);
    if (reduce) return;
    lbImg.animate([{ clipPath: d > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 450, easing: 'cubic-bezier(.65,0,.35,1)' });
  }
  tiles.forEach((t, i) => { t.setAttribute('aria-label', 'Büyüt: ' + t.querySelector('img').alt); t.addEventListener('click', () => open(i)); });
  lbClose.addEventListener('click', close);
  lb.querySelector('.glb-prev').addEventListener('click', () => go(-1));
  lb.querySelector('.glb-next').addEventListener('click', () => go(1));
  lbBg.addEventListener('click', close);
  // pencere açıkken sayfa kaymasın
  ['wheel', 'touchmove'].forEach(ev => lb.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  addEventListener('keydown', e => {
    if (cur < 0) return;
    if (e.key === 'Escape') { close(); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
    else if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) e.preventDefault();
    else if (e.key === 'Tab') { const f = [...lb.querySelectorAll('button')], k = f.indexOf(document.activeElement);   // odak pencerede kalsın
      f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); e.preventDefault(); }
  }, true);
  addEventListener('resize', () => { if (cur >= 0 && !anim) { const r = setImg(cur); draw(r, r, 1); } });
  measure(); apply(yS); requestAnimationFrame(tick);
})();
