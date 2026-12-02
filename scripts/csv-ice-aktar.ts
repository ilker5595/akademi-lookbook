import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { csvAyristir, csvSatiriniDonustur, jsonDosyaMetniUret } from '../src/data/csv.ts';
import { bulguBicimle, dogrula } from '../src/data/validate.ts';

const TABLOLAR = [
  'yetkinlikler',
  'unvanlar',
  'rol_profilleri',
  'egitimler',
  'egitim_yetkinlik',
  'kapsuller',
  'kapsul_adimlari',
  'oturumlar',
] as const;

function argumanlariAl(argv: string[]) {
  let kaynak = 'data/templates';
  let hedef = 'data/sample';
  let ornek = false;
  let sadeceDogrula = false;

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--kaynak' && argv[i + 1]) {
      kaynak = argv[++i];
    } else if (argv[i] === '--hedef' && argv[i + 1]) {
      hedef = argv[++i];
    } else if (argv[i] === '--ornek') {
      ornek = true;
    } else if (argv[i] === '--sadece-dogrula') {
      sadeceDogrula = true;
    }
  }
  return {
    kaynak: resolve(kaynak),
    hedef: resolve(hedef),
    ornek,
    sadeceDogrula,
  };
}

const { kaynak, hedef, ornek, sadeceDogrula } = argumanlariAl(process.argv.slice(2));
const jsonMetinleri: Record<string, string> = {};

for (const tablo of TABLOLAR) {
  const csvYol = join(kaynak, `${tablo}.csv`);
  try {
    const ham = readFileSync(csvYol, 'utf8');
    const satirlar = csvAyristir(ham).map((s) => csvSatiriniDonustur(tablo, s));
    jsonMetinleri[`${tablo}.json`] = jsonDosyaMetniUret(satirlar, ornek);
  } catch {
    // eksik dosyayı doğrulama aşaması raporlayacak
  }
}

const { hatalar, uyarilar, katalog } = dogrula(jsonMetinleri);

for (const u of uyarilar) {
  console.warn(bulguBicimle('UYARI', u));
}

if (hatalar.length > 0 || !katalog) {
  for (const h of hatalar) {
    console.error(bulguBicimle('HATA', h));
  }
  console.error(`\nToplu CSV aktarımı durduruldu: ${hatalar.length} hata, ${uyarilar.length} uyarı.`);
  process.exit(1);
}

if (!sadeceDogrula) {
  mkdirSync(hedef, { recursive: true });
  for (const [dosya, metin] of Object.entries(jsonMetinleri)) {
    writeFileSync(join(hedef, dosya), metin, 'utf8');
  }
  const ciktiKlasoru = resolve('public/data');
  mkdirSync(ciktiKlasoru, { recursive: true });
  writeFileSync(
    join(ciktiKlasoru, 'catalog.json'),
    JSON.stringify(
      {
        ornek: katalog.ornek,
        olusturma: new Date().toISOString(),
        yetkinlikler: katalog.yetkinlikler,
        unvanlar: katalog.unvanlar,
        rol_profilleri: katalog.rol_profilleri,
        egitimler: katalog.egitimler,
        egitim_yetkinlik: katalog.egitim_yetkinlik,
        kapsuller: katalog.kapsuller,
        kapsul_adimlari: katalog.kapsul_adimlari,
        oturumlar: katalog.oturumlar,
      },
      null,
      2
    ),
    'utf8'
  );
  console.log(`Toplu CSV aktarımı tamamlandı (${hedef} + public/data/catalog.json).`);
} else {
  console.log(`Toplu CSV doğrulaması başarılı (0 hata, ${uyarilar.length} uyarı).`);
}
