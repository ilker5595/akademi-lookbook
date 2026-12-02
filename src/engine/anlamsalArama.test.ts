import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pipeline } from '@huggingface/transformers';
import { describe, expect, it } from 'vitest';
import { ARAMA_ESIGI } from '../config.ts';
import { indeksleKatalog } from '../data/validate.ts';
import {
  kosinusBenzerligi,
  vektorleSirala,
  type GommeVerisi,
} from './anlamsalArama.ts';

describe('anlamsalArama birim testleri', () => {
  it('kosinüs benzerliğini doğru hesaplar', () => {
    expect(kosinusBenzerligi([1, 0, 0], [1, 0, 0])).toBeCloseTo(1, 5);
    expect(kosinusBenzerligi([1, 0, 0], [0, 1, 0])).toBeCloseTo(0, 5);
    expect(kosinusBenzerligi([0.6, 0.8], [0.6, 0.8])).toBeCloseTo(1, 5);
  });

  it('vektorleSirala eşik üstünü sıralar ve eşik altında bulundu=false döndürür', () => {
    const katalog = indeksleKatalog({
      ornek: true,
      yetkinlikler: [],
      unvanlar: [],
      rol_profilleri: [],
      egitimler: [
        { egitim_id: 'EGT-001', ad: 'Müşteri', ozet: 'o', kazanimlar: ['k'], tur: 'mikro', sure_saat: 1, format: 'f', kaynak: 'ic', saglayici: 's', hedef_kitle: 'h', tanitim_linki: '', enocta_id: 'e1', sezon: '2027 İlkbahar', durum: 'yayinda' },
        { egitim_id: 'EGT-002', ad: 'Ürün', ozet: 'o', kazanimlar: ['k'], tur: 'mikro', sure_saat: 1, format: 'f', kaynak: 'ic', saglayici: 's', hedef_kitle: 'h', tanitim_linki: '', enocta_id: 'e2', sezon: '2027 İlkbahar', durum: 'yayinda' },
        { egitim_id: 'EGT-003', ad: 'Taslak', ozet: 'o', kazanimlar: ['k'], tur: 'mikro', sure_saat: 1, format: 'f', kaynak: 'ic', saglayici: 's', hedef_kitle: 'h', tanitim_linki: '', enocta_id: 'e3', sezon: '2027 İlkbahar', durum: 'taslak' },
      ],
      egitim_yetkinlik: [],
      kapsuller: [],
      kapsul_adimlari: [],
      oturumlar: [],
    });

    const gommeler: GommeVerisi = {
      model: 'test',
      boyut: 2,
      kayitlar: [
        { egitim_id: 'EGT-001', vektor: [0.95, 0.3122] },
        { egitim_id: 'EGT-002', vektor: [0.2, 0.9798] },
        { egitim_id: 'EGT-003', vektor: [1, 0] },
      ],
    };

    const bulundu = vektorleSirala(katalog, gommeler, [1, 0], 0.8);
    expect(bulundu.bulundu).toBe(true);
    expect(bulundu.sonuclar).toHaveLength(1);
    expect(bulundu.sonuclar[0].egitim.egitim_id).toBe('EGT-001');

    const yok = vektorleSirala(katalog, gommeler, [0, -1], 0.8);
    expect(yok.bulundu).toBe(false);
    expect(yok.sonuclar).toEqual([]);
  });
});

describe('anlamsal arama kabul testleri (gerçek model ve embeddings.json)', () => {
  const katalogYol = resolve('public/data/catalog.json');
  const gommeYol = resolve('public/data/embeddings.json');
  const dosyalarVar = existsSync(katalogYol) && existsSync(gommeYol);

  it.skipIf(!dosyalarVar)(
    'üç örnek sorguda beklenen eğitimleri ilk 3 içinde, katalog dışı sorguda bulunamadı döndürür',
    async () => {
      const katalog = indeksleKatalog(JSON.parse(readFileSync(katalogYol, 'utf8')));
      const gommeler = JSON.parse(readFileSync(gommeYol, 'utf8')) as GommeVerisi;
      const extractor = await pipeline(
        'feature-extraction',
        'Xenova/multilingual-e5-small',
        { dtype: 'q8' }
      );

      async function ara(sorgu: string) {
        const cikti = await extractor(`query: ${sorgu}`, {
          pooling: 'mean',
          normalize: true,
        });
        return vektorleSirala(
          katalog,
          gommeler,
          Array.from(cikti.data as Float32Array),
          ARAMA_ESIGI
        );
      }

      const musteri = await ara('sinirli müşteriyle nasıl konuşurum');
      expect(musteri.bulundu).toBe(true);
      expect(musteri.sonuclar.slice(0, 3).map((r) => r.egitim.egitim_id)).toContain('EGT-003');

      const kumas = await ara('kumaşları ayırt etmek');
      expect(kumas.bulundu).toBe(true);
      expect(kumas.sonuclar.slice(0, 3).map((r) => r.egitim.egitim_id)).toContain('EGT-005');

      const liderlik = await ara('ekibimi motive etmek');
      expect(liderlik.bulundu).toBe(true);
      expect(liderlik.sonuclar.slice(0, 3).map((r) => r.egitim.egitim_id)).toContain('EGT-019');

      const yok = await ara('stok sayımı');
      expect(yok.bulundu).toBe(false);
    },
    30000
  );
});
