# Sprint 7 Raporu — Güçlendirmeler, ses, titreşim

| Tarih | Durum |
|---|---|
| 2026-10-28 → 2026-10-29 | ⚠️ kısmen (esnaf sesleri devredildi) |

## Yapılanlar

| Görev | Not |
|---|---|
| Art arda kayma | Kayma sonrası 0,3 sn bekleme kaldırıldı |
| Tam boy engel → insanlar | Çaycı (tepsiyle, oyuncuya yürür), hamal (sırtında yük), 3 turist (telefonlu ikisinde flaş). Animasyonlu; çarpınca tepki klibi + kısa çığlık. Aynı insan ekranda iki kez çıkmaz. Halıcı bunlardan kaçar |
| 🧿 Nazar boncuğu | Bir çarpmayı affeder; çarpılan engel parçalara ayrılıp patlar |
| 🍬 Lokum | 15 sn altın mıknatısı |
| 🧞 Uçan halı | 15 sn havada, engel yerine altın yağmuru; karakter halıda dengede durmaya çalışır |
| HUD | Nazar simgesi; lokum / halı için süre çubuğu (son 3 sn kırmızı). Süreli güçler sonda yanıp söner, yavaşça kaybolur |
| Ses efektleri | expo-audio; her efektin 3 çaları sırayla (sesler birbirini kesmez). Kenney / OpenGameArt CC0 + kodla altın sesi; zıplamada nefesli "hıh" |
| Müzik | Oyun: kullanıcının parçası, döngü noktası ritme oturtuldu, hız arttıkça adım adım hızlanır. Menü: ayrı CC0 parça |
| Titreşim | expo-haptics: çarpma güçlü, sendeleme / nazar orta, altın / güç hafif |
| Ayarlar ekranı | Müzik, efekt, titreşim aç / kapa; AsyncStorage'a kaydedilir |
| Yükleme | Modeller açılışta paralel yüklenir; oyun sahne hazır olunca başlar. İnsan gölgelendiricileri önceden derlenir (takılma yok) |

## Devredenler

| Görev | Neden |
|---|---|
| Esnaf sesleri ("Abi bi çay iç!" + kısa Türkçe tepkiler) | Kayıtları kullanıcı WhatsApp ile toplayacak, yetişmedi |
| Menü müziğini değiştir | İki CC0 aday da beğenilmedi |
| İnsan engel modellerini sadeleştir | Üçgen ~170k → ~190k; `gltf-transform simplify` için izin gerekiyor |
| Sessiz mod / kulaklık ve ayarların kalıcılığı testi | "Bitti sayılır" maddeleri telefonda ayrıca doğrulanmadı |
| expo-doctor: 11 Expo paketinde yama sürümü farkı | Kapanışta paket güncellemek riskli |

## Kontrol sonuçları

| tsc | lint | expo-doctor | iPhone | Android |
|---|---|---|---|---|
| ✅ | ✅ | ⚠️ 19/20 (yama sürümleri) | ✅ | Bildirilmedi |

## Öğrendiklerim / zorlandığım yerler

- R3F native her `gl.render`'dan sonra kareyi hemen ekrana gönderiyor (`endFrameEXP`): ısınma çizimi ekranda beyaz zeminde göründü. Ekran dışı hedefe çizip geri dönmek iPhone'da ekranı dondurdu. Çözüm: `gl.compile` + `gl.initTexture` (hiç çizmeden).
- İskeletli modelin sınır küresi ilk görünürlük kontrolünde kemiklerin dünya konumundan hesaplanıp saklanıyor; uzaktaki engelde hesaplanınca insan hiç çizilmedi ama çarpışma sürdü. Engel insanlarında `frustumCulled = false`.
- iOS'ta `setPlaybackRate` kısa takılma yapıyor: müzik temposu her saniye değil, adım adım değişiyor.
- Aynı çaları başa sarmadan çalmak sesleri yutuyordu: önce `seekTo(0)`, sonra `play`.
- Bir bileşende art arda `useLoader` sırayla bekler (şelale); modül düzeyinde `useLoader.preload` hepsini birlikte başlatır.

## Commit'ler

```
66cb098 perf(sprint-7): modeller açılışta paralel yükleniyor, oyun sahne hazır olunca başlıyor
5fe46b4 feat(sprint-7): menü ve oyun müziği, oyun müziği hızla birlikte hızlanıyor
8a9188c feat(sprint-7): ses efektleri ve titreşim (expo-audio, expo-haptics)
494c618 feat(sprint-7): ayarlar ekranı (müzik, efekt, titreşim) AsyncStorage'a kaydediliyor
8d310a3 feat(sprint-7): lokum altın mıknatısı, uçan halı ve HUD'da güç süresi
78d9e05 feat(sprint-7): güçlendirme altyapısı ve nazar boncuğu (çarpılan engel patlar)
6cf71f3 feat(sprint-7): tam boy engeller animasyonlu insanlar, halıcı onlardan kaçıyor
d52f8a5 feat(sprint-7): art arda kayma (kayma sonrası bekleme kaldırıldı)
6c0d1dc chore(sprint-7): sprint başladı
```
