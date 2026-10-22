# Tasarım Rehberi — Çarşı Kaçkını

## 1. Sanat yönü

| Konu | Karar |
|---|---|
| Stil | **Low-poly, stilize**, sıcak ve neşeli. Gerçekçi değil → hem performans hem tutarlılık. |
| His | Kalabalık, renkli, ışıl ışıl çarşı; komik kovalamaca |
| Kamera | Oyuncunun arkasında, hafif yukarıda, geniş açı |
| Işık | Kendi ışığını veren (emissive) lambalar + hale sprite'ı, dokuya pişirilmiş (baked) ışık. Gerçek bloom yok (performans) |
| Sis | Sıcak turuncu sis — uzaktaki parçaları gizler, performansa da yardım eder |

### Renk paleti (başlangıç)

| Ad | Renk | Kullanım |
|---|---|---|
| Kemer taşı | `#E8D9B5` | Duvarlar, kemerler |
| Çini mavisi | `#1F6FA8` | Süslemeler, UI vurgu |
| Halı kırmızısı | `#A8322D` | Halılar, ana buton |
| Altın | `#E3B23C` | Sikkeler, skor, başlık |
| Koyu ceviz | `#3B2A20` | Gölgeler, UI metin zemini |
| Lamba turuncusu | `#F28C28` | Işıklar, efektler |
| Nazar mavisi | `#2E86DE` | Nazar boncuğu, kalkan efekti |

## 2. Karakterler

> Sprint 6'da gelir: iskeletli (rig) ve animasyonlu model. Sprint 5'te oyuncu/kovalayan geçici hâliyle kalır.

| | 🧳 Turist (oyuncu) | 🧔 Halıcı Amca (kovalayan) |
|---|---|---|
| Görünüş | Sırt çantası, güneş şapkası, boynunda fotoğraf makinesi, şort | Kalın bıyık, yelek, omzunda rulo halı, elinde çay bardağı |
| Oran | Büyük kafa, kısa gövde (sevimli) | Tıknaz, kocaman bıyık |
| Kişilik | Panik ama çevik | Israrcı ama sevimli, asla sinirli değil |
| Animasyonlar | Koşma, zıplama, kayma, sendeleme, düşme | Koşma, halı sallama, "yakaladım" sevinci |
| Ses | Nefes nefese, "Hayır, teşekkürler!" | "Abi bi çay iç!", "Bakmak bedava!", "Sana özel fiyat!" |

## 3. Sahne modülleri

| Modül | İşlev | Kaynak | Not |
|---|---|---|---|
| Taş zemin (3 şerit) | Yol parçası | Kod (basit geometri) | — |
| Kemerli tavan | Kapalıçarşı hissinin ana kaynağı | Kod (basit geometri) | İznik desenli tavan dokusu |
| Kemerler | Tekrarlanan modül | Kod (basit geometri) | Siyah-beyaz çizgili taş |
| Dükkân cepheleri | Yan duvarlar | Doku | `docs/konsept/dukkanlar.png` 4 parçaya bölünür, yan duvarlara giydirilir (3D model yok) |
| Halı rulosu, baharat çuvalı | Zıplanacak engel | Meshy | Alçak |
| Sarkan lamba grubu | Eğilinecek engel | Meshy | Renkli cam (Osmanlı lambası), kendi ışığını verir |
| Çaycı, hamal, turist grubu | Şerit kapatan engel | Meshy | Tam boy |
| Altın sikke | Toplanan | Kod (basit geometri) | Dönen, parlayan |
| Uçan halı, lokum kutusu, nazar | Güçlendirme | Meshy | Hafif yukarı-aşağı süzülsün |

**Performans bütçesi (başlangıç hedefi):**

| Ölçü | Hedef |
|---|---|
| Ekrandaki toplam üçgen | ~100-150 bin altı |
| Küçük model (çuval, halı rulosu, lamba, lokum, uçan halı, nazar) | 1-3 bin üçgen |
| Büyük model (çaycı, hamal, turist grubu) | 5-10 bin üçgen |
| Model dosyası | Her biri ~2 MB altı (`.glb`, sıkıştırılmış) |
| Doku | 1024px, mümkünse ortak atlas |
| Gölge | Kapalı başla |

