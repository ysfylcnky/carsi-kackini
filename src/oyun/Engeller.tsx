import { useFrame, useThree } from '@react-three/fiber/native';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, Scene, Sprite, SpriteMaterial } from 'three';

import { olay } from '@/ses/ses';
import { useOyun } from '@/store/oyun';

import type { AltinKoy } from './Altinlar';
import { carpisiyor, yandanMi } from './carpisma';
import { type Insan, useInsanlar } from './karakterler';
import type { GucIslem } from './Guclendirmeler';
import { haleDokusu, modelleriOnYukle, useModeller } from './modeller';
import type { Girdi } from './Oyuncu';
import {
  ALTIN,
  ANIM,
  CARSI,
  ENGEL,
  ENGEL_INSAN,
  ENGEL_TIPLERI,
  type EngelTipi,
  FLAS,
  HAVUZA_DONUS,
  ISIK,
  KOVALAYAN,
  MAKS_DELTA,
  SERITLER,
  UCAN_HALI,
  zorlukla,
} from './sabitler';
import type { Kosu } from './Yol';

const TIPLER = Object.keys(ENGEL_TIPLERI) as EngelTipi[];
const rastgele = (n: number) => Math.floor(Math.random() * n);

// Eşya engellerin olası görünüşleri; engel konunca biri rastgele seçilir. Tam boy engelde insan durur.
const ESYALAR = ['cuval', 'hali', 'lamba'] as const;
type EsyaAdi = (typeof ESYALAR)[number];
modelleriOnYukle(ESYALAR);
const GORUNUSLER: Record<Exclude<EngelTipi, 'tam'>, EsyaAdi[]> = { alcak: ['cuval', 'hali'], lamba: ['lamba'] };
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
function olcekGeriAl(tip: EngelTipi) {
  const o = ENGEL_TIPLERI[tip];
  const g = new Group();
  g.scale.set(1 / o.gen, 1 / o.yuk, 1 / o.der);
  g.position.y = -0.5;
  return g;
}

