import * as XLSX from 'xlsx';
import { describe, expect, it } from 'vitest';
import { excelTamponundanOku } from './excelOku.ts';

describe('excelTamponundanOku (esnek RPA okuyucu)', () => {
  it('sütun başlıkları değişse ve yeni ekstra sütunlar eklense bile kırılmadan okur', () => {
    const wb = XLSX.utils.book_new();
    const satirlar = [
      {
        'Program İsmi': 'Müşteri İletişimi Atölyesi',
        'Alan': 'Müşteri Deneyimi',
        'Eğitim Süresi (Saat)': '2 Saat',
        'İçerik': 'Zor müşterilerle empati kurma.',
        'Öğrenme Hedefleri': 'Dinleme; İtiraz karşılama',
        'Bütçe Kodu': 'B-2027-01',
        'Sertifika': 'Var',
      },
    ];
    const ws = XLSX.utils.json_to_sheet(satirlar);
    XLSX.utils.book_append_sheet(wb, ws, 'Katalog');
    const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;

    const sonuc = excelTamponundanOku(buf, 'bozuk_baslikli.xlsx');
    expect(sonuc.egitimler).toHaveLength(1);
    const e = sonuc.egitimler[0];
    expect(e.kod).toBe('EGT-001');
    expect(e.ad).toBe('Müşteri İletişimi Atölyesi');
    expect(e.kategori).toBe('Müşteri Deneyimi');
    expect(e.sure).toBe('2 Saat');
    expect(e.kazanimlar).toEqual(['Dinleme', 'İtiraz karşılama']);
    expect(e.ekstraAlanlar).toEqual({
      'Bütçe Kodu': 'B-2027-01',
      Sertifika: 'Var',
    });
  });
});
