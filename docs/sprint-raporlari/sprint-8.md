# Sprint 8 Raporu — Menü, cila, performans, dağıtım

| Tarih | 2026-11-15 → 2026-11-16 | Durum | ⚠️ kısmen (APK / iPhone build iptal, sesler ve görseller Sprint 9'a) |
|---|---|---|---|

## Yapılanlar

| Görev | Not |
|---|---|
| Expo paketleri | 20 paket SDK 58 yama sürümüne; expo-doctor 20/20 |
| Fontlar | Cinzel Decorative (başlık) + Nunito (gövde), Türkçe harfler doğrulandı; açılış ekranı font yüklenene kadar kalır |
| Ana menü | Arkada yavaş akan çarşı (`MenuSahnesi`, sadece menü odaktayken), logo, rekor / altın, 3 buton |
| Nasıl oynanır | 4 kaydırmalı kart (`app/nasil.tsx`) |
| İkon + splash | `scripts/ikon-uret.py`: kemer + "Ç"; Android uyarlanır ikon katmanları |
| Çaycı sesi | Kullanıcı kaydı → kırpılmış WAV, çaycıya 1,6 sn kala bir kez |
| Otomatik duraklatma | Uygulama arka plana gidince oyun durur |
| Model sadeleştirme | İnsanlar 15,5k / 8,3k → 7,8k / 5,4k üçgen, animasyonlar korundu |
| Performans | iPhone: 60 FPS, 184k üçgen, 162 çizim |
| Uçan halı inişi | Üstel inişin kuyruğu sabit hızla bitiyor, yere yaklaşınca koşma klibi |
| Tavan kemerleri | Siyah-beyaz taş → açık meşe (kodla doku), ışıksız; duvar boyu kiriş + konsol + pervaz |
| Oyun sonu sesi | Yakalanınca müzik susar; çarpma + oyuncu çığlığı + Hicaz'da "yandın" ezgisi (kodla sentez) |
| Titreşim | iPhone'da Haptics titremiyor; çarpma / sürtünme klasik `Vibration` ile |
| Müzik | Telifli oyun müziği çıktı → "Jalandhar"; menü "Life of Riley" (Kevin MacLeod, CC BY 4.0, atıf ayarlarda) |
| README | Nasıl oynanır, teknik notlar, kaynaklar |

## Devredenler

| Görev | Neden |
|---|---|
| Türkçe çarpma tepkileri + uzun oyun sonu çığlığı | Kullanıcının kayıtları bekleniyor |
| Sessiz mod / kulaklık doğrulaması | Telefonda denenmedi |
| README ekran görüntüleri, oynanış videosu | Kullanıcı çekecek |
| (yeni) Dükkân LOD geçişi, arkadaş yüzleri (Meshy) | Kullanıcı isteği, Sprint 9 |
| ~~Android APK, iPhone build~~ | İptal: oyun kullanıcının iPhone'unda Expo Go ile çalışacak |

## Kontrol sonuçları

| tsc | lint | expo-doctor | iPhone | Android |
|---|---|---|---|---|
| ✅ | ✅ | ✅ 20/20 | ✅ kullanıcı test etti | — (iptal) |

## Öğrendiklerim / zorlandığım yerler

- iPhone'da `expo-haptics` hiç titremedi (muhtemelen "Sistem Dokunuşları" kapalı); RN `Vibration` her durumda çalışıyor.
- Tek bir efektin aynı karede başlayan müzikle bastırılması "sessizlik" gibi algılanıyor: oyun sonu anına müzik yerine kısa bir ezgi koymak çok daha iyi.
- OpenGameArt otomatik indirmeyi engelliyor; incompetech (CC BY 4.0) doğrudan indirilebiliyor.
- Typed routes: yeni ekran eklenince `.expo/types` ancak `expo start` ile yenileniyor.
- Aynalanmış (`scale(-1)`) geometri yüz yönünü çevirir, görünmez olur; yerine doğrudan konumda kur.

## Commit'ler

```
7f465af chore(sprint-8): çaycı kaydının orijinali kayitlar klasörüne eklendi
8ad85b8 feat(sprint-8): daha hızlı ve yüksek oyun müziği (Jalandhar), neşeli menü müziği (Life of Riley)
989788b feat(sprint-8): telifli oyun müziği yerine Desert City, menüde daha canlı Mystery Bazaar (Kevin MacLeod, CC BY 4.0)
6ba89b7 feat(sprint-8): yakalanınca Hicaz'da inen kısa "yandın" ezgisi
0e24790 fix(sprint-8): çarpma ve sürtünmede klasik titreşim (iPhone'da Haptics titremiyordu)
ea52d5b Revert "chore(sprint-8): ayarlara geçici titreşim teşhis butonları (sadece geliştirme modu)"
7253797 style(sprint-8): kemerler duvar boyu ahşap kirişe ve konsollara oturuyor, dükkân üstüne pervaz
de2da02 chore(sprint-8): ayarlara geçici titreşim teşhis butonları (sadece geliştirme modu)
c5d597d style(sprint-8): kemerler açık meşe, ışıksız; duvara ahşap ayak ve konsolla oturuyor
886986d fix(sprint-8): yakalanınca müzik susuyor, çarpma ve oyuncunun çığlığı duyuluyor
ce09e82 feat(sprint-8): yeni menü müziği (Ibn Al-Noor, Kevin MacLeod, CC BY 4.0)
f5b9846 style(sprint-8): tavan kemerleri siyah-beyaz taş yerine ahşap
b6bea98 fix(sprint-8): uçan halıdan inince oyuncu yerde ayakta kalmıyor, koşmaya başlıyor
d3c359a docs(sprint-8): expo paket güncellemesi işaretlendi
5207280 docs(sprint-8): README nasıl oynanır, APK ve teknik notlarla genişletildi
6536408 chore(sprint-8): EAS preview profili (Android APK) ve uygulama kimlikleri
2095562 feat(sprint-8): uygulama ikonu ve açılış ekranı (kemer + Ç logosu)
13cd208 perf(sprint-8): insan engel modelleri sadeleştirildi (çaycı 15,5k→7,8k, diğerleri 8,3k→5,4k üçgen)
590a69e fix(sprint-8): uygulama arka plana gidince oyun duraklıyor
beb4c3c feat(sprint-8): ana menü arkada akan çarşı, logo, rekor ve butonlarla yenilendi
a4cdaa8 feat(sprint-8): nasıl oynanır ekranı (4 kaydırmalı kart)
6988f96 feat(sprint-8): Cinzel Decorative başlık ve Nunito gövde fontları
1169530 feat(sprint-8): çaycı yaklaşınca "Abi bi çay iç!" diyor
e05b297 chore(sprint-8): expo paketleri SDK 58 yama sürümlerine güncellendi
141120a feat(sprint-8): ayarlarda titreşim açılınca deneme titreşimi
8b13105 chore(sprint-8): sprint başladı
```
