import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useOyun } from '@/store/oyun';
import { FONT } from '@/ui/fontlar';

// Geçici ana menü — Sprint 8'de gerçek menü gelecek.
export default function AnaMenu() {
  const rekor = useOyun((s) => s.rekor);
  const toplamAltin = useOyun((s) => s.toplamAltin);

  return (
    <View style={stiller.kap}>
      <Text style={stiller.baslik}>Çarşı Kaçkını</Text>
      <Text style={stiller.bilgi}>
        Rekor: {rekor} · Altın: {toplamAltin}
      </Text>
      <Pressable style={stiller.buton} onPress={() => router.push('/oyun')}>
        <Text style={stiller.butonYazi}>Oyna</Text>
      </Pressable>
      <Pressable style={[stiller.buton, stiller.ikincilButon]} onPress={() => router.push('/ayarlar')}>
        <Text style={stiller.butonYazi}>Ayarlar</Text>
      </Pressable>
    </View>
  );
}

const stiller = StyleSheet.create({
  kap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3B2A20', gap: 32 },
  baslik: { fontFamily: FONT.baslik, fontSize: 36, color: '#E3B23C' },
  bilgi: { fontFamily: FONT.govde, fontSize: 18, color: '#E8D9B5' },
  buton: { backgroundColor: '#A8322D', paddingHorizontal: 48, paddingVertical: 16, borderRadius: 12 },
  butonYazi: { fontFamily: FONT.kalin, fontSize: 24, color: '#fff' },
  ikincilButon: { backgroundColor: '#1F6FA8' },
});
