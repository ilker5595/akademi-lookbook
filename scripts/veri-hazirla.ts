import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { bulguBicimle, dogrula } from '../src/data/validate.ts';

const TABLO_DOSYALARI = [
  'yetkinlikler.json',
  'unvanlar.json',
  'rol_profilleri.json',
  'egitimler.json',
  'egitim_yetkinlik.json',
  'kapsuller.json',
  'kapsul_adimlari.json',
  'oturumlar.json',
];

function argumanlariAl(argv: string[]) {
  let klasor = 'data/sample';
  let sadeceDogrula = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--klasor' && argv[i + 1]) {
      klasor = argv[i + 1];
      i++;
    } else if (argv[i] === '--sadece-dogrula') {
      sadeceDogrula = true;
    }
  }
  return { klasor: resolve(klasor), sadeceDogrula };
}

const { klasor, sadeceDogrula } = argumanlariAl(process.argv.slice(2));

const dosyalar: Record<string, string> = {};
for (const dosya of TABLO_DOSYALARI) {
  try {
    dosyalar[dosya] = readFileSync(join(klasor, dosya), 'utf8');
  } catch {
    // validate() eksik dosyayı raporlayacak
  }
}

const { hatalar, uyarilar, katalog } = dogrula(dosyalar);

for (const u of uyarilar) {
  console.warn(bulguBicimle('UYARI', u));
}

if (hatalar.length > 0) {
  for (const h of hatalar) {
    console.error(bulguBicimle('HATA', h));
  }
  console.error(`\nDoğrulama başarısız: ${hatalar.length} hata, ${uyarilar.length} uyarı.`);
  process.exit(1);
}

if (!katalog) {
  process.exit(1);
}

console.log(
  `Doğrulama başarılı: ${katalog.yetkinlikler.length} yetkinlik, ${katalog.unvanlar.length} unvan, ${katalog.egitimler.length} eğitim, ${katalog.kapsuller.length} kapsül (${uyarilar.length} uyarı).`
);

if (!sadeceDogrula) {
  const ciktiKlasoru = resolve('public/data');
  mkdirSync(ciktiKlasoru, { recursive: true });
  const cikti = {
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
  };
  writeFileSync(
    join(ciktiKlasoru, 'catalog.json'),
    JSON.stringify(cikti, null, 2),
    'utf8'
  );
  console.log(`Katalog yazıldı: ${join(ciktiKlasoru, 'catalog.json')}`);
}
