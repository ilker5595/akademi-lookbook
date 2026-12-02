/**
 * RFC-4180 uyumlu hafif CSV ayrıştırıcı ve katalog CSV -> JSON dönüştürücü.
 * Excel veya Grist dışa aktarımlarından toplu katalog güncellemesi için kullanılır.
 */
export function csvAyristir(metin: string): Array<Record<string, string>> {
  const temiz = metin.replace(/^\uFEFF/, '');
  const satirlar: string[][] = [];
  let satir: string[] = [];
  let alan = '';
  let tirnakta = false;

  for (let i = 0; i < temiz.length; i++) {
    const ch = temiz[i];
    const sonraki = temiz[i + 1];

    if (tirnakta) {
      if (ch === '"' && sonraki === '"') {
        alan += '"';
        i++;
      } else if (ch === '"') {
        tirnakta = false;
      } else {
        alan += ch;
      }
      continue;
    }

    if (ch === '"') {
      tirnakta = true;
    } else if (ch === ',') {
      satir.push(alan.trim());
      alan = '';
    } else if (ch === '\r' && sonraki === '\n') {
      satir.push(alan.trim());
      satirlar.push(satir);
      satir = [];
      alan = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      satir.push(alan.trim());
      satirlar.push(satir);
      satir = [];
      alan = '';
    } else {
      alan += ch;
    }
  }

  if (alan.length > 0 || satir.length > 0) {
    satir.push(alan.trim());
    satirlar.push(satir);
  }

  const dolu = satirlar.filter((s) => s.some((h) => h !== ''));
  if (dolu.length === 0) return [];

  const basliklar = dolu[0];
  return dolu.slice(1).map((hucreler) => {
    const kayit: Record<string, string> = {};
    for (let i = 0; i < basliklar.length; i++) {
      kayit[basliklar[i]] = hucreler[i] ?? '';
    }
    return kayit;
  });
}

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

export function csvSatiriniDonustur(
  tablo: string,
  satir: Record<string, string>
): Record<string, unknown> {
  const sonuc: Record<string, unknown> = {};
  for (const [anahtar, deger] of Object.entries(satir)) {
    if (tablo === 'egitimler' && anahtar === 'kazanimlar') {
      sonuc[anahtar] = deger
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (SAYISAL_ALANLAR.has(anahtar)) {
      const sayi = Number(deger.replace(',', '.'));
      sonuc[anahtar] = Number.isNaN(sayi) ? deger : sayi;
    } else {
      sonuc[anahtar] = deger;
    }
  }
  return sonuc;
}

export function jsonDosyaMetniUret(
  kayitlar: Array<Record<string, unknown>>,
  ornek: boolean
): string {
  const satirlar = kayitlar.map((k) => `    ${JSON.stringify(k)}`);
  return `{\n  "_ornek": ${ornek ? 'true' : 'false'},\n  "kayitlar": [\n${satirlar.join(',\n')}\n  ]\n}\n`;
}
