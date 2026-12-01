/* Önizleme (1 Aralık 2026): asıl siteyi değiştirmeden bir şeyi yan sekmede denemek için.
   Kullanıcı: "bundan sonra dediklerimin hepsini yan sayfada aç". Adres parametresi yoksa bu dosya hiçbir şey yapmaz.
     ?font=general-sans        bütün sitenin yazısı Fontshare'deki o font (adres adı: küçük harf, tireli)
     ?gfont=Work+Sans          bütün sitenin yazısı Google Fonts'taki o font (adı boşluk yerine +)
     ?logo=tanker              yalnızca logo Fontshare'deki o font  (?glogo=... Google Fonts'tan)
     &w=800                    logonun kalınlığı
   Birlikte kullanılabilir: ?gfont=Work+Sans&w=800 */
(function () {
  const q = new URLSearchParams(location.search);
  const font = q.get('font'), gfont = q.get('gfont'), logo = q.get('logo'), glogo = q.get('glogo'), w = q.get('w'), palet = q.get('palet');
  const tema = (q.get('tema') || '').split(',').filter(h => /^[0-9a-f]{6}$/i.test(h));
  const parlakArka = ['holo', 'silk', 'cita', 'jaluzi', 'krom'].includes(q.get('arka'));
  if (!font && !gfont && !logo && !glogo && !w && !palet && tema.length !== 4 && !parlakArka) return;
  // Parlak arka planlarda (Holo, Silk, Çıta, Jaluzi, Krom) yazıların okunması için okunurluk zemini (1 Aralık 2026).
  // Kullanıcı: "yazı yazan her yerde yazıların arka planında o olsun ki yazılar okunabilsin, hepsine koy". Kartlarda
  // zaten olan yarı saydam zemin; yazılı bütün alanlara sayfa zemininin (--yesil) saydam hâli, köşe 12px.
  // Logo ve menüye konmaz (kullanıcı: "navbarın arkasına kesinlikle arka plan istemiyorum").
  if (parlakArka) {
    const z = 'color-mix(in srgb,var(--yesil) 80%,transparent)';
    const s = document.createElement('style');
    s.textContent =
      'html .caps p{display:inline-block;padding:10px 14px;border-radius:12px;background:' + z + '}' +
      'html .phead{padding:14px 18px;border-radius:12px;background:' + z + '}' +
      'html .hscroll,html .pscroll{padding:8px 12px;border-radius:22.5px;background:' + z + '}' +
      'html .gbas{margin-top:clamp(56px,6vw,96px);padding:clamp(22px,2.4vw,34px)!important;border-radius:12px;background:' + z + '}' +
      'html .oda{padding:20px 24px 22px;border-radius:12px;background:' + z + '}' +
      'html .ybas>div{padding:clamp(20px,2.2vw,30px);border-radius:12px;background:' + z + '}' +
      'html .sehir article{padding:22px 24px 24px;border-radius:12px;background:' + z + '}' +
      'html .sss{padding:0 24px;border-radius:12px;background:' + z + '}' +
      'html .bant{margin-top:clamp(60px,7vw,110px);padding:14px 0!important;background:' + z + '}' +   // kayan bant: zemin sabit, yazı üstünde akar
      'html .altbilgi{background:' + z + '}' +
      'html .gx.kart,html .bk{background:' + z + '!important}';
    document.head.appendChild(s);
  }
  // ?tema=zemin,kart,vurgu,yazı (4 renk, # olmadan; ör. Colorhunt paleti): sitenin renk rollerini değiştirir.
  // zemin = sayfa zemini, kart = bordonun yerine (kartlar, WhatsApp), vurgu = altının yerine, yazı = kremin yerine.
  // Arka plan ışıklarını particles.js aynı parametreden okur (vurgu, yazı, beyaz).
  // 1 Aralık 2026 (Instagram videosundaki 3 renkli paletler): style.css'in tamamı okunup içindeki bütün palet renkleri
  // (değişkenler ve elle yazılmış saydam tonlar dâhil) yeni renklerle değiştirilerek sayfaya eklenir; böylece her parça
  // yeni paleti alır. Kart rengi zeminle aynıysa (3 renkli palet) yazı kartları yazı renginin hafif saydamlığıyla dolar.
  if (tema.length === 4) {
    const [bg, card, acc, txt] = tema.map(h => '#' + h);
    const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)).join(',');
    const ayni = card.toLowerCase() === bg.toLowerCase();
    const t = document.createElement('style');
    t.textContent = ':root{--bordo:' + card + ';--altin:' + acc + ';--krem:' + txt + ';--yesil:' + bg + '}body{background-color:' + bg + '!important}' +
      '.hcard,.wa{box-shadow:inset 0 0 0 1px ' + acc + '}';
    document.head.appendChild(t);
    document.body.style.backgroundColor = bg;
    fetch('css/style.css').then(r => r.text()).then(css => {
      css = css.replace(/#2a6b5c/gi, card).replace(/#c49a45/gi, acc).replace(/#e8dcc4/gi, txt).replace(/#123f36/gi, bg).replace(/#1a2f29/gi, bg)
        .replace(/rgba\(232,220,196,/g, 'rgba(' + rgb(txt) + ',').replace(/rgba\(196,154,69,/g, 'rgba(' + rgb(acc) + ',')
        .replace(/rgba\(18,63,54,/g, 'rgba(' + rgb(bg) + ',')
        .replace(/rgba\(42,107,92,([.\d]+)\)/g, (m, a) => ayni ? 'rgba(' + rgb(txt) + ',.07)' : 'rgba(' + rgb(card) + ',' + a + ')');
      // açık zeminli palet: Hakkımızda kartındaki render yansıması koyu yazının arkasında açık ve soluk dursun
      const lum = rgb(bg).split(',').reduce((s, v, i) => s + v * [.299, .587, .114][i], 0) / 255;
      if (lum > .55) css += '\n.hakk-ref{filter:blur(16px) saturate(.35) brightness(1.45) contrast(.6)}.pstage:before{background:var(--bordo)}';   // Süreç çerçevesinin içi de açık
      const s2 = document.createElement('style'); s2.textContent = css; document.head.insertBefore(s2, t);
      document.body.style.backgroundColor = bg;
    });
  }
  // ?palet=1: önerilen renk düzeni (gece yeşili zemin %60, krem yazı %30, altın vurgu %10, bordo yalnızca yüzey).
  // Arka plan ışıkları altın/krem/beyaz (particles.js okur); koyu zeminde kaybolan bordo kartlara ince altın kenar.
  if (palet) {
    const p = document.createElement('style');
    p.textContent = '.hcard,.wa{box-shadow:inset 0 0 0 1px var(--altin)}' +
      '.gx.lab{border-top-color:var(--altin)}';
    document.head.appendChild(p);
  }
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
  if (palet) names.push('renk paleti');
  if (tema.length === 4) names.push(q.get('ad') || 'palet ' + tema.join(' '));
  const s = document.createElement('style'); s.textContent = css.join('\n'); document.head.appendChild(s);
  document.title = 'Önizleme: ' + names.join(', ');
})();
