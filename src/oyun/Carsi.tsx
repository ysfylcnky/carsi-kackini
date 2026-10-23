import { useLoader } from '@react-three/fiber/native';
import { useMemo } from 'react';
import { type BufferGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { CARSI, PARCA_UZUNLUGU } from './sabitler';

const { dukkanGen, dukkanYuk, duvarX, kemerBasi } = CARSI;
const TAS = '#E8D9B5'; // dokulardaki beyaz alan da bu renkle dolduruldu, birleşme yeri görünmez

// Soldan sağa: kuyumcu, halıcı, baharatçı, lambacı (konsept görseldeki sıra).
const DUKKAN_DOKULARI = [
  require('../../assets/textures/dukkanlar/dukkan_kuyumcu.jpg'),
  require('../../assets/textures/dukkanlar/dukkan_halici.jpg'),
  require('../../assets/textures/dukkanlar/dukkan_baharatci.jpg'),
  require('../../assets/textures/dukkanlar/dukkan_lambaci.jpg'),
];
const DUKKAN_SAYISI = PARCA_UZUNLUGU / dukkanGen; // bir parçada, her duvarda

// Duvara dik düzlem; sol duvar +x'e, sağ duvar -x'e bakar. Doku aynalanmaz:
// sol duvarda görselin sağı ileriye (-z), sağ duvarda geriye (+z) düşer.
function duvarDuzlemi(gen: number, yuk: number, sol: boolean, y: number, z: number) {
  return new PlaneGeometry(gen, yuk)
    .rotateY(sol ? Math.PI / 2 : -Math.PI / 2)
    .translate(sol ? -duvarX : duvarX, y, z);
}

// Bir yol parçasının (z: -PARCA_UZUNLUGU/2 … +PARCA_UZUNLUGU/2) çarşı görünümü. Yol her parçaya
// bunun bir kopyasını koyar; kopyalar geometri ve malzemeyi paylaşır. Aynı malzemeli düzlemler tek
// geometride birleştirilir: parça başına az çizim çağrısı.
export function useCarsiParcasi() {
  const dokular = useLoader(TextureLoader, DUKKAN_DOKULARI);

  return useMemo(() => {
    const parca = new Group();
    const ekle = (geolar: BufferGeometry[], malz: MeshBasicMaterial) => parca.add(new Mesh(mergeGeometries(geolar), malz));

    // Dükkânlar: sol duvar oyuncunun geçtiği sırayla 1-2-3-4, sağ duvar görselin
    // soldan sağa okunuşuyla 3-4-1-2. Karşılıklı iki dükkân hiç aynı olmaz.
    const dukkanGeolari: BufferGeometry[][] = DUKKAN_DOKULARI.map(() => []);
    for (let i = 0; i < DUKKAN_SAYISI; i++) {
      const solZ = PARCA_UZUNLUGU / 2 - (i + 0.5) * dukkanGen; // yakın uçtan ileriye
      dukkanGeolari[i % 4].push(duvarDuzlemi(dukkanGen, dukkanYuk, true, dukkanYuk / 2, solZ));
      dukkanGeolari[(i + 2) % 4].push(duvarDuzlemi(dukkanGen, dukkanYuk, false, dukkanYuk / 2, -solZ)); // uzak uçtan geriye
    }
    dokular.forEach((doku, i) => {
      doku.colorSpace = SRGBColorSpace;
      ekle(dukkanGeolari[i], new MeshBasicMaterial({ map: doku }));
    });

    // Dükkân üstü: taş duvar kemer başına kadar.
    const ustYuk = kemerBasi - dukkanYuk;
    ekle(
      [true, false].map((sol) => duvarDuzlemi(PARCA_UZUNLUGU, ustYuk, sol, dukkanYuk + ustYuk / 2, 0)),
      new MeshBasicMaterial({ color: TAS }),
    );

    return parca;
  }, [dokular]);
}
