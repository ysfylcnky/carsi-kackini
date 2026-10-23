import { useLoader } from '@react-three/fiber/native';
import { useMemo } from 'react';
import { type BufferGeometry, DataTexture, Mesh, MeshBasicMaterial, type MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/* eslint-disable @typescript-eslint/no-require-imports -- Expo kuralı .glb'yi varlık saymıyor */
const DOSYALAR = {
  cuval: require('../../assets/models/engeller/cuval.glb'),
  hali: require('../../assets/models/engeller/hali.glb'),
  lamba: require('../../assets/models/engeller/lamba.glb'),
};
/* eslint-enable @typescript-eslint/no-require-imports */
export type ModelAdi = keyof typeof DOSYALAR;
const ADLAR = Object.keys(DOSYALAR) as ModelAdi[];
type Model = Mesh<BufferGeometry, MeshBasicMaterial>;

// Hareketsiz eşya modelleri (Meshy, tek mesh, ışık dokuya pişmiş). Ölçü model biriminde (m) kalır;
// kullanan yer kendi ölçeğini verir. Taban y = 0'a oturur, x / z'de ortalanır.
// Malzeme ışıksız MeshBasicMaterial: pişmiş ışık bozulmaz, telefonda en ucuzu.
export function useModeller(): Record<ModelAdi, Model> {
  const gltflar = useLoader(
    GLTFLoader,
    ADLAR.map((ad) => DOSYALAR[ad]),
  );

  return useMemo(
    () =>
      Object.fromEntries(
        ADLAR.map((ad, i) => {
          const kaynak = gltflar[i].scene.getObjectByProperty('type', 'Mesh') as Mesh;
          const geo = kaynak.geometry.clone();
          geo.computeBoundingBox();
          const { min, max } = geo.boundingBox!;
          geo.translate(-(min.x + max.x) / 2, -min.y, -(min.z + max.z) / 2);
          geo.computeBoundingBox();
          return [ad, new Mesh(geo, new MeshBasicMaterial({ map: (kaynak.material as MeshStandardMaterial).map }))];
        }),
      ) as Record<ModelAdi, Model>,
    [gltflar],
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
