import { describe, expect, it, vi } from 'vitest';
import { SinyalGonderici } from './sinyalGonderici.ts';

describe('SinyalGonderici', () => {
  it('demo modunda ağ çağrısı yapmadan toplu paket üretir', async () => {
    const spy = vi.fn(async () => {});
    const g = new SinyalGonderici({
      aralikMs: 30_000,
      demoModu: true,
      webhookUrl: 'https://ornek.webhook/sinyal',
      gondericiFn: spy,
    });

    g.ekle({
      olay: 'arama',
      zaman: '2026-12-02T10:00:00.000Z',
      unvan_kodu: 'SD-01',
      deger: 'stok sayımı',
    });
    g.ekle({
      olay: 'bulunamadi',
      zaman: '2026-12-02T10:00:01.000Z',
      unvan_kodu: 'SD-01',
      deger: 'stok sayımı',
    });

    expect(g.kuyrukSayisi()).toBe(2);
    const paket = await g.bosalt();
    expect(paket).not.toBeNull();
    expect(paket?.tur).toBe('sinyal');
    expect(paket?.olaylar).toHaveLength(2);
    expect(spy).not.toHaveBeenCalled();
    expect(g.kuyrukSayisi()).toBe(0);
    expect(g.sonPaketAl()?.olaylar[0]).not.toHaveProperty('sicil_no');
  });

  it('canlı modda 30 sn dolunca tek toplu istek gönderir', async () => {
    vi.useFakeTimers();
    const spy = vi.fn(async () => {});
    const g = new SinyalGonderici({
      aralikMs: 30_000,
      demoModu: false,
      webhookUrl: 'https://ornek.webhook/sinyal',
      gondericiFn: spy,
    });

    g.ekle({
      olay: 'favori',
      zaman: '2026-12-02T10:00:00.000Z',
      unvan_kodu: 'SD-01',
      deger: 'EGT-003',
    });
    expect(spy).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(30_000);
    expect(spy).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
