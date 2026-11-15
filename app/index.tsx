import { router, useIsFocused } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuSahnesi } from '@/oyun/Sahne';
import { useOyun } from '@/store/oyun';
import { FONT } from '@/ui/fontlar';

// Ana menü: arkada yavaşça akan çarşı, logo, rekor ve butonlar.
export default function AnaMenu() {
  const rekor = useOyun((s) => s.rekor);
  const toplamAltin = useOyun((s) => s.toplamAltin);
  const kenar = useSafeAreaInsets();
  // Menü sahnesi yalnızca menü görünürken çizilir: oyun açıkken arkada ikinci bir 3D sahne dönmesin.
  const odakli = useIsFocused();

  return (
    <View style={stiller.kap}>
      {odakli && <MenuSahnesi />}
      <View style={[StyleSheet.absoluteFill, stiller.perde, { paddingTop: kenar.top + 48, paddingBottom: kenar.bottom + 40 }]}>
        <View style={stiller.logo}>
          <Text style={stiller.baslik}>Çarşı{'\n'}Kaçkını</Text>
          <Text style={stiller.altBaslik}>Halıcıdan kaç, altınları topla!</Text>
        </View>

        <View style={stiller.alt}>
          <View style={stiller.skorlar}>
            <Text style={stiller.skor}>🏆 {rekor}</Text>
            <Text style={stiller.skor}>● {toplamAltin}</Text>
          </View>
          <Pressable style={({ pressed }) => [stiller.buton, stiller.oyna, pressed && stiller.basili]} onPress={() => router.push('/oyun')}>
            <Text style={[stiller.butonYazi, stiller.oynaYazi]}>Oyna</Text>
          </Pressable>
          <View style={stiller.sira}>
            <Pressable style={({ pressed }) => [stiller.buton, stiller.ikincil, pressed && stiller.basili]} onPress={() => router.push('/nasil')}>
              <Text style={stiller.butonYazi}>Nasıl oynanır</Text>
            </Pressable>
            <Pressable style={({ pressed }) => [stiller.buton, stiller.ikincil, pressed && stiller.basili]} onPress={() => router.push('/ayarlar')}>
              <Text style={stiller.butonYazi}>Ayarlar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const golge = { textShadowColor: '#000', textShadowRadius: 8, textShadowOffset: { width: 0, height: 2 } };

const stiller = StyleSheet.create({
  kap: { flex: 1, backgroundColor: '#3B2A20' },
  perde: { justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(30, 18, 10, 0.35)', paddingHorizontal: 24 },
  logo: { alignItems: 'center' },
  baslik: { fontFamily: FONT.baslik, fontSize: 52, lineHeight: 62, textAlign: 'center', color: '#E3B23C', ...golge },
  altBaslik: { marginTop: 8, fontFamily: FONT.govde, fontSize: 17, color: '#F3E6C8', ...golge },
  alt: { width: '100%', maxWidth: 360, gap: 14 },
  skorlar: { flexDirection: 'row', justifyContent: 'center', gap: 28, marginBottom: 6 },
  skor: { fontFamily: FONT.kalin, fontSize: 22, color: '#F3E6C8', ...golge },
  sira: { flexDirection: 'row', gap: 12 },
  buton: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 14, borderWidth: 2, borderColor: '#E3B23C' },
  oyna: { flex: 0, paddingVertical: 18, backgroundColor: '#A8322D' },
  ikincil: { backgroundColor: 'rgba(31, 111, 168, 0.92)' },
  basili: { opacity: 0.75, transform: [{ scale: 0.97 }] },
  butonYazi: { fontFamily: FONT.kalin, fontSize: 18, color: '#fff' },
  oynaYazi: { fontSize: 28 },
});
