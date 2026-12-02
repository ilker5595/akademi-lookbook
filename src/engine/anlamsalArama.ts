import type { Katalog } from '../types.ts';
import type { AramaSonucu } from './arama.ts';

export interface GommeKaydi {
  egitim_id: string;
  vektor: number[];
}

export interface GommeVerisi {
  model: string;
  boyut: number;
  kayitlar: GommeKaydi[];
}

export interface AnlamsalAramaSonucu {
  bulundu: boolean;
  enYuksekSkor: number;
  sonuclar: AramaSonucu[];
}

/** L2-normalize edilmiş iki vektör arasındaki kosinüs benzerliği (iç çarpım) */
export function kosinusBenzerligi(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  let toplam = 0;
  for (let i = 0; i < n; i++) {
    toplam += a[i] * b[i];
  }
  return toplam;
}

/**
 * Sorgu vektörünü önceden hesaplanmış eğitim vektörleriyle karşılaştırır.
 * En iyi skor eşik altındaysa bulundu=false döner.
 */
export function vektorleSirala(
  katalog: Katalog,
  gommeler: GommeVerisi,
  sorguVektoru: number[],
  esik: number
): AnlamsalAramaSonucu {
  const puanli: AramaSonucu[] = [];

  for (const kayit of gommeler.kayitlar) {
    const egitim = katalog.egitimById.get(kayit.egitim_id);
    if (!egitim || egitim.durum !== 'yayinda') continue;
    const skor = kosinusBenzerligi(sorguVektoru, kayit.vektor);
    puanli.push({ egitim, skor });
  }

  puanli.sort((a, b) => b.skor - a.skor);
  const enYuksekSkor = puanli[0]?.skor ?? 0;
  const bulundu = enYuksekSkor >= esik;

  return {
    bulundu,
    enYuksekSkor,
    sonuclar: bulundu ? puanli.filter((p) => p.skor >= esik).slice(0, 6) : [],
  };
}
