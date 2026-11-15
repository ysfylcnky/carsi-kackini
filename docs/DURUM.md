# Proje Durumu

> Yeni oturumda Claude'un okuduğu **tek ilerleme dosyası.**
> Her `/sprint-bitir` sonunda **baştan yazılır, sonuna eklenmez.** En fazla ~50 satır.
> Eski ayrıntılar `docs/sprint-raporlari/` içinde arşivde durur, komutlar onları okumaz.

| | |
|---|---|
| Son tamamlanan sprint | 7 — Güçlendirmeler, ses, titreşim |
| Aktif sprint | Sprint 8 (başlangıç: 2026-11-15) |
| Sıradaki | Sprint 8 — Menü, cila, performans, dağıtım |
| Son güncelleme | 2026-10-29 |

## Oyunda şu an neler çalışıyor (en fazla 8 madde)

- Ekranlar: geçici menü (rekor + toplam altın, "Oyna", "Ayarlar") → oyun; ⏸/"Devam"; yakalanma sahnesi → "Halıyı aldın! 🧞" perdesi. Ayarlar: müzik / efekt / titreşim aç-kapa, kalıcı.
- Çarşı: 4 dükkân yakında 3D, uzakta 2D doku (LOD); çinili tonoz, taş kemer ve zemin, pirinç şerit çizgileri, turuncu sis. iPhone'da 60 FPS, ~190k üçgen.
- Turist (oyuncu) ve halıcı: Meshy rig'li modeller, klipler (koşma, zıplama, kayma, düşme, bekleme), kodla sendeleme ve uçan halıda denge.
- Hareket: 3 şerit, zıplama (2 m / 0,7 sn), art arda kayma (0,8 sn), havada aşağı → hızlı iniş. Hız 10 → 25 m/sn.
- Engeller: alçak (çuval / halı), lamba (eğil), tam boy animasyonlu insanlar (çaycı yürür, hamal, 3 turist, flaş). Çarpınca tepki + kısa çığlık. Altın sırası / yayı. Skor = metre + altın × 10.
- Güçlendirmeler (yolda tek tek, 250–450 m arayla): 🧿 nazar bir çarpmayı affeder (engel patlar), 🍬 lokum 15 sn mıknatıs, 🧞 uçan halı 15 sn havada + altın yağmuru. HUD'da süre çubuğu; sonda yanıp söner.
- Halıcı: yandan sürtünmede 5 sn kovalar, insanlardan kaçar; ikinci sürtünme / önden çarpma → yakalanma sahnesi.
- Ses ve titreşim: efektler, menü ve oyun müziği (hızla hızlanır), expo-haptics. Sessiz anahtarına uyar. Rekor, toplam altın, ayarlar AsyncStorage'da.

## Önemli teknik kararlar (en fazla 8 madde)

- **Expo SDK 58** (Expo Go ile aynı), paketler `npx expo install` ile. **three `~0.185.1`'de sabit** (0.186 RN'de çöküyor).
- Ayar sayıları `src/oyun/sabitler.ts`'te; zorlukla değişenler `{ ilk, son }` + `zorlukla(d, hiz)`.
- zustand durumları: `menu | oynuyor | durdu | yakalandi | bitti`. Oyun, Sahne'deki `Hazir` bileşeni (Suspense içi) çağırınca başlar; tekrar oyna `<group key={tur}>` ile yeniden kurar. Kare başı değişenler ref'te (`girdi`, `kosu`; güçler `kosu.guc`, uçuş `kosu.ucus`).
- Modeller: modül düzeyinde `useLoader.preload` (dizi, `useLoader`'a verilenle aynı olmalı). Işıksız `MeshBasicMaterial`. **`texture.clone()` yok** (R3F native'de siyah); tekrar UV ile.
- Karakterler: Mixamo kemik adları, model +z'ye bakar. Engel insanları `SkeletonUtils.clone`, her biri kendi mixer'ı; `frustumCulled = false` (uzakta hesaplanan sınır küresi insanı görünmez yapıyordu).
- R3F native her `gl.render`'da kareyi ekrana gönderir: ısınma için çizme, `gl.compile` + `gl.initTexture` kullan; ekran dışı hedefe çizip dönmek iPhone'da ekranı donduruyor.
- Ses (`src/ses/ses.ts`): oyun kodu sadece `olay('ad')` der; efekt başına 3 çalar sırayla, `seekTo(0).then(play)`. Müzik durumu store'dan izler; tempo adım adım (iOS'ta `setPlaybackRate` takılır). iOS .ogg çalmaz → wav / mp3.
- Havuzlar: engel, altın, yol parçası; gizli = boş. Engel tipi `userData.tip`, insan `userData.insan`.

## Devreden görevler

- Esnaf sesleri: kullanıcının WhatsApp kayıtları ("Abi bi çay iç!" çaycıya yaklaşınca, çarpınca kısa Türkçe tepkiler "Hoop!", "Ayy!").
- Menü müziğini değiştir (Desert loop ve Fool's Philosophy beğenilmedi).
- İnsan engel modellerini sadeleştir (`gltf-transform simplify`, kullanıcı izni gerekli) → üçgen ~170k'ya.
- Telefonda doğrula: sessiz mod + kulaklık; ayarlar uygulama yeniden açılınca korunuyor.
- expo-doctor: 11 Expo paketinde yama sürümü farkı (`npx expo install --check`).

## Bilinen hatalar / dikkat (en fazla 5 madde)

- "Oyna"ya basınca sahne kurulurken kısa donma (modeller önceden yüklü, kurulum senkron).
- 3D dükkân geçişi (LOD) göze batıyor, lamba gergi çubuğu düz siyah → `SPRINTLER.md` "Sonraya".
- Sprint 5–7 Android'de test edildiği bildirilmedi (sadece iPhone).
- Android'de sistem geri hareketi ekran kenarından çalışır; kaydırmalar ortadan başlamalı.
- Uygulama arka plana gidince otomatik duraklatma yok.
