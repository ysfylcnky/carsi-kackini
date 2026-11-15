// Oyunun ayar sayıları tek yerde. Birimler: metre, saniye.

export const SERIT_GENISLIGI = 2;
export const SERITLER = [-SERIT_GENISLIGI, 0, SERIT_GENISLIGI]; // sol, orta, sağ şeridin x konumu
export const ORTA_SERIT = 1;
export const SERIT_GECIS_HIZI = 15; // büyüdükçe şerit değişimi hızlanır
export const KAYDIRMA_ESIGI = 20; // pt; parmak bu kadar kayınca hareket hemen tetiklenir (kalkması beklenmez). Küçüldükçe hassaslaşır

// Zıplama yükseklik ve süreden türetilir: tepe noktası h = g·T²/8, kalkış hızı v₀ = g·T/2.
const ZIPLAMA_YUKSEKLIGI = 2; // m
const ZIPLAMA_SURESI = 0.7; // sn, kalkıştan inişe
const YERCEKIMI = (8 * ZIPLAMA_YUKSEKLIGI) / ZIPLAMA_SURESI ** 2;
export const ZIPLAMA = { sure: ZIPLAMA_SURESI, yercekimi: YERCEKIMI, kalkisHizi: (YERCEKIMI * ZIPLAMA_SURESI) / 2 };

export const HIZLI_INIS_HIZI = 20; // m/sn; havadayken aşağı kaydırınca
// sure: sn; boy: normal boyun oranı
export const EGILME = { sure: 0.8, boy: 0.5 };

// Meshy karakterleri 1,7 m boyunda gelir; oyunda bu boylara ölçeklenir.
// Çarpışma kutusu ayrı (1 m küp), görünüş ona uymak zorunda değil.
export const KARAKTER = { modelBoyu: 1.7, turist: 1.5, halici: 1.6 };
// Sırt çantası turist modelinin biriminde (m, ölçeklenmeden önce): boyu ve sırttaki yeri.
export const CANTA = { olcek: 0.7, y: 0.95, z: -0.34 };
export const GOLGE = { boy: 0.9, opaklik: 0.45 }; // m; karakterin altındaki yumuşak koyu leke

// Animasyon klipleri (Meshy). bas / son: klibin oyunda kullanılan parçası (sn);
// zıplama ve kayma bu parçayı oyundaki süreye (ZIPLAMA.sure, EGILME.sure) sığdıracak hızda oynar.
export const ANIM = {
  gecis: 0.12, // sn; iki klip arasındaki yumuşak geçiş
  ziplama: { bas: 0.45, son: 1.25 }, // kalkış öncesi çömelme atlanır
  // Klipte 0,9 sn'den sonra kalça iyice yerin altına iniyor: orada kesilir, kalkışı koşmaya geçiş yapar.
  kayma: { bas: 0.15, son: 0.85 },
  // Kalça kemiği yerden bu kadar alçalınca (model birimi, m) model yukarı itilir: kayarken ve
  // düşerken klip kalçayı zeminin altına indiriyor, gövde yere gömülmesin. Kalça etinin kalınlığı.
  kalcaPayi: 0.15,
  // Koşma klibinin oynama hızı (1 = Meshy'deki hız); yol hızıyla birlikte artar.
  // Ayağı zemine tam yapıştırmak 3,4×–8,5× isterdi (kısa bacak); o kadarı gülünç duruyor.
  kosmaOrani: { ilk: 1.5, son: 2.2 },
  // Halıcının klibinde adımlar kısa: turistle aynı hızda koşuyor görünsün diye daha hızlı oynar.
  haliciKosmaOrani: { ilk: 2, son: 2.8 },
};

// Sürtünmede gövdenin sendelemesi (kodla, klibin üstüne). rad; hiz: yalpalama sıklığı.
export const SENDELEME = { one: 0.5, yana: 0.35, hiz: 25, adim: 0.5 }; // adim: koşma klibi bu orana yavaşlar

export const KOSU = {
  baslangicHizi: 10, // m/sn
  maksHiz: 25, // m/sn, hız buradan sonra artmaz
  ivme: 0.15, // m/sn²; 10 → 25 yaklaşık 100 sn sürer
};
export const MAKS_DELTA = 0.1; // sn; takılma/duraklatma sonrası tek karede sıçramayı önler

