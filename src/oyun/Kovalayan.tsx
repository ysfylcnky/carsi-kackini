import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import type { Group, Mesh, Object3D } from 'three';

import { useOyun } from '@/store/oyun';

import { golgeOlustur, useKarakter } from './karakterler';
import { ANIM, type EngelTipi, HALICI_ENGEL, KAMERA, KARAKTER, KOVALAYAN, MAKS_DELTA, SERITLER, YAKALANMA, zorlukla } from './sabitler';
import type { Kosu } from './Yol';

const OLCEK = KARAKTER.halici / KARAKTER.modelBoyu;

// Halıcı amca. Sürtünmeden sonra `kosu.kovalama` süresince oyuncunun hemen arkasına gelir;
// süre bitince yavaşça geri düşer ve kameranın arkasında kaybolur.
// Oyun bitince (yakalandi) nerede olursa olsun koşup oyuncuya yetişir, sevinir; sonra sonuç ekranı açılır.
// Yoluna çıkan alçak engelin üstünden zıplar, lambanın altından eğilir (içinden geçmesin).
type Props = { kosu: RefObject<Kosu>; oyuncu: RefObject<Mesh>; engeller: RefObject<Object3D[]> };

export function Kovalayan({ kosu, oyuncu, engeller }: Props) {
  const govde = useRef<Group>(null!);
  const { model, mixer, eylem } = useKarakter('halici');
  const golge = useMemo(() => golgeOlustur(), []);
  const sevinc = useRef(-1); // sevinmeye başladığından beri geçen süre; -1: henüz yetişmedi
  const gecis = useRef<{ t: number; tip: EngelTipi }>({ t: -1, tip: 'alcak' }); // engel geçişi; t -1: yok
  const kemikler = useMemo(() => ['mixamorigSpine', 'mixamorigSpine1'].map((ad) => model.getObjectByName(ad)!), [model]);

  // Halıcının gideceği x: oyuncunun şeridi; önünde (ya da tam yanında) tam boy engel varsa ona en
  // yakın açık şerit. Yakalanma sahnesinde oyuncunun önündeki engeller sayılmaz (halıcı oraya gitmez).
  function hedefX(p: Object3D['position'], o: Object3D['position'], yakinlik: number, yakalandi: boolean) {
    const acik = (x: number) => {
      for (const kutu of engeller.current) {
        if (!kutu.visible || kutu.userData.tip !== 'tam' || (yakalandi && kutu.position.z < o.z)) continue;
        const fark = p.z - kutu.position.z; // artı: engel önünde
        const yolda = fark > -kutu.scale.z && fark < yakinlik * HALICI_ENGEL.kacis;
        if (yolda && Math.abs(kutu.position.x - x) < (kutu.scale.x + 1) / 2) return false;
      }
      return true;
    };
    if (acik(o.x)) return o.x;
    let enIyi = o.x;
    for (const s of SERITLER) if (acik(s) && (enIyi === o.x || Math.abs(s - o.x) < Math.abs(enIyi - o.x))) enIyi = s;
    return enIyi;
  }

  // Halıcının önündeki engel, ona yaklaşma hızıyla (yakinlik) yarım geçiş süresi uzaklığa geldi mi?
  // Tam boy engel atlanmaz, yanından dolaşılır (hedefX).
  function engelBak(p: Object3D['position'], yakinlik: number) {
    for (const kutu of engeller.current) {
      const tip = kutu.userData.tip as EngelTipi;
      if (!kutu.visible || tip === 'tam' || Math.abs(kutu.position.x - p.x) > kutu.scale.x / 2) continue;
      const fark = p.z - kutu.position.z; // artı: engel önünde
      if (fark > 0 && fark < (yakinlik * HALICI_ENGEL.sure) / 2) {
        gecis.current.t = 0;
        gecis.current.tip = tip;
        return;
      }
    }
  }

  useEffect(() => {
    eylem.kosma.play();
  }, [eylem]);

  useFrame((_, delta) => {
    const durum = useOyun.getState().durum;
    if (durum !== 'oynuyor' && durum !== 'yakalandi') return;
    const dt = Math.min(delta, MAKS_DELTA);
    const k = kosu.current;
    const p = govde.current.position;
    const o = oyuncu.current.position;
    const oran = 1 - Math.exp(-KOVALAYAN.takipHizi * dt);
    const yakinlik = durum === 'yakalandi' ? YAKALANMA.haliciHizi : k.hiz;
    // Kaçarken daha çevik: engelin yanından zamanında çekilsin.
    const x = hedefX(p, o, yakinlik, durum === 'yakalandi');
    p.x += (x - p.x) * (x === o.x ? oran : 1 - Math.exp(-HALICI_ENGEL.kacisHizi * dt));

    if (durum === 'yakalandi') {
      const hedefZ = o.z + YAKALANMA.haliciMesafe;
      p.z = Math.max(hedefZ, p.z - YAKALANMA.haliciHizi * dt);
      if (sevinc.current < 0 && p.z === hedefZ) {
        sevinc.current = 0;
        eylem.sevinc.reset().fadeIn(ANIM.gecis).play();
        eylem.kosma.fadeOut(ANIM.gecis);
      }
      if (sevinc.current >= 0) {
        sevinc.current += dt;
        if (sevinc.current > YAKALANMA.sevincSure) useOyun.getState().sonucuGoster();
      }
      govde.current.visible = golge.visible = true; // kamera döndüğü için hep çizilir
    } else {
      k.kovalama = Math.max(0, k.kovalama - dt);
      if (k.kovalama > 0) p.z += (KOVALAYAN.yakinZ - p.z) * oran;
      else p.z = Math.min(KOVALAYAN.uzakZ, p.z + KOVALAYAN.geriKalma * dt);
      // Kameranın arkasındayken çizilmez, animasyonu da işlenmez.
      govde.current.visible = golge.visible = p.z < KAMERA.geriMesafe;
      if (!govde.current.visible) return;
    }

    eylem.kosma.timeScale = zorlukla(ANIM.haliciKosmaOrani, k.hiz);
    mixer.update(dt);

    // Engel geçişi: zıplama yüksekliği ya da bel bükümü yarım sinüsle girip çıkar.
    // Yaklaşma hızı: koşarken engeller yol hızında gelir, yakalanınca halıcı engellere koşar.
    const g = gecis.current;
    if (g.t < 0 && sevinc.current < 0) engelBak(p, yakinlik);
    p.y = 0;
    if (g.t >= 0) {
      g.t += dt;
      const zarf = g.t < HALICI_ENGEL.sure ? Math.sin((Math.PI * g.t) / HALICI_ENGEL.sure) : 0;
      if (zarf === 0) g.t = -1;
      else if (g.tip === 'alcak') p.y = zarf * HALICI_ENGEL.yukseklik;
      else for (const kemik of kemikler) kemik.rotateX(zarf * HALICI_ENGEL.egilme);
    }
    golge.position.set(p.x, 0.02, p.z);
    golge.scale.setScalar(1 / (1 + p.y));
  });

  return (
    <>
      {/* Model +z'ye bakar, halıcı da oyuncunun peşinden -z'ye koşar: yarım tur döner. */}
      <group ref={govde} position-z={KOVALAYAN.uzakZ} rotation-y={Math.PI} scale={OLCEK}>
        <primitive object={model} />
      </group>
      <primitive object={golge} />
    </>
  );
}
