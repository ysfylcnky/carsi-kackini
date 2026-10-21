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
  kap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2b1d14', gap: 32 },
  baslik: { fontSize: 36, fontWeight: 'bold', color: '#f2c14e' },
  buton: { backgroundColor: '#c0392b', paddingHorizontal: 48, paddingVertical: 16, borderRadius: 12 },
  butonYazi: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
});
