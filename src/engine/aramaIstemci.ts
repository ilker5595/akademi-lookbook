import { MODEL_YEREL } from '../config.ts';
import type { GommeVerisi } from './anlamsalArama.ts';

export type AramaMotorDurumu = 'bekliyor' | 'yukleniyor' | 'hazir' | 'yedek';

type DurumDinleyici = (durum: AramaMotorDurumu) => void;

class AnlamsalAramaIstemcisi {
  private worker: Worker | null = null;
  private durum: AramaMotorDurumu = 'bekliyor';
  private gommeler: GommeVerisi | null = null;
  private dinleyiciler = new Set<DurumDinleyici>();
  private bekleyenler = new Map<number, (v: number[] | null) => void>();
  private sonId = 0;
  private baslatildi = false;

  durumAl(): AramaMotorDurumu {
    return this.durum;
  }

  gommelerAl(): GommeVerisi | null {
    return this.gommeler;
  }

  aboneOl(fn: DurumDinleyici): () => void {
    this.dinleyiciler.add(fn);
    return () => this.dinleyiciler.delete(fn);
  }

  private durumGuncelle(yeni: AramaMotorDurumu) {
    this.durum = yeni;
    for (const fn of this.dinleyiciler) fn(yeni);
  }

  baslat() {
    if (this.baslatildi || typeof window === 'undefined') return;
    this.baslatildi = true;

    fetch('./data/embeddings.json')
      .then((res) => (res.ok ? (res.json() as Promise<GommeVerisi>) : null))
      .then((veri) => {
        if (!veri || !Array.isArray(veri.kayitlar)) {
          this.durumGuncelle('yedek');
          return;
        }
        this.gommeler = veri;
        this.workerBaslat();
      })
      .catch(() => {
        this.durumGuncelle('yedek');
      });
  }

  private workerBaslat() {
    try {
      this.worker = new Worker(
        new URL('../workers/aramaWorker.ts', import.meta.url),
        { type: 'module' }
      );
      this.worker.addEventListener('message', (ev: MessageEvent) => {
        const msg = ev.data as {
          tip: string;
          durum?: string;
          id?: number;
          vektor?: number[];
        };
        if (msg.tip === 'durum') {
          if (msg.durum === 'yukleniyor') this.durumGuncelle('yukleniyor');
          else if (msg.durum === 'hazir') this.durumGuncelle('hazir');
          else this.durumGuncelle('yedek');
        } else if (msg.tip === 'sonuc' && typeof msg.id === 'number') {
          const resolve = this.bekleyenler.get(msg.id);
          this.bekleyenler.delete(msg.id);
          resolve?.(msg.vektor ?? null);
        } else if (msg.tip === 'sorgu_hata' && typeof msg.id === 'number') {
          const resolve = this.bekleyenler.get(msg.id);
          this.bekleyenler.delete(msg.id);
          resolve?.(null);
        }
      });
      this.worker.addEventListener('error', () => {
        this.durumGuncelle('yedek');
      });

      const tabanUrl = new URL('./', window.location.href).href;
      this.worker.postMessage({
        tip: 'baslat',
        modelYerel: MODEL_YEREL,
        tabanUrl,
      });
    } catch {
      this.durumGuncelle('yedek');
    }
  }

  sorguVektoruAl(metin: string): Promise<number[] | null> {
    if (!this.worker || this.durum !== 'hazir') {
      return Promise.resolve(null);
    }
    const id = ++this.sonId;
    return new Promise((resolve) => {
      this.bekleyenler.set(id, resolve);
      this.worker!.postMessage({ tip: 'sorgu', id, metin });
    });
  }
}

export const anlamsalIstemci = new AnlamsalAramaIstemcisi();
