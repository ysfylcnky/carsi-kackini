# Sprint 5 Raporu — Kapalıçarşı sahnesi (görsel kimlik)

| Tarih | 2026-10-23 → 2026-10-27 | Durum | ⚠️ kısmen |
|---|---|---|---|

## Yapılanlar

| Görev | Not |
|---|---|
| Doku hazırlama scripti | `scripts/dokulari-hazirla.py`: 4 dükkân, tavan, zemin dokusu |
| Yan duvarlar + 3D dükkânlar | 4 dükkân yakında Meshy 3D modeli, 32 m'den uzakta 2D doku (LOD); üstte taş örgü bant |
| Kemerler + İznik tavan | Tonoz tavan (karo ~4,4 m, anisotropi); 9,2 m'de bir koyu-açık taş kemer, bloklar halka dilimi |
| Taş zemin | Tekrarlı doku |
| Dükkân önü süsleri | Her duvarda 8 dükkânda 1 (halı / çuval) |
| Hareketsiz engeller → modeller | Çuval, halı, lamba; engeller büyütüldü, lamba demir gergiye asılı |
| Altın sikke | Silindir |
| Işık ve sis | Sıcak turuncu sis (20–70 m), lamba haleleri; bloom / gölge yok |
| FPS ve üçgen ölçümü | Geliştirme modunda HUD sayacı; 60 FPS, ~130k üçgen (iPhone) |
| LISANSLAR.md | Meshy modelleri ve yapay zekâ dokuları yazıldı |
| Ek: Expo SDK 58 | Telefondaki Expo Go 58'e güncellendi, proje 57 → 58 |

## Devredenler

| Görev | Neden |
|---|---|
| — | Görevlerin hepsi bitti. LOD geçişi ve gergi çubuğu tasarımı `SPRINTLER.md` "Sonraya"da |

## Kontrol sonuçları

| tsc | lint | expo-doctor | iPhone | Android |
|---|---|---|---|---|
| ✅ | ✅ | ✅ 20/20 | ✅ 60 FPS, ~130k üçgen | ⏳ test edilmedi |

"Bu Kapalıçarşı" kriteri: kısmen. Genel görüntü tamam, 3D geçişi ve gergi çubuğu sırıtıyor.

## Öğrendiklerim / zorlandığım yerler

- Expo Go mağazadan kendiliğinden güncellenince proje açılmadı: SDK sürümü Expo Go ile aynı olmak zorunda. SDK geçişinde npm peer çakışması → `node_modules` + kilit dosyası silinip temiz kurulum.
- Z-fighting: aynı düzlemde çakışan iki yüz titrer. Kemer blokları kutudan halka dilimine çevrilince düzeldi.
- LOD: uzak 2D doku ile yakın 3D model birbirine benzemezse geçiş "patlama" gibi görünür. Sisle örtmek koridoru fazla puslu yaptı.
- Meshy modelleri sadeleştirilemiyor: doku (UV) parçaları kenarları kilitliyor. Üçgen bütçesi LOD mesafesi ve süs sıklığıyla tutturuldu.
- Eğik bakılan dokular (tavan) anisotropi olmadan bulanıp lekeye döner.

## Commit'ler

```
748e39a docs(sprint-5): doku kaynakları lisans tablosuna yazıldı
9d2a36d fix(sprint-5): Expo paketlerinin yama sürümleri güncellendi
678a87a docs(sprint-5): sahne kararları ve sonraya kalanlar güncellendi
bb32d17 feat(sprint-5): engeller büyüdü, lamba demir gergiye asıldı
17f6be3 fix(sprint-5): kemer titremesi, tavan deseni, taş bant, süs sıklığı ve 3D geçiş mesafesi düzeltildi
7e67c05 feat(sprint-5): tüm dükkânlar 3D model oldu
138c609 chore(sprint-5): Expo SDK 58'e yükseltildi
4f868de docs(sprint-5): dokular lisans tablosuna eklendi
788aae6 feat(sprint-5): geçici FPS ve üçgen sayacı eklendi
cf87113 feat(sprint-5): sıcak turuncu sis, lamba parıltısı ve haleler eklendi
42d56fd feat(sprint-5): altın sikke görünümü
48ff9ba feat(sprint-5): hareketsiz engeller çuval, halı ve lamba modelleriyle değişti
41963e9 feat(sprint-5): dükkân önü çuval ve halı süsleri eklendi
10d6b21 feat(sprint-5): taş zemin dokusu eklendi
4fa6421 feat(sprint-5): 3D kuyumcu modeli ve hazırlama scripti eklendi
4718420 feat(sprint-5): koridor kemerleri ve İznik tavan eklendi
4abec74 docs(sprint-5): 3D dükkân LOD fikri sonraya eklendi
78926a0 fix(sprint-5): kaydırma eşiği düşürüldü
fcd5c64 feat(sprint-5): yan duvarlar ve dükkân dokuları eklendi
de920b8 feat(sprint-5): doku hazırlama scripti ve dokular eklendi
0c42399 chore(sprint-5): sprint başladı
4f2b248 docs(sprint-5): dükkân, tavan ve zemin konsept görselleri eklendi
7a52a5f docs(sprint-5): sprint planı yeni kararlara göre güncellendi
8af61a8 feat(sprint-5): kanat güçlendirme modeli eklendi
88bc2e3 feat(sprint-5): engel ve güçlendirme eşyaları eklendi
c8bdca0 feat(sprint-5): hareketli engel karakterleri eklendi (çaycı, 3 turist, hamal)
cec2835 feat(sprint-5): Halıcı amca modeli eklendi (Meshy, 2 animasyon, optimize edildi)
41e16d3 feat(sprint-5): turistin çanta modeli eklendi (Meshy, optimize edildi)
c21b17e feat(sprint-5): turist modeli eklendi (Meshy, 5 animasyon, optimize edildi)
a54d93e chore(sprint-5): varlık klasörleri hazırlandı
64d66b0 docs(sprint-5): varlık planı güncellendi
```