// Kapalıçarşı koridoru (m). Dükkân dokusu 2,3 × 4 m; desen 4 dükkânda bir tekrar eder.
export const CARSI = {
  dukkanGen: 2.3,
  dukkanYuk: 4,
  duvarX: 4.2, // duvarların x'i; dış şeritle duvar arasında dükkân önü süslerine yer kalır
  kemerBasi: 5, // tavan kemerinin başladığı yükseklik; dükkân üstünden buraya kadar taş duvar
};
export const ZEMIN_GENISLIGI = CARSI.duvarX * 2;
export const PARCA_UZUNLUGU = CARSI.dukkanGen * 8; // tek yol parçası: duvar deseni (4 dükkân) iki kez tam oturur
export const PARCA_SAYISI = 7; // havuzdaki parça sayısı; toplam boy sisin ötesine uzanmalı
// m; sis yakında başlar, uzakta her şeyi gizler. 10–60 denendi: geçişi örtmedi, koridor fazla puslu oldu.
export const SIS = { yakin: 20, uzak: 70 };
export const HAVUZA_DONUS = 5; // m; oyuncunun bu kadar arkasına geçen engel / altın havuza döner

// Engellerin çarpışma kutusu (m); alt: kutunun yerden yüksekliği. Model kutuya oranı bozulmadan sığar
// ve tabanına oturur (Engeller.tsx). Tam boy engelde kutunun içinde animasyonlu bir insan durur.
export const ENGEL_TIPLERI = {
// Oyuncu 1 m boyunda, eğilince 0,5 m; zıplama 2 m. Alçak engel 1 m'yi geçerse zıplama zorlaşır;
// lamba 0,8 m'den aşağı inerse eğilen oyuncu altından geçemez.
  alcak: { gen: 1.9, yuk: 1, der: 1.3, alt: 0 }, // halı rulosu / baharat çuvalı → zıpla
  lamba: { gen: 1.9, yuk: 1.7, der: 0.8, alt: 0.8 }, // sarkan lamba → eğil; zincirle kemer gergisine asılı
  // Kutu insandan geniş olursa yanından geçerken değmeden sürtünülüyor; 1,6 m fazlaydı.
  tam: { gen: 1.2, yuk: 2.5, der: 0.8, alt: 0 }, // çaycı / hamal / turist → şerit değiştir
};
export type EngelTipi = keyof typeof ENGEL_TIPLERI;

// Tam boy engel insanları (Meshy, 1,7 m, oyuncuya bakar). Her insandan bir kopya var: yolda aynı insan
// iki kez görünmez, hepsi yoldaysa tam boy engel konmaz. Hamalın yükü sırt kemiğinin arkasına, çaycının
// askılı tepsisi sapından eline bağlanır (m). Çaycı oyuncuya doğru yürür (m/sn, yol hızına eklenir).
// cayiSesi: çaycı oyuncuya bu kadar sn kala "Abi bi çay iç!" der (hızdan bağımsız, bir kez).
export const ENGEL_INSAN = { yukGeri: 0.45, yukYukari: 0.1, tepsiSap: 0.03, cayciYurume: 1.2, cayiSesi: 1.6 };
// Fotoğrafçı ve selfieci turistin telefonu (kodla kutu, m) ve flaşı: aralik sn'de bir patlar,
// sure sn'de söner; boy parıltının en büyük hâli (m). Parıltı üstüne geldiği rengi açar (toplamalı karışım).
export const TELEFON = { en: 0.075, boy: 0.15, kalinlik: 0.012, renk: '#1E1E24' };
export const FLAS = { aralik: { min: 1.2, max: 3 }, sure: 0.3, boy: 4 };

export const ENGEL = {
  havuz: 24, // ekranda aynı anda olabilecek en fazla engel
  cikisUzakligi: SIS.uzak, // engeller sisin bittiği yerde belirir
  ilkSatir: 30, // m; oyun başında ilk satır bu uzaklıkta, yolun görünen kısmı satırlarla dolu başlar
  // sn; iki satır arası, hız arttıkça kısalır. 0.9 sn zıplayıp inmeye (0.7) ve
  // iki şerit kaymaya yeter; altına inersen imkânsız diziler çıkabilir.
  satirSuresi: { ilk: 1.6, son: 0.9 },
  ikinciEngel: { ilk: 0.3, son: 0.7 }, // satırda 2. engel olma olasılığı
  ucuncuEngel: { ilk: 0, son: 0.3 }, // 3. engel olasılığı
};
// Zorluk ayarı başlangıç hızında `ilk`, en yüksek hızda `son`; arası doğrusal.
export const zorlukla = (d: { ilk: number; son: number }, hiz: number) =>
  d.ilk + (d.son - d.ilk) * ((hiz - KOSU.baslangicHizi) / (KOSU.maksHiz - KOSU.baslangicHizi));

