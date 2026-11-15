import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Girdi } from '@/oyun/Oyuncu';
import { Sahne } from '@/oyun/Sahne';
import { KAYDIRMA_ESIGI, ORTA_SERIT, SERITLER } from '@/oyun/sabitler';
import { yeniKosu } from '@/oyun/Yol';
import { muzikTemposu } from '@/ses/ses';
import { HUD } from '@/ui/HUD';
import { useOyun } from '@/store/oyun';
import { FONT } from '@/ui/fontlar';

export default function Oyun() {
  const durum = useOyun((s) => s.durum);
  const kenar = useSafeAreaInsets();

  // Oyun, sahne yüklenince başlar (Sahne → hazir); ekran kapanınca menü durumuna döner.
  useEffect(() => () => useOyun.getState().menuyeDon(), []);

  // Girdi ve koşu ref'te: değişince React yeniden çizmez, useFrame okur.
  const girdi = useRef<Girdi>({ serit: ORTA_SERIT, zipla: false, egil: false });
  const kosu = useRef(yeniKosu());
  const [tur, setTur] = useState(0);
  const sonMesafe = useOyun((s) => s.sonMesafe);
  const sonAltin = useOyun((s) => s.sonAltin);
  const sonSkor = useOyun((s) => s.sonSkor);
  const yeniRekor = useOyun((s) => s.yeniRekor);
  const rekor = useOyun((s) => s.rekor);

  function tekrarOyna() {
    girdi.current = { serit: ORTA_SERIT, zipla: false, egil: false };
    kosu.current = yeniKosu();
    // Oyun, yeni sahne kurulunca başlar (Sahne → hazir); eski sahnedeki çarpılan engel bir kare daha
    // "oynuyor"da çalışıp oyunu yeniden bitirmesin.
    setTur((t) => t + 1);
  }

  // Uygulama arka plana gidince (ya da bildirim perdesi inince) oyun kendiliğinden durur.
  useEffect(() => {
    const abone = AppState.addEventListener('change', (s) => {
      if (s !== 'active' && useOyun.getState().durum === 'oynuyor') useOyun.getState().durdur();
    });
    return () => abone.remove();
  }, []);

  // Müzik yol hızıyla hızlanır; saniyede bir yeter. Ref effect içinde, her seferinde yeniden okunur.
  useEffect(() => {
    const id = setInterval(() => muzikTemposu(kosu.current.hiz), 1000);
    return () => clearInterval(id);
  }, [kosu]);

  // Her dokunuşta bir kez tetiklenir: parmak herhangi bir yönde eşiği geçtiği ilk
  // anda baskın eksen yönü belirler: yatay = bir şerit, yukarı = zıpla, aşağı = eğil.
  // onStart yerine onUpdate + eşik: hızlı kaydırmada onStart anındaki yer değişimi güvenilmez,
  // eşitlikte yön "aşağı" sayılıp oyuncu eğiliyordu. Artık eşitlikte yatay kazanır.
  const tetiklendi = useRef(false); // bu dokunuşta hareket yapıldı mı
  const kaydirma = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-KAYDIRMA_ESIGI, KAYDIRMA_ESIGI])
        .activeOffsetY([-KAYDIRMA_ESIGI, KAYDIRMA_ESIGI])
        .runOnJS(true)
        // Kural yanılıyor: ref'ler render'da değil, kaydırma anında okunuyor.
        // eslint-disable-next-line react-hooks/refs
        .onBegin(() => {
          tetiklendi.current = false;
        })
        // eslint-disable-next-line react-hooks/refs
        .onUpdate((e) => {
          if (tetiklendi.current || useOyun.getState().durum !== 'oynuyor') return;
          if (Math.max(Math.abs(e.translationX), Math.abs(e.translationY)) < KAYDIRMA_ESIGI) return;
          tetiklendi.current = true;
          const g = girdi.current;
          if (Math.abs(e.translationX) >= Math.abs(e.translationY)) {
            const yon = e.translationX > 0 ? 1 : -1;
            g.serit = Math.min(SERITLER.length - 1, Math.max(0, g.serit + yon));
          } else if (e.translationY < 0) {
            g.zipla = true;
          } else {
            g.egil = true;
          }
        }),
    [],
  );

  return (
    <View style={{ flex: 1 }}>
      {/* iOS'ta sağa kaydırma "geri" sayılmasın, kaydırmalar oyuna kalsın */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Sahne girdi={girdi} kosu={kosu} tur={tur} hazir={useOyun.getState().basla} />
      {/* Dokunuşları Canvas yerine üstteki şeffaf katman yakalar */}
      <GestureDetector gesture={kaydirma}>
        <View style={StyleSheet.absoluteFill} />
      </GestureDetector>

      {(durum === 'oynuyor' || durum === 'durdu') && <HUD key={tur} kosu={kosu} ust={kenar.top} />}

      {durum === 'oynuyor' && (
        <Pressable style={[stiller.duraklat, { top: kenar.top + 12 }]} onPress={useOyun.getState().durdur} hitSlop={12}>
          <Text style={stiller.duraklatYazi}>II</Text>
        </Pressable>
      )}

      {durum === 'durdu' && (
        <View style={stiller.perde}>
          <Text style={stiller.baslik}>Duraklatıldı</Text>
          <Pressable style={stiller.buton} onPress={useOyun.getState().devam}>
            <Text style={stiller.butonYazi}>Devam</Text>
          </Pressable>
        </View>
      )}

      {durum === 'bitti' && (
        <View style={stiller.perde}>
          <Text style={stiller.baslik}>Halıyı aldın! 🧞</Text>
          {yeniRekor && <Text style={stiller.yeniRekor}>Yeni rekor!</Text>}
          <Text style={stiller.skor}>{sonSkor}</Text>
          <Text style={stiller.ayrinti}>
            {Math.floor(sonMesafe)} m · ● {sonAltin} · Rekor: {rekor}
          </Text>
          <Pressable style={stiller.buton} onPress={tekrarOyna}>
            <Text style={stiller.butonYazi}>Tekrar oyna</Text>
          </Pressable>
          <Pressable style={[stiller.buton, stiller.ikincilButon]} onPress={() => router.back()}>
            <Text style={stiller.butonYazi}>Ana menü</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const stiller = StyleSheet.create({
  duraklat: {
    position: 'absolute',
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  duraklatYazi: { fontFamily: FONT.kalin, fontSize: 20, color: '#fff' },
  perde: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', gap: 32 },
  baslik: { fontFamily: FONT.baslik, fontSize: 32, color: '#E3B23C' },
  buton: { backgroundColor: '#A8322D', paddingHorizontal: 48, paddingVertical: 16, borderRadius: 12 },
  butonYazi: { fontFamily: FONT.kalin, fontSize: 24, color: '#fff' },
  ikincilButon: { backgroundColor: '#1F6FA8' },
  skor: { fontFamily: FONT.kalin, fontSize: 48, color: '#fff' },
  ayrinti: { fontFamily: FONT.govde, fontSize: 18, color: '#E8D9B5' },
  yeniRekor: { fontFamily: FONT.kalin, fontSize: 28, color: '#fff', backgroundColor: '#1F6FA8', paddingHorizontal: 16, paddingVertical: 4, borderRadius: 8 },
});
