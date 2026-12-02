import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const MODEL_ADI = 'Xenova/multilingual-e5-small';
const HF_TABAN = `https://huggingface.co/${MODEL_ADI}/resolve/main`;

const MODEL_DOSYALARI = [
  'config.json',
  'tokenizer.json',
  'tokenizer_config.json',
  'special_tokens_map.json',
  'onnx/model_quantized.onnx',
];

async function dosyaIndir(url: string, hedefYol: string) {
  mkdirSync(dirname(hedefYol), { recursive: true });
  console.log(`İndiriliyor: ${url}`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`İndirme başarısız (${res.status}): ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(hedefYol, buf);
}

function wasmKopyala(hedefOrtKlasoru: string) {
  const olasiKaynaklar = [
    resolve('node_modules/onnxruntime-web/dist'),
    resolve('node_modules/@huggingface/transformers/node_modules/onnxruntime-web/dist'),
  ];
  const kaynak = olasiKaynaklar.find((p) => existsSync(p));
  if (!kaynak) {
    console.warn('Uyarı: onnxruntime-web/dist bulunamadı, WASM kopyalanamadı.');
    return;
  }
  mkdirSync(hedefOrtKlasoru, { recursive: true });
  let sayac = 0;
  for (const dosya of readdirSync(kaynak)) {
    if (dosya.endsWith('.wasm') || dosya.endsWith('.mjs')) {
      copyFileSync(join(kaynak, dosya), join(hedefOrtKlasoru, dosya));
      sayac++;
    }
  }
  console.log(`ONNX Runtime yardımcı dosyaları kopyalandı: ${sayac} dosya → ${hedefOrtKlasoru}`);
}

async function calistir() {
  const hedefModelKlasoru = resolve('public/models', MODEL_ADI);
  for (const dosya of MODEL_DOSYALARI) {
    await dosyaIndir(`${HF_TABAN}/${dosya}`, join(hedefModelKlasoru, dosya));
  }
  wasmKopyala(resolve('public/models/ort'));
  console.log(
    `\nYerel model hazır. src/config.ts içinde MODEL_YEREL = true yaparak dış ağsız kullanabilirsiniz.`
  );
}

calistir().catch((err) => {
  console.error('Model indirme başarısız:', err);
  process.exit(1);
});
