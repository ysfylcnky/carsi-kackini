# Proje Durumu

## DEVİR NOTU

_2026-11-28. Sprint 8 kapandı (`sprint-8` etiketi), Sprint 9 başlatılmadı; arada `205a2f1` atıldı. Aşağıdaki bölümlerle çelişirse bu not geçerli._

**1. Aktif sprint**
- Yok. Sıradaki Sprint 9. Hedef: sunuma hazır oyun; Türkçe sesler, arkadaşların yüzleriyle karakterler, göze batmayan çarşı (`docs/sprintler/sprint-9.md`).

**2. Biten görevler**
- Sprint 9 listesinden: hiçbiri.
- Sprint arası: menü müziği "Life of Riley" → "Desert City" (`205a2f1`). Menü ses düzeyi 0,5 → 0,25, çünkü parça ~6 dB daha yüksek. Ayarlar atfı, README, LISANSLAR güncel. Telefonda dinlenmedi; ayar `src/ses/ses.ts` `MUZIK_AYARI`.

**3. Yarım kalan görev: engel turistlerine arkadaş yüzleri**
- Kullanıcı 23 Kasım'da bilgisayarı kapatacağı için iş durdu. Karar verildi, kod yazılmadı, yarım dosya yok.
- Dokunulacak yerler: `src/oyun/karakterler.ts`, `src/oyun/Engeller.tsx`; modeller `assets/models/engeller/turist_foto | turist_gosterme | turist_selfie.glb`.
- Kontrol edildi: modellerde `mixamorig:Head` kemiği var (three'de adı `mixamorigHead`), ölçek animasyonu yok → kemiği büyütmek animasyonla çakışmaz.
- Eksik: 3 arkadaşın önden, düz ışıkta fotoğrafı (arka planı Claude silebilir) ve izinleri (fotoğraflar GitHub'a ve uygulamaya girecek; `LISANSLAR.md`'ye "izinli" yazılacak).

**4. Sıradaki adım**
- `/sprint 9` çalıştır, planı gösterip onay al.

**5. Sohbette alınan, kodda görünmeyen kararlar**
- Yüzler **fotoğraf maske** ile: büyütülmüş kafanın önüne, kemiğe bağlı, arka planı silinmiş fotoğraf yüzeyi. Neden: yüz tutarlılığı şart, fotoğraf birebir aynı kalır; büyük kafa komik durur; telefonu yormaz. Yandan düz görünür ama engeller önden gelir. `sprint-9.md`'deki Meshy maddesi bu yüzden eski.
- Neden gerekli: insan engeller ve yüzleri küçük, kıyafetler sade; hız artınca yolla karışıp zor fark ediliyor.
- Koyu dış çizgi Claude'un önerisi; kullanıcı henüz onaylamadı.
- Menü müziği oyun müziğine (Jalandhar) yakın havada ama daha sakin olsun diye Desert City seçildi.
- Dağıtım sadece kullanıcının iPhone'unda Expo Go; APK'yı kullanıcı istemedi, iPhone build ücretli Apple hesabı gerektiriyor.
- Çaycı kaydı (`cayci`) kullanıcıdan onaylı, kalacak. Diğer Türkçe kayıtları kullanıcı tek tek yaptırıp `assets/sounds/kayitlar/` içine atacak; şu an orada sadece `cayci.ogg` var.

**6. Denenip vazgeçilenler / yapılmaması gerekenler**
- Yüz için elenen seçenekler: Meshy image-to-3D (yüzü tam tutturamaz, kredi ve zaman), kafa dokusuna boyama (Meshy dokusu parçalı, Blender'da elle iş). Denenmedi, seçilmedi.
- Menü müziği olarak beğenilmeyenler: Desert loop, Fool's Philosophy, Ibn Al-Noor (çok yavaş), Mystery Bazaar (esrarengiz), Life of Riley (değiştirilmesi istendi).
- Desert City'yi oyun müziği yapma: ritmi düşük bulundu. Eski film müziğini geri getirme: telifli.
- Tavan kemerleri: siyah-beyaz taş, koyu ahşap, duvara inen ayaklar beğenilmedi; şu anki açık meşe + kiriş + konsol "güzel" bulundu, dokunma.
- Yakalanınca hemen menü müziği başlatma (çarpmayı bastırıyor); "yandın" ezgisi beğenildi, dokunma.
- iPhone'da önemli titreşimi Haptics'e çevirme (titremiyor, `Vibration` çalışıyor).

**7. Bilinen hatalar**
- Dükkânlar 2D → 3D "pat" diye geçiyor; kullanıcı "çok ama çok kötü" diyor. `src/oyun/Carsi.tsx`: `LOD_MESAFESI`, `lod.addLevel`.
- "Oyna"ya basınca sahne kurulurken kısa donma.
- Oyun sonu çığlığı 0,3 sn, yetersiz (kayıt bekleniyor).
- Lamba gergi çubuğu düz siyah.
- Sessiz mod, kulaklık ve ayarların kalıcılığı telefonda doğrulanmadı.
- Telifli eski müzik Sprint 7 commit'lerinde, git geçmişinde duruyor.
- Aşağıda "menü Life of Riley" yazan satır eski; doğrusu Desert City.

**8. Commit edilmemiş değişiklikler**
- Yok. Not yazılmadan önce çalışma alanı temizdi; bu not "Devir notu: Sprint 9 öncesi" commitiyle girdi.
- Push edilmemiş commit yok: `205a2f1` de bu notla birlikte gönderildi.
- Git'e girmeyen (`.gitignore`): `assets/models/ham/` (4 ham dükkân modeli, ~90 MB). Sadece bu bilgisayarda; başka bilgisayara geçilirse elle taşınmalı.

---

> Yeni oturumda Claude'un okuduğu **tek ilerleme dosyası.**
> Her `/sprint-bitir` sonunda **baştan yazılır, sonuna eklenmez.** En fazla ~50 satır.
> Eski ayrıntılar `docs/sprint-raporlari/` içinde arşivde durur, komutlar onları okumaz.

| | |
|---|---|
| Son tamamlanan sprint | 8 — Menü, cila, performans (kısmen; dağıtım iptal) |
| Aktif sprint | — |
| Sıradaki | Sprint 9 — Teslim hazırlığı: sesler, yüzler, dükkân geçişi |
| Son güncelleme | 2026-11-16 |

## Oyunda şu an neler çalışıyor (en fazla 8 madde)

- Ekranlar: ana menü (arkada akan çarşı, logo, rekor / altın, Oyna / Nasıl oynanır / Ayarlar) → oyun (⏸, arka plana gidince otomatik durur) → yakalanma sahnesi → "Halıyı aldın! 🧞". Nasıl oynanır: 4 kart. Ayarlar: müzik / efekt / titreşim, kalıcı, müzik atfı.
- Görünüm: Cinzel Decorative + Nunito fontları, kemer + "Ç" ikonu ve açılış ekranı. Çarşı: 4 dükkân yakında 3D, uzakta 2D (LOD), çinili tonoz, açık meşe kemerler duvar boyu kirişe ve konsollara oturur, turuncu sis. iPhone 60 FPS, ~184k üçgen.
- Turist (oyuncu) ve halıcı: Meshy rig'li modeller; koşma, zıplama, kayma, düşme, bekleme; kodla sendeleme ve uçan halıda denge.
- Hareket: 3 şerit, zıplama, art arda kayma, havada aşağı → hızlı iniş. Hız 10 → 25 m/sn.
- Engeller: alçak (çuval / halı), lamba, animasyonlu insanlar (çaycı yürür ve "Abi bi çay iç!" der, hamal, 3 turist, flaş). Altın sırası / yayı. Skor = metre + altın × 10.
- Güçlendirmeler: 🧿 nazar, 🍬 lokum (mıknatıs), 🧞 uçan halı (iniş sonunda koşmaya geçer); HUD'da süre çubuğu.
- Halıcı: yandan sürtünmede 5 sn kovalar; ikinci sürtünme / önden çarpma → yakalanma: müzik susar, çarpma + çığlık + Hicaz "yandın" ezgisi.
- Ses ve titreşim: menü "Life of Riley", oyun "Jalandhar" (hızla hızlanır). Hafif olaylar Haptics, çarpma / sürtünme `Vibration`. Sessiz anahtarına uyar.

## Önemli teknik kararlar (en fazla 8 madde)

- **Expo SDK 58**, paketler `npx expo install` ile. **three `~0.185.1`'de sabit** (0.186 RN'de çöküyor). Dağıtım: sadece kullanıcının iPhone'unda **Expo Go** (APK / iPhone build iptal; `eas.json` duruyor).
- Ayar sayıları `src/oyun/sabitler.ts`'te; zorlukla değişenler `{ ilk, son }` + `zorlukla(d, hiz)`. Fontlar `src/ui/fontlar.ts` (`FONT.baslik / govde / kalin`, özel fontta `fontWeight` yok).
- zustand durumları: `menu | oynuyor | durdu | yakalandi | bitti`. Oyun, Sahne'deki `Hazir` çağırınca başlar; tekrar oyna `<group key={tur}>`. Kare başı değişenler ref'te (`girdi`, `kosu`).
- Modeller: modül düzeyinde `useLoader.preload`. Işıksız `MeshBasicMaterial`. **`texture.clone()` yok** (siyah); tekrar UV ile (`uvYaz`). Menü sahnesi `dispose={null}` (ortak önbelleği silmesin).
- Karakterler: Mixamo kemik adları, model +z'ye bakar. Engel insanları `SkeletonUtils.clone`, kendi mixer'ı, `frustumCulled = false`.
- R3F native: ısınma için `gl.compile` + `gl.initTexture`; ekran dışı hedefe çizmek iPhone'u donduruyor.
- Ses (`src/ses/ses.ts`): oyun kodu `olay('ad')` der; efekt başına 3 çalar. iOS .ogg çalmaz → wav / mp3; kullanıcı kayıtları `assets/sounds/kayitlar/`, kırpılmış wav `assets/sounds/`. iPhone'da Haptics titremiyor → önemli olaylar `Vibration`.
- Varlık araçları (projeye eklenmez): ffmpeg, Pillow, numpy geçici venv'de; `npx @gltf-transform/cli`. Müzik: incompetech (CC BY 4.0, atıf zorunlu); OpenGameArt otomatik indirmeyi engelliyor.

## Devreden görevler

- Türkçe çarpma tepkileri ve uzun oyun sonu çığlığı (kayıt listesi `sprint-9.md`'de).
- Sessiz mod + kulaklık doğrulaması; README ekran görüntüleri; 30-60 sn oynanış videosu.

## Bilinen hatalar / dikkat (en fazla 5 madde)

- Dükkânlar uzakta 2D → yakında 3D'ye "pat" diye geçiyor (Sprint 9).
- "Oyna"ya basınca sahne kurulurken kısa donma.
- Lamba gergi çubuğu düz siyah → `SPRINTLER.md` "Sonraya".
- Oyun sonu çığlığı 0,3 sn, yetersiz (kayıt bekleniyor).
- Eski telifli oyun müziği Sprint 7 commit'lerinde git geçmişinde duruyor (dosya kaldırıldı).
