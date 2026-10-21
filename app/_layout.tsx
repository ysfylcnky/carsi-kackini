import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useOyun } from '@/store/oyun';

export default function KokDuzen() {
  // Rekor ve toplam altın açılışta bir kez okunur.
  useEffect(() => {
    useOyun.getState().yukle();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}
