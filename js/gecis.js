/* Perdeli menü geçişi (1 Aralık 2026). Kullanıcı: menüye basınca "hiç animasyon oynatmadan bir anda yumuşak bir geçişle
   gitsin, aradaki animasyonları oynatmasın". Menü bağlantısına, logoya ya da Hakkımızda kartının okuna basınca:
     1. zümrüt bir perde (.perde) ekranı alttan yukarı kapatır (0,45 sn),
     2. sayfa perdenin arkasında hedefe bir anda atlar; sahneler aradaki animasyonu oynatmadan son hâllerine geçer
        (AKBAS.snap: hero.js, process.js ve gallery.js bu süre boyunca yumuşatmayı atlar),
     3. perde yukarı doğru açılır (0,5 sn).
   Solma yok, net kenar (sitenin geçiş dili). Perde logo ve menünün altında kalır (aynı z-index, DOM'da önce).
   Hedefler: Hakkımızda ve logo → sayfanın başı; Neler Yapıyoruz → Süreç'in ilk adımı (process.js AKBAS.stepY);
   Projeler ve İletişim → Projeler'in tam açık hâli (gallery.js AKBAS.projelerY). Belge düzeyinde, yakalama aşamasında
   dinler; böylece bağlantıların kendi (kaydırarak giden) işleyicileri çalışmaz. Bu dosya yoksa onlar devreye girer.
   "Hareketi azalt" ayarında perde yok, doğrudan atlar. */
(function () {
  const perde = document.createElement('div'); perde.className = 'perde'; perde.setAttribute('aria-hidden', 'true');
  document.body.prepend(perde);
  const reduce = AKBAS.prefersReducedMotion();
  const root = document.documentElement;
  const hedef = h => {
    if (h === '#hero') return 0;
    if (h === '#surec') return AKBAS.stepY ? AKBAS.stepY(0) : null;
    if (h === '#projeler' || h === '#iletisim') return AKBAS.projelerY ? AKBAS.projelerY() : null;
    return null;
  };
  const atla = y => { AKBAS.snap = performance.now() + 900;
    if (AKBAS.lenis) AKBAS.lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); };
  let mesgul = false;
  const git = (e, h) => {
    const y = hedef(h); if (y === null) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (mesgul) return;
    if (reduce) { atla(y); return; }
    mesgul = true; root.classList.add('perdeli');
    perde.className = 'perde'; void perde.offsetWidth; perde.className = 'perde kapa';
    setTimeout(() => {
      atla(y);
      setTimeout(() => {   // sahneler yerine oturduktan sonra perde açılır
        perde.className = 'perde ac';
        setTimeout(() => { perde.className = 'perde'; mesgul = false; root.classList.remove('perdeli'); }, 520);
      }, 380);
    }, 470);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('.menu a, .brand, .hakk-go, .altbilgi nav a'); if (!a) return;
    git(e, a.matches('.brand') ? '#hero' : a.getAttribute('href'));
  }, true);   // klavyeyle (Tab + Enter) bağlantıya basmak da bir click olayı üretir
})();
