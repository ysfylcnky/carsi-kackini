# Proje Durumu

> Yeni oturumda Claude'un okuduğu **tek ilerleme dosyası.**
> Her `/sprint-bitir` sonunda **baştan yazılır, sonuna eklenmez.** En fazla ~50 satır.
> Eski ayrıntılar `docs/sprint-raporlari/` içinde arşivde durur, komutlar onları okumaz.

| | |
|---|---|
| Son tamamlanan sprint | 5 — Kapalıçarşı sahnesi (görsel kimlik) |
| Aktif sprint | Sprint 6 (başlangıç: 2026-10-27) |
| Sıradaki | Sprint 6 — Karakterler ve animasyonlar |
| Son güncelleme | 2026-10-27 |

## Oyunda şu an neler çalışıyor (en fazla 8 madde)

- Ekranlar: geçici menü (rekor + toplam altın, "Oyna") → oyun; ⏸/"Devam" perdesi; "Yakalandın!" perdesi (skor, mesafe, altın, rekor, "Yeni rekor!", Tekrar oyna, Ana menü).
- Çarşı: 4 dükkân (kuyumcu, halıcı, baharatçı, lambacı) 32 m'ye kadar 3D Meshy modeli, uzakta 2D doku (LOD); üstte taş örgü, İznik çinili tonoz tavan, 9,2 m'de bir taş kemer, taş zemin; her duvarda 8 dükkânda 1 süs (halı / çuval). Yol 18,4 m'lik parça havuzu (sonsuz).
- Görüntü: sıcak turuncu sis (20–70 m), lamba haleleri; bloom / gölge yok. iPhone'da 60 FPS, ~130k üçgen (geliştirme modunda HUD'da sayaç).
- Hız 10 → 25 m/sn (~100 sn); hareket: 3 şerit, zıplama (2 m / 0.7 sn), eğilme, havada aşağı → hızlı iniş. Oyuncu hâlâ küp.
- Engeller: alçak (çuval / halı, 1 m → zıpla), lamba (demir gergiye zincirle asılı, 0,8 m'den yukarıda → eğil), tam boy (mor kutu, Sprint 6'da karakter). 24'lük havuz, 70 m'de doğar; zorlukla sıklık artar.
- Altınlar: sikke, 30'luk havuz; boş şeride 5'li sıra ya da alçak engel üstünde zıplama yayı.
- Skor = metre + altın × 10; HUD sol üstte. Rekor ve toplam altın AsyncStorage'da (`kayit`), açılışta `_layout`'ta yüklenir.
- Çarpışma: önden → oyun biter. Yandan sürtünme → geri seker, %20 yavaşlar, halıcı (yeşil kutu) 5 sn arkada; bu sürede ikinci sürtünme → yakalandın.

## Önemli teknik kararlar (en fazla 8 madde)

- **Expo SDK 58:** sürüm telefondaki Expo Go ile aynı olmalı. Paketleri `npx expo install` ile kur.
- **three `~0.185.1`'de sabit:** 0.186 RN'de açılışta çöküyor (`process.emitWarning`).
- Ayar sayıları `src/oyun/sabitler.ts`'te; zorlukla değişenler `{ ilk, son }` + `zorlukla(d, hiz)`. Engel boyutu = çarpışma kutusu (`ENGEL_TIPLERI`), model kutuya oranıyla sığar (`gorunusKur`).
- zustand (`src/store/oyun.ts`): durum, sonuçlar, rekor, toplam altın; sonuçları yalnızca `bitir()` yazar. `useFrame`'de `getState().durum` okunur.
- Kare başı değişenler ref'te: `girdi`, `kosu` (`yeniKosu()` ile sıfırlanır). Tekrar oyna: `<group key={tur}>` oyun nesnelerini yeniden kurar (Canvas kalır).
- Havuzlar: gizli mesh boş sayılır. Engeller `altinKoy` ref'i ile Altinlar'a dizi koydurur; sürtünülen engel `userData.surtuldu`.
- Çarşı (`Carsi.tsx`): tek parça grubu kurulur, parçalar geometri / malzeme paylaşır; aynı malzemeli düzlemler birleştirilir. Dükkân, tavan, zemin `MeshBasicMaterial` (ışık dokuda). Meshy dükkânları `scripts/dukkan-modeli-hazirla.py` ile hazırlanır; sadeleştirilemiyor (UV kenarları), üçgen bütçesi LOD mesafesiyle ayarlanır.
- Kaydırma: `Gesture.Pan()` + `onUpdate`; dokunuş başına bir hareket, eşik geçilince yön seçilir.

## Devreden görevler

- Yok

## Bilinen hatalar / dikkat (en fazla 5 madde)

- 3D dükkân geçişi (LOD) göze batıyor, lamba gergi çubuğu düz ve sırıtıyor → `SPRINTLER.md` "Sonraya".
- Sprint 5 sahnesi Android'de test edilmedi (sadece iPhone).
- Android'de sistem geri hareketi ekran kenarından çalışır; kaydırmalar ortadan başlamalı.
- Uygulama arka plana gidince otomatik duraklatma yok.
- Halıcı peşindeyken ekranın altında sadece üst kısmı görünüyor (`KOVALAYAN.yakinZ`).
