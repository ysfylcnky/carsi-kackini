import { type RefObject, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { skorHesapla } from '@/oyun/sabitler';
import type { Kosu } from '@/oyun/Yol';
import { useOyun } from '@/store/oyun';

const YENILEME = 100; // ms; skor her karede değil, saniyede 10 kez yazılır

// Skor ve altın sayısı. Kare başı değişen `kosu` ref'i useFrame dışında, aralıklarla
// okunur: React yalnızca sayı değişince yeniden çizer.
export function HUD({ kosu, ust }: { kosu: RefObject<Kosu>; ust: number }) {
  const [skor, setSkor] = useState(0);
  const [altin, setAltin] = useState(0);
  const rekor = useOyun((s) => s.rekor); // oyun sürerken değişmez: önceki rekor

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
      {rekor > 0 && skor > rekor && <Text style={stiller.yeniRekor}>Yeni rekor!</Text>}
    </View>
  );
}

const stiller = StyleSheet.create({
  kap: { position: 'absolute', left: 16 },
  skor: { fontSize: 32, fontWeight: 'bold', color: '#fff', textShadowColor: '#000', textShadowRadius: 4 },
  yeniRekor: { marginTop: 6, fontSize: 16, fontWeight: 'bold', color: '#fff', backgroundColor: '#1F6FA8', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, alignSelf: 'flex-start' },
  altin: { fontSize: 22, fontWeight: 'bold', color: '#E3B23C', textShadowColor: '#000', textShadowRadius: 4 },
});
