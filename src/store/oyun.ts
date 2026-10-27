import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { skorHesapla } from '@/oyun/sabitler';

// yakalandi: oyun bitti, yakalanma sahnesi oynuyor (dünya durur, karakterler ve kamera oynar); sonra bitti.
export type Durum = 'menu' | 'oynuyor' | 'durdu' | 'yakalandi' | 'bitti';

const KAYIT_ANAHTARI = 'kayit'; // AsyncStorage'da { rekor, toplamAltin } JSON'u

// Sadece seyrek değişen oyun durumu burada. Kare başı değişen hız ve mesafe
// React'i tetiklemesin diye oyun ekranındaki `kosu` ref'inde tutulur;
// mesafe ve altın buraya yalnızca oyun bitince bir kez yazılır.
type OyunStore = {
  durum: Durum;
  sonMesafe: number; // m, oyun bitti ekranında gösterilir
  sonAltin: number;
  sonSkor: number;
  yeniRekor: boolean; // son oyun rekoru geçti mi
  rekor: number; // kalıcı
  toplamAltin: number; // kalıcı, ileride dükkânda harcanacak
  yukle: () => Promise<void>;
  basla: () => void;
  durdur: () => void;
  devam: () => void;
  bitir: (mesafe: number, altin: number) => void;
  sonucuGoster: () => void;
  menuyeDon: () => void;
};

export const useOyun = create<OyunStore>((set, get) => ({
  durum: 'menu',
  sonMesafe: 0,
  sonAltin: 0,
  sonSkor: 0,
  yeniRekor: false,
  rekor: 0,
  toplamAltin: 0,
  // Uygulama açılınca bir kez çağrılır. Kayıt yoksa ya da bozuksa sıfırdan başlanır.
  yukle: async () => {
    try {
      const k = JSON.parse((await AsyncStorage.getItem(KAYIT_ANAHTARI)) ?? '{}');
      set({ rekor: k.rekor ?? 0, toplamAltin: k.toplamAltin ?? 0 });
    } catch {}
  },
  basla: () => set({ durum: 'oynuyor' }),
  durdur: () => set({ durum: 'durdu' }),
  devam: () => set({ durum: 'oynuyor' }),
  bitir: (mesafe, altin) => {
    if (get().durum !== 'oynuyor') return; // ikinci çağrı rekoru zaten yazılmış sanıp "yeni rekor"u silmesin
    const skor = skorHesapla(mesafe, altin);
    const yeniRekor = skor > get().rekor;
    const rekor = Math.max(skor, get().rekor);
    const toplamAltin = get().toplamAltin + altin;
    set({ durum: 'yakalandi', sonMesafe: mesafe, sonAltin: altin, sonSkor: skor, yeniRekor, rekor, toplamAltin });
    AsyncStorage.setItem(KAYIT_ANAHTARI, JSON.stringify({ rekor, toplamAltin })).catch(() => {});
  },
  // Yakalanma sahnesi bitince (Kovalayan çağırır) sonuç ekranı açılır.
  sonucuGoster: () => set((s) => (s.durum === 'yakalandi' ? { durum: 'bitti' } : s)),
  menuyeDon: () => set({ durum: 'menu' }),
}));
