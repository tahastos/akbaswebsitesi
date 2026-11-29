/* Yumuşak kaydırma: Lenis 1.1.13 (https://lenis.dev, MIT lisanslı), 30 Kasım 2026'da deneme olarak eklendi.
   Fare tekerleğinin kademeli kaydırmasını akıcı bir kaymaya çevirir. Dokunmatik ekranda ve "hareketi azalt" ayarında kapalı.
   Geri almak için: index.html'deki lenis.min.js ve smooth.js satırlarını silmek yeterli; site eskisi gibi çalışır.
   Diğer dosyalar AKBAS.lenis varsa kendi ek yumuşatmalarını hafifletir (iki kat gecikme olmasın).
   Proje penceresi data-lenis-prevent taşır: açıkken tekerlek sayfayı kaydırmaz. */
(function () {
  if (typeof Lenis === 'undefined' || AKBAS.prefersReducedMotion()) return;
  const lenis = new Lenis({ lerp: .1, smoothWheel: true });
  AKBAS.lenis = lenis;
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
})();
