# Sprint 5 — Kapalıçarşı sahnesi

**Hedef:** Küpler gidiyor, çarşı geliyor.

## Kaynaklar

| Kaynak | Yol |
|---|---|
| Dükkân görseli | `docs/konsept/dukkanlar.png` (1672x941) |
| Tavan | `docs/konsept/tavan_iznik.png` (tekrarlanabilir) |
| Zemin | `docs/konsept/zemin_tas.png` (tekrarlanabilir) |
| Hareketsiz modeller | `assets/models/engeller/` → `cuval.glb`, `hali.glb`, `lamba.glb` |

## Görevler

- [x] Doku hazırlama scripti (`scripts/` altında, aşağıdaki tablo).
- [x] Yan duvarlar: dükkân dokuları + üstte taş rengi duvar.
- [x] Koridor kemerleri + kavisli İznik tavan.
- [x] Taş zemin.
- [x] Dükkân önü süsleri (çuval / halı).
- [x] Hareketsiz engel kutuları → `cuval`, `hali`, `lamba` modelleri.
- [x] Altın sikke (silindir).
- [x] Işık ve sis.
- [x] FPS ve üçgen ölçümü (60 FPS, ~130k üçgen).
- [x] `docs/LISANSLAR.md` güncelle (doku kaynakları ❓, kullanıcı dolduracak).

## Doku hazırlama

| Konu | Karar |
|---|---|
| Dükkânlar | 4 tane, soldan sağa: kuyumcu, halici, baharatci, lambaci |
| Dikey kesim | Sütun ortalarından: 0-420 / 420-830 / 830-1240 / 1240-1672 |
| Yatay kesim | 100-825 |
| Kenar sütunlar | En sol ve en sağ sütun **yarıya** kırpılır → 4. ve 1. dükkân yan yana gelince sütun normal kalınlıkta |
| Kontrol | Kesimler `kesim-onizleme.png` ile kontrol edilir |
| Beyaz alanlar | Saydam **yapılmaz**, taş rengiyle (`#E8D9B5`) doldurulur |
| Dükkân çıktısı | `assets/textures/dukkanlar/dukkan_kuyumcu.jpg`, `dukkan_halici.jpg`, `dukkan_baharatci.jpg`, `dukkan_lambaci.jpg` (512x1024 JPEG) |
| Tavan / zemin çıktısı | `assets/textures/tavan_iznik.jpg`, `assets/textures/zemin_tas.jpg` (1024x1024 JPEG) |
| Kenar birleşmesi | Tam birleşmiyorsa basit kenar karıştırma |

## Sahne

| Konu | Karar |
|---|---|
| Dükkân ölçüsü | 2,3 m genişlik x 4 m yükseklik |
| Sıra | Sol duvar 1-2-3-4, sağ duvar 3-4-1-2. Rastgele karıştırma **yok**, ayna **yok** |
| Malzeme | Dükkân, tavan: `MeshBasicMaterial` (ışık görselde pişmiş). Sis etkilesin |
| Dükkân üstü | Taş örgü (zemin dokusu, hafif koyu tonla) tavana kadar devam eder |
| Koridor kemerleri | Kodda koyu-açık çizgili bloklar, her 4 dükkânda bir (9,2 m), sütun hizasında; bloklar birbirine tam oturan halka dilimleri, dış kenarı tavana gömülü (titreme yok) |
| Tavan | Kemerler arasında kavisli yüzey + `tavan_iznik` dokusu (karo ~4,4 m, anisotropi açık) |
| Zemin | `zemin_tas` dokusu tekrarlı |
| Dükkân önü süs | Her duvarda 8 dükkânda 1: solda halıcı önünde `hali.glb`, sağda baharatçı önünde `cuval.glb`; duvara yakın, şeritlere taşmaz |
| 3D dükkân (LOD) | 32 m'den yakında 3D model, uzakta 2D doku (~130k üçgen). Sis 20–70 m'de kaldı (10–60 fazla puslu). Meshy modelleri sadeleştirilemiyor (doku parçaları kenarları kilitliyor). Geçiş hâlâ belirgin → Sonraya |
| Engel boyutu | Alçak 1,9 × 1 × 1,3 m (zıplanır), lamba 1,9 m genişlik, 0,8 m'den yukarıda (eğilinir) |
| Lamba askısı | Kısa zincir + kemer başı yüksekliğinde (5 m) duvardan duvara demir gergi çubuğu |
| Engeller | Hareketsiz engel kutuları `cuval`, `hali`, `lamba` modelleriyle değişir |
| Işık | Sıcak turuncu sis, lambalarda kendi ışığını veren malzeme + hale sprite'ı. Bloom yok, gölge yok |
| Altın sikke | Kodda silindir |
| Ölçek | Meshy modellerinin ölçüsü kodda verilir |
| Sprint 6'ya kalan | Hareketli engeller, karakterler |

## Bitti sayılır

- [~] Ekran görüntüsüne bakan "bu Kapalıçarşı" diyor. (kısmen: LOD geçişi ve gergi çubuğu Sonraya)
- [~] Orta Android'de ~60 FPS hedef, en az 30. (iPhone'da 60; Android test edilmedi)
- [x] Ekranda ~100-150 bin üçgen. (~130k)
- [x] `docs/LISANSLAR.md` güncel.

**Telefonda test:** Aynı telefonda Sprint 4 ile FPS karşılaştır.
