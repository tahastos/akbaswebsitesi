/* Önizleme (1 Aralık 2026): asıl siteyi değiştirmeden bir şeyi yan sekmede denemek için.
   Kullanıcı: "bundan sonra dediklerimin hepsini yan sayfada aç". Adres parametresi yoksa bu dosya hiçbir şey yapmaz.
     ?font=general-sans        bütün sitenin yazısı Fontshare'deki o font (adres adı: küçük harf, tireli)
     ?gfont=Work+Sans          bütün sitenin yazısı Google Fonts'taki o font (adı boşluk yerine +)
     ?logo=tanker              yalnızca logo Fontshare'deki o font  (?glogo=... Google Fonts'tan)
     &w=800                    logonun kalınlığı
   Birlikte kullanılabilir: ?gfont=Work+Sans&w=800 */
(function () {
  const q = new URLSearchParams(location.search);
  const font = q.get('font'), gfont = q.get('gfont'), logo = q.get('logo'), glogo = q.get('glogo'), w = q.get('w');
  if (!font && !gfont && !logo && !glogo && !w) return;
  const fam = slug => slug.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
  const link = href => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); };
  const fs = slug => link('https://api.fontshare.com/v2/css?f[]=' + encodeURIComponent(slug) + '@400,500,600,700,800,900&display=swap');
  const gf = name => link('https://fonts.googleapis.com/css2?family=' + encodeURIComponent(name).replace(/%20/g, '+') + ':wght@400;500;600;700;800;900&display=swap');
  const css = [], names = [];
  const site = font ? fam(font) : gfont, lg = logo ? fam(logo) : glogo;
  if (font) fs(font); if (gfont) gf(gfont); if (logo) fs(logo); if (glogo) gf(glogo);
  if (site) { css.push(':root{--f:"' + site + '",Chillax,system-ui,sans-serif}'); names.push('yazı ' + site); }
  if (lg) { css.push('.brand{font-family:"' + lg + '",Chillax,system-ui,sans-serif!important}'); names.push('logo ' + lg); }
  if (w) { css.push('.brand{font-weight:' + w + '!important;font-synthesis:none}'); names.push('logo kalınlığı ' + w); }
  const s = document.createElement('style'); s.textContent = css.join('\n'); document.head.appendChild(s);
  document.title = 'Önizleme: ' + names.join(', ');
})();
