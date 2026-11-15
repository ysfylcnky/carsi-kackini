import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Vibration } from 'react-native';

import { zorlukla } from '@/oyun/sabitler';
import { type Durum, useOyun } from '@/store/oyun';

// Oyundaki olaylar ve geri bildirimleri (ses + titreşim). Oyun kodu yalnızca `olay('altin')` der;
// ayarlarda kapalı olan geri bildirim burada elenir. Müzik oyun durumunu izleyerek kendi çalar.

const EFEKTLER = {
  altin: require('../../assets/sounds/altin.wav'),
  ziplama: require('../../assets/sounds/ziplama.wav'),
  kayma: require('../../assets/sounds/kayma.wav'),
  carpma: require('../../assets/sounds/carpma.wav'),
  sendeleme: require('../../assets/sounds/sendeleme.wav'),
  guc: require('../../assets/sounds/guc.wav'),
  nazar: require('../../assets/sounds/nazar.wav'),
  ciglik_erkek1: require('../../assets/sounds/ciglik_erkek1.wav'),
  ciglik_erkek2: require('../../assets/sounds/ciglik_erkek2.wav'),
  ciglik_kadin: require('../../assets/sounds/ciglik_kadin.wav'),
  cayci: require('../../assets/sounds/cayci.wav'),
  // Yakalanınca oyuncunun (turist) çığlığı; çarpılan insanın çığlığıyla aynı anda çalabilsin diye ayrı çalarlar.
  yakalanma: require('../../assets/sounds/ciglik_erkek1.wav'),
  yanma: require('../../assets/sounds/yanma.wav'), // yakalanma sahnesinin hüzünlü ezgisi
};
const MUZIKLER = {
  menu: require('../../assets/music/menu.mp3'),
  oyun: require('../../assets/music/oyun.mp3'),
};
type Muzik = keyof typeof MUZIKLER;

export type Olay = keyof typeof EFEKTLER;

// Sık çalanlar kısık: altın art arda gelir, hareket sesleri her kaydırmada.
const SES_DUZEYI: Partial<Record<Olay, number>> = {
  altin: 0.05,
  ziplama: 0.5,
  kayma: 0.5,
  ciglik_erkek1: 0.45,
  ciglik_erkek2: 0.45,
  ciglik_kadin: 0.45,
  cayci: 0.8,
  yakalanma: 0.7,
};
// Her efektin birkaç çaları sırayla çalar: art arda gelen aynı ses öncekini kesmez.
const CALAR_SAYISI = 3;
// Hafif olaylar Haptics ile (kısa tık). iPhone'da "Sistem Dokunuşları" kapalıysa Haptics hiç titremiyor:
// önemli olaylar (sürtünme, çarpma) bu yüzden klasik titreşimle; sayı ms (Android; iPhone'da sabit ~0,4 sn).
const { Light, Medium } = Haptics.ImpactFeedbackStyle;
const TITRESIM: Partial<Record<Olay, Haptics.ImpactFeedbackStyle | number>> = {
  altin: Light,
  guc: Light,
  nazar: Medium,
  sendeleme: 150,
  carpma: 400,
};
// ms; lokum çekerken altınlar art arda gelir: titreşim vızıltıya dönmesin.
const ALTIN_TITRESIM_ARALIGI = 70;
let sonAltinTitresimi = 0;

// Menüde ve sonuç ekranında sakin menü müziği; oyunda oyun müziği, hız arttıkça hızlanır (perde korunur).
// Hız değişimi iPhone'da kısa bir takılma yapar: her saniye değil, `tempoAdimi`lık adımlarla değişir.
// Oyun parçası kayıtta menü parçasından ~10 dB yüksek: ses düzeyleri ikisini eşitler.
const MUZIK_AYARI = { ses: { menu: 0.7, oyun: 0.3 }, oyunHizi: { ilk: 1, son: 1.15 }, tempoAdimi: 0.05 };

const YANMA_GECIKMESI = 250; // ms

type Efekt = { calarlar: AudioPlayer[]; sira: number };
let efektler: Record<Olay, Efekt> | null = null;
let tempo = 0; // oyun müziğinin şu anki hızı
let muzikler: Record<Muzik, AudioPlayer> | null = null;

