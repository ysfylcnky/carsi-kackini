import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useMemo, useRef } from 'react';
import { BoxGeometry, type Group, MeshStandardMaterial } from 'three';

import { useOyun } from '@/store/oyun';

import { useCarsiParcasi } from './Carsi';
import { KOSU, MAKS_DELTA, PARCA_SAYISI, PARCA_UZUNLUGU, RENKLER, SERIT_GENISLIGI } from './sabitler';

const CIZGI_ARALIGI = 4.6; // iki kesik çizgi arası (m); PARCA_UZUNLUGU'nu tam bölmeli
const CIZGI_X = [-SERIT_GENISLIGI / 2, SERIT_GENISLIGI / 2];
// Parça içindeki çizgilerin z'leri: parçalar uç uca gelince aralık bozulmaz.
const CIZGI_Z = Array.from({ length: PARCA_UZUNLUGU / CIZGI_ARALIGI }, (_, i) => PARCA_UZUNLUGU / 2 - CIZGI_ARALIGI / 2 - i * CIZGI_ARALIGI);
const ARKA_SINIR = 10 + PARCA_UZUNLUGU / 2; // parçanın merkezi buradan geçince kamera arkasında kalmıştır

// Kare başı değişen koşu bilgisi; React'e değil ref'e yazılır.
// kovalama: halıcının peşinde kalacağı süre (sn), 0 = peşinde değil.
// guc: güçlendirmeler; lokum ve uçan halı kalan süre (sn, 0 = yok), nazar bir çarpmaya kadar sürer.
// ucus: uçan halının yerden yüksekliği (m, 0 = yerde); Oyuncu yazar, uçarken çarpışma olmaz.
export type Kosu = {
  hiz: number;
  mesafe: number;
  altin: number;
  kovalama: number;
  guc: { lokum: number; ucan_hali: number; nazar: boolean };
  ucus: number;
};
export const yeniKosu = (): Kosu => ({
  hiz: KOSU.baslangicHizi,
  mesafe: 0,
  altin: 0,
  kovalama: 0,
  guc: { lokum: 0, ucan_hali: 0, nazar: false },
  ucus: 0,
});

// Nesne havuzu: sabit sayıda yol parçası. Her kare hepsi oyuncuya doğru kayar;
// kameranın arkasına geçen parça yeni oluşturulmaz, dizinin en önüne taşınır.
// akis verilirse (ana menü) yol oyun durumundan bağımsız bu sabit hızla (m/sn) akar.
export function Yol({ kosu, akis }: { kosu: RefObject<Kosu>; akis?: number }) {
  const parcalar = useRef<Group[]>([]);
  const cizgiGeo = useMemo(() => new BoxGeometry(0.12, 0.02, 1.5), []);
  const cizgiMalz = useMemo(() => new MeshStandardMaterial({ color: RENKLER.cizgi }), []);
  const carsi = useCarsiParcasi();
  const carsiKopyalari = useMemo(() => Array.from({ length: PARCA_SAYISI }, () => carsi.clone()), [carsi]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, MAKS_DELTA);
    const k = kosu.current;
    if (akis !== undefined) k.hiz = akis;
    else {
      if (useOyun.getState().durum !== 'oynuyor') return; // duraklatınca yol durur
      k.hiz = Math.min(KOSU.maksHiz, k.hiz + KOSU.ivme * dt);
      k.mesafe += k.hiz * dt;
    }

    for (const parca of parcalar.current) {
      parca.position.z += k.hiz * dt;
      if (parca.position.z > ARKA_SINIR) parca.position.z -= PARCA_SAYISI * PARCA_UZUNLUGU;
    }
  });

  return Array.from({ length: PARCA_SAYISI }, (_, i) => (
    <group
      key={i}
      ref={(g) => {
        if (g) parcalar.current[i] = g;
      }}
      position={[0, 0, ARKA_SINIR - PARCA_UZUNLUGU / 2 - i * PARCA_UZUNLUGU]}
    >
      <primitive object={carsiKopyalari[i]} />
      {CIZGI_X.map((x) => CIZGI_Z.map((z) => <mesh key={`${x}${z}`} geometry={cizgiGeo} material={cizgiMalz} position={[x, 0.01, z]} />))}
    </group>
  ));
}
