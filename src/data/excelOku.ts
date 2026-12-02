import * as XLSX from 'xlsx';
import { asciiKatla } from '../engine/arama.ts';

export interface ExcelEgitim {
  kod: string;
  ad: string;
  kategori: string;
  ozet: string;
  kazanimlar: string[];
  sure: string;
  tur: string;
  seviye: string;
  hedef_kitle: string;
  saglayici: string;
  sezon: string;
  enocta_id: string;
  tarih: string;
  lokasyon: string;
  kontenjan: string;
  /** Excel'e sonradan eklenen veya farklı adlandırılan tüm ekstra sütunlar */
  ekstraAlanlar: Record<string, string>;
}

export interface SutunEslesmeRaporu {
  eslesenler: Record<string, string>;
  ekstraSutunlar: string[];
  sayfaAdi: string;
  toplamSatir: number;
}

export interface ExcelKatalogCiktisi {
  kaynakDosya: string;
  guncellemeZamani: string;
  ornek: boolean;
  sutunRaporu: SutunEslesmeRaporu;
  egitimler: ExcelEgitim[];
}

/**
 * Esnek (RPA tarzı) sütun başlığı eş anlamlılar sözlüğü.
 * Excel sütun başlıkları değişse veya sırası bozulsa bile doğru alanı otomatik tanır.
 */
const ALAN_ES_ANLAMLARI: Record<
  Exclude<keyof ExcelEgitim, 'ekstraAlanlar'>,
  string[]
> = {
  kod: ['kod', 'egitim kodu', 'egitim id', 'id', 'program kodu', 'referans'],
  ad: [
    'egitim adi',
    'egitim',
    'program adi',
    'program',
    'baslik',
    'konu',
    'kurs adi',
    'kurs',
    'ad',
    'title',
  ],
  kategori: [
    'kategori',
    'yetkinlik',
    'yetkinlik alani',
    'alan',
    'aile',
    'grup',
    'bolum',
    'akademi',
  ],
  ozet: [
    'ozet',
    'aciklama',
    'icerik',
    'egitim icerigi',
    'detay',
    'hakkinda',
    'tanim',
    'description',
  ],
  kazanimlar: [
    'kazanimlar',
    'kazanim',
    'hedefler',
    'ogrenme hedefleri',
    'ciktilar',
    'ne ogreneceksiniz',
  ],
  sure: ['sure', 'sure saat', 'saat', 'dakika', 'egitim suresi', 'duration'],
  tur: ['tur', 'egitim turu', 'format', 'yontem', 'sekil', 'kanal'],
  seviye: ['seviye', 'duzey', 'yetkinlik seviyesi', 'level'],
  hedef_kitle: [
    'hedef kitle',
    'katilimci',
    'katilimcilar',
    'kitle',
    'unvan',
    'roller',
    'kimler katilmali',
  ],
  saglayici: [
    'saglayici',
    'egitmen',
    'kurum',
    'kaynak',
    'ic dis',
    'egitim firmasi',
  ],
  sezon: ['sezon', 'donem', 'yil', 'ceyrek'],
  enocta_id: ['enocta id', 'enocta', 'lms kodu', 'lms id', 'enocta link'],
  tarih: ['tarih', 'oturum tarihi', 'baslangic tarihi', 'planlanan tarih'],
  lokasyon: ['lokasyon', 'yer', 'salon', 'sehir', 'mekan'],
  kontenjan: ['kontenjan', 'kapasite', 'kisi sayisi', 'kalan yer'],
};

function baslikTani(
  hamBaslik: string,
  kullanilanlar: Set<string>
): Exclude<keyof ExcelEgitim, 'ekstraAlanlar'> | null {
  const norm = asciiKatla(hamBaslik);
  if (!norm) return null;

  // 1) Birebir eşleşme
  for (const [alan, liste] of Object.entries(ALAN_ES_ANLAMLARI)) {
    if (kullanilanlar.has(alan)) continue;
    if (liste.includes(norm)) {
      return alan as Exclude<keyof ExcelEgitim, 'ekstraAlanlar'>;
    }
  }

  // 2) En uzun eş anlamlı içerme eşleşmesi ("Eğitim Süresi (Saat)" -> sure)
  let enIyiAlan: Exclude<keyof ExcelEgitim, 'ekstraAlanlar'> | null = null;
  let enUzun = 0;
  for (const [alan, liste] of Object.entries(ALAN_ES_ANLAMLARI)) {
    if (kullanilanlar.has(alan)) continue;
    for (const aday of liste) {
      if (aday.length >= 4 && norm.includes(aday) && aday.length > enUzun) {
        enUzun = aday.length;
        enIyiAlan = alan as Exclude<keyof ExcelEgitim, 'ekstraAlanlar'>;
      }
    }
  }

  return enIyiAlan;
}

