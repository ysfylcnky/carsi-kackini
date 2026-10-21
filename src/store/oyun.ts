import { create } from 'zustand';

export type Durum = 'menu' | 'oynuyor' | 'durdu' | 'bitti';

// Sadece seyrek değişen oyun durumu burada. Kare başı değişen hız ve mesafe
// React'i tetiklemesin diye oyun ekranındaki `kosu` ref'inde tutulur.
type OyunStore = {
  durum: Durum;
  basla: () => void;
  durdur: () => void;
  devam: () => void;
  bitir: () => void;
  menuyeDon: () => void;
};

export const useOyun = create<OyunStore>((set) => ({
  durum: 'menu',
  basla: () => set({ durum: 'oynuyor' }),
  durdur: () => set({ durum: 'durdu' }),
  devam: () => set({ durum: 'oynuyor' }),
  bitir: () => set({ durum: 'bitti' }),
  menuyeDon: () => set({ durum: 'menu' }),
}));
