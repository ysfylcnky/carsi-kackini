import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Sprite, SpriteMaterial } from 'three';

import { useOyun } from '@/store/oyun';

import type { AltinKoy } from './Altinlar';
import { carpisiyor, yandanMi } from './carpisma';
import { haleDokusu, type ModelAdi, useModeller } from './modeller';
import type { Girdi } from './Oyuncu';
import { ALTIN, CARSI, ENGEL, ENGEL_TIPLERI, type EngelTipi, HAVUZA_DONUS, ISIK, KOVALAYAN, MAKS_DELTA, SERITLER, TAM_ENGEL_RENGI, zorlukla } from './sabitler';
import type { Kosu } from './Yol';

const TIPLER = Object.keys(ENGEL_TIPLERI) as EngelTipi[];
const rastgele = (n: number) => Math.floor(Math.random() * n);

// Her tipin olası görünüşleri; engel konunca biri rastgele seçilir. kutu: modeli Sprint 6'da gelecek.
const GORUNUSLER: Record<EngelTipi, (ModelAdi | 'kutu')[]> = { alcak: ['cuval', 'hali'], lamba: ['lamba'], tam: ['kutu'] };
// Lamba zincirle, kemer başı yüksekliğinde duvardan duvara uzanan demir gergi çubuğuna asılı (m).
const ZINCIR = { yaricap: 0.03, renk: '#3A2A1E' };
const GERGI = { y: CARSI.kemerBasi, yaricap: 0.05 };
const LAMBA_HALESI = 2.2; // m; lambanın çevresindeki parıltı sprite'ı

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

// Görünüş grubu engel grubunun içinde durur; engel grubu çarpışma kutusu boyunda ölçeklenir.
// Bu grup o ölçeği geri alır: içinde birim yine metre, köken kutunun tabanının ortası.
// Model oranı bozulmadan kutuya sığar ve tabana oturur.
function gorunusKur(tip: EngelTipi, model: Mesh, hale: SpriteMaterial) {
  const o = ENGEL_TIPLERI[tip];
  const g = new Group();
  g.scale.set(1 / o.gen, 1 / o.yuk, 1 / o.der);
  g.position.y = -0.5;
  const { min, max } = model.geometry.boundingBox!;
  const olcek = Math.min(o.gen / (max.x - min.x), o.yuk / (max.y - min.y), o.der / (max.z - min.z));
  const m = model.clone();
  m.scale.setScalar(olcek);
  g.add(m);
  if (tip === 'lamba') {
    const tepe = olcek * (max.y - min.y);
    const demir = new MeshBasicMaterial({ color: ZINCIR.renk });
    const boy = GERGI.y - o.alt - tepe;
    const zincir = new Mesh(new CylinderGeometry(ZINCIR.yaricap, ZINCIR.yaricap, boy, 4), demir);
    zincir.position.y = tepe + boy / 2;
    g.add(zincir);
    // Gergi koridorun ortasında durur: x'i engel konunca şeride göre ayarlanır (engelKoy).
    const gergi = new Mesh(new CylinderGeometry(GERGI.yaricap, GERGI.yaricap, CARSI.duvarX * 2, 6).rotateZ(Math.PI / 2), demir);
    gergi.name = 'gergi';
    gergi.position.y = GERGI.y - o.alt;
    g.add(gergi);
    const parilti = new Sprite(hale);
    parilti.position.y = tepe / 2;
    parilti.scale.setScalar(LAMBA_HALESI);
    g.add(parilti);
  }
  return g;
}

// Nesne havuzu: sabit sayıda engel grubu. Her grupta her görünüş hazır bekler, konunca biri açılır.
// Boştaki grup gizli bekler; yeni satır gelince yolun ucuna konur, oyuncuyu geçince yine gizlenir.
// liste: havuzdaki engel grupları; Kovalayan okur (halıcı üstünden atlar / altından geçer).
type Props = {
  kosu: RefObject<Kosu>;
  girdi: RefObject<Girdi>;
  oyuncu: RefObject<Mesh>;
  altinKoy: RefObject<AltinKoy>;
  liste: RefObject<Group[]>;
};

export function Engeller({ kosu, girdi, oyuncu, altinKoy, liste }: Props) {
  // Sonraki satıra kalan mesafe (m). Eksi başlar: ilk satır ilkSatir'da, sonrakiler
  // ilk karelerde normal aralıkla arkasına dizilir (ilk engel için beklenmez).
  const sonrakiSatir = useRef(ENGEL.ilkSatir - ENGEL.cikisUzakligi);
  const modeller = useModeller();
  const kutular = useMemo(() => {
    const kutuGeo = new BoxGeometry(1, 1, 1);
    const kutuMalz = new MeshStandardMaterial({ color: TAM_ENGEL_RENGI });
    // Lamba kendi ışığını veriyor görünsün: rengi parlatılmış ayrı malzeme + hale.
    const lamba = modeller.lamba.clone();
    lamba.material = modeller.lamba.material.clone();
    lamba.material.color.setScalar(ISIK.lambaParlakligi);
    const hale = new SpriteMaterial({ map: haleDokusu(), color: ISIK.hale.renk, transparent: true, opacity: ISIK.hale.opaklik, depthWrite: false });
    return Array.from({ length: ENGEL.havuz }, () => {
      const g = new Group();
      g.visible = false;
      for (const tip of TIPLER)
        for (const ad of GORUNUSLER[tip]) {
          const gorunus = ad === 'kutu' ? new Mesh(kutuGeo, kutuMalz) : gorunusKur(tip, ad === 'lamba' ? lamba : modeller[ad], hale);
          gorunus.name = ad;
          g.add(gorunus);
        }
      return g;
    });
  }, [modeller]);

  function engelKoy(tip: EngelTipi, serit: number, z: number) {
    const kutu = kutular.find((k) => !k.visible);
    if (!kutu) return; // havuz doluysa engel atlanır
    const o = ENGEL_TIPLERI[tip];
    const secenekler = GORUNUSLER[tip];
    const gorunus = secenekler[rastgele(secenekler.length)];
    for (const c of kutu.children) c.visible = c.name === gorunus;
    kutu.scale.set(o.gen, o.yuk, o.der);
    kutu.position.set(SERITLER[serit], o.alt + o.yuk / 2, z);
    if (tip === 'lamba') kutu.getObjectByName('gergi')!.position.x = -SERITLER[serit];
    kutu.userData.surtuldu = false;
    kutu.userData.tip = tip;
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
  function surtun(kutu: Group) {
    kutu.userData.surtuldu = true;
    const k = kosu.current;
    const g = girdi.current;
    const x = oyuncu.current.position.x;
    k.kovalama = KOVALAYAN.sure;
    k.hiz *= 1 - KOVALAYAN.yavaslama;
    const hedef = SERITLER[g.serit];
    if (Math.abs(hedef - x) > 0.05) g.serit += hedef > x ? -1 : 1;
  }

  useEffect(() => {
    liste.current = kutular;
  }, [liste, kutular]);

  useFrame((_, delta) => {
    if (useOyun.getState().durum !== 'oynuyor') return;
    const adim = kosu.current.hiz * Math.min(delta, MAKS_DELTA);

    for (const kutu of kutular) {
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

  return kutular.map((g, i) => <primitive key={i} object={g} />);
}
