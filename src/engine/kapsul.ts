import type { Egitim, Kapsul, Katalog } from '../types.ts';
import { aciklariHesapla } from './acik.ts';
import { nedenCumlesi } from './neden.ts';
import { egitimDegerlendir, type EgitimDegerlendirme, type KatkiDetayi } from './puan.ts';

export interface OneriGirdisi {
  unvanKodu: string;
  hedefUnvan?: string;
  mevcut: Record<string, number>;
  tamamlananlar: string[] | Set<string>;
}

export interface KapsulAdimSonucu {
  sira: number;
  egitim: Egitim;
  degerlendirme: EgitimDegerlendirme;
  neden: string;
}

export interface KapsulSonucu {
  kapsul: Kapsul;
  puan: number;
  toplamSure: number;
  neden: string;
  adimlar: KapsulAdimSonucu[];
}

export function kapsulPuani(
  katalog: Katalog,
  kapsulId: string,
  girdi: OneriGirdisi
): KapsulSonucu | null {
  const kapsul = katalog.kapsuller.find((k) => k.kapsul_id === kapsulId);
  if (!kapsul) return null;

  const kariyerMi = kapsul.tip === 'kariyer_sicramasi';
  const unvanBilgi = katalog.unvanByKod.get(girdi.unvanKodu);
  const hedefUnvan =
    girdi.hedefUnvan ?? unvanBilgi?.sonraki_unvan ?? '';
  const hesapUnvani = kariyerMi
    ? hedefUnvan || kapsul.hedef_unvan
    : girdi.unvanKodu;

  const aciklar = aciklariHesapla(katalog, hesapUnvani, girdi.mevcut);
  const hamAdimlar = katalog.adimlarByKapsul.get(kapsulId) ?? [];

  let toplamPuan = 0;
  let toplamSure = 0;
  let enBuyukKatki: KatkiDetayi | undefined;
  const adimlar: KapsulAdimSonucu[] = [];

  for (const adim of hamAdimlar) {
    const egitim = katalog.egitimById.get(adim.egitim_id);
    if (!egitim) continue;

    const deg = egitimDegerlendir(
      katalog,
      egitim.egitim_id,
      aciklar,
      girdi.mevcut,
      girdi.tamamlananlar
    );

    toplamPuan += deg.puan;
    toplamSure += egitim.sure_saat;

    if (
      deg.enBuyukKatki &&
      (!enBuyukKatki || deg.enBuyukKatki.katki > enBuyukKatki.katki)
    ) {
      enBuyukKatki = deg.enBuyukKatki;
    }

    adimlar.push({
      sira: adim.sira,
      egitim,
      degerlendirme: deg,
      neden: nedenCumlesi(deg.enBuyukKatki, { kariyer: kariyerMi }),
    });
  }

  return {
    kapsul,
    puan: toplamPuan,
    toplamSure,
    neden: nedenCumlesi(enBuyukKatki, { kariyer: kariyerMi }),
    adimlar,
  };
}

const KAPSUL_TIPLERI: Kapsul['tip'][] = [
  'hizli_kazanim',
  'derin_uzmanlik',
  'kariyer_sicramasi',
];

export function vitrinKapsulleri(
  katalog: Katalog,
  girdi: OneriGirdisi
): KapsulSonucu[] {
  const unvan = katalog.unvanByKod.get(girdi.unvanKodu);
  const hedefUnvan = girdi.hedefUnvan ?? unvan?.sonraki_unvan ?? '';
  const sonucListesi: KapsulSonucu[] = [];

  for (const tip of KAPSUL_TIPLERI) {
    const adaylar = katalog.kapsuller.filter((k) => {
      if (k.tip !== tip) return false;
      if (tip === 'kariyer_sicramasi') {
        return hedefUnvan !== '' && k.hedef_unvan === hedefUnvan;
      }
      return true;
    });

    const puanlananlar = adaylar
      .map((k) => kapsulPuani(katalog, k.kapsul_id, { ...girdi, hedefUnvan }))
      .filter((sonuc): sonuc is KapsulSonucu => sonuc !== null && sonuc.puan > 0);

    puanlananlar.sort(
      (a, b) =>
        b.puan - a.puan ||
        a.toplamSure - b.toplamSure ||
        a.kapsul.kapsul_id.localeCompare(b.kapsul.kapsul_id)
    );

    if (puanlananlar.length > 0) {
      sonucListesi.push(puanlananlar[0]);
    }
  }

  return sonucListesi;
}
