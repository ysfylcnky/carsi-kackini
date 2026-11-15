import { type RefObject, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GUC, skorHesapla } from '@/oyun/sabitler';
import { olcum } from '@/oyun/Sahne';
import type { Kosu } from '@/oyun/Yol';
import { useOyun } from '@/store/oyun';
import { FONT } from '@/ui/fontlar';

const YENILEME = 100; // ms; skor her karede değil, saniyede 10 kez yazılır
const SURELI = [
  ['lokum', '🍬'],
  ['ucan_hali', '🧞'],
] as const;

// Skor, altın sayısı ve etkin güçlendirmeler (süreliler kalan süre çubuğuyla). Kare başı değişen `kosu` ref'i useFrame dışında, aralıklarla
// okunur: React yalnızca sayı değişince yeniden çizer.
export function HUD({ kosu, ust }: { kosu: RefObject<Kosu>; ust: number }) {
  const [skor, setSkor] = useState(0);
  const [altin, setAltin] = useState(0);
  const [olcumYazi, setOlcumYazi] = useState('');
  const [guc, setGuc] = useState(() => ({ ...kosu.current.guc }));
  const rekor = useOyun((s) => s.rekor); // oyun sürerken değişmez: önceki rekor

  useEffect(() => {
    const id = setInterval(() => {
      setSkor(skorHesapla(kosu.current.mesafe, kosu.current.altin));
      setAltin(kosu.current.altin);
      setGuc({ ...kosu.current.guc });
      if (__DEV__) setOlcumYazi(`${olcum.fps} FPS · ${(olcum.ucgen / 1000).toFixed(1)}k üçgen · ${olcum.cizim} çizim`);
    }, YENILEME);
    return () => clearInterval(id);
  }, [kosu]);

  return (
    <View style={[stiller.kap, { top: ust + 12 }]} pointerEvents="none">
      <Text style={stiller.skor}>{skor}</Text>
      <Text style={stiller.altin}>● {altin}</Text>
      {rekor > 0 && skor > rekor && <Text style={stiller.yeniRekor}>Yeni rekor!</Text>}
      {guc.nazar && <Text style={stiller.gucSimge}>🧿</Text>}
      {SURELI.map(
        ([ad, simge]) =>
          guc[ad] > 0 && (
            <View key={ad} style={stiller.guc}>
              <Text style={stiller.gucSimge}>{simge}</Text>
              <View style={stiller.cubuk}>
                <View
                  style={[
                    stiller.dolu,
                    {
                      width: `${(guc[ad] / GUC.sure[ad]) * 100}%`,
                      backgroundColor: guc[ad] < GUC.uyari ? '#E04B3A' : GUC.renk[ad], // bitmek üzere: kırmızı
                    },
                  ]}
                />
              </View>
              <Text style={stiller.sure}>{Math.ceil(guc[ad])}</Text>
            </View>
          ),
      )}
      {__DEV__ && <Text style={stiller.olcum}>{olcumYazi}</Text>}
    </View>
  );
}

const stiller = StyleSheet.create({
  kap: { position: 'absolute', left: 16 },
  skor: { fontFamily: FONT.kalin, fontSize: 32, color: '#fff', textShadowColor: '#000', textShadowRadius: 4 },
  yeniRekor: { marginTop: 6, fontFamily: FONT.kalin, fontSize: 16, color: '#fff', backgroundColor: '#1F6FA8', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, alignSelf: 'flex-start' },
  olcum: { marginTop: 6, fontFamily: FONT.govde, fontSize: 12, color: '#fff', textShadowColor: '#000', textShadowRadius: 3 },
  guc: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  gucSimge: { fontSize: 22, marginTop: 6 },
  cubuk: { width: 80, height: 8, marginLeft: 6, marginTop: 6, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.4)', overflow: 'hidden' },
  dolu: { height: '100%', borderRadius: 4 },
  sure: { marginLeft: 6, marginTop: 6, fontFamily: FONT.kalin, fontSize: 14, color: '#fff', textShadowColor: '#000', textShadowRadius: 3 },
  altin: { fontFamily: FONT.kalin, fontSize: 22, color: '#E3B23C', textShadowColor: '#000', textShadowRadius: 4 },
});
