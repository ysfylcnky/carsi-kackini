import { create } from 'zustand';

export type Durum = 'menu' | 'oynuyor' | 'durdu' | 'bitti';

// Sadece seyrek değişen oyun durumu burada. Kare başı değişen hız ve mesafe
// React'i tetiklemesin diye oyun ekranındaki `kosu` ref'inde tutulur;
// mesafe buraya yalnızca oyun bitince bir kez yazılır.
type OyunStore = {
  durum: Durum;
  sonMesafe: number; // m, oyun bitti ekranında gösterilir
  basla: () => void;
  durdur: () => void;
  devam: () => void;
  bitir: (mesafe: number) => void;
  menuyeDon: () => void;
};

export const useOyun = create<OyunStore>((set) => ({
  durum: 'menu',
  sonMesafe: 0,
  basla: () => set({ durum: 'oynuyor' }),
  durdur: () => set({ durum: 'durdu' }),
  devam: () => set({ durum: 'oynuyor' }),
  bitir: (mesafe) => set({ durum: 'bitti', sonMesafe: mesafe }),
  menuyeDon: () => set({ durum: 'menu' }),
}));
