import type { Katalog } from '../types.ts';

export interface YetkinlikAcigi {
  yetkinlik_kodu: string;
  yetkinlikAd: string;
  hedef: number;
  mevcut: number;
  acik: number;
  kritiklik: 'zorunlu' | 'onerilen';
  agirlik: number;
}

export function aciklariHesapla(
  katalog: Katalog,
  unvanKodu: string,
  mevcutHaritasi: Record<string, number> = {}
): YetkinlikAcigi[] {
  const satirlar = katalog.rol_profilleri.filter(
    (rp) => rp.unvan_kodu === unvanKodu
  );

  return satirlar.map((rp) => {
    const mevcut = Number(mevcutHaritasi[rp.yetkinlik_kodu] ?? 0);
    const acik = Math.max(0, rp.hedef_seviye - mevcut);
    const agirlik = rp.kritiklik === 'zorunlu' ? 2 : 1;
    const yet = katalog.yetkinlikByKod.get(rp.yetkinlik_kodu);

    return {
      yetkinlik_kodu: rp.yetkinlik_kodu,
      yetkinlikAd: yet?.ad ?? rp.yetkinlik_kodu,
      hedef: rp.hedef_seviye,
      mevcut,
      acik,
      kritiklik: rp.kritiklik,
      agirlik,
    };
  });
}
