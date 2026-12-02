import type { Katalog } from '../types.ts';
import type { YetkinlikAcigi } from './acik.ts';

export interface KatkiDetayi {
  yetkinlik_kodu: string;
  yetkinlikAd: string;
  hedef: number;
  mevcut: number;
  kazandirdigi: number;
  katki: number;
}

export interface EgitimDegerlendirme {
  egitim_id: string;
  durum: 'uygun' | 'kilitli' | 'elendi';
  puan: number;
  kilit?: {
    onKosul: string;
    mesaj: string;
  };
  enBuyukKatki?: KatkiDetayi;
}

export function egitimDegerlendir(
  katalog: Katalog,
  egitimId: string,
  aciklar: YetkinlikAcigi[],
  mevcutHaritasi: Record<string, number> = {},
  tamamlananlar: Set<string> | string[] = []
): EgitimDegerlendirme {
  const tamamlananSet =
    tamamlananlar instanceof Set ? tamamlananlar : new Set(tamamlananlar);
  const egitim = katalog.egitimById.get(egitimId);

  if (!egitim || egitim.durum !== 'yayinda' || tamamlananSet.has(egitimId)) {
    return { egitim_id: egitimId, durum: 'elendi', puan: 0 };
  }

  const eslesmeler = katalog.eslesmeByEgitim.get(egitimId) ?? [];
  if (eslesmeler.length === 0) {
    return { egitim_id: egitimId, durum: 'elendi', puan: 0 };
  }

  const ustSeviyeVar = eslesmeler.some((ey) => {
    const mevcut = Number(mevcutHaritasi[ey.yetkinlik_kodu] ?? 0);
    return ey.kazandirdigi_seviye > mevcut;
  });

  if (!ustSeviyeVar) {
    return { egitim_id: egitimId, durum: 'elendi', puan: 0 };
  }

  const acikByYet = new Map(aciklar.map((a) => [a.yetkinlik_kodu, a]));
  let puan = 0;
  let enBuyukKatki: KatkiDetayi | undefined;

  for (const ey of eslesmeler) {
    const acikBilgi = acikByYet.get(ey.yetkinlik_kodu);
    if (!acikBilgi || acikBilgi.acik <= 0) continue;
    if (ey.kazandirdigi_seviye <= acikBilgi.mevcut) continue;

    const agirlikCarpani = ey.agirlik === 'birincil' ? 1 : 0.5;
    const katki = acikBilgi.acik * acikBilgi.agirlik * agirlikCarpani;
    puan += katki;

    if (!enBuyukKatki || katki > enBuyukKatki.katki) {
      enBuyukKatki = {
        yetkinlik_kodu: ey.yetkinlik_kodu,
        yetkinlikAd: acikBilgi.yetkinlikAd,
        hedef: acikBilgi.hedef,
        mevcut: acikBilgi.mevcut,
        kazandirdigi: ey.kazandirdigi_seviye,
        katki,
      };
    }
  }

  const eksikOnKosul = eslesmeler.find(
    (ey) => ey.on_kosul_egitim && !tamamlananSet.has(ey.on_kosul_egitim)
  );

  if (eksikOnKosul) {
    const onKosulAd =
      katalog.egitimById.get(eksikOnKosul.on_kosul_egitim)?.ad ??
      eksikOnKosul.on_kosul_egitim;
    return {
      egitim_id: egitimId,
      durum: 'kilitli',
      puan,
      kilit: {
        onKosul: eksikOnKosul.on_kosul_egitim,
        mesaj: `Önce şunu al: ${onKosulAd}`,
      },
      enBuyukKatki,
    };
  }

  return {
    egitim_id: egitimId,
    durum: 'uygun',
    puan,
    enBuyukKatki,
  };
}
