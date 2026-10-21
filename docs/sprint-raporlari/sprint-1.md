# Sprint 1 Raporu — İskelet: küp karakter, 3 şerit

| Tarih | Durum |
|---|---|
| 2026-10-21 → 2026-10-21 | ✅ Tamamlandı |

## Yapılanlar

| Görev | Not |
|---|---|
| Expo projesi | Expo Router + TS şablonu geçici klasörde kuruldu, repoya taşındı. Bizim README korundu. |
| Şablon temizliği | Sadece `app/index.tsx` (geçici menü) ve `app/oyun.tsx` kaldı. |
| 3D paketleri | `@react-three/fiber/native` 9.8.2, three, expo-gl, expo-asset, expo-file-system. |
| Sahne | Zemin, ışık, sis, küp oyuncu (`src/oyun/Sahne.tsx`, `Oyuncu.tsx`). |
| Kamera | Arkadan ve yukarıdan, x'te yumuşak takip. |
| Şerit değiştirme | gesture-handler Pan, 40 pt eşik, kaydırma başına bir şerit, `delta` ile lerp. |
| Akan zemin | Kesikli çizgiler tek grupta kayıp başa sarıyor (`Yol.tsx`). |
| Ek | ESLint kuruldu. |

## Devredenler

| Görev | Neden |
|---|---|
| — | Hepsi bitti |

## Kontrol sonuçları

| tsc | lint | expo-doctor | iPhone | Android |
|---|---|---|---|---|
| ✅ | ✅ | ✅ 21/21 | ✅ | ✅ |

## Öğrendiklerim / zorlandığım yerler

- Telefondaki Expo Go SDK 58'i açmadı, güncelleme de yoktu → proje **SDK 57**'ye düşürüldü.
- SDK 57'de gesture-handler 2.x var: 3.x'teki `usePanGesture` yerine `Gesture.Pan()` kullanılıyor.
- three **0.186** açılışta `process.emitWarning` çağırıyor, RN'de bu fonksiyon yok → "undefined is not a function". three **0.185.1**'e sabitlendi.
- iOS'ta Stack'in "kaydırarak geri" hareketi sağa kaydırmayı yutuyordu → oyun ekranında `gestureEnabled: false`.
- `useFrame` içinde `1 - e^(-hız·delta)` ile lerp kare hızından bağımsız oluyor.

## Commit'ler

```
2360844 fix(sprint-1): oyun ekranında iOS geri kaydırması kapatıldı, sağa kaydırma oyuna kaldı
cef8167 fix(sprint-1): three 0.185.1'e sabitlendi, 0.186 React Native'de açılışta çöküyordu
59bb383 fix(sprint-1): Expo SDK 57'ye geçildi, kaydırma gesture-handler 2.x API'sine uyarlandı
7484895 chore(sprint-1): ESLint kuruldu, R3F prop uyarıları 3D klasöründe kapatıldı
92b3477 feat(sprint-1): zemindeki şerit çizgileri sabit hızla akıyor
5a0dcd4 feat(sprint-1): sağa/sola kaydırma ile 3 şerit arası yumuşak geçiş
363e576 feat(sprint-1): kamera oyuncuyu arkadan takip ediyor
e9b5df5 feat(sprint-1): oyun ekranına 3D sahne, zemin, ışık ve küp oyuncu eklendi
dbe26b0 chore(sprint-1): three, React Three Fiber native ve expo-gl kuruldu
df5737b refactor(sprint-1): şablon ekranları temizlendi, geçici menü ve oyun ekranı eklendi
eda1dac chore(sprint-1): Expo Router TypeScript projesi oluşturuldu
4d0b2c1 chore(sprint-1): sprint başladı
```
