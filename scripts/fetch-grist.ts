import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { jsonDosyaMetniUret } from '../src/data/csv.ts';
import {
  GRIST_KATALOG_TABLOLARI,
  envDosyasiAyristir,
  gristKaydiniEsle,
} from '../src/data/gristEsle.ts';
import { bulguBicimle, dogrula } from '../src/data/validate.ts';

/**
 * Grist REST API'den yalnızca 8 katalog tablosunu çeker, doğrular ve
 * public/data/catalog.json dosyasına yazar. Kişi tablolarına (çalışan,
 * gelişim alanı, talep, tamamlama) asla erişmez.
 *
 * GRIST_URL, GRIST_DOC_ID veya GRIST_API_KEY tanımlı değilse otomatik olarak
 * data/sample/ içindeki örnek veriye düşer.
 */

function ortamYukle(): Record<string, string> {
  const envYol = resolve('.env');
  const dosyadan = existsSync(envYol)
    ? envDosyasiAyristir(readFileSync(envYol, 'utf8'))
    : {};

  return {
    GRIST_URL: process.env.GRIST_URL ?? dosyadan.GRIST_URL ?? '',
    GRIST_DOC_ID: process.env.GRIST_DOC_ID ?? dosyadan.GRIST_DOC_ID ?? '',
    GRIST_API_KEY: process.env.GRIST_API_KEY ?? dosyadan.GRIST_API_KEY ?? '',
  };
}

async function gristtenCek(
  url: string,
  docId: string,
  apiKey: string
): Promise<Record<string, string>> {
  const temizUrl = url.replace(/\/+$/, '');
  const dosyalar: Record<string, string> = {};

  for (const tablo of GRIST_KATALOG_TABLOLARI) {
    const endpoint = `${temizUrl}/api/docs/${encodeURIComponent(docId)}/tables/${encodeURIComponent(tablo)}/records`;
    const res = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      throw new Error(
        `Grist tablosu okunamadı (${tablo}, HTTP ${res.status}): ${endpoint}`
      );
    }
    const govde = (await res.json()) as {
      records?: Array<{ fields?: Record<string, unknown> }>;
    };
    const kayitlar = (govde.records ?? []).map((r) =>
      gristKaydiniEsle(tablo, r.fields ?? {})
    );
    dosyalar[`${tablo}.json`] = jsonDosyaMetniUret(kayitlar, false);
  }

  return dosyalar;
}

function ornekVeriOku(): Record<string, string> {
  const klasor = resolve('data/sample');
  const dosyalar: Record<string, string> = {};
  for (const tablo of GRIST_KATALOG_TABLOLARI) {
    dosyalar[`${tablo}.json`] = readFileSync(
      join(klasor, `${tablo}.json`),
      'utf8'
    );
  }
  return dosyalar;
}

async function calistir() {
  const { GRIST_URL, GRIST_DOC_ID, GRIST_API_KEY } = ortamYukle();
  let dosyalar: Record<string, string>;

  if (GRIST_URL && GRIST_DOC_ID && GRIST_API_KEY) {
    console.log(`Grist'ten katalog çekiliyor (${GRIST_URL}, belge: ${GRIST_DOC_ID})…`);
    dosyalar = await gristtenCek(GRIST_URL, GRIST_DOC_ID, GRIST_API_KEY);
  } else {
    console.log(
      'Bilgi: GRIST_URL / GRIST_DOC_ID / GRIST_API_KEY tanımlı değil — örnek veri (data/sample) kullanılıyor.'
    );
    dosyalar = ornekVeriOku();
  }

  const { hatalar, uyarilar, katalog } = dogrula(dosyalar);

  for (const u of uyarilar) {
    console.warn(bulguBicimle('UYARI', u));
  }

  if (hatalar.length > 0 || !katalog) {
    for (const h of hatalar) {
      console.error(bulguBicimle('HATA', h));
    }
    console.error(
      `\nKatalog doğrulaması başarısız: ${hatalar.length} hata, ${uyarilar.length} uyarı.`
    );
    process.exit(1);
  }

  const ciktiKlasoru = resolve('public/data');
  mkdirSync(ciktiKlasoru, { recursive: true });
  const hedef = join(ciktiKlasoru, 'catalog.json');

  writeFileSync(
    hedef,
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

  console.log(
    `Katalog hazırlandı (${katalog.ornek ? 'ÖRNEK VERİ' : 'GRIST'}): ${katalog.yetkinlikler.length} yetkinlik, ${katalog.egitimler.length} eğitim, ${katalog.kapsuller.length} kapsül → ${hedef}`
  );
}

calistir().catch((err) => {
  console.error('Katalog çekme hatası:', err);
  process.exit(1);
});
