import { useLoader } from '@react-three/fiber/native';
import { useMemo } from 'react';
import { type AnimationAction, AnimationMixer, type Group, Mesh, MeshBasicMaterial, type MeshStandardMaterial, PlaneGeometry } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { haleDokusu } from './modeller';
import { CANTA, GOLGE } from './sabitler';

/* eslint-disable @typescript-eslint/no-require-imports -- Expo kuralı .glb'yi varlık saymıyor */
const DOSYALAR = {
  turist: require('../../assets/models/turist/turist.glb'),
  canta: require('../../assets/models/turist/canta.glb'),
  halici: require('../../assets/models/halici/halici.glb'),
};
/* eslint-enable @typescript-eslint/no-require-imports */

export type Karakter = { model: Group; mixer: AnimationMixer; eylem: Record<string, AnimationAction> };

// Işıksız malzeme: Meshy ışığı dokuya pişirmiş, telefonda en ucuzu.
const basitMalzeme = (m: Mesh) => new MeshBasicMaterial({ map: (m.material as MeshStandardMaterial).map });

// Karakterin altındaki yumuşak gölge: lamba halesi dokusu siyaha boyanır. Gerçek gölgeden çok ucuz,
// karakteri zeminden ayırır ve zıplarken yüksekliği belli eder.
const golgeMalzemesi = new MeshBasicMaterial({
  color: '#000',
  map: haleDokusu(),
  transparent: true,
  opacity: GOLGE.opaklik,
  depthWrite: false,
});
export function golgeOlustur() {
  const geo = new PlaneGeometry(GOLGE.boy, GOLGE.boy).rotateX(-Math.PI / 2);
  return new Mesh(geo, golgeMalzemesi);
}

// Meshy karakteri: iskeletli (Mixamo kemik adları) tek mesh, yüzü +z'ye bakar, boyu 1,7 m.
// useLoader dosyayı önbellekte tutar: tekrar oyna'da aynı sahne kullanılır, hazırlık bir kez yapılır;
// mixer her kurulumda yenilenir. Klipler `eylem`de adıyla (kosma, ziplama, ...) durur.
export function useKarakter(ad: 'turist' | 'halici'): Karakter {
  const [gltf, cantaGltf] = useLoader(GLTFLoader, ad === 'turist' ? [DOSYALAR.turist, DOSYALAR.canta] : [DOSYALAR[ad]]);

  return useMemo(() => {
    const model = gltf.scene;
    if (!model.userData.hazir) hazirla(model, cantaGltf?.scene);
    const mixer = new AnimationMixer(model);
    const eylem = Object.fromEntries(gltf.animations.map((k) => [k.name, mixer.clipAction(k)]));
    return { model, mixer, eylem };
  }, [gltf, cantaGltf]);
}

// Önbellekteki sahneye bir kez yapılır.
function hazirla(model: Group, cantaSahnesi?: Group) {
  model.userData.hazir = true;
  model.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.material = basitMalzeme(o);
    o.frustumCulled = false; // iskeletli mesh'in sınır kutusu duruşla değişir; karakter zaten hep görünür
  });
  if (!cantaSahnesi) return;
  // Sırt çantası ayrı model: dinlenme duruşunda sırta yerleştirilir, sonra göğüs kemiğine
  // bağlanır (attach dünya konumunu korur); böylece gövdeyle birlikte sallanır.
  const kaynak = cantaSahnesi.getObjectByProperty('type', 'Mesh') as Mesh;
  const canta = new Mesh(kaynak.geometry, basitMalzeme(kaynak));
  canta.scale.setScalar(CANTA.olcek);
  canta.rotation.y = Math.PI; // askılar modelde -z'de, sırta (+z) dönsün
  canta.position.set(0, CANTA.y, CANTA.z);
  model.add(canta);
  model.updateMatrixWorld(true);
  model.getObjectByName('mixamorigSpine2')!.attach(canta); // GLTFLoader adlardaki ':' işaretini siler
}
