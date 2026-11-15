import { CinzelDecorative_700Bold } from '@expo-google-fonts/cinzel-decorative';
import { Nunito_400Regular, Nunito_800ExtraBold, useFonts } from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Oyun modülleri açılışta yüklenir: modelleri hemen indirmeye başlarlar, "Oyna"ya basınca bekleme kısalır.
import '@/oyun/Sahne';
import { sesiHazirla } from '@/ses/ses';
import { useOyun } from '@/store/oyun';

// Fontlar yüklenene kadar açılış ekranı kalır: yazılar sistem fontuyla görünüp sonra değişmesin.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function KokDuzen() {
  const [fontlarHazir, fontHatasi] = useFonts({ CinzelDecorative_700Bold, Nunito_400Regular, Nunito_800ExtraBold });
  const hazir = fontlarHazir || !!fontHatasi; // font yüklenemezse sistem fontuyla devam

  // Kayıt (rekor, toplam altın, ayarlar) ve sesler açılışta bir kez hazırlanır.
  useEffect(() => {
    useOyun.getState().yukle();
    sesiHazirla();
  }, []);

  useEffect(() => {
    if (hazir) SplashScreen.hideAsync().catch(() => {});
  }, [hazir]);

  if (!hazir) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}
