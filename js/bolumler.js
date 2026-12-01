/* SEO bölümlerinin hareketleri (1 Aralık 2026): Kayan bant, Hizmetler, Bölgeler, Sık sorulan sorular, Alt bilgi.
   React Bits'ten düz JS'e: Split Text (başlıklar), Scroll Velocity (kayan bant). Hepsi fareye bağlı değil, solma yok.
   Dönen rozet (Circular Text) yalnızca CSS. */
(function () {
  const reduce = AKBAS.prefersReducedMotion();

  // ---- Split Text: bölüm başlıkları ([data-split]) ekrana girince harf harf, kesik bir kenarın altından sırayla çıkar.
  // Arama motorları ve ekran okuyucular başlığın düz hâlini okur (aria-label; harfler aria-hidden). ----
  document.querySelectorAll('[data-split]').forEach(h => {
    const text = h.textContent.trim(); let n = 0;
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(/\s+/).map(wd => '<span class="sw" aria-hidden="true">' +
      [...wd].map(c => '<span class="sc" style="transition-delay:' + (n++ * 18) + 'ms">' + c + '</span>').join('') + '</span>').join(' ');
    if (reduce) { h.classList.add('acik'); return; }
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { h.classList.add('acik'); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(h);
  });

  // ---- Sık sorulan sorular: açılan yanıt yukarıdan aşağı net bir kenarla açılır ----
  document.querySelectorAll('.sss details').forEach(d => d.addEventListener('toggle', () => {
    if (!d.open) return; d.classList.remove('aciliyor'); void d.offsetWidth; d.classList.add('aciliyor'); }));

  // ---- Kayan bant (Scroll Velocity): iki satır ters yönde akar; sayfa hızlı kaydırıldıkça hızlanır. Ekranda değilken durur. ----
  const bant = document.querySelector('.bant');
  if (bant) {
    const rows = [...bant.querySelectorAll('.bant-s')];
    rows.forEach(r => { const i = r.firstElementChild; for (let k = 0; k < 3; k++) { const c = i.cloneNode(true); c.setAttribute('aria-hidden', 'true'); r.appendChild(c); } });
    let gorunur = false, x = 0, v = 0, lastY = scrollY, lastT = performance.now();
    new IntersectionObserver(es => { gorunur = es[0].isIntersecting; }).observe(bant);
    const akis = now => {
      requestAnimationFrame(akis); const dt = Math.max(1, Math.min(64, now - lastT)); lastT = now;
      const dy = scrollY - lastY; lastY = scrollY; v += ((dy / dt) * 1000 - v) * .08;   // kaydırma hızı (px/sn), yumuşatılmış
      if (!gorunur || reduce) return;
      x += (60 + Math.min(900, Math.abs(v)) * .5) * dt / 1000;
      rows.forEach(r => { const w = r.firstElementChild.offsetWidth, dir = +r.dataset.yon, off = x % w;
        r.style.transform = 'translateX(' + (dir > 0 ? -off : off - w).toFixed(1) + 'px)'; });
    };
    requestAnimationFrame(akis);
  }

  // ---- Alt bilgi bağlantıları: Hakkımızda / Süreç / Projeler perdeli geçişi kullanır (js/gecis.js);
  // Hizmetler, Bölgeler ve Sık sorulan sorular yumuşakça kayar ----
  document.querySelectorAll('.altbilgi nav a').forEach(a => a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault();
    const y = t.getBoundingClientRect().top + scrollY - 20;
    if (AKBAS.lenis) AKBAS.lenis.scrollTo(y, { duration: 1.2, force: true }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }));
})();
