import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FONT } from '@/ui/fontlar';

// Nasıl oynanır: yana kaydırılan 4 kart.
const KARTLAR = [
  { simge: '👈  👉', baslik: 'Şerit değiştir', yazi: 'Sola ya da sağa kaydır.\nÜç şerit var; boş olana geç, altınları topla.' },
  { simge: '👆  👇', baslik: 'Zıpla ve eğil', yazi: 'Yukarı kaydır: çuval ve halıların üstünden atla.\nAşağı kaydır: lambaların altından kay.\nHavadayken aşağı: hızlı iniş.' },
  { simge: '🧔', baslik: 'Halıcı peşinde', yazi: 'Bir engele yandan sürtünürsen halıcı peşine düşer.\nO peşindeyken bir daha çarparsan ya da önden çarparsan yakalanırsın!' },
  { simge: '🧿  🍬  🧞', baslik: 'Güçlendirmeler', yazi: '🧿 Nazar: bir çarpmayı affeder.\n🍬 Lokum: 15 sn altınları çeker.\n🧞 Uçan halı: 15 sn havada uç, altın yağmuru.' },
];

export default function Nasil() {
  const { width } = useWindowDimensions();
  const kenar = useSafeAreaInsets();
  const [sira, setSira] = useState(0);

  return (
    <View style={[stiller.kap, { paddingTop: kenar.top + 32, paddingBottom: kenar.bottom + 32 }]}>
      <Text style={stiller.ekranBaslik}>Nasıl oynanır</Text>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setSira(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {KARTLAR.map((k) => (
          <View key={k.baslik} style={[stiller.sayfa, { width }]}>
            <View style={stiller.kart}>
              <Text style={stiller.simge}>{k.simge}</Text>
              <Text style={stiller.baslik}>{k.baslik}</Text>
              <Text style={stiller.yazi}>{k.yazi}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={stiller.noktalar}>
        {KARTLAR.map((k, i) => (
          <View key={k.baslik} style={[stiller.nokta, i === sira && stiller.secili]} />
        ))}
      </View>
      <Pressable style={({ pressed }) => [stiller.buton, pressed && { opacity: 0.75 }]} onPress={() => router.back()}>
        <Text style={stiller.butonYazi}>Anladım</Text>
      </Pressable>
    </View>
  );
}

const stiller = StyleSheet.create({
  kap: { flex: 1, alignItems: 'center', backgroundColor: '#3B2A20', gap: 20 },
  ekranBaslik: { fontFamily: FONT.baslik, fontSize: 30, color: '#E3B23C' },
  sayfa: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  kart: { width: '100%', maxWidth: 380, alignItems: 'center', gap: 16, padding: 28, borderRadius: 20, borderWidth: 2, borderColor: '#E3B23C', backgroundColor: '#4E3829' },
  simge: { fontSize: 52 },
  baslik: { fontFamily: FONT.kalin, fontSize: 24, color: '#F3E6C8' },
  yazi: { fontFamily: FONT.govde, fontSize: 17, lineHeight: 26, textAlign: 'center', color: '#E8D9B5' },
  noktalar: { flexDirection: 'row', gap: 10 },
  nokta: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#6B5644' },
  secili: { backgroundColor: '#E3B23C' },
  buton: { backgroundColor: '#A8322D', paddingHorizontal: 48, paddingVertical: 16, borderRadius: 14 },
  butonYazi: { fontFamily: FONT.kalin, fontSize: 22, color: '#fff' },
});
