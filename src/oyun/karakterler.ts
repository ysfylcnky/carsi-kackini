import { useLoader } from '@react-three/fiber/native';
import { useMemo } from 'react';
import {
  type AnimationAction,
  type AnimationClip,
  AdditiveBlending,
  AnimationMixer,
  BoxGeometry,
  type Group,
  LoopOnce,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  Sprite,
  SpriteMaterial,
  Vector3,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as iskeletliKopya } from 'three/examples/jsm/utils/SkeletonUtils.js';

import { haleDokusu } from './modeller';
import { CANTA, ENGEL_INSAN, FLAS, GOLGE, TELEFON } from './sabitler';

/* eslint-disable @typescript-eslint/no-require-imports -- Expo kuralı .glb'yi varlık saymıyor */
const DOSYALAR = {
  turist: require('../../assets/models/turist/turist.glb'),
  canta: require('../../assets/models/turist/canta.glb'),
  halici: require('../../assets/models/halici/halici.glb'),
};
// Tam boy engel insanları; her birinin bekleme klibi (döngü) ve `tepki` klibi (çarpınca) var.
const INSANLAR = {
  cayci: require('../../assets/models/engeller/cayci.glb'),
  hamal: require('../../assets/models/engeller/hamal.glb'),
  turist_foto: require('../../assets/models/engeller/turist_foto.glb'),
  turist_gosterme: require('../../assets/models/engeller/turist_gosterme.glb'),
  turist_selfie: require('../../assets/models/engeller/turist_selfie.glb'),
};
const ESYALAR = {
  tepsi: require('../../assets/models/engeller/tepsi.glb'),
  yuk: require('../../assets/models/engeller/hamal_yuk.glb'),
};
/* eslint-enable @typescript-eslint/no-require-imports */
const OYUNCU_DOSYALARI = [DOSYALAR.turist, DOSYALAR.canta];
const INSAN_ADLARI = Object.keys(INSANLAR) as (keyof typeof INSANLAR)[];
const INSAN_DOSYALARI = [...INSAN_ADLARI.map((ad) => INSANLAR[ad]), ESYALAR.tepsi, ESYALAR.yuk];
// Açılışta (menüdeyken) hepsi birlikte yüklenmeye başlar; diziler aşağıdaki useLoader'larla aynı.
useLoader.preload(GLTFLoader, OYUNCU_DOSYALARI);
useLoader.preload(GLTFLoader, [DOSYALAR.halici]);
useLoader.preload(GLTFLoader, INSAN_DOSYALARI);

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
  const [gltf, cantaGltf] = useLoader(GLTFLoader, ad === 'turist' ? OYUNCU_DOSYALARI : [DOSYALAR[ad]]);

  return useMemo(() => {
    const model = gltf.scene;
    if (!model.userData.hazir) hazirla(model, cantaGltf?.scene);
    const mixer = new AnimationMixer(model);
    const eylem = Object.fromEntries(gltf.animations.map((k) => [k.name, mixer.clipAction(k)]));
    return { model, mixer, eylem };
  }, [gltf, cantaGltf]);
}

export type InsanAdi = keyof typeof INSANLAR;
// Engel insanı: modelin kopyası (kendi iskeleti), kendi mixer'ı; durus döngüde, tepki bir kez.
// flas: telefonlu turistlerde flaş parıltısı; t son flaştan beri geçen süre, aralik sonrakine kalan.
export type Insan = Karakter & {
  ad: InsanAdi;
  durus: AnimationAction;
  tepki: AnimationAction;
  flas: { parilti: Sprite; t: number; aralik: number } | null;
};

const telefonMalzemesi = new MeshBasicMaterial({ color: TELEFON.renk });
const flasDokusu = haleDokusu();