// Uygulama açılınca bir kez. Sessiz anahtarı açıksa ses çıkmaz (oyun telefonun moduna uyar).
export function sesiHazirla() {
  if (efektler) return;
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  efektler = Object.fromEntries(
    Object.entries(EFEKTLER).map(([ad, kaynak]) => {
      const calarlar = Array.from({ length: CALAR_SAYISI }, () => {
        const p = createAudioPlayer(kaynak);
        p.volume = SES_DUZEYI[ad as Olay] ?? 1;
        return p;
      });
      return [ad, { calarlar, sira: 0 }];
    }),
  ) as Record<Olay, Efekt>;
  const yeniMuzik = (ad: Muzik) => {
    const p = createAudioPlayer(MUZIKLER[ad]);
    p.loop = true;
    p.volume = MUZIK_AYARI.ses[ad];
    return p;
  };
  muzikler = { menu: yeniMuzik('menu'), oyun: yeniMuzik('oyun') };
  muzigiAyarla();
  useOyun.subscribe((s, onceki) => {
    if (s.durum !== onceki.durum || s.ayarlar.muzik !== onceki.ayarlar.muzik) muzigiAyarla(onceki.durum);
    // Yakalanınca müzik susar; çarpma ve çığlığın hemen ardından kısa "yandın" ezgisi çalar.
    if (s.durum === 'yakalandi' && onceki.durum !== 'yakalandi') setTimeout(() => olay('yanma'), YANMA_GECIKMESI);
  });
}

export function olay(ad: Olay) {
  const { efekt, titresim } = useOyun.getState().ayarlar;
  if (efekt && efektler) {
    const e = efektler[ad];
    const p = e.calarlar[e.sira];
    e.sira = (e.sira + 1) % CALAR_SAYISI;
    // Başa sarma bitmeden çalınca çalar sonda kalıp ses çıkmıyordu: önce sar, sonra çal.
    p.seekTo(0)
      .then(() => p.play())
      .catch(() => {});
  }
  const stil = TITRESIM[ad];
  if (!titresim || stil === undefined) return;
  if (ad === 'altin') {
    const simdi = Date.now();
    if (simdi - sonAltinTitresimi < ALTIN_TITRESIM_ARALIGI) return;
    sonAltinTitresimi = simdi;
  }
  if (typeof stil === 'number') Vibration.vibrate(stil);
  else Haptics.impactAsync(stil).catch(() => {});
}

// Oynarken oyun müziği; menüde ve sonuç ekranında menü müziği. Duraklatınca ve yakalanma sahnesinde
// ikisi de susar: çarpma ve çığlık duyulsun.
const CALAR: Partial<Record<Durum, Muzik>> = { menu: 'menu', oynuyor: 'oyun', bitti: 'menu' };
function muzigiAyarla(onceki?: Durum) {
  if (!muzikler) return;
  const { durum, ayarlar } = useOyun.getState();
  const tur = ayarlar.muzik ? CALAR[durum] : undefined;
  for (const ad of ['menu', 'oyun'] as const) if (ad !== tur && muzikler[ad].playing) muzikler[ad].pause();
  if (!tur) return;
  const p = muzikler[tur];
  // Yeni koşuda oyun müziği baştan ve ilk hızıyla başlar; duraklatmadan dönünce kaldığı yerden sürer.
  if (tur === 'oyun' && onceki !== 'durdu' && onceki !== 'oynuyor') {
    tempoyaGec(MUZIK_AYARI.oyunHizi.ilk);
    p.seekTo(0)
      .then(() => p.play())
      .catch(() => {});
  } else if (!p.playing) p.play();
}

function tempoyaGec(yeni: number) {
  if (!muzikler || Math.abs(yeni - tempo) < 0.001) return;
  tempo = yeni;
  muzikler.oyun.setPlaybackRate(yeni, 'high');
}

// Oyun ekranı saniyede bir çağırır: müzik yol hızıyla adım adım hızlanır (1,00 → 1,05 → 1,10 → 1,15).
export function muzikTemposu(hiz: number) {
  if (useOyun.getState().durum !== 'oynuyor' || !muzikler?.oyun.playing) return;
  const adim = MUZIK_AYARI.tempoAdimi;
  tempoyaGec(Math.floor(zorlukla(MUZIK_AYARI.oyunHizi, hiz) / adim + 1e-6) * adim);
}
