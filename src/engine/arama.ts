import type { Egitim, Katalog } from '../types.ts';
import { kucukHarf } from '../util/metin.ts';

export interface AramaSonucu {
  egitim: Egitim;
  skor: number;
}

const DURAK_KELIMELER = new Set([
  've',
  'veya',
  'ile',
  'bir',
  'bu',
  'şu',
  'ne',
  'nasıl',
  'için',
  'gibi',
  'ama',
  'da',
  'de',
  'ki',
  'mi',
  'mı',
  'mu',
  'mü',
  'en',
]);

/** Türkçe karakterleri koruyarak tr-TR küçük harfe çevirir ve noktalama temizler */
export function trNormalize(metin: string): string {
  return kucukHarf(metin)
    .replace(/[^a-zçğıöşü0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Aksansız karşılaştırma için ASCII katlama (yalnızca ikincil destek eşleşmesi) */
export function asciiKatla(metin: string): string {
  return trNormalize(metin)
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

function kelimelereBol(metin: string): string[] {
  return trNormalize(metin)
    .split(' ')
    .filter((k) => k.length >= 2 && !DURAK_KELIMELER.has(k));
}

/**
 * Faz 2 kelime araması: tr-TR küçük harf ve aksan duyarlı eşleşmeyi önceliklendirir,
 * gerekirse aksansız (ASCII) eşleşmeye daha düşük ağırlıkla destek verir.
 */
export function kelimeAra(katalog: Katalog, sorgu: string): AramaSonucu[] {
  const kelimeler = kelimelereBol(sorgu);
  if (kelimeler.length === 0) return [];

  const yayindakiler = katalog.egitimler.filter((e) => e.durum === 'yayinda');
  const sonuclar: AramaSonucu[] = [];

  for (const egitim of yayindakiler) {
    const eslesmeler = katalog.eslesmeByEgitim.get(egitim.egitim_id) ?? [];
    const yetkinlikAdlari = eslesmeler
      .map((m) => katalog.yetkinlikByKod.get(m.yetkinlik_kodu)?.ad ?? '')
      .join(' ');

    const baslikTr = trNormalize(egitim.ad);
    const yetTr = trNormalize(yetkinlikAdlari);
    const govdeTr = trNormalize(`${egitim.ozet} ${egitim.kazanimlar.join(' ')}`);

    const baslikAscii = asciiKatla(egitim.ad);
    const yetAscii = asciiKatla(yetkinlikAdlari);
    const govdeAscii = asciiKatla(`${egitim.ozet} ${egitim.kazanimlar.join(' ')}`);

    let toplam = 0;

    for (const k of kelimeler) {
      const kAscii = asciiKatla(k);
      const kokTr = k.length >= 6 ? k.slice(0, 6) : k;
      const kokAscii = kAscii.length >= 6 ? kAscii.slice(0, 6) : kAscii;

      if (baslikTr.includes(k) || baslikTr.includes(kokTr)) {
        toplam += 1.0;
      } else if (yetTr.includes(k) || yetTr.includes(kokTr)) {
        toplam += 0.85;
      } else if (govdeTr.includes(k) || govdeTr.includes(kokTr)) {
        toplam += 0.65;
      } else if (baslikAscii.includes(kAscii) || baslikAscii.includes(kokAscii)) {
        toplam += 0.75;
      } else if (yetAscii.includes(kAscii) || yetAscii.includes(kokAscii)) {
        toplam += 0.6;
      } else if (govdeAscii.includes(kAscii) || govdeAscii.includes(kokAscii)) {
        toplam += 0.45;
      }
    }

    const skor = Math.min(1, toplam / kelimeler.length);
    if (skor >= 0.25) {
      sonuclar.push({ egitim, skor });
    }
  }

  sonuclar.sort((a, b) => b.skor - a.skor || a.egitim.sure_saat - b.egitim.sure_saat);
  return sonuclar;
}
