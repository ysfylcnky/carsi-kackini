import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Oyun modülleri açılışta yüklenir: modelleri hemen indirmeye başlarlar, "Oyna"ya basınca bekleme kısalır.
import '@/oyun/Sahne';
import { sesiHazirla } from '@/ses/ses';
import { useOyun } from '@/store/oyun';

export default function KokDuzen() {
  // Kayıt (rekor, toplam altın, ayarlar) ve sesler açılışta bir kez hazırlanır.
  useEffect(() => {
    useOyun.getState().yukle();
    sesiHazirla();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}
