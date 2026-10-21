# Sprint 4 Raporu — Altın, skor, rekor, kovalayan mantığı

| Tarih | 2026-10-21 → 2026-10-21 | Durum | ✅ |
|---|---|---|---|

## Yapılanlar

| Görev | Not |
|---|---|
| Altınlar | 30'luk havuz; boş şeride 5'li düz sıra (engel satırının önünde) ya da alçak engelin üstünde zıplama yayı |
| Skor + HUD | Skor = metre + altın × 10; HUD `kosu` ref'ini 100 ms'de bir okur |
| Kayıt | AsyncStorage'da `kayit` anahtarı: `{ rekor, toplamAltin }`; ana menüde gösteriliyor |
| Kovalayan | Yandan sürtünme → geri sekme, %20 yavaşlama, sendeleme; halıcı 5 sn peşinde, bu sürede ikinci sürtünme → yakalandın |
| Yeni rekor | Bitiş ekranında ve oyun sırasında HUD'da mavi etiket |
| Sabitler | Sis, havuza dönüş, kovalayan, altın değerleri `sabitler.ts`'te; ilk engel ~3 sn'de |
| Hata düzeltmeleri | Hızlı sağ-sol kaydırmanın eğilme sayılması; yeni rekor etiketinin oyun içinde görünmemesi |

## Devredenler

| Görev | Neden |
|---|---|
| — | — |

## Kontrol sonuçları

| tsc | lint | expo-doctor | iPhone | Android |
|---|---|---|---|---|
| ✅ | ✅ | ✅ 21/21 | ✅ | ✅ |

## Öğrendiklerim / zorlandığım yerler

- Kare başı değişen skoru HUD'a `useFrame` içinde setState ile değil, `setInterval` ile ref'ten okuyarak taşıdım.
- Sürtünmeyi tam çarpmadan ayırmak: engel önceki karede zaten oyuncunun hizasındaysa ya da x'te çok az değiyorsa çarpma yandandır.
- Gesture-handler'da `onStart` anındaki yer değişimi hızlı kaydırmada güvenilmiyor; yön `onUpdate`'te eşik geçilince seçiliyor.
- Telefonda "rekoru geçince" kullanıcı etiketi oyun sırasında bekliyordu; test talimatı net yazılmalı.

## Commit'ler

```
bf96276 fix(sprint-4): yeni rekor oyun sırasında da gösteriliyor
848062c fix(sprint-4): hızlı sağ-sol kaydırma eğilme sayılmıyor
0d58176 refactor(sprint-4): sabitler toplandı, ilk engel daha erken geliyor
4f63ec6 feat(sprint-4): oyun bitti ekranında skor ve yeni rekor gösterimi
5e29f02 feat(sprint-4): yandan sürtünme, sendeleme ve kovalayan halıcı eklendi
56b48ac feat(sprint-4): rekor ve toplam altın AsyncStorage'a kaydediliyor
d6af43e feat(sprint-4): skor ve altın HUD'u eklendi
40efdaf feat(sprint-4): altın sıraları ve zıplama yayları eklendi
c09241c chore(sprint-4): sprint başladı
```
