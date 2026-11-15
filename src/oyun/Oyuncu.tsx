import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { type Camera, type Group, LoopOnce, MathUtils, type Mesh, type Object3D, Quaternion, Vector3 } from 'three';

import { olay } from '@/ses/ses';
import { useOyun } from '@/store/oyun';

import { golgeOlustur, useKarakter } from './karakterler';
import {
  ANIM,
  DENGE,
  EGILME,
  HIZLI_INIS_HIZI,
  KAMERA,
  KARAKTER,
  KOVALAYAN,
  MAKS_DELTA,
  SENDELEME,
  SERIT_GECIS_HIZI,
  SERITLER,
  UCAN_HALI,
  YAKALANMA,
  ZIPLAMA,
  zorlukla,
} from './sabitler';
import type { Kosu } from './Yol';

// Kaydırmanın bıraktığı istekler. Kaydırma bayrağı koyar, Oyuncu okuyup temizler.
export type Girdi = {
  serit: number; // 0 sol, 1 orta, 2 sağ
  zipla: boolean;
  egil: boolean;
};

type Klip = 'kosma' | 'ziplama' | 'kayma' | 'dusme' | 'bekleme';
const OLCEK = KARAKTER.turist / KARAKTER.modelBoyu;
const ON_EKSEN = new Vector3(0, 0, 1); // modelin baktığı yön; kol bu eksen çevresinde yana açılır
const _q = new Quaternion();
const _q2 = new Quaternion();
const _eksen = new Vector3();

