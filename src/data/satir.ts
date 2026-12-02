/**
 * JSON metnini karakter karakter tarayarak "kayitlar" dizisindeki her üst düzey
 * nesnenin ("{") 1-tabanlı satır numarasını döndürür.
 */
export function kayitSatirlari(metin: string): number[] {
  const satirlar: number[] = [];
  let satir = 1;
  let inString = false;
  let escaped = false;
  let depth = 0;

  let beklenenKayitlarDizisi = false;
  let kayitlarIcinde = false;
  let kayitlarDepth = -1;
  let sonAnahtar = '';
  let aktifString = '';

  for (let i = 0; i < metin.length; i++) {
    const ch = metin[i];

    if (ch === '\n') {
      satir++;
    }

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
        sonAnahtar = aktifString;
      } else {
        aktifString += ch;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      aktifString = '';
      continue;
    }

    if (ch === ':' && depth === 1 && sonAnahtar === 'kayitlar') {
      beklenenKayitlarDizisi = true;
      continue;
    }

    if (ch === '[') {
      if (beklenenKayitlarDizisi && !kayitlarIcinde) {
        kayitlarIcinde = true;
        kayitlarDepth = depth + 1;
        beklenenKayitlarDizisi = false;
      }
      depth++;
      continue;
    }

    if (ch === ']') {
      if (kayitlarIcinde && depth === kayitlarDepth) {
        kayitlarIcinde = false;
        kayitlarDepth = -1;
      }
      depth--;
      continue;
    }

    if (ch === '{') {
      if (kayitlarIcinde && depth === kayitlarDepth) {
        satirlar.push(satir);
      }
      depth++;
      continue;
    }

    if (ch === '}') {
      depth--;
      continue;
    }

    if (!/\s/.test(ch)) {
      beklenenKayitlarDizisi = false;
    }
  }

  return satirlar;
}
