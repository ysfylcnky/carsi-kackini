import { type RefObject, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { skorHesapla } from '@/oyun/sabitler';
import type { Kosu } from '@/oyun/Yol';

const YENILEME = 100; // ms; skor her karede değil, saniyede 10 kez yazılır

// Skor ve altın sayısı. Kare başı değişen `kosu` ref'i useFrame dışında, aralıklarla
// okunur: React yalnızca sayı değişince yeniden çizer.
export function HUD({ kosu, ust }: { kosu: RefObject<Kosu>; ust: number }) {
  const [skor, setSkor] = useState(0);
  const [altin, setAltin] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSkor(skorHesapla(kosu.current.mesafe, kosu.current.altin));
      setAltin(kosu.current.altin);
    }, YENILEME);
    return () => clearInterval(id);
  }, [kosu]);

  return (
    <View style={[stiller.kap, { top: ust + 12 }]} pointerEvents="none">
      <Text style={stiller.skor}>{skor}</Text>
      <Text style={stiller.altin}>● {altin}</Text>
    </View>
  );
}

const stiller = StyleSheet.create({
  kap: { position: 'absolute', left: 16 },
  skor: { fontSize: 32, fontWeight: 'bold', color: '#fff', textShadowColor: '#000', textShadowRadius: 4 },
  altin: { fontSize: 22, fontWeight: 'bold', color: '#E3B23C', textShadowColor: '#000', textShadowRadius: 4 },
});