// Yandan sürtünme: oyun bitmez, oyuncu sendeler ve halıcı amca yaklaşır.
// Kovalama süresi içinde ikinci sürtünme yakalanmak demektir.
export const KOVALAYAN = {
  sure: 5, // sn; halıcının peşinde kaldığı süre
  sendeleme: 0.5, // sn; oyuncunun sallandığı süre
  yavaslama: 0.2, // sürtünmede hızın bu oranı kaybedilir
  siyirma: 0.4, // m; x'te bundan az değen çarpma önden de olsa sürtünme sayılır
  yakinZ: 2.5, // m; peşindeyken oyuncunun bu kadar arkasında
  uzakZ: 12, // m; peşinde değilken kameranın arkasında, görünmez
  takipHizi: 3,
  geriKalma: 2, // m/sn; peşinden vazgeçince oyuncudan bu hızla geri düşer (yakın → kamera arkası ~2 sn)
};

export const ALTIN = {
  havuz: 50, // ekranda aynı anda olabilecek en fazla altın (uçan halının altın yağmuru en çok ister)
  diziOlasiligi: 0.6, // bir engel satırıyla birlikte altın dizisi gelme olasılığı
  yayOlasiligi: 0.5, // satırda alçak engel varsa dizinin onun üstünde yay olma olasılığı
  diziBoyu: 5,
  aralik: 2, // m; düz sıradaki iki altın arası
  siraOnu: 3, // m; düz sıra engel satırının bu kadar önünden başlar
  toplamaPayi: 0.9, // m; oyuncu merkezine x ve y'de bu kadar yakın altın toplanır
  donmeHizi: 3, // rad/sn
  yaricap: 0.3, // m; sikke
  kalinlik: 0.05,
};

// Güçlendirmeler: engel satırının boş şeridinde, aralarında `aralik` metre olacak şekilde çıkar.
// boy: modelin en uzun kenarı; yukseklik: yerden; arkasında kendi renginde parıltı (hale, m).
export const GUC = {
  ilk: 150, // m; ilk güçlendirmenin çıktığı mesafe
  aralik: { min: 250, max: 450 }, // m
  boy: 0.7,
  yukseklik: 0.9,
  suzulme: { genlik: 0.15, hiz: 3 }, // m, rad/sn; yukarı aşağı süzülür
  donme: 2, // rad/sn
  toplamaPayi: 1, // m; oyuncu merkezine x ve y'de bu kadar yakınsa alınır
  hale: 1.8,
  renk: { nazar: '#2E86DE', lokum: '#F28AB2', ucan_hali: '#FFD27A' },
  sure: { lokum: 15, ucan_hali: 15 }, // sn
  uyari: 3, // sn; süreli güçlendirme bitmeden bu kadar önce simgesi yanıp sönmeye başlar
  yanipHizi: 12, // rad/sn (~2 kez/sn)
  sonme: 1, // sn; simge son bu kadar sürede yavaşça kaybolur
};
// Süreli güçlendirme simgesinin parlaklık çarpanı (0–1): son `uyari` sn'de yanıp söner.
export const yanipSonme = (kalan: number) =>
  kalan > GUC.uyari ? 1 : 0.55 + 0.45 * Math.cos((GUC.uyari - kalan) * GUC.yanipHizi);
// Uçan halı: oyuncu `yukseklik` m'ye çıkar (engellerin üstü), engel çıkmaz, yolda havada altın sıraları
// olur. Bitince yavaşça iner. yukselme: yükselme / inme hızı; kamera yüksekliğin bu oranı kadar kalkar.
// inisPayi (sn): bitmeden bu kadar önce (+ engelin yetişme süresi) engeller yeniden çıkmaya başlar,
// ilk engel geldiğinde oyuncu yere inmiş olur. boy: halının uzun kenarı. ust: halı modeli dalgalı (~0,37 m kalın),
// ortasının üst yüzeyi model merkezinden ~5 cm aşağıda; model ayağın bu kadar üstüne konur, ayak yüzeye ~2 cm gömülür (m).
// Uçan halıda denge duruşu (kodla, bekleme klibinin üstüne). rad; hiz: yalpalama sıklığı (rad/sn).
export const DENGE = { kol: 1.2, kolSalla: 0.35, bel: 0.15, hiz: 3 };
// inisHizi: inişte en az bu hızla alçalır (m/sn), yoksa üstel iniş yerin hemen üstünde uzun sürüyordu;
// kosmaYuksekligi: inerken bu yüksekliğin altında koşmaya başlar (m).
export const UCAN_HALI = { yukseklik: 2.6, yukselme: 3, inisHizi: 1.5, kosmaYuksekligi: 0.5, kamera: 0.6, inisPayi: 1.5, boy: 1.7, ust: 0.03, dalga: 0.08 };
// Nazar boncuğu takılıyken oyuncunun çevresinde döner. Bir çarpmayı affedince çarpılan engel patlar:
// parçalar saçılır (parcaSure sn), parıltı patlama.boy m'ye büyüyüp patlama.sure sn'de söner.
export const NAZAR = {
  boy: 0.35, // m
  yaricap: 0.75, // m; dönme çemberi
  yukseklik: 0.3, // m; oyuncu merkezinin üstünde
  donme: 3, // rad/sn
  parca: 24,
  parcaBoy: 0.12, // m
  parcaHizi: 6, // m/sn
  parcaSure: 0.8,
  patlama: { boy: 5, sure: 0.4 },
};