function enUygunSayfaSec(wb: XLSX.WorkBook): string {
  const tercihli = wb.SheetNames.find((ad) => {
    const n = asciiKatla(ad);
    return n.includes('egitim') || n.includes('katalog') || n.includes('liste');
  });
  if (tercihli) return tercihli;

  let enIyi = wb.SheetNames[0];
  let maksSatir = -1;
  for (const ad of wb.SheetNames) {
    const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[ad], { header: 1 });
    if (rows.length > maksSatir) {
      maksSatir = rows.length;
      enIyi = ad;
    }
  }
  return enIyi;
}

/**
 * Herhangi bir Excel (ArrayBuffer / Uint8Array) dosyasını esnek biçimde okur.
 * Sütun adları değişse bile eş anlamlılardan tanır; tanınmayan tüm yeni sütunları
 * `ekstraAlanlar` içinde korur.
 */
export function excelTamponundanOku(
  tampon: ArrayBuffer | Uint8Array,
  kaynakDosya = 'egitim_katalogu.xlsx',
  ornek = false
): ExcelKatalogCiktisi {
  const wb = XLSX.read(tampon, { type: 'array' });
  const sayfaAdi = enUygunSayfaSec(wb);
  const sheet = wb.Sheets[sayfaAdi];

  const hamSatirlar = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
    raw: false,
  });

  const eslesenler: Record<string, string> = {};
  const ekstraSet = new Set<string>();
  const egitimler: ExcelEgitim[] = [];

  // İlk dolu satırdan sütun haritası çıkar
  const tumBasliklar = new Set<string>();
  for (const r of hamSatirlar) {
    Object.keys(r).forEach((k) => {
      if (!k.startsWith('__EMPTY')) tumBasliklar.add(k);
    });
  }

  const baslikHaritasi = new Map<
    string,
    Exclude<keyof ExcelEgitim, 'ekstraAlanlar'>
  >();
  const kullanilanAlanlar = new Set<string>();

  for (const hamBaslik of tumBasliklar) {
    const hedef = baslikTani(hamBaslik, kullanilanAlanlar);
    if (hedef) {
      baslikHaritasi.set(hamBaslik, hedef);
      kullanilanAlanlar.add(hedef);
      eslesenler[hamBaslik] = hedef;
    } else {
      ekstraSet.add(hamBaslik);
    }
  }

  hamSatirlar.forEach((satir, idx) => {
    const kayit: ExcelEgitim = {
      kod: '',
      ad: '',
      kategori: '',
      ozet: '',
      kazanimlar: [],
      sure: '',
      tur: '',
      seviye: '',
      hedef_kitle: '',
      saglayici: '',
      sezon: '',
      enocta_id: '',
      tarih: '',
      lokasyon: '',
      kontenjan: '',
      ekstraAlanlar: {},
    };

    let herhangiDolu = false;

    for (const [hamBaslik, hamDeger] of Object.entries(satir)) {
      if (hamBaslik.startsWith('__EMPTY')) continue;
      const deger = String(hamDeger ?? '').trim();
      if (!deger) continue;
      herhangiDolu = true;

      const hedef = baslikHaritasi.get(hamBaslik);
      if (hedef === 'kazanimlar') {
        kayit.kazanimlar = deger
          .split(/[;\n•]+/)
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (hedef) {
        kayit[hedef] = deger;
      } else {
        kayit.ekstraAlanlar[hamBaslik] = deger;
      }
    }

    if (!herhangiDolu) return;

    // Ad sütunu hiç tanınmadıysa ilk dolu metin sütununu ad olarak kurtar
    if (!kayit.ad) {
      const ilkEkstra = Object.values(kayit.ekstraAlanlar)[0];
      kayit.ad = ilkEkstra || `Eğitim #${idx + 1}`;
    }

    if (!kayit.kod) {
      kayit.kod = `EGT-${String(idx + 1).padStart(3, '0')}`;
    }

    if (!kayit.kategori) {
      kayit.kategori = 'Genel Gelişim';
    }

    egitimler.push(kayit);
  });

  return {
    kaynakDosya,
    guncellemeZamani: new Date().toISOString(),
    ornek,
    sutunRaporu: {
      eslesenler,
      ekstraSutunlar: Array.from(ekstraSet),
      sayfaAdi,
      toplamSatir: egitimler.length,
    },
    egitimler,
  };
}
