import { DEMO_MODU, SINYAL_WEBHOOK_URL } from '../config.ts';
import type { AnonimSinyal } from '../state.ts';

export interface SinyalPaketi {
  tur: 'sinyal';
  olaylar: AnonimSinyal[];
}

export const SINYAL_ARALIGI_MS = 30_000;

export class SinyalGonderici {
  private kuyruk: AnonimSinyal[] = [];
  private sonPaket: SinyalPaketi | null = null;
  private zamanlayici: ReturnType<typeof setTimeout> | null = null;
  private dinleyiciler = new Set<() => void>();
  private aralikMs: number;
  private demoModu: boolean;
  private webhookUrl: string;
  private gondericiFn: (url: string, paket: SinyalPaketi) => Promise<void>;

  constructor(ayar?: {
    aralikMs?: number;
    demoModu?: boolean;
    webhookUrl?: string;
    gondericiFn?: (url: string, paket: SinyalPaketi) => Promise<void>;
  }) {
    this.aralikMs = ayar?.aralikMs ?? SINYAL_ARALIGI_MS;
    this.demoModu = ayar?.demoModu ?? DEMO_MODU;
    this.webhookUrl = ayar?.webhookUrl ?? SINYAL_WEBHOOK_URL;
    this.gondericiFn =
      ayar?.gondericiFn ??
      (async (url, paket) => {
        await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(paket),
        });
      });
  }

  aboneOl(fn: () => void): () => void {
    this.dinleyiciler.add(fn);
    return () => this.dinleyiciler.delete(fn);
  }

  private bildir() {
    for (const fn of this.dinleyiciler) fn();
  }

  ekle(sinyal: AnonimSinyal): void {
    // Yalnızca izin verilen anonim alanları tut (sicil, e-posta, IP yok)
    this.kuyruk.push({
      olay: sinyal.olay,
      zaman: sinyal.zaman,
      unvan_kodu: sinyal.unvan_kodu,
      deger: sinyal.deger,
    });
    this.bildir();

    if (!this.zamanlayici) {
      this.zamanlayici = setTimeout(() => {
        this.zamanlayici = null;
        void this.bosalt();
      }, this.aralikMs);
    }
  }

  async bosalt(): Promise<SinyalPaketi | null> {
    if (this.zamanlayici) {
      clearTimeout(this.zamanlayici);
      this.zamanlayici = null;
    }
    if (this.kuyruk.length === 0) return null;

    const paket: SinyalPaketi = {
      tur: 'sinyal',
      olaylar: [...this.kuyruk],
    };
    this.kuyruk = [];
    this.sonPaket = paket;

    if (!this.demoModu && this.webhookUrl) {
      try {
        await this.gondericiFn(this.webhookUrl, paket);
      } catch {
        // Ağ veya CORS hatasında kullanıcı akışını kesme
      }
    }

    this.bildir();
    return paket;
  }

  kuyrukSayisi(): number {
    return this.kuyruk.length;
  }

  sonPaketAl(): SinyalPaketi | null {
    return this.sonPaket;
  }

  demoAktifMi(): boolean {
    return this.demoModu || !this.webhookUrl;
  }
}

export const sinyalGonderici = new SinyalGonderici();