// Her insandan bir kopya (aynı insan yolda iki kez görünmesin). Geometri ve doku paylaşılır, iskelet ayrı.
export function useInsanlar(): Insan[] {
  const gltflar = useLoader(GLTFLoader, INSAN_DOSYALARI);
  return useMemo(() => {
    const [tepsi, yuk] = gltflar.slice(-2).map((g) => g.scene);
    return INSAN_ADLARI.map((ad, i) => {
      const { scene, animations } = gltflar[i];
      const durusKlibi = animations.find((k) => k.name !== 'tepki')!;
      if (!scene.userData.hazir) {
        hazirla(scene);
        esyaBagla(ad, scene, durusKlibi, tepsi, yuk);
      }
      const model = iskeletliKopya(scene) as Group;
      // three iskeletli modelin sınır küresini ilk görünürlük kontrolünde kemiklerin dünya konumundan
      // hesaplayıp saklıyor; insan o an uzaktaki engeldeyken küre bir o kadar öteye kayıyor, insan hiç
      // çizilmiyordu (görünmez engel). Ekranda en fazla birkaç insan var: kontrol kapalı.
      model.traverse((o) => (o.frustumCulled = false));
      const mixer = new AnimationMixer(model);
      const eylem = Object.fromEntries(animations.map((k) => [k.name, mixer.clipAction(k)]));
      const tepki = eylem.tepki;
      tepki.setLoop(LoopOnce, 1);
      tepki.clampWhenFinished = true;
      // Flaş parıltısı her kopyanın kendi malzemesiyle (saydamlığı ayrı söner).
      const telefon = model.getObjectByName('telefon');
      let flas: Insan['flas'] = null;
      if (telefon) {
        const parilti = new Sprite(new SpriteMaterial({ map: flasDokusu, transparent: true, depthWrite: false, blending: AdditiveBlending }));
        parilti.position.z = TELEFON.kalinlik;
        parilti.visible = false;
        telefon.add(parilti);
        flas = { parilti, t: FLAS.sure, aralik: 0 };
      }
      return { ad, model, mixer, eylem, durus: mixer.clipAction(durusKlibi), tepki, flas };
    });
  }, [gltflar]);
}

// Eşyayı klibin ilk karesindeki duruşta yerine koyup kemiğe bağlar; attach dünya konumunu korur,
// eşya kemikle birlikte sallanır. Çaycı: askılı tepsi sapından sağ elde dik sarkar. Hamal: yük sırt
// kemiğinin arkasında, onun eğimiyle. Fotoğrafçı (iki elde, yatay) ve selfieci (sağ elde, dik):
// telefonun ekranı başa, arkası (kamera, flaş) dışarı bakar.
function esyaBagla(ad: InsanAdi, model: Group, klip: AnimationClip, tepsi: Group, yuk: Group) {
  if (ad === 'turist_gosterme') return;
  const mixer = new AnimationMixer(model);
  mixer.clipAction(klip).play();
  mixer.setTime(0);
  model.updateMatrixWorld(true);
  const yeri = (kemik: string) => model.getObjectByName(kemik)!.getWorldPosition(new Vector3());
  const modelden = (sahne: Group) => {
    const kaynak = sahne.getObjectByProperty('type', 'Mesh') as Mesh;
    kaynak.geometry.computeBoundingBox();
    return new Mesh(kaynak.geometry, basitMalzeme(kaynak));
  };

  let kemikAdi = 'mixamorigRightHand';
  let esya: Mesh;
  if (ad === 'cayci') {
    esya = modelden(tepsi);
    const el = yeri(kemikAdi);
    esya.position.copy(el).setY(el.y - esya.geometry.boundingBox!.max.y + ENGEL_INSAN.tepsiSap);
  } else if (ad === 'hamal') {
    kemikAdi = 'mixamorigSpine2';
    esya = modelden(yuk);
    const q = model.getObjectByName(kemikAdi)!.getWorldQuaternion(new Quaternion());
    esya.quaternion.copy(q);
    const geri = new Vector3(0, 0, -1).applyQuaternion(q).multiplyScalar(ENGEL_INSAN.yukGeri);
    const yukari = new Vector3(0, 1, 0).applyQuaternion(q).multiplyScalar(ENGEL_INSAN.yukYukari);
    esya.position.copy(yeri(kemikAdi)).add(geri).add(yukari);
  } else {
    const yatay = ad === 'turist_foto';
    const [en, boy] = yatay ? [TELEFON.boy, TELEFON.en] : [TELEFON.en, TELEFON.boy];
    esya = new Mesh(new BoxGeometry(en, boy, TELEFON.kalinlik), telefonMalzemesi);
    esya.name = 'telefon';
    // Telefon parmakların arasında: iki elde parmak diplerinin ortası, tek elde sağ elin parmak dibi.
    const merkez = yeri('mixamorigRightHandMiddle1');
    if (yatay) merkez.lerp(yeri('mixamorigLeftHandMiddle1'), 0.5);
    const arka = merkez.clone().sub(yeri('mixamorigHead')).normalize();
    const x = new Vector3(0, 1, 0).cross(arka).normalize();
    const y = arka.clone().cross(x);
    esya.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(x, y, arka));
    esya.position.copy(merkez);
  }
  model.add(esya);
  model.updateMatrixWorld(true);
  model.getObjectByName(kemikAdi)!.attach(esya);
  mixer.stopAllAction();
  mixer.uncacheRoot(model);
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
