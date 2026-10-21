# Sprint 1 — İskelet: küp karakter, 3 şerit

**Hedef:** Telefonda açılan, 3D zeminde kayan bir küp.

- [x] Expo projesini oluştur (TypeScript, Expo Router şablonu). Repo klasörü boş olmadığı için geçici klasörde oluşturup dosyaları repoya taşı; `.gitignore` ve `README.md`'yi birleştir.
- [x] Gereksiz şablon ekranlarını temizle; sadece `app/index.tsx` (geçici menü: "Oyna" butonu) ve `app/oyun.tsx` kalsın.
- [x] 3D paketleri kur: `three`, React Three Fiber native, `expo-gl` (kurulum öncesi güncel R3F native dokümanına bak: `@react-three/fiber/native` mi `@react-three/native` mı?).
- [x] Oyun ekranında Canvas: düz zemin (uzun düzlem), ışık, karakter yerine küp.
- [x] Kamera: oyuncunun arkasında, hafif yukarıda, oyuncuyu takip ediyor.
- [x] `react-native-gesture-handler` ile sağa/sola kaydırma → küp 3 şerit arasında yumuşak geçiş (lerp).
- [ ] Zemin sabit hızla akıyor gibi görünsün (zemin dokusu veya çizgiler kayıyor).

**Bitti sayılır:**
- [ ] iPhone ve Android'de Expo Go (veya development build) ile açılıyor.
- [ ] Kaydırınca küp anında ve akıcı şerit değiştiriyor, dışarı taşmıyor.

**Telefonda test:** Hızlı art arda sağ-sağ-sol kaydır; küp sınırda kalıyor mu, takılma var mı?

**🎨 Paralel tasarım işi:** `docs/TASARIM.md`'deki renk paletini ve karakter fikirlerini netleştir; Kapalıçarşı referans fotoğrafları topla (`assets/referans/`, repoya ekleme, sadece yerelde).
