# Proje Durumu

> Yeni oturumda Claude'un okuduğu **tek ilerleme dosyası.**
> Her `/sprint-bitir` sonunda **baştan yazılır, sonuna eklenmez.** En fazla ~50 satır.
> Eski ayrıntılar `docs/sprint-raporlari/` içinde arşivde durur, komutlar onları okumaz.

| | |
|---|---|
| Son tamamlanan sprint | 1 — İskelet: küp karakter, 3 şerit |
| Aktif sprint | Sprint 2 (başlangıç: 2026-10-21) |
| Sıradaki | Sprint 2 — Sonsuz yol, zıplama, eğilme |
| Son güncelleme | 2026-10-21 |

## Oyunda şu an neler çalışıyor (en fazla 8 madde)

- Ekranlar: geçici menü ("Oyna") → oyun ekranı.
- Sahne: zemin, ışık, sis, küp oyuncu; kamera arkadan yumuşak takip.
- Hareket: sağa/sola kaydırma ile 3 şerit (40 pt eşik, kaydırma başına bir şerit).
- Akan zemin: kesikli şerit çizgileri `KOSU_HIZI` ile kayıyor.

## Önemli teknik kararlar (en fazla 8 madde)

- **Expo SDK 57'de kal:** telefondaki Expo Go 58'i açmıyor. Paketleri `npx expo install` ile kur.
- **three `~0.185.1`'de sabit:** 0.186 RN'de açılışta çöküyor (`process.emitWarning`).
- R3F girişi `@react-three/fiber/native`; ayar sayıları `src/oyun/sabitler.ts`'te.
- Kaydırma: gesture-handler **2.x** `Gesture.Pan()`, Canvas'ın üstündeki şeffaf katmanda.
- Şerit ve pozisyonlar `useRef`'te; `useFrame` içinde `1 - e^(-hız·delta)` ile lerp.
- Oyun ekranında iOS geri kaydırması kapalı (`gestureEnabled: false`).

## Devreden görevler

- Yok

## Bilinen hatalar / dikkat (en fazla 5 madde)

- iPhone'da oyundan menüye dönüş yok (geri kaydırma kapalı); Sprint 3'teki "oyun bitti" ile gelecek.
- Android'de sistem geri hareketi ekran kenarından çalışır; kaydırmalar ortadan başlamalı.