## 4. Ekranlar

| Ekran | İçerik |
|---|---|
| Ana menü | Arkada yavaş akan çarşı, logo, Oyna / Ayarlar / Nasıl oynanır, rekor |
| Oyun HUD | Skor, altın, duraklat, aktif güçlendirme süresi |
| Duraklat | Devam, ana menü, ses aç/kapa |
| Oyun bitti | "Halıyı aldın! 🧞", skor, rekor, tekrar oyna |
| Ayarlar | Müzik, efekt, titreşim |
| Nasıl oynanır | 3-4 kart, kaydırma hareketleri |

**Font:** Başlık için dekoratif bir Google Fonts fontu (ör. Cinzel Decorative), gövde için okunaklı yuvarlak bir font (ör. Nunito). **Türkçe karakter (ğ, ş, ı, İ) desteğini mutlaka kontrol et.**

## 5. Ses listesi

| Ses | Ne zaman | Kaynak önerisi |
|---|---|---|
| Menü müziği | Ana menü | Ud / darbuka ağırlıklı sakin ritim |
| Oyun müziği | Oyun içi | Hareketli darbuka ritmi |
| Altın | Toplayınca | Kısa tıngırtı |
| Zıplama / kayma | Hareket | Kısa "whoosh" |
| Çarpma | Kaybedince | Tok ses + çay bardağı kırılma |
| Sendeleme | Yan sürtünme | Kısa "hop" |
| Uçan halı | Güçlendirme | Rüzgâr + sihirli parıltı |
| Nazar kırılma | Kalkan bitince | Cam çıtırtı |
| Esnaf sesleri | Rastgele | **Kendin / arkadaşlarınla kaydet** (en otantik ve lisans derdi yok) |
| Çarşı ambiyansı | Arka plan | Uğultu, kalabalık mırıltısı |

## 6. Yardım alınacak platformlar

| İş | Platform | Lisans notu |
|---|---|---|
| Hazır low-poly modeller | Kenney, Quaternius | CC0 (atıf gerekmez) |
| Topluluk modelleri | Poly Pizza, Sketchfab | Modele göre değişir (CC0 / CC-BY) — tek tek kontrol |
| AI ile 3D model üretme | Meshy, Tripo | Ücretsiz planda kullanım/atıf şartlarını kontrol et |
| Rig + animasyon | Mixamo | Ücretsiz, Adobe hesabı gerekir |
| Model düzenleme / export | Blender | Ücretsiz |
| Model sıkıştırma | gltf-transform | Ücretsiz |
| Ses efektleri | Kenney Audio, Freesound | Kenney CC0; Freesound'da her sesin lisansı ayrı |
| AI ses efekti | ElevenLabs Sound Effects | Plan şartlarını kontrol et |
| Müzik | AI müzik araçları veya telifsiz müzik siteleri | Ücretsiz planlar genelde ticari kullanıma kapalı — ders projesi için sorun değil, ama not et |
| UI / menü tasarımı | Figma (veya Claude ile menü taslağı) | — |
| İkon / splash | Figma, Canva | — |

> **Kural:** Projeye giren her dış varlık `docs/LISANSLAR.md`'ye yazılır.

## 7. Kararlar günlüğü

| Tarih | Karar |
|---|---|
| 2026-10-20 | Oyun adı "Çarşı Kaçkını", tema Kapalıçarşı, kovalayan halıcı amca |
| 2026-10-21 | Turist ve halıcı amca modelleri: şimdilik hazır CC0 low-poly karakterle (Quaternius / Kenney, animasyonlu) başla, Blender'da renk/aksesuar ekle. Konsepte göre sonra değiştirilebilir: modeli yükleyen bileşen tek dosyada kalsın, animasyon adları (koş, zıpla, kay, düş) sabit tutulsun |
| 2026-10-22 | Sprint 5 varlık planı: dükkân cepheleri konsept görselden doku; zemin, tavan, kemer, sikke kodda; engel ve güçlendirmeler Meshy'den; karakterler Sprint 6'ya (iskeletli, animasyonlu); gerçek bloom yerine emissive + hale sprite'ı + baked ışık |
