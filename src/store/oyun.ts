import { create } from 'zustand';

import { skorHesapla } from '@/oyun/sabitler';

export type Durum = 'menu' | 'oynuyor' | 'durdu' | 'bitti';

// Sadece seyrek değişen oyun durumu burada. Kare başı değişen hız ve mesafe
// React'i tetiklemesin diye oyun ekranındaki `kosu` ref'inde tutulur;
// mesafe ve altın buraya yalnızca oyun bitince bir kez yazılır.
type OyunStore = {
  durum: Durum;
  sonMesafe: number; // m, oyun bitti ekranında gösterilir
  sonAltin: number;
  sonSkor: number;
  basla: () => void;
  durdur: () => void;
  devam: () => void;
  bitir: (mesafe: number, altin: number) => void;
  menuyeDon: () => void;
};

export const useOyun = create<OyunStore>((set) => ({
  durum: 'menu',
  sonMesafe: 0,
  sonAltin: 0,
  sonSkor: 0,
  basla: () => set({ durum: 'oynuyor' }),
  durdur: () => set({ durum: 'durdu' }),
  devam: () => set({ durum: 'oynuyor' }),
  bitir: (mesafe, altin) => set({ durum: 'bitti', sonMesafe: mesafe, sonAltin: altin, sonSkor: skorHesapla(mesafe, altin) }),
  menuyeDon: () => set({ durum: 'menu' }),
}));
