/* 3. Projeler Bölümü (#projeler): düzgün grid (1 Aralık 2026). Kaydırmalı gösteri yok; sayfa normal kayar.
   Başta dönen yazılı cümle ve WhatsApp butonu; sonra her oda için tam genişlikte bir oda şeridi ve altında renderler eşit
   karelerde yan yana (CSS grid). Renderler ekrana girince sırayla aşağıdan yaylanarak gelir ve alttan açılır (solma yok).
   Render tıklanınca büyüyerek açılır (Proje penceresi), Kapat ile kapanır.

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
  const T = .4;                                           // geçiş uzunluğu (ekran katı; 30 Kasım 2026: ,8 → ,4, kullanıcı kısaltmak istedi)

  // ---- grid yerleşimi: düzgün grid (1 Aralık 2026; önceki masonry "karmakarışık" bulundu) ----
  // Sütunları CSS grid kurar (3 / 2 / 1). Burada yalnızca kenar payı ayarlanır ve her oda grubunun son satırı yarım
  // kalmasın diye bazı renderler iki sütun genişliğinde yapılır (.w2): 3 sütunda 1 eksikte ilk render, 2 eksikte ilk ve
  // son render; 2 sütunda tek sayılı grupta ilk render. Telefonda (1 sütun) hiçbiri.
  const groups = []; { let g = null; items.forEach(el => { if (el.classList.contains('gt')) { if (!g) groups.push(g = []); g.push(el); } else g = null; }); }
  let laidW = 0, lastCols = 0;
  function layout() {
    const w = poster.clientWidth;
    poster.style.setProperty('--pad', Math.round(clamp(w * .03, 16, 40)) + 'px');
    if (w === laidW) return; laidW = w;
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length; if (cols === lastCols) return; lastCols = cols;
    items.forEach(el => el.classList.remove('w2'));
    if (cols > 1) groups.forEach(g => { const r = g.length % cols; if (!r) return;
      g[0].classList.add('w2'); if (cols - r === 2) g[g.length - 1].classList.add('w2'); });
  }

  // ---- dönen yazı (Projeler başı; React Bits "Rotating Text", slide + highlight ayarından, 1 Aralık 2026) ----
  // "Sıradaki proje sizin [salonunuz] olsun.": kelime altın bir blok içinde değişir; harfler sondan başa doğru yukarı
  // çıkar, yenileri alttan gelir (solma yok); blok yeni kelimenin genişliğine kayarak uyar. Yeni kelime eskisi tam
  // çıkmadan başlar (blok boş kalmasın). Ekranda değilken durur; "hareketi azalt" ayarında kelimeler hareketsiz değişir.
  // Arama motorları ve ekran okuyucular .rot-sr içindeki düz kelimeyi okur.
  const rot = sec.querySelector('.rot');
  if (rot) {
    const words = ['eviniz', 'salonunuz', 'mutfağınız', 'yatak odanız', 'antreniz'];
    const wrap = rot.querySelector('.rot-w'), sr = sec.querySelector('.rot-sr'), ST = 25, MOVE = 420;
    const build = (word, enter) => { wrap.innerHTML = ''; [...word].forEach((ch, i) => {
      const s = document.createElement('i'); s.textContent = ch === ' ' ? ' ' : ch;
      if (enter) { s.style.transform = 'translateY(110%)'; s.style.transitionDelay = (i * ST) + 'ms'; }
      wrap.appendChild(s); }); };
    const fit = () => { rot.style.width = wrap.scrollWidth + 'px'; };
    let n = 0, seen = false;
    build(words[0]); requestAnimationFrame(fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(rot);
    setInterval(() => {
      if (!seen || document.hidden) return;
      n = (n + 1) % words.length; const word = words[n]; sr.textContent = word;
      if (reduce) { build(word); fit(); return; }
      const old = [...wrap.children], L = old.length;
      old.forEach((s, i) => { s.style.transitionDelay = ((L - 1 - i) * ST) + 'ms'; s.style.transform = 'translateY(-110%)'; });
      setTimeout(() => {
        build(word, true); fit();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const nw = [...wrap.children], M = nw.length;
          nw.forEach((s, i) => { s.style.transitionDelay = ((M - 1 - i) * ST) + 'ms'; s.style.transform = ''; });
        }));
      }, Math.round((MOVE + L * ST) * .6));
    }, 2600);
  }

  // ---- giriş hareketi: ekrana giren parçalar sırayla (50 ms arayla) aşağıdan yaylanarak yerine oturur ve
  // alttan yukarı açılır (solma ya da bulanıklık yok, sitenin kuralı) ----
  const tiles = items.filter(el => el.classList.contains('gt'));
  const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).map(e => e.target)
      .sort((a, b) => a.offsetTop - b.offsetTop || a.offsetLeft - b.offsetLeft)
      .forEach((el, rank) => { el.style.setProperty('--d', (rank * .05).toFixed(2) + 's'); el.classList.remove('wait'); io.unobserve(el); });
  }, { rootMargin: '0px 0px -6% 0px' }) : null;

  // ---- geçiş ----
  let vw = 0, vh = 0, yS = 0, yT = 0, last = performance.now(), dirY = 1, lastY = scrollY, state = '';
  let revealed = false;
  const TL = () => T * vh;
  function measure() {
    vw = innerWidth; vh = document.documentElement.clientHeight;
    layout(); tail.style.height = Math.round(TL()) + 'px';
    yT = yS = -sec.getBoundingClientRect().top;
    // ilk ekrandakiler geçişte zaten yerinde dursun (pencere açılırken içerik hareket etmesin); diğerleri ekrana girince gelir
    if (!revealed) { revealed = true; if (io) items.forEach(el => { if (el.offsetTop < vh * .9) return; el.classList.add('wait'); io.observe(el); }); }
  }
  function setState(s) { if (s === state) return; state = s; poster.classList.toggle('done', s === 'done');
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
    // Montaj ve Teslim perdenin altında kalan kısmında görünür, üstü silinir (afişin zemini saydamsa da, deneme sayfası,
    // sahne afişin arkasından görünmesin)
    const showWin = g > 0, wiping = wipe > 0 && !showWin;
    hideStage(showWin);
    if (pstage) { const sr = pstage.getBoundingClientRect(); pstage.style.clipPath = wiping ? 'inset(' + Math.max(0, Bw - sr.top).toFixed(1) + 'px 0 0 0)' : ''; }
    // kesik çizgili çerçeve: perde başlayınca Süreç çerçevesinin yerini alır ve pencereyle büyür
    win.style.visibility = showWin || wiping ? 'visible' : 'hidden';
    if (showWin || wiping) { const p = 9; win.style.transform = 'translate(' + (L - p).toFixed(1) + 'px,' + (Tp - p).toFixed(1) + 'px)';
      win.style.width = (R - L + 2 * p).toFixed(1) + 'px'; win.style.height = (B - Tp + 2 * p).toFixed(1) + 'px'; }
  }
  let stageHidden = false;
  function hideStage(h) { if (pstage && !h) pstage.style.clipPath = ''; if (h === stageHidden) return; stageHidden = h; AKBAS.covered = h; if (pstage) pstage.style.visibility = h ? 'hidden' : ''; }

  // ---- kaydırma: geçiş kaydırmayı yumuşak bir gecikmeyle izler; ortada bırakılırsa yöne göre oturur ----
  let idleT = 0, softRaf = 0;
  function stopSoft() { if (softRaf) { cancelAnimationFrame(softRaf); softRaf = 0; } }
  function softScroll(dy) { stopSoft(); const y0 = scrollY, dur = clamp(Math.abs(dy) / vh * 1100, 450, 900), t0 = performance.now();
    if (reduce) { scrollTo(0, y0 + dy); return; }
    const step = now => { const p = clamp((now - t0) / dur); scrollTo(0, y0 + dy * sm(p)); softRaf = p < 1 ? requestAnimationFrame(step) : 0; };
    softRaf = requestAnimationFrame(step); }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(ev => addEventListener(ev, stopSoft, { passive: true }));
  // geçişin ortasında kendiliğinden oturma yok (kullanıcı otomatik kaydırma istemiyor); settle() yalnızca bilgi için duruyor
  function settle() { return; const s = yT / TL(); if (s <= .02 || s >= .98) return;
    softScroll((dirY >= 0 ? TL() : 0) - yT); }
  addEventListener('scroll', () => {
    const y = scrollY; if (y !== lastY) { dirY = y > lastY ? 1 : -1; lastY = y; }
    yT = -sec.getBoundingClientRect().top; if (reduce) yS = yT;
    clearTimeout(idleT); idleT = setTimeout(settle, 140);
  }, { passive: true });
  addEventListener('resize', () => { measure(); apply(yS); });
  // menü bağlantıları: "Projeler" geçişin sonuna (afiş tam açık), "#hero" sayfanın başına yumuşakça gider
  // (tarayıcının kendi atlaması geçişin başında, afiş görünmezken dururdu)
  const glide = y => { if (AKBAS.lenis) AKBAS.lenis.scrollTo(y, { duration: 1.4, force: true }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); };
  document.querySelectorAll('a[href="#projeler"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); glide(sec.getBoundingClientRect().top + scrollY + TL() + 2); }));
  document.querySelectorAll('a[href="#hero"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); glide(0); }));
  // "#iletisim": İletişim bölümü henüz yok; şimdilik Projeler başındaki dönen yazılı cümle ve WhatsApp butonu
  // ekranın ortasına gelecek şekilde kayar. İletişim bölümü eklenince oraya yönlendir.
  AKBAS.projelerY = () => sec.getBoundingClientRect().top + scrollY + TL() + 2;   // pencere tam açık (perdeli menü gidişi kullanır)
  const cta = sec.querySelector('.gbas');
  document.querySelectorAll('a[href="#iletisim"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); if (!cta) return;
    const r = cta.getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight;
    const open = sec.getBoundingClientRect().top + scrollY + TL() + 2;   // pencere tam açılmadan durmasın
    glide(Math.min(max, Math.max(open, r.top + scrollY - (innerHeight - r.height) / 2)));
  }));
  function tick(now) {
    requestAnimationFrame(tick);
    const k = Math.min(4, (now - last) / 16.7); last = now;
    const d = yT - yS; if (d === 0) return;
    // geçişin dışında gecikmeye gerek yok (poster normal kayar)
    if ((yT > TL() && yS > TL()) || (yT < -vh && yS < -vh) || Math.abs(d) < .3 || (AKBAS.snap && now < AKBAS.snap)) yS = yT; else yS += d * Math.min(1, (AKBAS.lenis ? .6 : .2) * k);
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
  // yazı kartlarının yüksekliği yazı tipine bağlı: font yüklenince grid bir kez yeniden dizilir
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { laidW = 0; layout(); });
})();
