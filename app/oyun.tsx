import { Stack } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Girdi } from '@/oyun/Oyuncu';
import { Sahne } from '@/oyun/Sahne';
import { KAYDIRMA_ESIGI, KOSU, ORTA_SERIT, SERITLER } from '@/oyun/sabitler';
import { useOyun } from '@/store/oyun';

export default function Oyun() {
  const durum = useOyun((s) => s.durum);
  const kenar = useSafeAreaInsets();

  // Ekran açılınca oyun başlar, kapanınca menü durumuna döner.
  useEffect(() => {
    useOyun.getState().basla();
    return () => useOyun.getState().menuyeDon();
  }, []);

  // Girdi ve koşu ref'te: değişince React yeniden çizmez, useFrame okur.
  const girdi = useRef<Girdi>({ serit: ORTA_SERIT, zipla: false, egil: false });
  const kosu = useRef({ hiz: KOSU.baslangicHizi, mesafe: 0 });

  // Parmak herhangi bir yönde eşiği geçince bir kez tetiklenir; baskın eksen
  // yönü belirler: yatay = bir şerit, yukarı = zıpla, aşağı = eğil.
  const kaydirma = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-KAYDIRMA_ESIGI, KAYDIRMA_ESIGI])
        .activeOffsetY([-KAYDIRMA_ESIGI, KAYDIRMA_ESIGI])
        .runOnJS(true)
        // Kural yanılıyor: ref render'da değil, kaydırma anında okunuyor.
        // eslint-disable-next-line react-hooks/refs
        .onStart((e) => {
          if (useOyun.getState().durum !== 'oynuyor') return;
          const g = girdi.current;
          if (Math.abs(e.translationX) > Math.abs(e.translationY)) {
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
      <Sahne girdi={girdi} kosu={kosu} />
      {/* Dokunuşları Canvas yerine üstteki şeffaf katman yakalar */}
      <GestureDetector gesture={kaydirma}>
        <View style={StyleSheet.absoluteFill} />
      </GestureDetector>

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
  duraklatYazi: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  perde: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', gap: 32 },
  baslik: { fontSize: 32, fontWeight: 'bold', color: '#E3B23C' },
  buton: { backgroundColor: '#A8322D', paddingHorizontal: 48, paddingVertical: 16, borderRadius: 12 },
  butonYazi: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
});
