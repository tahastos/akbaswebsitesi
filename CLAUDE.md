# Akbaş Design web sitesi: Claude için proje notları

Bu dosya projeyle birlikte her bilgisayara gider. Masaüstü bilgisayarda yapılan ilk çalışma oturumunun (17 Kasım 2026) özeti ve çalışma kuralları burada.

## Kullanıcı ve çalışma şekli

- Kullanıcı Akbaş Design adlı iç mimarlık ve dekorasyon şirketinin sahibi (İstanbul ve Bursa). **Türkçe konuşur; yanıtlar Türkçe olmalı.**
- Yazılımcı değil. Teknik adımları sade anlat, komutları kendin çalıştır.
- **İki bilgisayarda çalışıyor:** bir masaüstü ve bir laptop. Senkronizasyon GitHub üzerinden:
  - Depo: https://github.com/tahastos/akbaswebsitesi (herkese açık, dal `main`).
  - **Oturumun başında, dosyalara dokunmadan önce `git pull`.**
  - İş bitince değişiklikleri commit edip push etmeyi **teklif et**; kullanıcı onaylamadan push etme. Kullanıcı "kaydet ve gönder" ya da "GitHub'dan son hâli çek" dediğinde bunu yap.
  - Kullanıcı GitHub Desktop kullanmıyor; pull ve push işlerini Claude yapıyor. Her bilgisayarda ilk push'ta Git Credential Manager tarayıcıdan GitHub girişi ister, girişi kullanıcı yapar. Masaüstünde ilk push "Invalid username or token" hatası verdi. Sebep, kayıtlı eski ve geçersiz bir girişti; `git credential reject` ile silinince yeni giriş penceresi açıldı ve push başarılı oldu.
- Site internette yayında değil; GitHub Pages ya da Netlify kurulmadı. **Telefondan deneme (30 Kasım 2026):** `.claude/serve-lan.ps1` ev ağına açık küçük bir sunucu (port 5501, yönetici izni gerekmez). Telefon aynı modeme bağlıyken `http://<bilgisayarın ağ adresi>:5501` (masaüstünde 192.168.1.101; adres modem tarafından değişebilir, `Get-NetIPAddress` ile bak). Yalnızca index.html, css/, js/, img/ verilir; projeler/ (müşteri adları), .git, .claude 404 döner. İlk açılışta Windows Güvenlik Duvarı izni gerekir; onayı kullanıcı verir (masaüstünde ağ "Ortak" profilinde).
- Masaüstünde Node ve Python yok (laptopta da olmadığını varsay). Derleme aracı, npm ya da Prettier kullanılmıyor.

## Projenin amacı

Şirketin web sitesi. Ana sayfanın iki bölümü var:

1. **Giriş (hero):** Kaydırdıkça döşenen 3B bir daire modeli. Kamera bütün evi gösteriyor; fareyle etkileşim yok.
2. **"Fikirden teslime altı adım" (`#surec`):** Kaydırdıkça ilerleyen, ORYZO tarzı bir carousel içinde ikinci bir 3B sahne. Altı hizmet adımı: Ön Görüşme, Keşif ve Röleve, 3D Tasarım, Proje Onayı, İmalat, Montaj ve Teslim.

Sonraki planlar: ev modelini ve hizmet bölümünü geliştirmeye devam etmek, ardından siteye yeni bölümler eklemek (henüz konuşulmadı; muhtemelen menü, iletişim, portfolyo ve footer).

## Sitenin parça adları (ortak dil)

Kullanıcı siteyi anlatırken bu adları kullanır; sen de yanıtlarında aynı adları kullan. **Siteye yeni bir parça eklendiğinde ona hemen bir ad ver, buraya ekle ve kullanıcıya söyle.** Ad değişirse burayı güncelle.

**1. Ev Bölümü** (`#hero`, `js/hero.js`): sayfanın en başı, kaydırdıkça döşenen 3B daire.
- **Logo:** sol üstteki "AKBAŞ DESİGN" yazısı ve üstündeki küçük satır (`.brand`). 1 Aralık 2026'dan beri Ev Bölümü'nün dışında, `<body>`'nin doğrudan çocuğu ve ekrana sabit: **hiçbir zaman kaybolmaz** (kullanıcı istedi). Dev hâli yalnızca sayfanın en başında (`html[data-bas]`, hero.js `calc()` yazar), sonra küçük. **Tıklayınca (ya da Enter) sayfanın en başına yumuşakça döner** (hero.js). Menüyle birlikte arkasında zemin yok; açık renderların üstünde okunsun diye harflerin çevresinde zümrüt zemin renginden yumuşak bir hale var (`text-shadow`, aynı rengin saydamlığı; kullanıcı "navbarın arkasına kesinlikle arka plan istemiyorum" dedi). Denenip bırakılan: Projeler'de üste çıkan karelerin menünün altına girmeden kaybolması ("kötü durdu").
- **Menü** (`.menu`, 1 Aralık 2026): HAKKIMIZDA · NELER YAPIYORUZ · PROJELER · İLETİŞİM (kullanıcı "ben sadece şunu istiyorum" dedi; açılır menü yok). `<body>`'nin doğrudan çocuğu, ekrana sabit (`position:fixed`, z-index 6); sayfanın her yerinde sağ üstte görünür (eskiden Ev Bölümü'nün içindeydi, Projeler'de kayboluyordu). Yazı 20px (kullanıcı iki kez "çok küçük" dedi); telefonda altta tek satır, 12px. Ev 1'de dev logo menüyle çakışmasın diye masaüstünde 72px'ten başlar, kaydırınca yerine kayar.
  - Hakkımızda → sayfanın başı (Hakkımızda kartı orada; ayrı bir bölüm henüz yok); Neler Yapıyoruz → Süreç'in ilk adımı (process.js `goTo(0)`); Projeler → Projeler bölümünün tam açılmış hâli (gallery.js, geçişin sonuna yumuşak kaydırma); İletişim → Projeler başındaki dönen yazı ve WhatsApp butonu (`#iletisim`, gallery.js; İletişim bölümü henüz yok). **Menü siteden asla çıkmaz, yeni sekme açmaz; her bağlantı sayfa içinde kaydırır** (kullanıcı istedi). Bölümler eklenince bağlantıları onlara yönlendir.
  - **Perdeli menü geçişi** (`js/gecis.js`, `.perde`, 1 Aralık 2026; kullanıcı: "hiç animasyon oynatmadan bir anda yumuşak bir geçişle gitsin, aradaki animasyonları oynatmasın"; önce yan sekmede denendi): menü bağlantısı, logo ya da Hakkımızda kartının oku tıklanınca zümrüt perde ekranı alttan yukarı kapatır (0,45 sn), sayfa arkada hedefe bir anda atlar, perde yukarı doğru açılır (0,5 sn). Sahneler aradaki animasyonu oynatmaz: `AKBAS.snap` süresince hero.js, process.js ve gallery.js yumuşatmayı atlayıp doğrudan son hâle geçer. Hedefler `AKBAS.stepY` (process.js) ve `AKBAS.projelerY` (gallery.js) ile hesaplanır. Logo ve menü perdenin üstünde kalır. gecis.js belge düzeyinde, yakalama aşamasında dinlediği için bağlantıların eski (kaydırarak giden) işleyicileri çalışmaz; dosya kaldırılırsa onlar devreye girer. Süreç içindeki Adım şeridi ve normal kaydırma etkilenmez. Değiştirilebilecekler (kullanıcıya önerildi): hız, yön, perdenin üstünde bölüm adı.
