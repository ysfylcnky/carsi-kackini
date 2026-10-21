# Proje Durumu

> Yeni oturumda Claude'un okuduğu **tek ilerleme dosyası.**
> Her `/sprint-bitir` sonunda **baştan yazılır, sonuna eklenmez.** En fazla ~50 satır.
> Eski ayrıntılar `docs/sprint-raporlari/` içinde arşivde durur, komutlar onları okumaz.

| | |
|---|---|
| Son tamamlanan sprint | 2 — Sonsuz yol, zıplama, eğilme |
| Aktif sprint | Sprint 3 (başlangıç: 2026-10-21) |
| Sıradaki | Sprint 3 — Engeller, çarpışma, oyun bitti |
| Son güncelleme | 2026-10-21 |

## Oyunda şu an neler çalışıyor (en fazla 8 madde)

- Ekranlar: geçici menü ("Oyna") → oyun ekranı; sağ üstte ⏸ ve "Devam" perdesi.
- Sahne: zemin, ışık, sis, küp oyuncu; kamera arkadan, x'te yumuşak takip.
- Yol: 8 × 16 m parça havuzu, arkada kalan parça öne taşınıyor (sonsuz).
- Hız: 10 → 25 m/sn (~100 sn'de), mesafe birikiyor.
- Hareket: sağa/sola 3 şerit, yukarı zıplama (2 m / 0.7 sn), aşağı eğilme (0.8 sn yarı boy), havada aşağı → hızlı iniş.

## Önemli teknik kararlar (en fazla 8 madde)

- **Expo SDK 57'de kal:** telefondaki Expo Go 58'i açmıyor. Paketleri `npx expo install` ile kur.
- **three `~0.185.1`'de sabit:** 0.186 RN'de açılışta çöküyor (`process.emitWarning`).
- R3F girişi `@react-three/fiber/native`; ayar sayıları `src/oyun/sabitler.ts`'te.
- zustand (`src/store/oyun.ts`) sadece `durum`; `useFrame` içinde `useOyun.getState().durum` ile okunur, `oynuyor` değilse kare atlanır.
- Kare başı değişenler ref'te: `girdi` (`serit/zipla/egil`, kaydırma koyar, Oyuncu temizler), `kosu` (`hiz/mesafe`, Yol günceller). `src/oyun/` için `react-hooks/immutability` lint kuralı kapalı.
- `useFrame`'de `dt = min(delta, MAKS_DELTA)`; lerp `1 - e^(-hız·dt)`; zıplama yüksekliği süreden formülle.
- Kaydırma: gesture-handler 2.x `Gesture.Pan()`, X ve Y eşiği, baskın eksen yönü belirler; Canvas üstündeki şeffaf katmanda.
- Oyuncunun eğilme boyu `kup.scale.y`'de; Sprint 3 çarpışma kutusu bunu kullanmalı.

## Devreden görevler

- Yok

## Bilinen hatalar / dikkat (en fazla 5 madde)

- iPhone'da oyundan menüye dönüş yok (geri kaydırma kapalı); Sprint 3'teki "oyun bitti" ile gelecek.
- Android'de sistem geri hareketi ekran kenarından çalışır; kaydırmalar ortadan başlamalı.
- Uygulama arka plana gidince otomatik duraklatma yok.
