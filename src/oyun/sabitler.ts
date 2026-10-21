// Oyunun ayar sayıları tek yerde. Birimler: metre, saniye.

export const SERIT_GENISLIGI = 2;
export const SERITLER = [-SERIT_GENISLIGI, 0, SERIT_GENISLIGI]; // sol, orta, sağ şeridin x konumu
export const ORTA_SERIT = 1;
export const SERIT_GECIS_HIZI = 15; // büyüdükçe şerit değişimi hızlanır
export const KAYDIRMA_ESIGI = 40; // pt; bundan kısa dokunuşlar şerit değiştirmez

// Zıplama yükseklik ve süreden türetilir: tepe noktası h = g·T²/8, kalkış hızı v₀ = g·T/2.
const ZIPLAMA_YUKSEKLIGI = 2; // m
const ZIPLAMA_SURESI = 0.7; // sn, kalkıştan inişe
const YERCEKIMI = (8 * ZIPLAMA_YUKSEKLIGI) / ZIPLAMA_SURESI ** 2;
export const ZIPLAMA = { sure: ZIPLAMA_SURESI, yercekimi: YERCEKIMI, kalkisHizi: (YERCEKIMI * ZIPLAMA_SURESI) / 2 };

export const HIZLI_INIS_HIZI = 20; // m/sn; havadayken aşağı kaydırınca
export const EGILME = { sure: 0.8, boy: 0.5 }; // sn, normal boyun oranı

export const KOSU = {
  baslangicHizi: 10, // m/sn
  maksHiz: 25, // m/sn, hız buradan sonra artmaz
  ivme: 0.15, // m/sn²; 10 → 25 yaklaşık 100 sn sürer
};
export const MAKS_DELTA = 0.1; // sn; takılma/duraklatma sonrası tek karede sıçramayı önler

export const ZEMIN_GENISLIGI = SERIT_GENISLIGI * 3 + 1;
export const PARCA_UZUNLUGU = 16; // tek yol parçası (m)
export const PARCA_SAYISI = 8; // havuzdaki parça sayısı; toplam boy sisin ötesine uzanmalı

export const KAMERA = {
  yukseklik: 3.5,
  geriMesafe: 6, // oyuncunun ne kadar arkasında
  ileriBakis: 8, // oyuncunun ne kadar önüne bakıyor
  takipHizi: 6, // büyüdükçe kamera oyuncuya daha sıkı yapışır
};

export const RENKLER = {
  gokyuzu: '#3B2A20', // koyu ceviz, sisle aynı renk
  zemin: '#E8D9B5', // kemer taşı
  cizgi: '#1F6FA8', // çini mavisi
  oyuncu: '#A8322D', // halı kırmızısı
};
