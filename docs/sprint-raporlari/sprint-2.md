# Sprint 2 Raporu — Sonsuz yol, zıplama, eğilme

| Tarih | Durum |
|---|---|
| 2026-10-21 → 2026-10-21 | ✅ Tamamlandı |

## Yapılanlar

| Görev | Not |
|---|---|
| zustand store | `src/store/oyun.ts`: `durum` (`menu`/`oynuyor`/`durdu`/`bitti`). Hız ve mesafe kare başı değiştiği için store yerine `kosu` ref'inde. |
| Yol parçaları | 8 × 16 m parça havuzu; kameranın arkasına geçen parça en öne taşınıyor. |
| Hız artışı | 10 → 25 m/sn, 0.15 m/sn² ivme. `delta` 0.1 sn ile sınırlı. |
| Zıplama | 2 m / 0.7 sn; yükseklik `v₀t − ½gt²` formülüyle, her zıplama aynı. |
| Eğilme + hızlı iniş | Yerde 0.8 sn yarı boy; havada aşağı → 20 m/sn iniş. Eğilirken zıplamak eğilmeyi bitirir. |
| Duraklat / devam | Sağ üstte ⏸; `durdu` iken `useFrame` ve kaydırmalar çalışmıyor. |
| Girdi | Tek `girdi` ref'i (`serit`, `zipla`, `egil`): kaydırma bayrak koyar, Oyuncu okuyup temizler. Baskın eksen yönü belirler. |

## Devredenler

| Görev | Neden |
|---|---|
| — | Yok. (🎨 Model kaynakları listesi kod dışı paralel iş.) |

## Kontrol sonuçları

| tsc | lint | expo-doctor | iPhone | Android |
|---|---|---|---|---|
| ✅ | ✅ | ✅ 21/21 | ✅ | ✅ |

## Öğrendiklerim / zorlandığım yerler

- React Compiler lint kuralı (`react-hooks/immutability`), prop olarak gelen ref'i `useFrame` içinde değiştirmeyi hata sayıyor; `src/oyun/` için kapatıldı.
- Zıplamada hızı her kare toplamak (Euler) kare hızına göre yüksekliği oynatıyor; süreye bağlı formül her seferinde aynı sonucu veriyor.
- Yeni RN'de `StyleSheet.absoluteFillObject` yok, `absoluteFill` nesne olarak yayılabiliyor.

## Commit'ler

```
87271ce feat(sprint-2): duraklat butonu ve devam ekranı eklendi
506b403 feat(sprint-2): aşağı kaydırınca eğilme ve havada hızlı iniş eklendi
6a6daee feat(sprint-2): yukarı kaydırınca zıplama eklendi
5132903 feat(sprint-2): koşu hızı zamanla artıyor, üst sınırlı
ae36b89 feat(sprint-2): yol parçaları nesne havuzuyla sonsuz akıyor
6b3e168 feat(sprint-2): zustand ile oyun durumu store'u eklendi
e1116ad chore(sprint-2): sprint başladı
```