// Lokum: altın mıknatısı. Oyuncunun menzil m önüne kadarki altınlar her karede kalan yolun
// 1 - e^(-cekim·dt) kadarını oyuncuya doğru gider.
export const LOKUM = { menzil: 20, cekim: 6 };

export const ALTIN_PUANI = 10; // skor = metre + altın × bu
export const skorHesapla = (mesafe: number, altin: number) => Math.floor(mesafe) + altin * ALTIN_PUANI;

// Halıcının engel geçişi (kodla; klibi yok): alçak engelin üstünden zıplar, lambanın altından
// belini büküp geçer. Engel ortası tam altına geldiğinde hareketin ortasında olur.
export const HALICI_ENGEL = {
  sure: 0.6, // sn; zıplama / eğilme süresi
  yukseklik: 1.3, // m; zıplamanın tepesi (alçak engel 1 m)
  egilme: 0.7, // rad; bel ve göğüs kemiği ayrı ayrı bu kadar öne bükülür
  // Tam boy engelden yanındaki şeride kaçar: engel bu kadar saniye uzaktayken başlar; kacisHizi şerit geçiş hızı.
  kacis: 0.8,
  kacisHizi: 8,
};

// Yakalanma sahnesi: turist düşer, halıcı koşup yetişir ve sevinir; kamera arkadan yana döner.
// Kamera yanda durur: önden bakınca çarpılan engel (lamba, halı) karakterleri kapatıyordu.
export const YAKALANMA = {
  kameraSure: 1.2, // sn; kameranın dönüp yaklaşması
  kameraAci: 1.6, // rad; arkadan (0) yana doğru dönüş, ~92° (engelin biraz önünde biter)
  kameraYan: 3, // m; oyuncunun yanından açılma (koridorun ortasına doğru; duvar x = 4,2)
  kameraUzaklik: 4, // m; dönüş yayının z'deki yarıçapı
  kameraYukseklik: 2.8,
  haliciHizi: 8, // m/sn; oyuncuya koşarken
  haliciMesafe: 1.3, // m; oyuncunun bu kadar arkasında durur
  sevincSure: 1.8, // sn; sevinçten sonra sonuç ekranı açılır
};

export const MENU_AKISI = 3; // ana menünün arkasındaki çarşının akış hızı (m/sn)

export const KAMERA = {
  yukseklik: 3.5,
  geriMesafe: 6, // oyuncunun ne kadar arkasında
  ileriBakis: 8, // oyuncunun ne kadar önüne bakıyor
  takipHizi: 6, // büyüdükçe kamera oyuncuya daha sıkı yapışır
};

// Gölge ve bloom yok. Dükkân, tavan, zemin ve eşya modellerinde ışık dokuya pişmiş (ışıksız malzeme);
// bu iki ışık yalnızca kemerleri, altını, oyuncuyu ve kutuları aydınlatır.
export const ISIK = {
  ortam: { renk: '#FFE3BF', guc: 0.9 },
  yon: { renk: '#FFC987', guc: 1.2 },
  hale: { renk: '#FFB347', opaklik: 0.5 }, // lambaların çevresindeki parıltı (saydam düzlem / sprite)
  lambaParlakligi: 1.35, // lamba modelinin rengi bu kadar parlatılır: kendi ışığını veriyor görünür
};

export const RENKLER = {
  sis: '#B9763F', // sıcak turuncu; arka plan da bu renk, koridorun ucu sise karışır
  cizgi: '#8A6A3E', // eskimiş pirinç: taş zemine gömülü şerit, göze batmaz
  altin: '#E3B23C',
};