- **Ev kartı:** sol alttaki yarı saydam kart, "Ev 01 / 04" sayacı içinde (`.hcard`).
- **Kaydırma ipucu:** alt ortadaki "Kaydırarak devam edin" (`.hscroll`).
- **Ev modeli:** 3B daire (`canvas#c`).
- **Ev yazıları:** alttaki değişen büyük cümleler (`.caps`).
- **Ev noktaları:** sağdaki 4 nokta (`.dots`).
- **Fare etkileşimi yok (30 Kasım 2026):** Kullanıcı "sitede mouse ile etkileşim halinde hiçbir şey olmasın" dedi. Ev sürüklenerek çevrilmez, fareye göre dönmez; "Evi çevirmek için sürükleyin" ipucu (`.hhint`) silindi. Menüde üzerine gelince değişen bir şey yok; arka planda fare izi yok. **İstisna: Projeler renderlarında hover kalsın** (kullanıcı: "hoverden bahsetmiyordum, portfolyo kısmında hover olsun"). Tıklamalar (bağlantılar, butonlar, Proje penceresi) çalışır. Tekrar fare efekti önerme.
- **Ev adımları** (kaydırma sırası, `KF` dizisi, 25 Kasım 2026'dan beri 4 adım): Ev 1 Boş ev, Ev 2 Plan (oda adları), Ev 3 Bütün odalar birlikte döşeniyor, Ev 4 Bitmiş ev (akşam ışığı). Eskiden 7 adımdı ve kamera odaları tek tek geziyordu; kullanıcı "çok uzun, tek bir anda birden fazla odayı oluştur" dedi.
- **Odalar:** Yatak odası, Çalışma odası, Salon, Balkon, Banyo, Mutfak, Antre (koridor) ve Hol (salon kapısının önü).
- **Tasarlayalım butonu:** Ev 4'teki "Evinizi birlikte tasarlayalım" butonu (`.cta`).
- **Hakkımızda kartı** (`.hakk`, `#hakkimizda`, 1 Aralık 2026; React Bits "Reflective Card" satin ayarından): ev modelinin solunda dikey kart. İçinde bulanık, yavaşça kayan bir render (p20) yansır, üstünden ara ara ışık geçer; fareyle eğilme yok. Yazı: "Akbaş Design / İç mimarlık ve dekorasyon stüdyosu", kısa tanıtım, "Yüz yüze · Türkiye geneli online", köşede Süreç'e giden ok. **Ev Bölümü boyunca (Ev 1–4) açık kalır** (kullanıcı: "sahne bitene kadar kaybolmasın"); Süreç geçişi başlayınca aşağı doğru kapanır (hero.js, `.kapali`). Açıkken ev modeli kartın sağına sığar (`AKBAS.leftPad`, `placeCamera`), kapanınca yumuşakça yerine kayar. Telefonda gizli.

**2. Süreç Bölümü** (`#surec`, `js/process.js`): oryzo.ai'deki "So portable, it's wearable" carousel'inden uyarlandı (24 Kasım 2026).
- **Tek sahne (Ev → Süreç geçişi):** Kullanıcı sitenin ORYZO gibi tek sahne hissi vermesini istedi; bölümler arasında normal sayfa kayması görünmemeli.
  - `#hero` 670svh (390svh Ev adımları + 280); hero.js `tot`'u buna göre hesaplar (`stage.offsetHeight * 2.8` = 240svh bindirme + 40svh bekleme).
  - Son Ev adımı (Ev 4) tamamlandıktan sonra, Süreç geçişi başlamadan önce 40svh (~3 fare kaydırması) bekleme payı var. Geçmişi (25 Kasım 2026): bekleme yokken tek kaydırmada iniliyordu; 40 → 25svh denendi; en son kullanıcı "hemen geçişe giriyor, 1 kaydırma uzatalım" dedi ve 40svh'ye çıkarıldı. Değiştirmek için CSS'teki 670'i ve hero.js'teki 2,8'i birlikte değiştir (her 10svh = 0,1).
  - Genel bakış kadrajları aynı gün ~%15 genişletildi. Geniş ekranda model hafifçe aşağıda duruyor (`setViewOffset` −0,04); eskiden üst köşe dev logonun altında kalıyordu.
  - `#surec` 765svh (adım başına ~1 ekran; son adımdan sonra 0,45 ekranlık `TAIL` Projeler girişi için), `margin-top:-240svh` ve `z-index:3` ile evin üstüne biner.
  - İlk 140svh geçiştir (`applyK`, k 0→1; `TR` = ekranın 1,4 katı, hero.js `transK` de 1,4 kullanır). 1,1 / 1,6 / 2,4 denendi; en son kullanıcı "hızlı ama yumuşak" istedi (25 Kasım 2026). Değiştirmek için hepsini birlikte değiştir: process.js `TR`, hero.js `transK` çarpanı, `#surec` yüksekliği ve margin'i, `#hero` yüksekliği ve hero.js `tot` çarpanı.
  - 25 Kasım 2026'dan beri çerçeve **evin planından doğuyor** (kullanıcının fikri). Son hâli ORYZO'daki gibi: içi boş, kesik çizgili, saydamlık efekti yok.
    - k 0–.38: hero.js evi yumuşakça döndürüp tam tepeye çıkarır (yaw 90, pitch 89,6; smootherstep). k .2–.4 arasında lens daralır ve kamera uzaklaşır (dolly zoom, `FOV` 28 → `FOV_TOP` 8); böylece tepeden görüntü düz bir plan çizimi gibi olur. Kullanıcı sırayı böyle istedi: "önce yumuşakça dönsün, yukarıdan dikdörtgen olsun, sonra kaysın". Plan, uzun kenarı dikey olarak ekranın ortasında büyük görünür; Ev yazısı, Ev kartı ve noktalar çekilir (`--hk`).
    - k .10–.38: ev dönerken Ev Bölümü'nün zemini yeşilden kreme akar; logo ve menü kremden bordoya döner (`--gk`, hero `.stage` üstünde, process.js yazar). Bu, renk kuralının bilinçli bir istisnası: ara tonlar yalnızca geçiş sırasında görünür.
    - k = .42 (`KC`): planın genişliğinde, 3:4 oranında bordo kesik çizgili çerçeve belirir (`--k`; tek ölçek `--fsx`=`--fsy`, sahne gerilmesin diye). Zemin zaten krem olduğu için ekran aydınlanmaz.
    - k .42–.54 (`KW`): **Ön Görüşme sahnesi evin yerini yukarıdan aşağı, net bir kenarla alır** (canvas ve `.pstage:before` üzerinde `clip-path`, `--wp`). Çerçevenin içi hiçbir an boş kalmaz (kullanıcı boş anı istemedi). Bu sürede sahne çerçevenin büyüklüğüne göre daha yüksek çözünürlükte çizilir (`sharp`, en fazla 3 kat). Perde bitince krem Süreç zemini (`--bgk`) açılır ve evin tuvali gizlenir.
    - k .54–.92: çerçeve, içinde net Ön Görüşme ile küçülür ve asıl yerine kayar (smootherstep).
    - k .78–1: başlık aşağıdan kayarak açılır, Süreç kartı alttan yükselir, kaydırma ipucu açılır (`--ui` ile `clip-path` ve `translate`); Adım şeridi kenarlardan kayarak gelir (`uiK`, `placeStrip`; şerit k ≥ .6'da görünür olur). Hiçbiri solarak ya da bir anda gelmez; kullanıcı "sitede her şey denge ve ahenk içinde olmalı" dedi.
    - Denenip bırakılanlar (tekrar önerme): çerçeve dışının bordoya kararması, bulanık Ön Görüşme'yle inmesi, krem dolgulu kartla inmesi, kalın bordo çerçeve kenarı, yeşilden kreme bir anda kesme ("ekran birden yeşilden beyaza döndü, kötü göründü").
    - Akıcılık: process.js geçiş değerini kaydırmaya doğrudan bağlamaz. `kS`, her karede `kTarget`'ı (gerçek kaydırma) yumuşakça izler; böylece fare tekerleğinin adımları zıplama yapmaz. `kS` `AKBAS.kT` olarak yayınlanır ve hero.js kamerayı buna göre kurar. Perde evi sildikten sonra (k ≥ .54) evin tuvali gizlenir ve hiç çizilmez. Çerçeve ölçüleri yalnızca ekran boyutu değişince okunur. Ölçüm (masaüstü): en uzun kare 11 ms, takılan kare yok.
    - Bağlantı: process.js her adımda çerçevenin dış dikdörtgenini `AKBAS.frame` olarak yayınlar (`cx, cy, w, h`, ekran pikseli). hero.js `fitTop()` evin üstten görünen hattını (taban köşeleri, duvar tepeleri) ekrana izdüşürüp kamerayı planı tam bu dikdörtgene oturtacak şekilde ayarlar ve hattın oranını `AKBAS.planAspect` olarak geri yayınlar.
  - **Ev → Süreç ve Süreç → Projeler geçişlerinde otomatik kaydırma yok** (30 Kasım 2026): ortasında bırakılırsa sayfa olduğu yerde kalır. Eskiden yöne göre ilk adıma ya da Ev 4'e oturuyordu (process.js `softScroll`); kullanıcı "ben kaydırmadan kayıyor" diye önce telefonda, sonra her yerde kapattırdı. `softScroll` yalnızca tıklamayla gidişlerde (menüdeki Süreç, Adım şeridi) kullanılır.
  - Menüdeki "Süreç" bağlantısı geçişi atlayıp ilk adıma gider.
- Geçişten sonra sayfa kaydırıldıkça adımlar ilerler, sürükleme yok.
- **Adımlar: bir hamle = bir adım (30 Kasım 2026, son hâl).** Kullanıcı: "kaydırdığım anda diğer adıma geçsin, soft bir şekilde snaplesin, yarıda kalmasın; telefonda 2'şer atlamasın". Adım bölgesinde (geçiş bitti, son adımdan önce) tekerlek ve parmak sayfayı doğrudan kaydırmaz; her hamle bir sonraki ya da önceki adıma 0,75 sn'lik yumuşak kaydırma başlatır (process.js `goStep`, `STEP_MS`). Hamlenin devamı (touchpad ataleti, parmağın sürmesi) yok sayılır; yeni adım için 160 ms tekerlek sessizliği ya da parmağı kaldırmak gerekir. İlk adımdan yukarı, son adımdan aşağı hamlede sayfa normal kayar. Bölgeye ataletle girilirse kenar adımda durur; hamleden hemen sonra en fazla bir adım geçilir; yarıda kalırsa (kaydırma çubuğu, klavye) 0,18 sn sonra gidilen yöndeki adıma oturur. Geçmiş: önce kaydırma durunca yakalama vardı, sonra kullanıcı "ben kaydırmadan kayıyor" deyince tamamen kapatıldı, en son bu hâli istendi. Lenis'in tekerlek olayı bu bölgede `stopImmediatePropagation` ile alınmaz. `#surec` 765svh, mıknatıs `HOLD=.08`.
- **Süreç başlığı:** sol üstte "FİKİRDEN TESLİME," (soluk, büyük harf) ve altında "altı adımda." (`.phead`).
- **Süreç çerçevesi / Süreç sahnesi:** ortadaki çerçeve: yalnızca bordo kesik çizgi (kalın bordo kenar yok, kullanıcı istemedi), çizgiyle görsel arasında ince boşluk; içinde bej stüdyo zemini üstünde 3B sahne (`.pstage`, `.pstage canvas`).
- **Süreç kartı:** çerçevenin altındaki koyu bilgi şeridi. Solda ikon, numara ve adım adı; sağda açıklama (`.pinfo`).
- **Adım şeridi:** yanlarda akan küçük resimler (`.pstrip .pthumb`). Geçilenler solda, sıradakiler sağda; tıklayınca o adıma kaydırır. Resimler 3B sahneden bir kez çizilip webp olarak üretiliyor.
- **Süreç kaydırma ipucu:** alt ortadaki "Kaydırarak devam edin" (`.pscroll`).
- `.ptrack` listesi gizli; yalnızca adım adları ve açıklamaları için veri kaynağı.
- **Süreç adımları:** Süreç 1 Ön Görüşme, Süreç 2 Keşif ve Röleve, Süreç 3 3D Tasarım, Süreç 4 Proje Onayı, Süreç 5 İmalat, Süreç 6 Montaj ve Teslim.

**3. Projeler Bölümü** (`#projeler`, `js/gallery.js`, 29 Kasım 2026): şirketin bitmiş işlerinin görselleri, **afiş gibi bir grid** (kullanıcının gösterdiği "Mamíferos del Pasado" afişinden). **Proje adı yazılmaz** (kullanıcı: "proje isimlerini yazma"); yalnızca sayfayla ilgili kısa yazılar var.
- **Proje afişi:** zümrüt zemin üstünde **düzgün grid** (`.gposter`, `.ggrid`, CSS grid; 1 Aralık 2026). Kullanıcı önceki masonry'yi "karmakarışık" buldu: "düzgün bir grid yap, her şey yan yana dursun ama aralarda yazılar yazsın". Önce yan sekmede denendi, beğenildi. Sayfa normal kayar; kaydırmalı gösteri yok (kullanıcı istemedi).
  - Sıra: **Projeler başı** → her oda için **oda şeridi** + altında renderler → (Salon'dan sonra) "Neden Akbaş Design?" → ... → sonda "Nerede çalışıyoruz?".
  - **Render kareleri** (`.gt`, `<button>`, köşe 12px): eşit boyda, 4:3, kırpılmış (`object-fit:cover`; tam hâli Proje penceresinde). Masaüstünde 3, ≤1000 px'de 2, telefonda 1 sütun. Üstüne gelince render %7 yakınlaşır (kullanıcı istedi). Bir oda grubunun son satırı yarım kalmasın diye gallery.js `layout()` gerekirse bir ya da iki render'ı iki sütun genişliğinde yapar (`.w2`; 3 sütunda Salon'un 4 renderi: geniş+tek / tek+geniş, Mutfak'ın 14'ünden ilki geniş). Yeni render eklenince bu kendiliğinden ayarlanır.
  - **Projeler başı** (`.gbas`, `#iletisim`): küçük altın başlık "TASARLADIK, ÜRETTİK, TESLİM ETTİK." (bölümün `h2`'si), altında büyük **dönen yazı** "Sıradaki proje sizin [eviniz / salonunuz / mutfağınız / yatak odanız / antreniz] olsun." ve sağda altın WhatsApp butonu. Eskiden afişin sonundaki Afiş butonuydu; kullanıcı "dönen yazıyı başa koy" dedi. Menüdeki İletişim buraya gelir (pencere tam açılmış hâlde).
  - **Dönen yazı** (`.rot`, React Bits "Rotating Text", slide + highlight; 1 Aralık 2026, gallery.js): kelime 2,6 sn'de bir altın blok içinde değişir; harfler sondan başa doğru kesik bir kenardan yukarı çıkar, yenileri alttan gelir (solma yok), blok yeni kelimenin genişliğine kayar. Yeni kelime eskisi tam çıkmadan başlar (blok boş kalmasın). Ekranda değilken durur. Arama motorları `.rot-sr`'deki düz kelimeyi okur. React Bits'teki diğer yazı animasyonları da incelendi; uygun bulunanlar: Split Text, Fold Text, Stroke Text (logo açılışı), Scroll Velocity (kayan bant), Circular Text (rozet), Count Up (gerçek rakamlar gelince). Fareye tepki verenler, solarak/bulanıklaşarak gelenler ve renk geçişliler sitenin kurallarına aykırı.
  - **Oda şeridi** (`.oda`): tam genişlik, üstünde altın kesik çizgi; solda altın numara + büyük harfli oda adı (01 Antre, 02 Salon, 03 Mutfak ve yemek, 04 Kahve köşesi, 05 Yatak ve giyinme), sağda o odada ne yaptığımız (altın başlık + paragraf; başlıklar 1 Aralık 2026'dan beri aranan kelimeler, aşağıdaki SEO bölümleri notuna bak). Telefonda alt alta.
  - **Yazı kartları** (`.gx.kart`): yarı saydam yüzey + ince altın kenar, tam satır. "Neden Akbaş Design?" (4 madde yan yana: önce görürsünüz, onaysız üretim yok, tek ekip, ölçüye özel üretim) ve "Nerede çalışıyoruz?". Yazılarda uydurma bilgi yok (yıl, proje sayısı, garanti, villa/ofis); gerçek bilgiler gelince eklenebilir.
  - **Giriş hareketi:** ekrana giren parçalar 50 ms arayla, aşağıdan hafif yaylanarak yerine oturur ve alttan yukarı açılır (`.wait`). Solma ve bulanıklık yok. İlk ekrandakiler geçişte hareket etmesin diye zaten yerinde.
  - Denenip bırakılan düzenler (tekrar önerme): masonry (React Bits "Masonry", 30 Kasım–1 Aralık 2026, "karmakarışık"), satırları tam dolduran "justified" grid. Aradaki üç kısa cümle ("İstanbul ve Bursa'da yüz yüze..." vb.) yeni düzende kaldırıldı (yazı kartları aynı şeyi söylüyor).
  - **Proje penceresi** (`.glb`, popup): render'a tıklanınca render yerinden büyüyerek ekranın ortasına gelir, bordo zemin onunla birlikte render'ın kutusundan ekrana açılır (0,55 sn, solma yok). Sağ üstte **Kapat** butonu (Esc ya da zemine tıklama da kapatır); kapanınca render yerine küçülerek döner. Yanlarda önceki/sonraki okları (← → tuşları), altta "07 / 36" sayacı. Açıkken sayfa kaymaz.
  - Denenip bırakılanlar (tekrar önerme): sağda sabit oda çarkı (React Bits "Option Wheel", 1 Aralık 2026; Süreç'te adım çarkı olarak da denendi, ikisi de beğenilmedi), kesik çizgili çerçeveler içinde yatay akan şerit ("2. bölümün aynısı olmuş"), tam ekran perdeyle tek tek değişen renderlar ("kaydırmalı bir tasarım istemiyorum"), renderları birden fazla kare hücreye bölen afiş ızgarası (kullanıcı "tek gridde tek render olsun" dedi).
- **Süreç → Projeler geçişi** (oryzo.ai'deki büyüyen çerçeveden): Montaj ve Teslim'den sonra 5svh bekleme, sonra ekranın 0,4 katı (`T`) boyunca (30 Kasım 2026: 40svh + 0,8 idi; kullanıcı "çok kaydırmak gerekiyor" dedi, kısaltıldı):
  - s 0–.4: Süreç başlığı, Adım şeridi ve ipucu sola kayıp çıkar, Süreç kartı aşağı iner (`--out`).
  - s .05–.4: çerçevenin içinde Montaj ve Teslim'in yerini afiş alır, yukarıdan aşağı net bir kenarla (Ön Görüşme perdesiyle aynı dil). Çerçeve artık bir pencere.
  - s .4–1: pencere ekranı kaplayana dek açılır; kesik çizgili çerçeve (`.gwin`) onunla büyüyüp ekranın dışına çıkar. **İçerik büyümez**, yalnızca pencere açılır (kullanıcı "çerçeve içi dolu şekilde ve yavaş büyüyor" diye eski hâli beğenmedi).
  - Geçişte afiş ekrana sabit (sticky, altında `T` boyunda `.gtail`), sonra normal kayar. Ortada bırakılırsa olduğu yerde kalır (otomatik kaydırma yok; gallery.js `settle` devre dışı). Pencere ekranı kaplayınca Süreç sahnesi gizlenir ve çizilmez (`AKBAS.covered`).
  - `#surec` 765svh (son adımdan sonra `TAIL` = 0,45 ekran sabit; process.js `span` bunu çıkarır), `#projeler` `margin-top:-140svh` (= −(1 + TAIL − 0,05)). Değiştirirken üçünü birlikte değiştir: process.js `TAIL`, gallery.js `T` (TAIL ≥ bekleme + T), CSS `#surec` yüksekliği ve `#projeler` margin'i.
- **Görseller:** Kullanıcının orijinalleri `projeler/` klasöründe (970 MB, 36 dosya) ve **git'e girmez** (`.gitignore`: `/projeler/`). Sitede `img/projeler/p01–p36.jpg` kullanılır: 1800 px uzun kenar, JPEG kalite 80, toplam ~7 MB. Dosya adlarında müşteri isimleri geçtiği için sitede ve depoda sıradan adlar var. Hepsi 3B render, gerçek fotoğraf değil.
- **Sıra:** bir evin içinde dolaşır gibi: Antre → Salon → Mutfak ve yemek → Kahve köşesi → Yatak odaları ve giyinme. Sıra ve `alt` metinleri `index.html`'de. Yeni görsel eklemek için: orijinali `projeler/`'e koy, aynı ayarlarla küçült (PowerShell + System.Drawing; Node/Python yok), `img/projeler/`'e sıradaki numarayla kaydet, `index.html`'deki listeye `width`/`height` ile ekle (oranına göre hücre boyunu kod kendi seçer).
- **Performans notu:** Tarayıcıda yan sekmede oryzo.ai açıkken site saniyede 3–5 kareye düşüyordu (ORYZO'nun 3B sahnesi ekran kartını tüketiyor). Takılma şikâyetinde önce bunu sor.

**Projeler'den sonraki bölümler (SEO bölümleri, 1 Aralık 2026;** kullanıcı: "siteyi SEO açısından güçlü yapalım, reactbits.dev'den farklı şeyler ekleyerek daha fazla yazı ile doldur, mobilya ve dekorasyon alanında öne çıkalım"; önce yan sekmede denendi). Zemin şeffaf, yazı fildişi, vurgu altın. Hareketler `js/bolumler.js`, stiller style.css sonunda. Yazılarda uydurma bilgi yok (rakam, fiyat, süre, marka, garanti). Kullanıcıya teyit için soruldu: "kendi ekibimizle yerinde kuruyoruz" ve "L, U ve adalı mutfak" ifadeleri.
- **Kayan bant** (`.bant`, React Bits "Scroll Velocity"): iki satır ters yönde akar; üstte büyük harfle hizmetler (Ölçüye özel mobilya ✦ Mutfak dolabı ✦ Gardırop…), altta altın renkle şehirler ve çalışma şekli. Sayfa hızlı kaydırıldıkça hızlanır, fareye bağlı değil, ekranda değilken durur.
- **Hizmetler Bölümü** (`#hizmetler`, React Bits "Magic Bento" düzeni, fare efektleri yok): başlık "Ölçüye özel mobilya ve iç mimarlık", giriş paragrafı, sağ üstte yavaşça dönen **rozet** (`.rozet`, "Circular Text": ÖLÇÜYE ÖZEL MOBİLYA • İSTANBUL • BURSA). 6 **hizmet kartı** (`.bk`): 01 Mutfak dolabı ve mutfak tasarımı (büyük, render p11), 02 Gardırop ve giyinme odası (p30), 03 Vestiyer ve antre mobilyası, 04 TV ünitesi ve duvar paneli, 05 Yatak odası mobilyası (p35), 06 İç mimarlık ve dekorasyon. Masaüstünde 4, tablette 2, telefonda 1 sütun.
- **Bölgeler Bölümü** (`#bolgeler`): "İstanbul ve Bursa'da yüz yüze, Türkiye genelinde online"; üç sütun: Bursa'da / İstanbul'da özel mobilya ve iç mimarlık, Türkiye geneli online tasarım. Projeler'deki "Nerede çalışıyoruz?" kartı buraya taşındı (kaldırıldı).
- **SSS Bölümü** (`#sss`, Sık sorulan sorular): "Özel mobilya hakkında merak edilenler"; 7 soru (`<details>`), açılınca yanıt yukarıdan aşağı net kenarla açılır. Yeni soru eklenebilir; yanıtlarda rakam verme.
- **Alt bilgi** (`footer.altbilgi`): büyük logo, kısa tanıtım, altın WhatsApp butonu; Hizmetler, Bölgeler, Site bağlantı sütunları; en altta © 2026 Akbaş Design. Hakkımızda/Süreç/Projeler bağlantıları perdeli geçişi kullanır (gecis.js), diğerleri yumuşak kayar (bolumler.js). Resmi unvan satırı buraya gelecek (Açık işler'deki hatırlatma).
- Bölüm başlıkları (`[data-split]`, React Bits "Split Text") ekrana girince harf harf kesik bir kenarın altından çıkar; arama motorları `aria-label`'daki düz başlığı okur. Kelime kutularının üstünde .24em pay var (Ö, Ü, İ, Ç işaretleri kesiliyordu, kullanıcı gördü).
- Aynı gün anahtar kelime düzeltmeleri: sayfa başlığı "Özel Mobilya ve İç Mimarlık, İstanbul ve Bursa | Akbaş Design" (og:title da); logonun üstündeki satır "Özel mobilya, iç mimarlık ve dekorasyon. İstanbul ve Bursa."; Projeler oda şeridi başlıkları şiirsel ifadeler yerine aranan kelimeler: "Vestiyer ve antre mobilyası", "TV ünitesi ve salon dekorasyonu", "Ölçüye özel mutfak dolabı", "Kahve köşesi ve kiler dolabı", "Gardırop ve giyinme odası".

**4. WhatsApp butonu:** sağ altta her zaman duran yeşil buton (`.wa`).

**5. Hareketli arka plan:** bütün sitenin arka planı. **1 Aralık 2026'dan beri Particles "bokeh"** (`js/particles.js`); kullanıcı önceki Molten Metal'i "çok göz yoruyor" dedi, önizlemede Particles'ı beğenip "al" dedi. Arka planda başka hiçbir şey yok (ızgara, bölüm zeminleri kalktı; kullanıcı "arka planda ne varsa kaldır" dedi). Zemin rengi ve saydam bölümler (`.molten` sınıfı) hâlâ `js/molten.js`'ten gelir. Eski Molten Metal (30 Kasım 2026, aşağıdaki maddeler) yalnızca `?arka=molten` adresiyle görünür.
- Düz WebGL2'ye uyarlandı (shader React Bits'ten; kullanıcı orijinal kodu da gönderdi, birebir aynı). Ayarlar kullanıcının kodundan: scale 7, thickness 1,23, haze ,77, offsetX ,04, opacity ,75, speed ,38. **Renkler kullanıcının gösterdiği görüntüdeki gibi canlı:** nane yeşili #19F59A, sarı #EAB308, en sıcak yer beyaz; koyu mod (lightMode kapalı). Bu, 4 renk kuralının bilinçli bir istisnası (kullanıcı "çok soluk, fotodaki gibi canlı olsun" dedi; önce kurumsal renkler ve açık/orta tonlu zeminler denendi, soluk bulundu).
- Katmanlar: çok koyu yeşil sayfa zemini (#0B1A14, molten.js boyar) → sabit tuval `#molten` (z-index −1) → bölümler (`.molten` sınıfıyla (molten.js ekler) zeminleri, ızgara ve bölüm renkleri kalkar; yazılar ve çerçeve çizgileri krem). Denenip bırakılan zeminler: krem ("çok açık, kontrast yok"), orta tonlar (adaçayı, gül kurusu, mavi).
- Fare etkileşimi yok (kullanıcı istedi): iz, tıklama parlaması ve fareye eğilme kapalı. Açılışta 2,4 sn'lik belirme. Çözünürlük en fazla 1,25 kat (hafif kalsın). Ölçüm: ~173 kare/sn, takılma yok.
- WebGL2 yoksa animasyon çizilmez ama zemin yine aynı koyu yeşil olur.
- **Particles "bokeh" (şu anki arka plan)** (`js/particles.js`, 1 Aralık 2026; kullanıcı Molten Metal'i "çok göz yoruyor" dedi). React Bits Particles düz WebGL2'ye uyarlandı; ayarlar kullanıcının bağlantısından (260 parça, #ffd9a8 #ff9e7a #ffffff, boy 140, glow ,9, alan derinliği 1,1). Fare etkileşimi kapalı. Varsayılan olarak çalışır; `?arka=molten` verilirse çizmez.

**Arka plan ve renk denemeleri (1 Aralık 2026, karar bekliyor).** Kullanıcı: "bu dördünden biriyle ilerleyeceğiz ama sonra seçeceğim; şimdilik kaydet ama asıl siteye geçirme". Hepsi yalnızca adres parametresiyle çalışır; parametresiz açılışta asıl site (Particles + Zümrüt ve Altın) değişmez.
- **Kalan adaylar** (kullanıcının açık bıraktığı sekmeler; seçim bunlardan biri olacak):
  - Mozaik (Holo) · Gümüş ve Şampanya: `?arka=holo&holo=sampanya&tema=14130f,2a2721,cdb88a,f1e7d3`
  - Mozaik (Holo) · Deri Bordo: `?arka=holo&holo=bordo&tema=1a0a0e,4a0d1c,c9a26b,efe3d3`
  - İpek (Silk) · Gümüş ve Şampanya: `?arka=silk&renk=sampanya&tema=14130f,2a2721,cdb88a,f1e7d3`
  - Sıvı Krom · Gümüş ve Şampanya: `?arka=krom&renk=sampanya&tema=14130f,2a2721,cdb88a,f1e7d3`
  - Jaluzi · Gümüş ve Şampanya: `?arka=jaluzi&renk=sampanya&tema=14130f,2a2721,cdb88a,f1e7d3`
- `js/holo.js`: React Bits "Holo Mosaic" düz WebGL2 (fare, tıklama dalgası, giriş çevirmesi yok). Renk setleri `?holo=` (gumus, bordo, sampanya, gece, zumrut; her biri zemin + metal + 4 kırılma rengi). Kare boyu 3,5 (kullanıcı "çok küçük, çok fazla" dedi; `&kare=` ile değişir). Parlaklık bir kez kısıldı, sonra kullanıcı "biraz daha parlasın" dedi: intensity ,42, sheen ,6, glitter ,55.
- `js/arka2.js`: React Bits Silk (ipek), Micro Slats (çıta duvar), Gradient Blinds (jaluzi), Liquid Chrome (sıvı krom) düz WebGL2, tek geçişli ve faresiz. `?arka=silk|cita|jaluzi|krom&renk=sampanya|bordo`. Krom React Bits'ten kısık (öne çıkıyordu).
- **Okunurluk zemini** (`js/onizleme.js`, parlak arka planlarda kendiliğinden): kullanıcı "yazı yazan her yerde yazıların arkasında zemin olsun ki okunabilsin" dedi. Ev yazıları, Süreç başlığı, Projeler başı, oda şeritleri, bölüm başlıkları, şehir yazıları, SSS, kayan bant, alt bilgi ve kartlar sayfa zemininin %80 opak hâliyle; **logo ve menüye konmaz**. Seçilen arka plan asıl siteye alınırken bu da alınacak.
- `?tema=` artık style.css'in tamamını okuyup elle yazılmış saydam tonlar dâhil bütün palet renklerini değiştiriyor; açık zeminli paletlerde Hakkımızda kartı yansıması ve Süreç çerçevesinin içi açık yapılıyor.
- Beğenilmeyenler (tekrar önerme): Instagram videosundaki 3 renkli koyu paletler (Espresso-Yulaf-Adaçayı, Arduvaz-Tebeşir-Turuncu, Simsiyah-Gümüş-Sarı); açık zeminli paletler (Keten ve Ceviz, Taş ve Zeytin, Kum ve Terrakota, Kireç ve Gece Mavisi); Holo'nun gümüş, gece mavisi ve zümrüt setleri; sekmeleri kapatılanlar: İpek Deri Bordo, Çıta (iki renk), Jaluzi Deri Bordo. Krom Deri Bordo sekme sınırı yüzünden hiç gösterilemedi.
- React Bits'teki 69 arka plan incelendi; uygun bulunanlar yukarıdakiler + Shape Waves (biraz "teknoloji" havası), Gradient Waves, Line Waves, Dark Veil, Plasma, Acid Squares, Pattern Waves. Fareye bağlı, fazla teknolojik ya da gökkuşağı renkli olanlar elendi.
- **Paylaşım kopyası (arkadaşlara göstermek için):** https://claude.ai/artifact/Kf4ZKX4LBew6djmv3yDQmd ("Stüdyo Önizlemesi"). Claude, gerçek bir şirketin adını ve markasını taşıyan sayfayı claude.ai bağlantısıyla yayınlamıyor; bu yüzden markasız kopya: "Akbaş Design" yerine "Örnek Stüdyo", şirket meta bilgileri ve JSON-LD yok, WhatsApp bağlantıları çalışmıyor, sağ alttaki WhatsApp butonu yok, Chillax fontları sayfaya gömülü (Fontshare yüklenemiyor), altta 5 aday arasında seçici (`#holo-sampanya` gibi adres parçası). Kopya geçici klasörde üretildi, depoda yok; asıl site değişince kendiliğinden güncellenmez. Link özel; paylaşımı kullanıcı sayfanın Paylaş menüsünden açar.

**Henüz yok, eklenince adı burada kesinleşecek:** Müşteri yorumları, İletişim bölümü (gerçek telefon ve adres gelince), ayrı hizmet ve şehir sayfaları (SEO taramasında önerildi). Claude'un önerdiği sıra: Projeler → Hizmetler ve bölgeler → Yorumlar → İletişim ve alt bilgi.

## Dosya yapısı

- `index.html`: iskelet ve metinler (hero başlıkları `.caps`, adım noktaları `.dots`, süreç adımları `.ptrack`).
- `css/style.css`: tüm stiller. Renkler `:root` değişkenlerinde.
  - **Görsel dil (24 Kasım 2026):** Kullanıcı Refero Styles'taki ORYZO AI stilini seçti (https://styles.refero.design/style/1f204e95-454a-437e-845b-c1b169d35607).
  - **Renk paleti (1 Aralık 2026'dan beri): "Zümrüt ve Altın"** (Colorhunt). Kullanıcı eski düzeni "çok basit, arka plandaki yeşil basit kaldı" buldu; Colorhunt'tan 4 premium palet yan sekmelerde önizlendi (Zümrüt ve Altın, Şarap ve Kum, Orman ve Kehribar, Gece Laciverti ve Ceviz), bunu seçti. **Kural: arayüzde bu renkler dışında renk yok**; türetilmiş ton, renk geçişi (gradient) ya da renkli gölge eklenmez, yalnızca aynı rengin saydamlığı kullanılabilir. CSS değişken adları eski kaldı (bordo/altın/krem), görevleri aynı:
    - Zemin `#123F36` (zümrüt): bütün sitenin zemini, molten.js boyar.
    - Yüzey `#2A6B5C` (`--bordo`): Ev kartı, Süreç kartı, WhatsApp butonu, Proje penceresi zemini. Kartlarda ince altın kenar (`box-shadow: inset`).
    - Vurgu `#C49A45` (`--altin`, eski altın): küçük etiketler, numaralar, Tasarlayalım ve Afiş butonları, kesikli çizgiler, arka plan ışıklarının bir kısmı.
    - Yazı `#E8DCC4` (`--krem`, fildişi): başlıklar, metinler, menü, çerçeve çizgileri, Süreç çerçevesinin içi.
    - Arka plan ışıkları (Particles): altın `#C49A45`, fildişi `#E8DCC4`, beyaz.
  - Eski kurumsal renkler (25–30 Kasım 2026): bordo `#5A0E27` (Pantone 7421 C), altın `#D39D3F` (Pantone 7563 C), krem `#F4EDE1`, yeşil `#1E3B2F`, mavi `#75B7E5` (Pantone 2915 C); zemin `#0B1A14`. Artık arayüzde yok; kartvizit gibi basılı işlerde kurumsal renk olarak geçerli olabilir, kullanıcıya sorulmadı.
  - Renk seçim süreci: dört palet denendi (bordo-adaçayı-krem; kırmızı-bej-yeşil; bordo-kum-krem-buz mavisi; bordo-mavi-altın + krem), dördüncüsü seçildi. Ev Bölümü zemini için mavi, altın ve kesim matı deseni (cetvel, açı çizgileri, şablonlar) denendi, hiçbiri beğenilmedi; tekrar önerme.
  - 3B sahnelerin içi (evdeki eşyalar, Süreç stüdyo fonları, figürler, ölçü etiketleri) hâlâ eski renklerde. Kullanıcıya bunları da 4 renge çevirmek soruldu, henüz karar vermedi.
  - **Yazı tipi Chillax** (Fontshare, ücretsiz, ticari kullanıma açık; 1 Aralık 2026, kullanıcı istedi). `index.html` Fontshare CSS ile 400, 500, 600, 700 ağırlıklarını yükler; CSS'te `--f`. Türkçe karakter (İ, Ş, Ğ, Ü, Ç, Ö, ı) şart; Fontshare'deki ~40 font test edildi (Tanker dışında hepsi destekliyor). Aynı gün önce Satoshi seçilmişti (logo 900); kullanıcı Chillax'ı denemek istedi. Chillax'ın en kalın ağırlığı 700 (logo bu). Not: Chillax'ta büyük İ, noktası harfin içine sığsın diye kısa çizilmiş, küçük harf "i" gibi görünür (DESİGN'de belli olur); kullanıcıya söylendi. Yakın alternatifler: Satoshi (İ tam boy), Cabinet Grotesk, General Sans, Switzer.
  - **Önizleme (yan sekmede deneme, 1 Aralık 2026):** Kullanıcı "bundan sonra dediklerimin hepsini yan sayfada aç" dedi: denemeler önce asıl siteyi değiştirmeden, tarayıcıda ayrı bir sekmede gösterilir. `js/onizleme.js`: `?font=<fontshare adı>` ya da `?gfont=<Google Fonts adı, boşluk yerine +>` bütün yazıyı; `?logo=` / `?glogo=` yalnızca logoyu; `&w=<ağırlık>` logonun kalınlığını değiştirir (ör. `?logo=tanker&w=400`, `?gfont=Work+Sans&w=800`). `?palet=1`: önerilen renk düzeni (arka plan ışıkları altın/krem/beyaz, bordo kartlara ince altın kenar; 1 Aralık 2026). `?tema=zemin,kart,vurgu,yazı` (4 renk, # olmadan, `&ad=` sekme adı): bütün renk rollerini değiştirir; kullanıcı "çok basit, yeşil basit kaldı" deyince Colorhunt'tan 4 palet önizlendi: Zümrüt ve Altın 123f36,2a6b5c,c49a45,e8dcc4; Şarap ve Kum 541a1a,810b38,dcc3aa,f1e2d1; Orman ve Kehribar 09251c,a55704,f3d2af,f8eadc; Gece Laciverti ve Ceviz 0a2947,8b5e3c,d3d4c0,f3e4c9. Aynı gün Google Fonts'tan Outfit, Work Sans, Fira Sans önizlendi (üçü de Türkçe destekli, büyük İ tam boy). Parametresiz açılışta hiçbir şey yapmaz. Yeni deneme türleri için buraya parametre ekle.
  - Tanker denendi (logo için, önizlemede): dar ve çok kalın tek ağırlıklı başlık fontu; büyük Türkçe harfleri var, küçük noktasız "ı" yok (gövde için uygun değil). Chillax gibi büyük İ'si kısa.
  - **Logo yazımı:** "AKBAŞ DESİGN" (noktalı İ ile; kullanıcı "DESIGN değil DESİGN" dedi). `index.html` içindeki `.brand`.
  - Eskiden Outfit (Google Fonts) kullanılıyordu. ORYZO'nun gövde yazısı ücretli Halyard Display (Adobe Fonts), logosu özel çizim SVG.
  - Ağırlıklar: logo 700; büyük harfli başlık ve etiketler 600; gövde 400. 3B sahnelerdeki yazılar (oda adları, balonlar) Chillax 700. Telefonda Ev 1'deki dev logo 12vw. Gövde metni normal harfli ve sola yaslı.
  - Kullanıcının Adobe Creative Cloud aboneliği olursa gerçek Halyard kullanılabilir.
  - Düzen oryzo.ai'den alındı: Ev Bölümü'nün zemini ızgaralı, ilk adımda dev logo, sağ üstte küçük menü, sol altta kart, altta "Kaydırarak devam edin", sağ kenarda krem dikey şerit içinde Ev noktaları.
  - Köşe yuvarlaklıkları: kart 12px, çerçeveli buton 22.5px, dolu buton 36px. Gölge yok.
  - Canvas UI efektleri denendi, hiçbiri beğenilmedi ve silindi; tekrar önerme. React Bits'teki tasarımları ise beğeniyor.
  - "Tek Ev" fikri denendi (25 Kasım 2026), beğenilmedi ve silindi; tekrar önerme. Fikir şuydu: ORYZO'daki bardak altlığı gibi, bütün sayfa boyunca arkada sabit duran tek bir ev; ev Süreç adımlarıyla birlikte kurulup dönüyor, kartlar önünden kayıyor. Kullanıcı mevcut site yapısıyla (Ev Bölümü, sonra Süreç Bölümü) devam etmek istiyor.
- `js/shared.js`: `window.AKBAS` altında iki sahnenin ortak yardımcıları: `M` (malzeme), `B` (yuvarlatılmış kutu), `BX`, `Cy`, `Sp`, `canvasTex`, `makeRnd`, `makeRenderer`, `clamp`, `e3`, `ss`.
- `js/hero.js`: ev modeli (okunur biçimde yazılmış).
- `js/process.js`: Süreç Bölümü (kaydırma, Adım şeridi ve altı stüdyo sahnesi). Okunur biçimde yazıldı.
- `js/gecis.js`: perdeli menü geçişi (menü, logo ve Hakkımızda okundan gidişler).
- `js/bolumler.js`: SEO bölümlerinin hareketleri (kayan bant, başlıklarda harf harf açılma, SSS açılışı, alt bilgi bağlantıları).
- `js/holo.js`, `js/arka2.js`: arka plan denemeleri (yalnızca `?arka=` ile çalışır; yukarıdaki "Arka plan ve renk denemeleri" notu).
- Three.js **r128**, cdnjs'den klasik `<script>` ile yükleniyor. ES module kullanılmıyor, böylece `index.html`'e çift tıklayınca (file://) da çalışıyor. Bu yapıyı bozma.
- `.claude/serve.ps1` ve `.claude/launch.json`: Node gerektirmeyen PowerShell yerel sunucusu, `http://localhost:5500`. Tarayıcı önizlemesi için "site" adlı yapılandırmayla başlatılıyor.
- `js/smooth.js`: **yumuşak kaydırma, Lenis 1.1.13** (jsDelivr, klasik `<script>`; 30 Kasım 2026'da kullanıcının paylaştığı "siteyi ucuz göstermeyen üç kütüphane" yazısından deneme olarak eklendi). Fare tekerleğini akıcı kaydırmaya çevirir; dokunmatikte ve "hareketi azalt" ayarında kapalı.
  - `AKBAS.lenis` varsa hero/process/gallery kendi ek yumuşatmalarını hafifletir (iki kat gecikme olmasın).
  - Tarayıcının `scrollTo({behavior:'smooth'})` komutu Lenis açıkken çalışmaz; programla kaydırmak için process.js `softScroll` kullan (adım yakalama da onu kullanır).
  - Proje penceresi `data-lenis-prevent` taşır. Geri almak için index.html'deki iki script satırını (lenis.min.js, smooth.js) silmek yeterli.
  - Aynı yazıdaki GSAP gereksiz bulundu (geçişler zaten kendi kodumuzla). React Bits React ve derleme ister; beğenilen bir efekt olursa düz JS ile yazılır.

## Ev modeli (`js/hero.js`): mevcut durum

- **Dikdörtgen 2+1 daire, 15,0 × 11,6 m** (25 Kasım 2026'ya kadar L biçimliydi). Ölçüler metre cinsinden; x doğuya, z öne doğru artıyor. Kullanıcı planın dikdörtgen olmasını istedi, çünkü Süreç çerçevesi bu dikdörtgenden doğuyor (aşağıda). Bunun için salon öne doğru uzatıldı (kamerada "sola"); ev küçültülmedi.
  - Yatak odası 0–5.0 × 0–5.0 (25 m²)
  - Çalışma odası 5.0–8.4 × 0–3.8 (12,9 m²)
  - Salon 8.4–15.0 × 0–11.6 + okuma köşesi 6.6–8.4 × 7.4–11.6, balkon hariç (78,7 m²). Okuma köşesinde berjer, lambader, yan sehpa ve alçak kitaplık var; salonun ön duvarında konsol ve büyük bir bitki var.
  - Banyo 0–5.0 × 5.0–7.6 (13 m²)
  - Mutfak ve yemek alanı 0–5.0 × 7.6–11.6 (20 m²)
  - Koridor 5.0–6.6 × 3.8–11.6 (giriş kapısı z=11.6'da) ve hol 6.6–8.4 × 3.8–7.4
  - Balkon dikdörtgenin içinde, sağ ön köşede: 11.6–15.0 × 10.0–11.6 (5,4 m²). Dış iki yüzü cam korkuluklu, salondan kapıyla giriliyor (kapı x 12.6–13.6). Sabitleri `LW0`, `LZ0`; banyodaki `BZ0` ile karıştırma.
- **Bütün kapı boşlukları 1,0 m.**
- Arkadaki iki dış duvar (z=0 ve x=0) tam boy ve pencereli. Diğer bütün duvarlar mimari kesit gibi `LOW` (1,05 m) yüksekliğinde kesik, üstlerinde koyu bir kapak var. Bu kararın sebebi: kamera odaların içine bakabilsin, site ağırlaşmasın.
- Kaydırma 4 adım: boş ev → kuşbakışı plan (oda adları ve m² etiketleri) → bütün odalar birlikte döşeniyor → akşam ışığında bitmiş ev ve Tasarlayalım butonu. Kamera hep bütün evi gösteriyor; oda oda tur yok. Kamera pozları `KF` dizisinde (yaw ve pitch derece cinsinden, `rx`/`ry` kadraj yarı genişlikleri).
- **Evin tamamı her ekranda görünür** (30 Kasım 2026; kullanıcı geniş ekranda evin alt kısmının kesildiğini gördü): `placeCamera` evin dış hattını ekrana izdüşürür, üstte %9, altta %11, yanlarda %5 pay kalacak şekilde gerekirse kamerayı uzaklaştırır ve modeli dikeyde içeri kaydırır. `KF` kadrajları yalnızca bir alt sınır; taşan ekranda otomatik uzaklaşır.
- Eşyalar `reg(nesne, başlangıç, bitiş, mod)` ile kayıtlı, kaydırma değerine göre sahneye giriyor (`drop`, `grow`, `pop`). Kodda zamanlar hâlâ eski oda turu birimleriyle yazılı (mutfak 1.2–2.2, salon 2.2–3.2, yatak 3.2–4.2, banyo/çalışma/antre 4.2–5.2). `FURNISH()` bunları Ev 3'e (t 1.1–2.15) sıkıştırır: her oda kendi sırasını korur, odalar .09 arayla başlar. Böylece ev tek seferde, hafif bir dalgayla dolar. Yeni eşya eklerken o odanın eski aralığında bir zaman vermek yeterli.
- Mobil: dikey ekranda kadraj ve açı otomatik ayarlanıyor. Kaydırma ilerlemesi sticky sahne yüksekliğine göre hesaplanıyor, adres çubuğu atlamalarından etkilenmiyor.

### Kullanıcının ev modeliyle ilgili istekleri (yapıldı)

- Mantıklı bir plan: antre ve koridor olmalı.
- Salon ve mutfak ayrı odalar olsun. Salonda TV ünitesi, bir koltuk ve iki berjer; yemek masası mutfakta.
- Kamera oda oda gezsin, mobilde senkron düzgün olsun, site yorulmasın.
- 24 Kasım 2026 istekleri:
  - Ev büyütüldü; mutfak L tezgâhlı (sol duvar + banyo duvarı boyunca alçak tezgâh), çalışma odası büyük, içinde iki kitaplık.
  - Yatak 180×200 (eskiden 160×200); diğer eşyalar standart ölçüde.
  - Banyoda **küvet yok**: köşede duşakabin, sol duvarda çekmeceli lavabo dolabı, yatak odası duvarında boy dolabı + alt dolap (üstünde üst dolap), klozet mutfak tarafındaki duvarda.
  - Küçük bir balkon eklendi (eskiden "balkon olmasın" deniyordu, kullanıcı fikrini değiştirdi): boy dolabı, küçük masa, iki sandalye, çiçeklik.
  - TV duvarındaki yeşil çıtalar dalgalı değil, **düz ve tavana kadar**. Duvarın iki yanında alt kısmı kapaklı, üstü açık raflı boy dolapları var.
  - Lambader salon kapısının önünden kaldırıldı, koltuğun sağ ucunun yanına alındı.

## Süreç sahnesi (`js/process.js`): mevcut durum

24 Kasım 2026'da baştan yazıldı. Kod artık okunur biçimde.

**Yapı:**
- Altı ayrı dikey "stüdyo fotoğrafı" sahnesi var. Her biri kendi renkli fon kâğıdının (sweep) önünde.
- Sahneler x ekseninde `SP` (4,2 m) arayla yan yana dizili. Kaydırınca kamera yana kayıyor ve sonraki sahne ORYZO'daki gibi sağdan çerçeveye giriyor; geçişte çerçeve ikiye bölünmüş görünüyor.
- Kullanıcının isteği: sahneler evle sınırlı değil, her adımı en iyi anlatan şekilde ve çerçevede güzel duracak biçimde kurulsun.
- Kamera uzaklığı, fon duvarı çerçeveyi tam dolduracak şekilde en-boy oranına göre hesaplanıyor.
- Güneş ışığı kamerayla birlikte kayıyor.
- İçerik çerçevenin üst %75'inde duruyor, çünkü alttaki Süreç kartı altını kapatıyor.

**Sahneler:**
1. **Ön Görüşme:** Fon bej. Masada iki kişi, arkada sehpada moodboard; balonlarda "Tarzınız, bütçeniz?" ve "Sade ve ferah".
2. **Keşif ve Röleve:** Fon yeşil-gri. Pencereli boş oda köşesi ve ölçü çizgileri (1,20 / 1,30 / 2,70 m). Yerde sarı lazer metreden sol duvara kırmızı ışın (3,40 m), bir kişi okuyor, bir kişi not alıyor.
   - Tripod kullanma: inşaat işi gibi duruyordu.
   - Işın insanların gövdesinden geçmesin diye yerde.
3. **3D Tasarım:** Fon lacivert. Mavi tel kafes kanepe, sehpa, lambader, tablo ve bitki. Tek bir koltuk katı ve renkli, yanında "Render" etiketi.
4. **Proje Onayı:** Fon kiremit. Ekranda 6. sahnenin render'ı, masada numuneler, imzalı kâğıt, büyük pirinç onay işareti ve "Onaylandı" etiketi.
5. **İmalat:** Fon karamel. Alet panosu, yaslı keresteler, tezgâh, yarım dolap gövdesi, önlüklü usta ve talaş.
6. **Montaj ve Teslim:** Fon sıcak kum. Kanepe, koltuk, sehpada anahtar, yanan lambader, bitki, tablo ve "Hoş geldiniz!" etiketi.

**Diğer:**
- Bu sahne sayfa açılırken değil, bölüme yaklaşınca kuruluyor (IntersectionObserver ile tembel yükleme).

## Açık işler ve notlar

- WhatsApp numarası örnek numara (`905000000000`, `index.html` içinde dört yerde: Menüdeki İletişim, Tasarlayalım butonu, Projeler başındaki WhatsApp butonu ve WhatsApp butonu). Gerçek numara kullanıcıdan alınacak.
- **SEO (1 Aralık 2026, kullanıcı "sayfayı komple SEO'ya uygun yap, test et, düzenle" dedi).** Tarayıcıda sayfanın kaynağı üzerinden test edildi; yapılanlar:
  - Başlık "Akbaş Design | İç Mimarlık ve Dekorasyon, İstanbul ve Bursa" (59 karakter), açıklama 160 karakter (hizmetler ve şehirler geçiyor), `robots` index/follow, `theme-color`, `author`.
  - Paylaşım önizlemesi: Open Graph (`og:title`, `og:description`, `og:type`, `og:locale` tr_TR, `og:site_name`, `og:image` = p20.jpg) ve `twitter:card`. **Site yayına girince:** `og:url`, `<link rel="canonical">` ekle, `og:image`'ı tam adrese çevir (göreli adres geçerli değil), `robots.txt`'ye `Sitemap:` satırı ve `sitemap.xml` ekle.
  - Yapılandırılmış veri (JSON-LD): `HomeAndConstructionBusiness`, ad, açıklama, hizmet bölgeleri (İstanbul, Bursa, Türkiye), uzmanlıklar. Telefon ve adres yok (gerçek bilgiler gelince ekle; örnek WhatsApp numarasını ekleme).
  - Site simgesi `img/favicon.svg` (zümrüt kare, fildişi "AD", altın çizgi). `robots.txt` (her şeye izin).
  - Logo `<h1>` artık gerçek bir başlık (eskiden `role="link"` başlık anlamını siliyordu); içinde başa dönen bir bağlantı var.
  - Süreç adımlarının açıklamaları (`.ptrack`) eskiden `hidden` idi, arama motorları okumuyordu; artık sayfada görünmez ama okunur (görsel olarak gizli sınıf). İçlerindeki butonlar `div` oldu (görünmez ama Tab ile odaklanılabilir buton kalmasın).
  - Kırık bağlantı düzeltildi: menüdeki `#iletisim` artık Projeler başının (`.gbas`) `id`'sine gidiyor.
  - Sayfadaki yazı ~166 kelimeden ~430'a, aynı gün SEO bölümleriyle ~1000 kelimeye çıktı; "mobilya" 1 yerine ~21 kez geçiyor. Kalan büyük eksikler (1 Aralık 2026 SEO taraması): site yayında değil (alan adı, barındırma, Search Console), Google İşletme Profili yok, tek sayfa (ayrı hizmet/şehir sayfaları önerildi), gerçek telefon/adres/Instagram yok, görsel dosya adları sıradan (p01.jpg).
- **Hatırlat (kullanıcı istedi, 1 Aralık 2026):** şirketin resmi unvanı Black Sea Group Mobilya, marka Akbaş Design. En son, alt bilgiye ya da Hakkımızda'ya "Akbaş Design, Black Sea Group Mobilya'nın markasıdır" ve JSON-LD'ye `legalName` eklenecek. Google İşletme Profili adı "Akbaş Design" (adı anahtar kelimeyle süsleme, Google kuralı).
- Depo herkese açık. Gizli bilgi (şifre, kişisel veri) ekleme.

## Doğrulama

Görsel değişikliklerden sonra yerel sunucuyu başlat ve tarayıcıda kontrol et. Hero adımlarına gitmek için sayfa kaydırması kullan: `scrollTo(0, (hero.offsetHeight - stage.offsetHeight) * k / 6)`, k 0–6 arası. `window.__setT(v)` de var, ama kaydırma olayı onu ezebilir. Konsolda hata olmadığını kontrol et.
