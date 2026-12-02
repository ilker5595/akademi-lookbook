import type { Katalog } from '../types.ts';

const EGITIM_KOD_DESENI = /^EGT-\d{3}$/;

function sorguParametresiAl(hash: string, anahtar: string): string {
  const soruIdx = hash.indexOf('?');
  if (soruIdx < 0) return '';
  const params = new URLSearchParams(hash.slice(soruIdx + 1));
  return params.get(anahtar) ?? '';
}

function kodListesiAyristir(
  hamDeger: string,
  enFazla: number,
  katalog?: Katalog
): string[] {
  if (!hamDeger) return [];
  const gorulen = new Set<string>();
  const sonuc: string[] = [];

  for (const parca of hamDeger.split(',')) {
    const kod = parca.trim().toLocaleUpperCase('tr-TR');
    if (!EGITIM_KOD_DESENI.test(kod) || gorulen.has(kod)) continue;
    if (katalog) {
      const egitim = katalog.egitimById.get(kod);
      if (!egitim || egitim.durum !== 'yayinda') continue;
    }
    gorulen.add(kod);
    sonuc.push(kod);
    if (sonuc.length >= enFazla) break;
  }

  return sonuc;
}

export function derinLinkAyristir(hash: string, katalog?: Katalog): string[] {
  return kodListesiAyristir(sorguParametresiAl(hash, 'oneri'), 10, katalog);
}

export function kiyaslaAyristir(hash: string, katalog?: Katalog): string[] {
  return kodListesiAyristir(sorguParametresiAl(hash, 'e'), 3, katalog);
}
