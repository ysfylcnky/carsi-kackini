# Proje Durumu

> Yeni oturumda Claude'un okuduğu **tek ilerleme dosyası.**
> Her `/sprint-bitir` sonunda **baştan yazılır, sonuna eklenmez.** En fazla ~50 satır.
> Eski ayrıntılar `docs/sprint-raporlari/` içinde arşivde durur, komutlar onları okumaz.

| | |
|---|---|
| Son tamamlanan sprint | 6 — Karakterler ve animasyonlar |
| Aktif sprint | Sprint 7 (başlangıç: 2026-10-28) |
| Sıradaki | Sprint 7 — Güçlendirmeler, ses, titreşim |
| Son güncelleme | 2026-10-28 |

## Oyunda şu an neler çalışıyor (en fazla 8 madde)

- Ekranlar: geçici menü (rekor + toplam altın, "Oyna") → oyun; ⏸/"Devam" perdesi; yakalanma sahnesi → "Halıyı aldın! 🧞" perdesi (skor, mesafe, altın, rekor, "Yeni rekor!", Tekrar oyna, Ana menü).
- Çarşı: 4 dükkân 32 m'ye kadar 3D Meshy modeli, uzakta 2D doku (LOD); üstte taş örgü, İznik çinili tonoz, taş kemerler, taş zemin, dükkân önü süsleri. Sıcak turuncu sis, lamba haleleri. iPhone'da 60 FPS, ~170k üçgen.
- Turist (oyuncu): Meshy rig'li model + sırt çantası, mavi şort, ayak altı gölge. Klipler: koşma (yol hızıyla hızlanır), zıplama, kayma, düşme; sendeleme kodla. 0,12 sn geçişler.
- Hareket: 3 şerit, zıplama (2 m / 0,7 sn), kayma (0,8 sn, ardından 0,3 sn bekleme), havada aşağı → hızlı iniş. Hız 10 → 25 m/sn.
- Engeller: alçak (çuval / halı → zıpla), lamba (zincirle gergiye asılı → eğil), tam boy (hâlâ mor kutu). Altınlar: sikke, 5'li sıra ya da zıplama yayı. Skor = metre + altın × 10.
- Halıcı amca: yandan sürtünmede 5 sn arkada koşar (koşma klibi), sonra yavaşça geri düşer; alçak engelin üstünden zıplar, lambanın altından eğilir (kodla). Bu sürede ikinci sürtünme ya da önden çarpma → yakalanma.
- Yakalanma sahnesi: dünya durur, turist düşer, halıcı koşup yetişir ve sevinir, kamera arkadan yana döner (~3 sn), sonra sonuç perdesi.
- Rekor ve toplam altın AsyncStorage'da (`kayit`); geliştirme modunda HUD'da FPS / üçgen sayacı.

## Önemli teknik kararlar (en fazla 8 madde)

- **Expo SDK 58** (telefondaki Expo Go ile aynı), paketler `npx expo install` ile. **three `~0.185.1`'de sabit** (0.186 RN'de çöküyor).
- Ayar sayıları `src/oyun/sabitler.ts`'te; zorlukla değişenler `{ ilk, son }` + `zorlukla(d, hiz)`. Karakter / animasyon ayarları `KARAKTER`, `ANIM`, `SENDELEME`, `HALICI_ENGEL`, `YAKALANMA`.
- zustand durumları: `menu | oynuyor | durdu | yakalandi | bitti`. `bitir()` sonuçları yazar ve `yakalandi` yapar; Kovalayan sahne bitince `sonucuGoster()` çağırır. `useFrame`'de `getState().durum` okunur.
- Kare başı değişenler ref'te (`girdi`, `kosu`). Tekrar oyna: `<group key={tur}>` oyun nesnelerini yeniden kurar.
- Karakterler (`karakterler.ts` → `useKarakter`): useLoader önbelleği, sahne bir kez hazırlanır (ışıksız malzeme, çanta), mixer her kurulumda yeni. Model görünüş, çarpışma oyuncuda görünmez 1 m küp. Kemik adlarında `:` yok (`mixamorigHips`). Model +z'ye bakar → `rotation-y = π`.
- Klipte kalça yere inerse (`ANIM.kalcaPayi`) model kaldırılır. Meshy klibi yoksa hareket kodla kemiğe eklenir (`mixer.update`'ten sonra `rotateX`).
- **Doku kopyalama (`texture.clone()`) yok:** R3F native'de kopya siyah çıkıyor; farklı tekrar gerekiyorsa UV ölçeklenir (`uvOlcekle`).
- Havuzlar: gizli mesh boş sayılır; engel tipi `userData.tip`, havuz listesi Sahne'deki `engeller` ref'iyle Kovalayan'a gider.

## Devreden görevler

- Yok

## Bilinen hatalar / dikkat (en fazla 5 madde)

- 3D dükkân geçişi (LOD) göze batıyor, lamba gergi çubuğu düz siyah → `SPRINTLER.md` "Sonraya".
- Sprint 5–6 Android'de test edildiği bildirilmedi (sadece iPhone).
- Yakalanma sahnesinde halıcı, oyuncunun hemen önce atladığı engelin içinde durabilir; tam boy engelden kaçmaz.
- Android'de sistem geri hareketi ekran kenarından çalışır; kaydırmalar ortadan başlamalı.
- Uygulama arka plana gidince otomatik duraklatma yok.
