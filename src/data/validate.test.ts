import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bulguBicimle, dogrula } from './validate.ts';

const SAMPLE_DIR = resolve('data/sample');
const DOSYALAR = [
  'yetkinlikler.json',
  'unvanlar.json',
  'rol_profilleri.json',
  'egitimler.json',
  'egitim_yetkinlik.json',
  'kapsuller.json',
  'kapsul_adimlari.json',
  'oturumlar.json',
];

function ornekDosyalariOku(): Record<string, string> {
  const sonuc: Record<string, string> = {};
  for (const d of DOSYALAR) {
    sonuc[d] = readFileSync(join(SAMPLE_DIR, d), 'utf8');
  }
  return sonuc;
}

describe('dogrula', () => {
  it('örnek veri setini 0 hatayla doğrular', () => {
    const res = dogrula(ornekDosyalariOku());
    expect(res.hatalar).toEqual([]);
    expect(res.katalog).not.toBeNull();
    expect(res.katalog?.ornek).toBe(true);
    expect(res.katalog?.yetkinlikler).toHaveLength(12);
    expect(res.katalog?.egitimler).toHaveLength(24);
    expect(res.katalog?.kapsuller).toHaveLength(9);
  });

  it('egitim_yetkinlik dosyasında kazandirdigi_seviye: 4 olduğunda Türkçe ve doğru satır numaralı hata verir', () => {
    const dosyalar = ornekDosyalariOku();
    const satirlar = dosyalar['egitim_yetkinlik.json'].split('\n');
    const kapanisIndex = satirlar.findIndex((s) => s.trim() === ']');
    satirlar[kapanisIndex - 1] = satirlar[kapanisIndex - 1] + ',';
    satirlar.splice(
      kapanisIndex,
      0,
      '    {"egitim_id":"EGT-024","yetkinlik_kodu":"MUS-01","kazandirdigi_seviye":4,"agirlik":"ikincil","on_kosul_egitim":""}'
    );
    dosyalar['egitim_yetkinlik.json'] = satirlar.join('\n');

    const res = dogrula(dosyalar);
    expect(res.katalog).toBeNull();
    const bulgu = res.hatalar.find((h) =>
      h.mesaj.includes('Seviye 1–3 arası olmalı, gelen: 4')
    );
    expect(bulgu).toBeDefined();
    expect(bulgu?.dosya).toBe('egitim_yetkinlik.json');
    expect(bulgu?.satir).toBe(kapanisIndex + 1); // 1-tabanlı satır numarası
    expect(bulguBicimle('HATA', bulgu!)).toContain(`satır ${kapanisIndex + 1}`);
  });

  it('olmayan yetkinlik kodu için yabancı anahtar hatası verir', () => {
    const dosyalar = ornekDosyalariOku();
    dosyalar['rol_profilleri.json'] = dosyalar['rol_profilleri.json'].replace(
      '"yetkinlik_kodu":"MUS-01"',
      '"yetkinlik_kodu":"YOK-99"'
    );

    const res = dogrula(dosyalar);
    expect(res.hatalar.some((h) => h.mesaj.includes('YOK-99'))).toBe(true);
  });

  it('birincil yetkinliği olmayan yayındaki eğitim için hata verir', () => {
    const dosyalar = ornekDosyalariOku();
    dosyalar['egitim_yetkinlik.json'] = dosyalar['egitim_yetkinlik.json'].replace(
      '{"egitim_id":"EGT-001","yetkinlik_kodu":"MUS-01","kazandirdigi_seviye":1,"agirlik":"birincil","on_kosul_egitim":""}',
      '{"egitim_id":"EGT-001","yetkinlik_kodu":"MUS-01","kazandirdigi_seviye":1,"agirlik":"ikincil","on_kosul_egitim":""}'
    );

    const res = dogrula(dosyalar);
    expect(
      res.hatalar.some(
        (h) =>
          h.dosya === 'egitimler.json' &&
          h.kimlik === 'EGT-001' &&
          h.mesaj.includes('birincil yetkinliği')
      )
    ).toBe(true);
  });

  it('9 yetkinlikli rol profili için hata değil uyarı üretir', () => {
    const dosyalar = ornekDosyalariOku();
    const parsed = JSON.parse(dosyalar['rol_profilleri.json']) as {
      _ornek: boolean;
      kayitlar: Array<Record<string, unknown>>;
    };
    // SD-01'de 6 yetkinlik var; 3 tane daha ekleyip 9 yapalım
    parsed.kayitlar.push(
      { unvan_kodu: 'SD-01', yetkinlik_kodu: 'OPR-02', hedef_seviye: 1, kritiklik: 'onerilen' },
      { unvan_kodu: 'SD-01', yetkinlik_kodu: 'OPR-03', hedef_seviye: 1, kritiklik: 'onerilen' },
      { unvan_kodu: 'SD-01', yetkinlik_kodu: 'LDR-01', hedef_seviye: 1, kritiklik: 'onerilen' }
    );
    dosyalar['rol_profilleri.json'] = JSON.stringify(parsed, null, 2);

    const res = dogrula(dosyalar);
    expect(res.hatalar).toEqual([]);
    expect(
      res.uyarilar.some(
        (u) => u.kimlik === 'SD-01' && u.mesaj.includes('5–8 yetkinlik')
      )
    ).toBe(true);
  });
});
