/**
 * Grist REST API'den dönen `records[].fields` nesnelerini Lookbook katalog
 * şemasına dönüştüren saf yardımcı fonksiyonlar.
 */

export const GRIST_KATALOG_TABLOLARI = [
  'yetkinlikler',
  'unvanlar',
  'rol_profilleri',
  'egitimler',
  'egitim_yetkinlik',
  'kapsuller',
  'kapsul_adimlari',
  'oturumlar',
] as const;

export type KatalogTabloAdi = (typeof GRIST_KATALOG_TABLOLARI)[number];

const SAYISAL_ALANLAR = new Set([
  'surum',
  'basamak',
  'hedef_seviye',
  'sure_saat',
  'kazandirdigi_seviye',
  'sira',
  'kontenjan',
  'kalan',
]);

export function gristKaydiniEsle(
  tablo: KatalogTabloAdi,
  fields: Record<string, unknown>
): Record<string, unknown> {
  const sonuc: Record<string, unknown> = {};

  for (const [anahtar, deger] of Object.entries(fields)) {
    if (anahtar.startsWith('gristHelper_')) continue;

    if (tablo === 'egitimler' && anahtar === 'kazanimlar') {
      if (Array.isArray(deger)) {
        sonuc[anahtar] = deger
          .filter((x) => x !== 'L' && x !== null && x !== undefined)
          .map((x) => String(x).trim())
          .filter(Boolean);
      } else {
        sonuc[anahtar] = String(deger ?? '')
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean);
      }
      continue;
    }

    if (SAYISAL_ALANLAR.has(anahtar)) {
      const sayi =
        typeof deger === 'number'
          ? deger
          : Number(String(deger ?? '').replace(',', '.'));
      sonuc[anahtar] = Number.isNaN(sayi) ? deger : sayi;
      continue;
    }

    sonuc[anahtar] = deger === null || deger === undefined ? '' : String(deger);
  }

  return sonuc;
}

export function envDosyasiAyristir(metin: string): Record<string, string> {
  const sonuc: Record<string, string> = {};
  for (const hamSatir of metin.split(/\r?\n/)) {
    const satir = hamSatir.trim();
    if (!satir || satir.startsWith('#')) continue;
    const eq = satir.indexOf('=');
    if (eq < 1) continue;
    const anahtar = satir.slice(0, eq).trim();
    let deger = satir.slice(eq + 1).trim();
    if (
      (deger.startsWith('"') && deger.endsWith('"')) ||
      (deger.startsWith("'") && deger.endsWith("'"))
    ) {
      deger = deger.slice(1, -1);
    }
    sonuc[anahtar] = deger;
  }
  return sonuc;
}
