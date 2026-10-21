import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useMemo, useRef } from 'react';
import { BoxGeometry, type Mesh, MeshStandardMaterial } from 'three';

import { useOyun } from '@/store/oyun';

import type { AltinKoy } from './Altinlar';
import { carpisiyor, yandanMi } from './carpisma';
import type { Girdi } from './Oyuncu';
import { ALTIN, ENGEL, ENGEL_TIPLERI, type EngelTipi, HAVUZA_DONUS, KOVALAYAN, MAKS_DELTA, SERITLER, zorlukla } from './sabitler';
import type { Kosu } from './Yol';

const TIPLER = Object.keys(ENGEL_TIPLERI) as EngelTipi[];
const rastgele = (n: number) => Math.floor(Math.random() * n);

// Bir satır: her şerit için engel tipi ya da boş (null). 1–3 engel konur (hız
// arttıkça çoğu), ama en az bir şerit geçilebilir kalır: üçü birden tam boy olamaz.
export function satirUret(hiz: number): (EngelTipi | null)[] {
  const satir: (EngelTipi | null)[] = [null, null, null];
  let adet = 1;
  if (Math.random() < zorlukla(ENGEL.ikinciEngel, hiz)) adet++;
  if (Math.random() < zorlukla(ENGEL.ucuncuEngel, hiz)) adet++;
  const seritler = [0, 1, 2].sort(() => Math.random() - 0.5);
  for (let i = 0; i < adet; i++) satir[seritler[i]] = TIPLER[rastgele(TIPLER.length)];
  if (!satir.some((t) => t !== 'tam')) satir[seritler[0]] = 'alcak';
  return satir;
}

// Nesne havuzu: sabit sayıda kutu. Boştaki kutu gizli bekler; yeni satır gelince
// tipine göre boyanıp yolun ucuna konur, oyuncuyu geçince yine gizlenir.
type Props = { kosu: RefObject<Kosu>; girdi: RefObject<Girdi>; oyuncu: RefObject<Mesh>; altinKoy: RefObject<AltinKoy> };

export function Engeller({ kosu, girdi, oyuncu, altinKoy }: Props) {
  const kutular = useRef<Mesh[]>([]);
  // Sonraki satıra kalan mesafe (m). Eksi başlar: ilk satır ilkSatir'da, sonrakiler
  // ilk karelerde normal aralıkla arkasına dizilir (ilk engel için beklenmez).
  const sonrakiSatir = useRef(ENGEL.ilkSatir - ENGEL.cikisUzakligi);
  const geo = useMemo(() => new BoxGeometry(1, 1, 1), []);
  const malzemeler = useMemo(
    () => Object.fromEntries(TIPLER.map((t) => [t, new MeshStandardMaterial({ color: ENGEL_TIPLERI[t].renk })])) as Record<EngelTipi, MeshStandardMaterial>,
    [],
  );

  function engelKoy(tip: EngelTipi, serit: number, z: number) {
    const kutu = kutular.current.find((k) => !k.visible);
    if (!kutu) return; // havuz doluysa engel atlanır
    const o = ENGEL_TIPLERI[tip];
    kutu.material = malzemeler[tip];
    kutu.scale.set(o.gen, o.yuk, o.der);
    kutu.position.set(SERITLER[serit], o.alt + o.yuk / 2, z);
    kutu.userData.surtuldu = false;
    kutu.visible = true;
  }

  // Alçak engel varsa bazen üstüne yay, yoksa boş şeride düz sıra.
  function altinDizisiKoy(satir: (EngelTipi | null)[], z: number, hiz: number) {
    if (Math.random() > ALTIN.diziOlasiligi) return;
    const alcak = satir.indexOf('alcak');
    if (alcak >= 0 && Math.random() < ALTIN.yayOlasiligi) altinKoy.current(alcak, z, hiz, true);
    else {
      const bos = satir.indexOf(null);
      if (bos >= 0) altinKoy.current(bos, z, hiz, false);
    }
  }

  // Sürtünme: halıcı peşine düşer, oyuncu yavaşlar; şerit değiştirirken çarptıysa
  // geldiği şeride geri seker. Engel işaretlenir, ikinci kez sayılmaz.
  function surtun(kutu: Mesh) {
    kutu.userData.surtuldu = true;
    const k = kosu.current;
    const g = girdi.current;
    const x = oyuncu.current.position.x;
    k.kovalama = KOVALAYAN.sure;
    k.hiz *= 1 - KOVALAYAN.yavaslama;
    const hedef = SERITLER[g.serit];
    if (Math.abs(hedef - x) > 0.05) g.serit += hedef > x ? -1 : 1;
  }

  useFrame((_, delta) => {
    if (useOyun.getState().durum !== 'oynuyor') return;
    const adim = kosu.current.hiz * Math.min(delta, MAKS_DELTA);

    for (const kutu of kutular.current) {
      if (!kutu.visible) continue;
      kutu.position.z += adim;
      const oncekiZ = kutu.position.z - adim;
      if (!kutu.userData.surtuldu && carpisiyor(oyuncu.current, kutu, oncekiZ)) {
        // Önden çarpma ya da halıcı peşindeyken ikinci sürtünme: yakalandın.
        if (!yandanMi(oyuncu.current, kutu, oncekiZ) || kosu.current.kovalama > 0) {
          useOyun.getState().bitir(kosu.current.mesafe, kosu.current.altin);
          return;
        }
        surtun(kutu);
      }
      if (kutu.position.z > HAVUZA_DONUS) kutu.visible = false;
    }

    sonrakiSatir.current -= adim;
    if (sonrakiSatir.current <= 0) {
      // Gecikilen mesafe kadar öne konur: satır aralığı kare hızından bağımsız kalır.
      const z = -ENGEL.cikisUzakligi - sonrakiSatir.current;
      const hiz = kosu.current.hiz;
      const satir = satirUret(hiz);
      satir.forEach((tip, serit) => tip && engelKoy(tip, serit, z));
      altinDizisiKoy(satir, z, hiz);
      sonrakiSatir.current += hiz * zorlukla(ENGEL.satirSuresi, hiz);
    }
  });

  return Array.from({ length: ENGEL.havuz }, (_, i) => (
    <mesh
      key={i}
      ref={(m) => {
        if (m) kutular.current[i] = m;
      }}
      geometry={geo}
      material={malzemeler.alcak}
      visible={false}
    />
  ));
}