// Oyuncu iki parça: görünmez küp çarpışma kutusudur (ref'i Sahne'den gelir, Engeller okur),
// turist modeli (`govde`) her kare küpün yerine taşınır.
export function Oyuncu({ girdi, kosu, kup }: { girdi: RefObject<Girdi>; kosu: RefObject<Kosu>; kup: RefObject<Mesh> }) {
  // t: kalkıştan beri geçen süre, y: zıplamada yerden yükseklik (uçan halının yüksekliği ayrı: kosu.ucus)
  const hareket = useRef({ havada: false, t: 0, y: 0, hizliInis: false, egilmeKalan: 0 });
  const govde = useRef<Group>(null!);
  const klip = useRef<Klip>('kosma'); // şu an oynayan
  const { model, mixer, eylem } = useKarakter('turist');
  const golge = useMemo(() => golgeOlustur(), []);
  const bel = useMemo(() => model.getObjectByName('mixamorigSpine')!, [model]);
  const kalca = useMemo(() => model.getObjectByName('mixamorigHips')!, [model]);
  const kollar = useMemo(() => ['mixamorigLeftArm', 'mixamorigRightArm'].map((ad) => model.getObjectByName(ad)!), [model]);
  // Yakalanma sahnesi: başladığından beri geçen süre ve kameranın o andaki yeri.
  const yakalanma = useRef({ t: 0, kameraBas: new Vector3() });

  // Zıplama, kayma ve düşme bir kez oynar (zıplama ve kayma oyundaki süreye sığacak hızda); koşma döngüde.
  useEffect(() => {
    for (const ad of ['ziplama', 'kayma', 'dusme'] as const) {
      eylem[ad].setLoop(LoopOnce, 1);
      eylem[ad].clampWhenFinished = true;
    }
    eylem.ziplama.timeScale = (ANIM.ziplama.son - ANIM.ziplama.bas) / ZIPLAMA.sure;
    eylem.kayma.timeScale = (ANIM.kayma.son - ANIM.kayma.bas) / EGILME.sure;
    eylem.kosma.play();
  }, [eylem]);

  // Klip değişimi: yeni klip kendi başlangıç anından yumuşakça girer, eskisi söner.
  function gec(ad: Klip) {
    const yeni = eylem[ad].reset();
    if (ad === 'ziplama' || ad === 'kayma') yeni.time = ANIM[ad].bas;
    yeni.fadeIn(ANIM.gecis).play();
    eylem[klip.current].fadeOut(ANIM.gecis);
    klip.current = ad;
  }

  // Kemiği modelin kendi eksenlerinden biri çevresinde döndürür (klibin duruşunun üstüne).
  // Eksen, ebeveyn kemiğin modele göre dönüşüyle ebeveyn uzayına çevrilir.
  function modelEkseninde(kemik: Object3D, eksen: Vector3, aci: number) {
    model.getWorldQuaternion(_q2).invert();
    kemik.parent!.getWorldQuaternion(_q).premultiply(_q2); // ebeveynin model içindeki dönüşü
    _eksen.copy(eksen).applyQuaternion(_q.invert());
    kemik.quaternion.premultiply(_q2.setFromAxisAngle(_eksen, aci));
  }

  // Model ve gölge çarpışma kutusunun yerine; kalça klipte yere fazla inerse (kayma, düşme) model kaldırılır.
  function govdeyiYerlestir() {
    const p = kup.current.position;
    const y = hareket.current.y + kosu.current.ucus;
    const gomulme = Math.max(0, ANIM.kalcaPayi - kalca.position.y) * OLCEK;
    govde.current.position.set(p.x, y + gomulme, p.z);
    // Gölge yerde kalır, oyuncu yükseldikçe küçülür.
    golge.position.set(p.x, 0.02, p.z);
    golge.scale.setScalar(1 / (1 + y));
  }

  // Yakalanınca: turist düşer (havadaysa yere iner), kamera arkadan yana doğru bir yay
  // çizerek alçalır ve yaklaşır; ikisini yandan gösterir. Dünya bu sırada durur.
  function yakalanmaKaresi(camera: Camera, dt: number) {
    const y = yakalanma.current;
    const h = hareket.current;
    const p = kup.current.position;
    if (klip.current !== 'dusme') {
      gec('dusme');
      y.kameraBas.copy(camera.position);
    }
    h.y = Math.max(0, h.y - HIZLI_INIS_HIZI * dt);
    mixer.update(dt);
    govdeyiYerlestir();

    y.t = Math.min(1, y.t + dt / YAKALANMA.kameraSure);
    const e = MathUtils.smoothstep(y.t, 0, 1); // yavaş başlar, yavaş biter
    const aci = e * YAKALANMA.kameraAci;
    const yon = p.x > 0 ? -1 : 1; // koridorun ortasına doğru açılır
    const uzaklik = MathUtils.lerp(KAMERA.geriMesafe, YAKALANMA.kameraUzaklik, e);
    // Yay üzerindeki nokta; başlangıçtaki kamera yerinden ona doğru kayar (ilk karede sıçrama olmasın).
    camera.position
      .set(
        p.x + yon * Math.sin(aci) * YAKALANMA.kameraYan,
        MathUtils.lerp(KAMERA.yukseklik, YAKALANMA.kameraYukseklik, e),
        p.z + Math.cos(aci) * uzaklik,
      )
      .lerp(y.kameraBas, 1 - e);
    // Bakış: önceki bakış noktasından iki karakterin arasına.
    camera.lookAt(
      MathUtils.lerp(y.kameraBas.x, p.x, e),
      MathUtils.lerp(1, 0.6, e),
      MathUtils.lerp(p.z - KAMERA.ileriBakis, p.z + YAKALANMA.haliciMesafe / 2, e),
    );
  }

  useFrame(({ camera, clock }, delta) => {
    const durum = useOyun.getState().durum;
    const dt = Math.min(delta, MAKS_DELTA);
    if (durum === 'yakalandi') return yakalanmaKaresi(camera, dt);
    if (durum !== 'oynuyor') return; // duraklatınca oyuncu ve animasyon donar
    const g = girdi.current;
    const h = hareket.current;
    const p = kup.current.position;
    const k = kosu.current;

    // Uçan halı: süre boyunca yükselir, bitince yavaşça iner. Uçarken zıplama ve kayma yok.
    const hedefUcus = k.guc.ucan_hali > 0 ? UCAN_HALI.yukseklik : 0;
    k.ucus += (hedefUcus - k.ucus) * (1 - Math.exp(-UCAN_HALI.yukselme * dt));
    if (hedefUcus === 0) k.ucus = Math.max(0, k.ucus - UCAN_HALI.inisHizi * dt);
    if (k.ucus > 0) {
      g.zipla = g.egil = false;
      h.havada = false;
      h.y = 0;
      h.egilmeKalan = 0;
    }

    // Havadayken gelen zıplama isteği yok sayılır; eğilirken zıplamak eğilmeyi bitirir.
    if (g.zipla) {
      g.zipla = false;
      if (!h.havada) {
        olay('ziplama');
        h.havada = true;
        h.t = 0;
        h.hizliInis = false;
        h.egilmeKalan = 0;
      }
    }
    // Aşağı: eğilme başlar; havadaysa ayrıca hızlı iner, yere eğilmiş olarak düşer.
    // Kayarken gelen aşağı yok sayılır (kayma uzatılamaz); kayma biter bitmez yenisi başlayabilir.
    if (g.egil) {
      g.egil = false;
      if (h.havada) h.hizliInis = true;
      if (h.egilmeKalan === 0) {
        h.egilmeKalan = EGILME.sure;
        olay('kayma');
      }
    }

    if (h.havada) {
      if (h.hizliInis) {
        h.y -= HIZLI_INIS_HIZI * dt;
      } else {
        // Yükseklik formülle (v₀t − ½gt²): her zıplama aynı yükseklik ve sürede.
        h.t += dt;
        h.y = h.t >= ZIPLAMA.sure ? 0 : ZIPLAMA.kalkisHizi * h.t - (ZIPLAMA.yercekimi * h.t * h.t) / 2;
      }
      if (h.y <= 0) {
        h.y = 0;
        h.havada = false;
      }
    }

    // Eğilince çarpışma kutusu basıklaşır (görünüşü kayma klibi verir).
    h.egilmeKalan = Math.max(0, h.egilmeKalan - dt);
    const boy = h.egilmeKalan > 0 ? EGILME.boy : 1;
    kup.current.scale.y = boy;
    p.y = boy / 2 + h.y + k.ucus;

    // 1 - e^(-hız·delta): kare hızından bağımsız lerp oranı.
    p.x += (SERITLER[g.serit] - p.x) * (1 - Math.exp(-SERIT_GECIS_HIZI * dt));

    // Halının üstünde koşmaz, ayakta durur; inerken yere yaklaşınca koşmaya başlar.
    const halida = k.ucus > 0 && (hedefUcus > 0 || k.ucus > UCAN_HALI.kosmaYuksekligi);
    const istenen: Klip = halida ? 'bekleme' : h.havada ? 'ziplama' : h.egilmeKalan > 0 ? 'kayma' : 'kosma';
    if (istenen !== klip.current) gec(istenen);

    // Koşma klibi yol hızlandıkça hızlanır; sendelerken (sürtünmeden hemen sonra) adımlar yavaşlar.
    const sendeleme = k.kovalama - (KOVALAYAN.sure - KOVALAYAN.sendeleme);
    const kosmaHizi = zorlukla(ANIM.kosmaOrani, k.hiz);
    eylem.kosma.timeScale = sendeleme > 0 ? kosmaHizi * SENDELEME.adim : kosmaHizi;
    mixer.update(dt);

    // Sendeleme: klibin üstüne bel öne kapanır ve sağa sola yalpalar; ortada en güçlü, uçlarda sıfır.
    if (sendeleme > 0) {
      const zarf = Math.sin((Math.PI * sendeleme) / KOVALAYAN.sendeleme);
      bel.rotateX(SENDELEME.one * zarf);
      bel.rotateZ(Math.sin(sendeleme * SENDELEME.hiz) * SENDELEME.yana * zarf);
    }

    // Uçan halıda denge: bel sağa sola yalpalar, kollar yana açılır ve karşılıklı inip kalkar.
    // Kalkışta ve inişte yükseklikle birlikte yumuşakça girip çıkar.
    if (k.ucus > 0) {
      const etki = Math.min(1, k.ucus / UCAN_HALI.yukseklik);
      const s = Math.sin(clock.elapsedTime * DENGE.hiz);
      bel.rotateZ(s * DENGE.bel * etki);
      modelEkseninde(kollar[0], ON_EKSEN, (DENGE.kol + s * DENGE.kolSalla) * etki);
      modelEkseninde(kollar[1], ON_EKSEN, -(DENGE.kol - s * DENGE.kolSalla) * etki);
    }

    govdeyiYerlestir();

    // Kamera oyuncunun arkasında ve yukarısında; x'te yumuşakça takip eder. Uçarken biraz yükselir.
    camera.position.x += (p.x - camera.position.x) * (1 - Math.exp(-KAMERA.takipHizi * dt));
    camera.position.y = KAMERA.yukseklik + k.ucus * UCAN_HALI.kamera;
    camera.position.z = p.z + KAMERA.geriMesafe;
    camera.lookAt(camera.position.x, 1 + k.ucus, p.z - KAMERA.ileriBakis);
  });

  return (
    <>
      <mesh ref={kup} position={[0, 0.5, 0]} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {/* Model +z'ye bakar, oyuncu -z'ye koşar: yarım tur döner. */}
      <group ref={govde} rotation-y={Math.PI} scale={OLCEK}>
        <primitive object={model} />
      </group>
      <primitive object={golge} />
    </>
  );
}
