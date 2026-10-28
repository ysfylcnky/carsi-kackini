import { useLoader } from '@react-three/fiber/native';
import { useMemo } from 'react';
import { type BufferGeometry, DataTexture, Mesh, MeshBasicMaterial, type MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/* eslint-disable @typescript-eslint/no-require-imports -- Expo kuralı .glb'yi varlık saymıyor */
const DOSYALAR = {
  cuval: require('../../assets/models/engeller/cuval.glb'),
  hali: require('../../assets/models/engeller/hali.glb'),
  lamba: require('../../assets/models/engeller/lamba.glb'),
  nazar: require('../../assets/models/guclendirmeler/nazar.glb'),
  lokum: require('../../assets/models/guclendirmeler/lokum.glb'),
  ucan_hali: require('../../assets/models/guclendirmeler/ucan_hali.glb'),
};
/* eslint-enable @typescript-eslint/no-require-imports */
export type ModelAdi = keyof typeof DOSYALAR;
export type Model = Mesh<BufferGeometry, MeshBasicMaterial>;

// Hareketsiz eşya modelleri (Meshy, tek mesh, ışık dokuya pişmiş). Ölçü model biriminde (m) kalır;
// kullanan yer kendi ölçeğini verir. Taban y = 0'a oturur, x / z'de ortalanır.
// Malzeme ışıksız MeshBasicMaterial: pişmiş ışık bozulmaz, telefonda en ucuzu.
// adlar: istenen modeller; sabit (modül düzeyinde) bir dizi olmalı.
export function useModeller<A extends ModelAdi>(adlar: readonly A[]): Record<A, Model> {
  const gltflar = useLoader(
    GLTFLoader,
    adlar.map((ad) => DOSYALAR[ad]),
  );

  return useMemo(
    () =>
      Object.fromEntries(
        adlar.map((ad, i) => {
          const kaynak = gltflar[i].scene.getObjectByProperty('type', 'Mesh') as Mesh;
          const geo = kaynak.geometry.clone();
          geo.computeBoundingBox();
          const { min, max } = geo.boundingBox!;
          geo.translate(-(min.x + max.x) / 2, -min.y, -(min.z + max.z) / 2);
          geo.computeBoundingBox();
          return [ad, new Mesh(geo, new MeshBasicMaterial({ map: (kaynak.material as MeshStandardMaterial).map }))];
        }),
      ) as Record<A, Model>,
    [gltflar, adlar],
  );
}

// Uygulama açılınca (modül yüklenirken) çağrılır: modeller menüdeyken, hepsi aynı anda yüklenir.
// Dizi, aynı modeller için useModeller'a verilenle aynı olmalı (önbellek anahtarı).
export function modelleriOnYukle(adlar: readonly ModelAdi[]) {
  useLoader.preload(
    GLTFLoader,
    adlar.map((ad) => DOSYALAR[ad]),
  );
}

// Ortası dolu, kenara doğru sönen beyaz leke; lamba halelerinin dokusu.
export function haleDokusu() {
  const n = 32;
  const veri = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = Math.max(0, 1 - Math.hypot(((x + 0.5) / n) * 2 - 1, ((y + 0.5) / n) * 2 - 1));
      veri.set([255, 255, 255, a * a * 255], (y * n + x) * 4);
    }
  const doku = new DataTexture(veri, n, n);
  doku.needsUpdate = true;
  return doku;
}
