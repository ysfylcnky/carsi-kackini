import { Stack } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { Sahne } from '@/oyun/Sahne';
import { KAYDIRMA_ESIGI, KOSU, ORTA_SERIT, SERITLER } from '@/oyun/sabitler';
import { useOyun } from '@/store/oyun';

export default function Oyun() {
  // Ekran açılınca oyun başlar, kapanınca menü durumuna döner.
  useEffect(() => {
    useOyun.getState().basla();
    return () => useOyun.getState().menuyeDon();
  }, []);

  // Hedef şerit ref'te: değişince React yeniden çizmez, useFrame okur.
  const serit = useRef(ORTA_SERIT);
  const kosu = useRef({ hiz: KOSU.baslangicHizi, mesafe: 0 });

  // Parmak yatayda eşiği geçince bir kez tetiklenir: bir kaydırma = bir şerit.
  const kaydirma = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-KAYDIRMA_ESIGI, KAYDIRMA_ESIGI])
        .runOnJS(true)
        // Kural yanılıyor: ref render'da değil, kaydırma anında okunuyor.
        // eslint-disable-next-line react-hooks/refs
        .onStart((e) => {
          const yon = e.translationX > 0 ? 1 : -1;
          serit.current = Math.min(SERITLER.length - 1, Math.max(0, serit.current + yon));
        }),
    [],
  );

  return (
    <View style={{ flex: 1 }}>
      {/* iOS'ta sağa kaydırma "geri" sayılmasın, kaydırmalar oyuna kalsın */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Sahne serit={serit} kosu={kosu} />
      {/* Dokunuşları Canvas yerine üstteki şeffaf katman yakalar */}
      <GestureDetector gesture={kaydirma}>
        <View style={StyleSheet.absoluteFill} />
      </GestureDetector>
    </View>
  );
}
