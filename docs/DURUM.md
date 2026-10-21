# Proje Durumu

> Yeni oturumda Claude'un okuduğu **tek ilerleme dosyası.**
> Her `/sprint-bitir` sonunda **baştan yazılır, sonuna eklenmez.** En fazla ~50 satır.
> Eski ayrıntılar `docs/sprint-raporlari/` içinde arşivde durur, komutlar onları okumaz.

| | |
|---|---|
| Son tamamlanan sprint | 3 — Engeller, çarpışma, oyun bitti |
| Aktif sprint | Sprint 4 (başlangıç: 2026-10-21) |
| Sıradaki | Sprint 4 — Altın, skor, rekor, kovalayan mantığı |
| Son güncelleme | 2026-10-21 |

## Oyunda şu an neler çalışıyor (en fazla 8 madde)

- Ekranlar: geçici menü ("Oyna") → oyun; ⏸ ve "Devam" perdesi; "Yakalandın!" perdesi (mesafe, Tekrar oyna, Ana menü).
- Sahne: zemin, ışık, sis (20–70 m), küp oyuncu; kamera arkadan, x'te yumuşak takip.
- Yol: 8 × 16 m parça havuzu, arkada kalan öne taşınıyor (sonsuz).
- Hız: 10 → 25 m/sn (~100 sn'de), mesafe birikiyor.
- Hareket: 3 şerit, zıplama (2 m / 0.7 sn), eğilme (0.8 sn yarı boy), havada aşağı → hızlı iniş + eğilme.
- Engeller: alçak (zıpla), lamba (eğil), tam boy (şerit değiştir); 24 kutuluk havuz, satırlar 70 m'de belirir.
- Satır üretici: 1–3 engel, üçü birden tam boy olamaz; zorlukla satır aralığı 1.6 → 0.9 sn, engel sayısı artar.
- Çarpışma: AABB, oyuncu kutusu biraz küçük; çarpınca oyun biter.

## Önemli teknik kararlar (en fazla 8 madde)

- **Expo SDK 57'de kal:** telefondaki Expo Go 58'i açmıyor. Paketleri `npx expo install` ile kur.
- **three `~0.185.1`'de sabit:** 0.186 RN'de açılışta çöküyor (`process.emitWarning`).
- R3F girişi `@react-three/fiber/native`; ayar sayıları `src/oyun/sabitler.ts`'te, zorlukla değişenler `{ ilk, son }` + `zorlukla(d, hiz)`.
- zustand (`src/store/oyun.ts`): `durum` + `sonMesafe` (sadece `bitir(mesafe)` yazar). `useFrame`'de `getState().durum` okunur, `oynuyor` değilse kare atlanır.
- Kare başı değişenler ref'te: `girdi` (`serit/zipla/egil`), `kosu` (`hiz/mesafe`, Yol günceller). Oyuncu mesh ref'i Sahne'de, Engeller çarpışmada okur. `src/oyun/` için `react-hooks/immutability` kapalı.
- Tekrar oyna: `girdi`/`kosu` ref'leri sıfırlanır, Sahne'deki `<group key={tur}>` oyun nesnelerini yeniden kurar (Canvas kalır).
- Havuzlar: gizli (`visible=false`) mesh boş sayılır; engel kutusu 1×1×1 geometri, boyut `scale`'de (çarpışma da scale'den hesaplanır).
- `useFrame`'de `dt = min(delta, MAKS_DELTA)`; lerp `1 - e^(-hız·dt)`; kaydırma gesture-handler `Gesture.Pan()`, Canvas üstü şeffaf katman.

## Devreden görevler

- Yok

## Bilinen hatalar / dikkat (en fazla 5 madde)

- İlk engel oyun başında ~7 sn sonra görünür (70 m'de doğuyor).
- Android'de sistem geri hareketi ekran kenarından çalışır; kaydırmalar ortadan başlamalı.
- Uygulama arka plana gidince otomatik duraklatma yok.
