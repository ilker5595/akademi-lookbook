import { env, pipeline } from '@huggingface/transformers';

const MODEL_ADI = 'Xenova/multilingual-e5-small';

type GelenMesaj =
  | { tip: 'baslat'; modelYerel: boolean; tabanUrl: string }
  | { tip: 'sorgu'; id: number; metin: string };

let extractor: Awaited<ReturnType<typeof pipeline>> | null = null;
let yukleniyor = false;

async function modeliYukle(modelYerel: boolean, tabanUrl: string) {
  if (extractor || yukleniyor) return;
  yukleniyor = true;
  self.postMessage({ tip: 'durum', durum: 'yukleniyor' });

  try {
    if (modelYerel) {
      env.allowRemoteModels = false;
      env.allowLocalModels = true;
      env.localModelPath = new URL('models/', tabanUrl).href;
      if (env.backends?.onnx?.wasm) {
        env.backends.onnx.wasm.wasmPaths = new URL('models/ort/', tabanUrl).href;
      }
    } else {
      env.allowRemoteModels = true;
    }

    extractor = await pipeline('feature-extraction', MODEL_ADI, {
      dtype: 'q8',
    });
    self.postMessage({ tip: 'durum', durum: 'hazir' });
  } catch (err) {
    const mesaj = err instanceof Error ? err.message : String(err);
    self.postMessage({ tip: 'durum', durum: 'hata', mesaj });
  } finally {
    yukleniyor = false;
  }
}

self.addEventListener('message', async (ev: MessageEvent<GelenMesaj>) => {
  const msg = ev.data;
  if (msg.tip === 'baslat') {
    await modeliYukle(msg.modelYerel, msg.tabanUrl);
    return;
  }

  if (msg.tip === 'sorgu') {
    if (!extractor) {
      self.postMessage({ tip: 'sorgu_hata', id: msg.id });
      return;
    }
    try {
      const cikti = await (
        extractor as unknown as (
          text: string,
          opts: { pooling: string; normalize: boolean }
        ) => Promise<{ data: Float32Array }>
      )(`query: ${msg.metin}`, { pooling: 'mean', normalize: true });
      self.postMessage({
        tip: 'sonuc',
        id: msg.id,
        vektor: Array.from(cikti.data),
      });
    } catch {
      self.postMessage({ tip: 'sorgu_hata', id: msg.id });
    }
  }
});