function gorunusKur(tip: EngelTipi, model: Mesh, hale: SpriteMaterial) {
  const o = ENGEL_TIPLERI[tip];
  const g = olcekGeriAl(tip);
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

// Nesne havuzu: sabit sayıda engel grubu. Her grupta her eşya görünüşü hazır bekler, konunca biri açılır.
// Boştaki grup gizli bekler; yeni satır gelince yolun ucuna konur, oyuncuyu geçince yine gizlenir.
// Tam boy engelin insanı ayrı havuzdan gelir (iskeletli model ağır): boştaki biri gruba eklenir,
// engel gizlenince havuza döner. Grubun userData'sı: tip, surtuldu, seslendi (çaycı), insan.
// liste: havuzdaki engel grupları; Kovalayan okur (halıcı üstünden atlar / altından geçer).
type Props = {
  kosu: RefObject<Kosu>;
  girdi: RefObject<Girdi>;
  oyuncu: RefObject<Mesh>;
  altinKoy: RefObject<AltinKoy>;
  guc: RefObject<GucIslem>;
  liste: RefObject<Group[]>;
};

export function Engeller({ kosu, girdi, oyuncu, altinKoy, guc, liste }: Props) {
  // Sonraki satıra kalan mesafe (m). Eksi başlar: ilk satır ilkSatir'da, sonrakiler
  // ilk karelerde normal aralıkla arkasına dizilir (ilk engel için beklenmez).
  const sonrakiSatir = useRef(ENGEL.ilkSatir - ENGEL.cikisUzakligi);
  const modeller = useModeller(ESYALAR);
  const insanlar = useInsanlar();
  const { gl, scene, camera } = useThree();
  const kutular = useMemo(() => {
    // Lamba kendi ışığını veriyor görünsün: rengi parlatılmış ayrı malzeme + hale.
    const lamba = modeller.lamba.clone();
    lamba.material = modeller.lamba.material.clone();
    lamba.material.color.setScalar(ISIK.lambaParlakligi);
    const hale = new SpriteMaterial({ map: haleDokusu(), color: ISIK.hale.renk, transparent: true, opacity: ISIK.hale.opaklik, depthWrite: false });
    return Array.from({ length: ENGEL.havuz }, () => {
      const g = new Group();
      g.visible = false;
      for (const [tip, adlar] of Object.entries(GORUNUSLER) as [EngelTipi, EsyaAdi[]][])
        for (const ad of adlar) {
          const gorunus = gorunusKur(tip, ad === 'lamba' ? lamba : modeller[ad], hale);
          gorunus.name = ad;
          g.add(gorunus);
        }
      const insanYeri = olcekGeriAl('tam');
      insanYeri.name = 'tam';
      g.add(insanYeri);
      return g;
    });
  }, [modeller]);

  function engelKoy(tip: EngelTipi, serit: number, z: number) {
    const kutu = kutular.find((k) => !k.visible);
    if (!kutu) return; // havuz doluysa engel atlanır
    const o = ENGEL_TIPLERI[tip];
    let gorunus = 'tam';
    if (tip === 'tam') {
      const bostakiler = insanlar.filter((i) => !i.model.parent);
      if (bostakiler.length === 0) return; // boşta insan yoksa engel atlanır
      const insan = bostakiler[rastgele(bostakiler.length)];
      kutu.getObjectByName('tam')!.add(insan.model);
      // Döngü rastgele yerden başlar: aynı insanlar aynı anda aynı hareketi yapmasın.
      insan.tepki.stop();
      insan.durus.reset().play();
      insan.durus.time = Math.random() * insan.durus.getClip().duration;
      kutu.userData.insan = insan;
    } else {
      const secenekler = GORUNUSLER[tip];
      gorunus = secenekler[rastgele(secenekler.length)];
    }
    for (const c of kutu.children) c.visible = c.name === gorunus;
    kutu.scale.set(o.gen, o.yuk, o.der);
    kutu.position.set(SERITLER[serit], o.alt + o.yuk / 2, z);
    if (tip === 'lamba') kutu.getObjectByName('gergi')!.position.x = -SERITLER[serit];
    kutu.userData.surtuldu = false;
    kutu.userData.seslendi = false;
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
    tepkiVer(kutu);
    olay('sendeleme');
    const k = kosu.current;
    const g = girdi.current;
    const x = oyuncu.current.position.x;
    k.kovalama = KOVALAYAN.sure;
    k.hiz *= 1 - KOVALAYAN.yavaslama;
    const hedef = SERITLER[g.serit];
    if (Math.abs(hedef - x) > 0.05) g.serit += hedef > x ? -1 : 1;
  }

  // Çarpılan insan şaşırır (tepki klibi bir kez, son karesinde kalır) ve bağırır;
  // selfieci turist kadın, diğerleri erkek (iki erkek çığlığından biri).
  function tepkiVer(kutu: Group) {
    const insan = kutu.userData.insan as Insan | null;
    if (!insan) return;
    olay(insan.ad === 'turist_selfie' ? 'ciglik_kadin' : Math.random() < 0.5 ? 'ciglik_erkek1' : 'ciglik_erkek2');
    insan.tepki.reset().play();
    insan.durus.crossFadeTo(insan.tepki, ANIM.gecis, false);
  }

  // Flaş aralıklarla patlar: parıltı büyüyerek söner.
  function flasla({ flas }: Insan, dt: number) {
    if (!flas) return;
    flas.t += dt;
    if (flas.t > flas.aralik) {
      flas.t = 0;
      flas.aralik = FLAS.aralik.min + Math.random() * (FLAS.aralik.max - FLAS.aralik.min);
    }
    const kalan = 1 - flas.t / FLAS.sure;
    flas.parilti.visible = kalan > 0;
    if (kalan <= 0) return;
    flas.parilti.material.opacity = Math.sqrt(kalan); // önce parlak kalır, sonda hızla söner
    flas.parilti.scale.setScalar(FLAS.boy * (1 - kalan / 2));
  }

  function havuzaDondur(kutu: Group) {
    kutu.visible = false;
    (kutu.userData.insan as Insan | null)?.model.removeFromParent();
    kutu.userData.insan = null;
  }

  // Bir model ilk kez çizilirken dokusu GPU'ya yüklenir ve gölgelendiricisi derlenir; oyun ortasında
  // olunca kare takılıyordu. İnsanlar kurulunca hiçbir şey çizilmeden gölgelendiricileri ana sahnenin
  // ışığı ve sisiyle derlenir, dokuları yüklenir. (Ekrana çizmek açılışta beyaz zeminde hamal
  // gösteriyordu; ekran dışı hedefe çizip geri dönmek iPhone'da ekranı donduruyordu.)
  useEffect(() => {
    const on = new Scene();
    for (const i of insanlar) {
      if (i.flas) i.flas.parilti.visible = true;
      on.add(i.model);
    }
    gl.compile(on, camera, scene);
    on.traverse((o) => {
      const map = ((o as Mesh).material as MeshBasicMaterial | undefined)?.map;
      if (map) gl.initTexture(map);
    });
    for (const i of insanlar) {
      i.model.removeFromParent();
      if (i.flas) i.flas.parilti.visible = false;
    }
  }, [gl, scene, camera, insanlar]);

  useEffect(() => {
    liste.current = kutular;
  }, [liste, kutular]);

  useFrame((_, delta) => {
    const durum = useOyun.getState().durum;
    const dt = Math.min(delta, MAKS_DELTA);
    // Yoldaki insanlar canlı kalır; yakalanma sahnesinde dünya durur ama insanlar oynamaya devam eder.
    if (durum === 'oynuyor' || durum === 'yakalandi')
      for (const i of insanlar)
        if (i.model.parent) {
          i.mixer.update(dt);
          flasla(i, dt);
        }
    if (durum !== 'oynuyor') return;
    const adim = kosu.current.hiz * dt;

    for (const kutu of kutular) {
      if (!kutu.visible) continue;
      const insan = kutu.userData.insan as Insan | null;
      // Çaycı (şaşırmadıysa) oyuncuya doğru yürür.
      const yurur = insan?.ad === 'cayci' && !insan.tepki.isRunning();
      const ilerle = adim + (yurur ? ENGEL_INSAN.cayciYurume * dt : 0);
      kutu.position.z += ilerle;
      const oncekiZ = kutu.position.z - ilerle;
      // Çaycı yaklaşınca bir kez seslenir.
      if (yurur && !kutu.userData.seslendi && kutu.position.z > -ENGEL_INSAN.cayiSesi * (kosu.current.hiz + ENGEL_INSAN.cayciYurume)) {
        kutu.userData.seslendi = true;
        olay('cayci');
      }
      // Uçan halıdayken (inerken de) çarpışma yok.
      if (kosu.current.ucus === 0 && !kutu.userData.surtuldu && carpisiyor(oyuncu.current, kutu, oncekiZ)) {
        // Nazar boncuğu her türlü çarpmayı bir kez affeder: engel patlayarak yok olur.
        if (kosu.current.guc.nazar) {
          kosu.current.guc.nazar = false;
          olay('nazar');
          guc.current.patlat(kutu.position);
          havuzaDondur(kutu);
          continue;
        }
        // Önden çarpma ya da halıcı peşindeyken ikinci sürtünme: yakalandın.
        if (!yandanMi(oyuncu.current, kutu, oncekiZ) || kosu.current.kovalama > 0) {
          tepkiVer(kutu);
          olay('carpma');
          olay('yakalanma');
          useOyun.getState().bitir(kosu.current.mesafe, kosu.current.altin);
          return;
        }
        surtun(kutu);
      }
      if (kutu.position.z > HAVUZA_DONUS) havuzaDondur(kutu);
    }

    sonrakiSatir.current -= adim;
    if (sonrakiSatir.current <= 0) {
      // Gecikilen mesafe kadar öne konur: satır aralığı kare hızından bağımsız kalır.
      const z = -ENGEL.cikisUzakligi - sonrakiSatir.current;
      const hiz = kosu.current.hiz;
      // Uçan halı sürerken engel yerine havada altın yağmuru: iki rastgele şeritte, uçuş yüksekliğinde sıra.
      // Bitmesine (iniş + bu satırın oyuncuya yetişme süresi) kalınca engeller yeniden başlar.
      if (kosu.current.guc.ucan_hali > ENGEL.cikisUzakligi / hiz - UCAN_HALI.inisPayi) {
        const bosSerit = rastgele(3);
        for (let serit = 0; serit < 3; serit++) if (serit !== bosSerit) altinKoy.current(serit, z, hiz, false, UCAN_HALI.yukseklik);
      } else {
        const satir = satirUret(hiz);
        satir.forEach((tip, serit) => tip && engelKoy(tip, serit, z));
        altinDizisiKoy(satir, z, hiz);
        const bos = satir.indexOf(null);
        if (bos >= 0) guc.current.koy(bos, z); // sırası geldiyse boş şeride güçlendirme
      }
      sonrakiSatir.current += hiz * zorlukla(ENGEL.satirSuresi, hiz);
    }
  });

  return kutular.map((g, i) => <primitive key={i} object={g} />);
}
