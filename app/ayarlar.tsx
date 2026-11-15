import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { type Ayarlar, useOyun } from '@/store/oyun';
import { FONT } from '@/ui/fontlar';

const SATIRLAR: [keyof Ayarlar, string][] = [
  ['muzik', 'Müzik'],
  ['efekt', 'Ses efektleri'],
  ['titresim', 'Titreşim'],
];

// Müzik, efekt ve titreşim aç / kapa. Değişiklik anında kaydedilir (store → AsyncStorage).
export default function AyarlarEkrani() {
  const ayarlar = useOyun((s) => s.ayarlar);

  return (
    <View style={stiller.kap}>
      <Text style={stiller.baslik}>Ayarlar</Text>
      {SATIRLAR.map(([ad, yazi]) => (
        <View key={ad} style={stiller.satir}>
          <Text style={stiller.yazi}>{yazi}</Text>
          <Switch
            value={ayarlar[ad]}
            onValueChange={(acik) => {
              useOyun.getState().ayarDegistir(ad);
              // Titreşim açılınca deneme titreşimi: telefonun titreşimi çalışıyor mu hemen görülür.
              if (ad === 'titresim' && acik) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
            }}
            trackColor={{ true: '#1F6FA8', false: '#6B5644' }}
            thumbColor="#E8D9B5"
          />
        </View>
      ))}
      <Pressable style={stiller.buton} onPress={() => router.back()}>
        <Text style={stiller.butonYazi}>Geri</Text>
      </Pressable>
      <Text style={stiller.atif}>Menü müziği: “Ibn Al-Noor” Kevin MacLeod (incompetech.com), CC BY 4.0</Text>
    </View>
  );
}

const stiller = StyleSheet.create({
  kap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3B2A20', gap: 24 },
  baslik: { fontFamily: FONT.baslik, fontSize: 32, color: '#E3B23C', marginBottom: 8 },
  satir: { width: 260, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  yazi: { fontFamily: FONT.govde, fontSize: 20, color: '#E8D9B5' },
  buton: { marginTop: 16, backgroundColor: '#A8322D', paddingHorizontal: 48, paddingVertical: 16, borderRadius: 12 },
  atif: { position: 'absolute', bottom: 32, paddingHorizontal: 24, textAlign: 'center', fontFamily: FONT.govde, fontSize: 12, color: '#B9A684' },
  butonYazi: { fontFamily: FONT.kalin, fontSize: 24, color: '#fff' },
});
