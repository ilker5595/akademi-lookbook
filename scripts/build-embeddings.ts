import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { env, pipeline } from '@huggingface/transformers';
import type { Egitim, EgitimYetkinlik, Yetkinlik } from '../src/types.ts';

const MODEL_ADI = 'Xenova/multilingual-e5-small';

interface KatalogDosyasi {
  yetkinlikler: Yetkinlik[];
  egitimler: Egitim[];
  egitim_yetkinlik: EgitimYetkinlik[];
}

export interface GommeKaydi {
  egitim_id: string;
  vektor: number[];
}

export interface GommeDosyasi {
  model: string;
  olusturma: string;
  boyut: number;
  kayitlar: GommeKaydi[];
}

function pasajMetni(
  egitim: Egitim,
  yetkinlikByKod: Map<string, Yetkinlik>,
  eslesmeler: EgitimYetkinlik[]
): string {
  const yetAdlari = eslesmeler
    .map((m) => yetkinlikByKod.get(m.yetkinlik_kodu)?.ad ?? '')
    .filter(Boolean)
    .join(', ');
  return `passage: ${egitim.ad}. ${egitim.ozet} ${egitim.kazanimlar.join(' ')} ${yetAdlari}`.trim();
}

async function calistir() {
  const katalogYol = resolve('public/data/catalog.json');
  if (!existsSync(katalogYol)) {
    console.error('Önce `npm run veri` çalıştırılmalı: public/data/catalog.json yok.');
    process.exit(1);
  }

  const yerelModelKlasoru = resolve('public/models');
  if (existsSync(join(yerelModelKlasoru, MODEL_ADI, 'config.json'))) {
    env.localModelPath = yerelModelKlasoru;
    env.allowRemoteModels = false;
    env.allowLocalModels = true;
    console.log(`Yerel model kullanılıyor: ${join(yerelModelKlasoru, MODEL_ADI)}`);
  }

  const katalog = JSON.parse(readFileSync(katalogYol, 'utf8')) as KatalogDosyasi;
  const yetkinlikByKod = new Map(katalog.yetkinlikler.map((y) => [y.kod, y]));
  const eslesmeByEgitim = new Map<string, EgitimYetkinlik[]>();
  for (const ey of katalog.egitim_yetkinlik) {
    const list = eslesmeByEgitim.get(ey.egitim_id) ?? [];
    list.push(ey);
    eslesmeByEgitim.set(ey.egitim_id, list);
  }

  const yayindakiler = katalog.egitimler.filter((e) => e.durum === 'yayinda');
  console.log(`Gömme modeli yükleniyor (${MODEL_ADI})…`);
  const extractor = await pipeline('feature-extraction', MODEL_ADI, {
    dtype: 'q8',
  });

  const kayitlar: GommeKaydi[] = [];
  let boyut = 0;

  for (const egitim of yayindakiler) {
    const metin = pasajMetni(
      egitim,
      yetkinlikByKod,
      eslesmeByEgitim.get(egitim.egitim_id) ?? []
    );
    const cikti = await extractor(metin, { pooling: 'mean', normalize: true });
    // 4 ondalığa yuvarlayarak embeddings.json boyutunu küçük tut
    const vektor = Array.from(cikti.data as Float32Array).map(
      (n) => Math.round(n * 10000) / 10000
    );
    boyut = vektor.length;
    kayitlar.push({ egitim_id: egitim.egitim_id, vektor });
  }

  const ciktiKlasoru = resolve('public/data');
  mkdirSync(ciktiKlasoru, { recursive: true });
  const sonuc: GommeDosyasi = {
    model: MODEL_ADI,
    olusturma: new Date().toISOString(),
    boyut,
    kayitlar,
  };
  const hedef = join(ciktiKlasoru, 'embeddings.json');
  writeFileSync(hedef, JSON.stringify(sonuc), 'utf8');
  console.log(
    `Gömme vektörleri yazıldı: ${hedef} (${kayitlar.length} eğitim, boyut=${boyut}).`
  );
}

calistir().catch((err) => {
  console.error('Gömme üretimi başarısız:', err);
  process.exit(1);
});
