# Sprint 6 Raporu — Karakterler ve animasyonlar

| Tarih | Durum |
|---|---|
| 2026-10-27 → 2026-10-28 | ✅ |

## Yapılanlar

| Görev | Not |
|---|---|
| Turist modeli | Meshy, rig'li; küp görünmez çarpışma kutusu olarak kaldı. Sırt çantası ayrı model, `Spine2` kemiğine bağlandı. Bej şort zeminle karışıyordu → `scripts/turist-sortu-boya.py` ile çini mavisi; ayak altına yumuşak gölge |
| Halıcı amca modeli | Meshy, rig'li; kameranın arkasındayken çizilmiyor ve animasyonu işlenmiyor |
| Animasyonlar | Zıplama / kayma klibinin uygun parçası oyundaki süreye sığdırıldı; koşma hızı yol hızıyla 1,5× → 2,2×. Sendeleme kodla (bel kemiği öne kapanıp yalpalar). Kayma ve düşmede kalça yere gömülmesin diye model kaldırılır |
| Geçişler | `fadeIn` / `fadeOut` ile 0,12 sn; duraklatınca donar. Art arda kayma için 0,3 sn bekleme |
| Yakalanma sahnesi | Yeni `yakalandi` durumu: turist düşer, halıcı koşup yetişir ve sevinir, kamera arkadan yana döner; ardından "Halıyı aldın! 🧞" |
| Ek | Halıcı kovalamadan sonra yavaşça geri düşer; alçak engelin üstünden zıplar, lambanın altından eğilir |
| Hata düzeltmesi | Zemin ve dükkân üstü taş şerit siyah çıkıyordu (doku kopyası) — giderildi |

## Devredenler

| Görev | Neden |
|---|---|
| — | Yok |

## Kontrol sonuçları

| tsc | lint | expo-doctor | iPhone | Android |
|---|---|---|---|---|
| ✅ | ✅ | ✅ 20/20 | ✅ | Bildirilmedi |

## Öğrendiklerim / zorlandığım yerler

- R3F native dokuyu `isDataTexture` bayrağıyla yüklüyor; `texture.clone()` bu bayrağı taşımıyor → kopya siyah. Aynı resmi paylaşan iki doku GPU'da tek dokuya düşünce bozuk yükleme zemini de bozdu. Çözüm: kopyalama, tekrarı UV'ye yaz.
- Ayağı zemine tam yapıştırmak (3,4×–8,5× klip hızı) kısa bacaklı karakterde gülünç durdu; hafif hızlanma daha iyi.
- Önden bakan yakalanma kamerası çarpılan engelin arkasında kalıyordu; yandan bakış her engelde net.
- Klip içinde kalça yerin altına inebiliyor; kalça kemiğinin yüksekliğine bakıp modeli kaldırmak genel bir çözüm oldu.

## Commit'ler

```
d9c469e feat(sprint-6): yakalanma sahnesi ve halıcının engel geçişi
10f95e3 feat(sprint-6): halıcı kovalamadan sonra yavaşça geri düşüyor
cd0cce3 fix(sprint-6): zemin ve dükkân üstü taş şerit siyah çıkmıyor (doku kopyası kaldırıldı)
57a673f feat(sprint-6): halıcı amca modeli kutunun yerine geldi
8779325 feat(sprint-6): turist animasyonları, sendeleme, gölge ve mavi şort
6a73eee feat(sprint-6): turist modeli küpün yerine geldi, sırt çantası takıldı
cf71d1d chore(sprint-6): sprint başladı
```
