import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dogrula } from '../data/validate.ts';
import { kelimeAra } from './arama.ts';

function ornekKatalog() {
  const dir = resolve('data/sample');
  const dosyalar: Record<string, string> = {};
  for (const f of [
    'yetkinlikler.json',
    'unvanlar.json',
    'rol_profilleri.json',
    'egitimler.json',
    'egitim_yetkinlik.json',
    'kapsuller.json',
    'kapsul_adimlari.json',
    'oturumlar.json',
  ]) {
    dosyalar[f] = readFileSync(join(dir, f), 'utf8');
  }
  const { katalog } = dogrula(dosyalar);
  return katalog!;
}

describe('kelimeAra', () => {
  it('tr-TR büyük-küçük harf duyarlı eşleşmeyle eğitim bulur', () => {
    const k = ornekKatalog();
    const res = kelimeAra(k, 'KUMAŞLARI AYIRT ETMEK');
    expect(res.length).toBeGreaterThan(0);
    expect(res[0].egitim.egitim_id).toBe('EGT-005');
  });

  it('katalogda olmayan sorguda boş sonuç döndürür', () => {
    const k = ornekKatalog();
    const res = kelimeAra(k, 'stok sayımı');
    expect(res).toEqual([]);
  });

  it('taslak ve arşiv eğitimleri arama sonuçlarına dahil etmez', () => {
    const k = ornekKatalog();
    const res = kelimeAra(k, 'Sürdürülebilir Lif Sertifikaları');
    expect(res.some((r) => r.egitim.egitim_id === 'EGT-023')).toBe(false);
  });
});
