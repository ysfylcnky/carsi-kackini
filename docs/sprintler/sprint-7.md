# Sprint 7 — Güçlendirmeler, ses, titreşim

**Hedef:** Oyunun "tadı tuzu".

**Sprint 6'dan gelenler:**

- [x] Tam boy engel (mor kutu) yerine karakter modelleri: çaycı, 3 turist (foto, gösterme, selfie), hamal + yükü. Modeller Sprint 5'te `assets/models/engeller/`'e kondu, animasyonlu; oyuna bağlanmadı. Halıcı da bu engellerden kaçsın.
- [x] Art arda kayma: kayma bitip karakter kalkar kalkmaz aşağı kaydırma yeniden çalışsın. Şu an kayma bitince 0,3 sn bekleme var (`EGILME.bekleme`); hızlanınca üst üste kayma gereken yerlerde kaydırma boşa gidiyor, oyun gereksiz zorlaşıyor. Kayarken gelen kaydırma yine uzatmasın.

- [x] 🧞 Uçan halı: birkaç saniye havada, engellerin üstünden, altın yağmuru.
- [x] 🍬 Lokum: altın mıknatısı.
- [x] 🧿 Nazar boncuğu: bir çarpmayı affeder, kırılma efekti.
- [x] Güçlendirme süresi HUD'da görünsün.
- [x] Ses efektleri: altın, zıplama, kayma, çarpma, sendeleme, güçlendirme alma.
- [x] Müzik: menü ve oyun içi (hız arttıkça tempo hissi).
- [ ] Esnaf sesleri rastgele aralıklarla; halıcı yaklaşınca "Abi bi çay iç!". → **Sprint 8'e devredildi** (sesleri kullanıcı WhatsApp kaydıyla getirecek; "Abi bi çay iç!" çaycı engeline yaklaşınca çalacak).
- [x] Titreşim: çarpma (güçlü), altın (hafif), sendeleme (orta).
- [x] Ayarlar ekranı: müzik, efekt, titreşim aç/kapa (kaydedilsin).

**Bitti sayılır:**
- [ ] Sessiz modda ve kulaklıkla düzgün çalışıyor. → Sprint 8'e devredildi (doğrulanmadı).
- [ ] Ayarlar uygulama yeniden açılınca korunuyor. → Sprint 8'e devredildi (doğrulanmadı).

**Telefonda test:** 5 dakika oyna; ses tekrarı rahatsız ediyor mu?
