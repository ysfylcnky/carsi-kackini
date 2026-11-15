# Proje Durumu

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
