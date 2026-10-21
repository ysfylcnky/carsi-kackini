import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Geçici ana menü — Sprint 8'de gerçek menü gelecek.
export default function AnaMenu() {
  return (
    <View style={stiller.kap}>
      <Text style={stiller.baslik}>Çarşı Kaçkını</Text>
      <Pressable style={stiller.buton} onPress={() => router.push('/oyun')}>
        <Text style={stiller.butonYazi}>Oyna</Text>
      </Pressable>
    </View>
  );
}

const stiller = StyleSheet.create({
  kap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3B2A20', gap: 32 },
  baslik: { fontSize: 36, fontWeight: 'bold', color: '#E3B23C' },
  buton: { backgroundColor: '#A8322D', paddingHorizontal: 48, paddingVertical: 16, borderRadius: 12 },
  butonYazi: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
});
