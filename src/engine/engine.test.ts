import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dogrula, indeksleKatalog } from '../data/validate.ts';
import type { Katalog } from '../types.ts';
import {
  aciklariHesapla,
  derinLinkAyristir,
  egitimDegerlendir,
  kapsulPuani,
  kiyaslaAyristir,
  nedenCumlesi,
  vitrinKapsulleri,
} from './index.ts';

function miniKatalogKur(): Katalog {
  return indeksleKatalog({
    ornek: true,
    yetkinlikler: [
      { kod: 'MUS-01', ad: 'Müşteri İletişimi', aile: 'Müşteri', tanim: 't', seviye_1: 's1', seviye_2: 's2', seviye_3: 's3', esco_uri: '', surum: 1, durum: 'aktif' },
      { kod: 'URN-01', ad: 'Ürün Bilgisi', aile: 'Ürün', tanim: 't', seviye_1: 's1', seviye_2: 's2', seviye_3: 's3', esco_uri: '', surum: 1, durum: 'aktif' },
      { kod: 'LDR-01', ad: 'Ekip Koçluğu', aile: 'Liderlik', tanim: 't', seviye_1: 's1', seviye_2: 's2', seviye_3: 's3', esco_uri: '', surum: 1, durum: 'aktif' },
    ],
    unvanlar: [
      { unvan_kodu: 'ROL-A', ad: 'Rol A', tip: 'saha', basamak: 1, sonraki_unvan: 'ROL-B' },
      { unvan_kodu: 'ROL-B', ad: 'Rol B', tip: 'saha', basamak: 2, sonraki_unvan: '' },
    ],
    rol_profilleri: [
      { unvan_kodu: 'ROL-A', yetkinlik_kodu: 'MUS-01', hedef_seviye: 2, kritiklik: 'zorunlu' },
      { unvan_kodu: 'ROL-A', yetkinlik_kodu: 'URN-01', hedef_seviye: 2, kritiklik: 'onerilen' },
      { unvan_kodu: 'ROL-B', yetkinlik_kodu: 'LDR-01', hedef_seviye: 2, kritiklik: 'zorunlu' },
    ],
    egitimler: [
      { egitim_id: 'EGT-001', ad: 'Temel İletişim', ozet: 'o', kazanimlar: ['k'], tur: 'mikro', sure_saat: 1, format: 'Video', kaynak: 'ic', saglayici: 'Akademi', hedef_kitle: 'Saha', tanitim_linki: '', enocta_id: 'E1', sezon: '2027 İlkbahar', durum: 'yayinda' },
      { egitim_id: 'EGT-002', ad: 'İleri İletişim', ozet: 'o', kazanimlar: ['k'], tur: 'sinif', sure_saat: 4, format: 'Sınıf', kaynak: 'ic', saglayici: 'Akademi', hedef_kitle: 'Saha', tanitim_linki: '', enocta_id: 'E2', sezon: '2027 İlkbahar', durum: 'yayinda' },
      { egitim_id: 'EGT-003', ad: 'Ürün Detayı', ozet: 'o', kazanimlar: ['k'], tur: 'online', sure_saat: 1, format: 'Online', kaynak: 'ic', saglayici: 'Akademi', hedef_kitle: 'Saha', tanitim_linki: '', enocta_id: 'E3', sezon: '2027 İlkbahar', durum: 'yayinda' },
      { egitim_id: 'EGT-004', ad: 'Koçluk Temeli', ozet: 'o', kazanimlar: ['k'], tur: 'sinif', sure_saat: 3, format: 'Sınıf', kaynak: 'ic', saglayici: 'Akademi', hedef_kitle: 'Lider', tanitim_linki: '', enocta_id: 'E4', sezon: '2027 İlkbahar', durum: 'yayinda' },
      { egitim_id: 'EGT-005', ad: 'Taslak Eğitim', ozet: 'o', kazanimlar: ['k'], tur: 'online', sure_saat: 1, format: 'Online', kaynak: 'ic', saglayici: 'Akademi', hedef_kitle: 'Saha', tanitim_linki: '', enocta_id: 'E5', sezon: '2027 İlkbahar', durum: 'taslak' },
    ],
    egitim_yetkinlik: [
      { egitim_id: 'EGT-001', yetkinlik_kodu: 'MUS-01', kazandirdigi_seviye: 1, agirlik: 'birincil', on_kosul_egitim: '' },
      { egitim_id: 'EGT-002', yetkinlik_kodu: 'MUS-01', kazandirdigi_seviye: 3, agirlik: 'birincil', on_kosul_egitim: 'EGT-001' },
      { egitim_id: 'EGT-002', yetkinlik_kodu: 'URN-01', kazandirdigi_seviye: 2, agirlik: 'ikincil', on_kosul_egitim: '' },
      { egitim_id: 'EGT-003', yetkinlik_kodu: 'URN-01', kazandirdigi_seviye: 2, agirlik: 'birincil', on_kosul_egitim: '' },
      { egitim_id: 'EGT-004', yetkinlik_kodu: 'LDR-01', kazandirdigi_seviye: 2, agirlik: 'birincil', on_kosul_egitim: '' },
      { egitim_id: 'EGT-005', yetkinlik_kodu: 'MUS-01', kazandirdigi_seviye: 2, agirlik: 'birincil', on_kosul_egitim: '' },
    ],
    kapsuller: [
      { kapsul_id: 'KPS-01', ad: 'Hızlı 1 (sıfır)', tip: 'hizli_kazanim', hedef_unvan: 'ROL-A', aciklama: 'a' },
      { kapsul_id: 'KPS-02', ad: 'Hızlı 2 (dolu)', tip: 'hizli_kazanim', hedef_unvan: 'ROL-A', aciklama: 'a' },
      { kapsul_id: 'KPS-03', ad: 'Kariyer B', tip: 'kariyer_sicramasi', hedef_unvan: 'ROL-B', aciklama: 'a' },
    ],
    kapsul_adimlari: [
      { kapsul_id: 'KPS-01', sira: 1, egitim_id: 'EGT-005' },
      { kapsul_id: 'KPS-02', sira: 1, egitim_id: 'EGT-003' },
      { kapsul_id: 'KPS-03', sira: 1, egitim_id: 'EGT-004' },
    ],
    oturumlar: [],
  });
}

describe('öneri motoru birim testleri', () => {
  it('açık hesabı: mevcut yoksa 0 alır, mevcut hedeften büyükse açık 0 olur', () => {
    const k = miniKatalogKur();
    const aciklar = aciklariHesapla(k, 'ROL-A', { 'URN-01': 3 });
    const mus = aciklar.find((a) => a.yetkinlik_kodu === 'MUS-01');
    const urn = aciklar.find((a) => a.yetkinlik_kodu === 'URN-01');

    expect(mus?.mevcut).toBe(0);
    expect(mus?.acik).toBe(2);
    expect(mus?.agirlik).toBe(2); // zorunlu

    expect(urn?.acik).toBe(0);
    expect(urn?.agirlik).toBe(1); // onerilen
  });

  it('ağırlıklar: zorunlu (2), önerilen (1) ve ikincil (0.5) çarpanlarını uygular', () => {
    const k = miniKatalogKur();
    const mevcut = { 'MUS-01': 0, 'URN-01': 0 };
    const aciklar = aciklariHesapla(k, 'ROL-A', mevcut);
    // EGT-002: MUS-01 (acik 2 * agirlik 2 * birincil 1 = 4) + URN-01 (acik 2 * agirlik 1 * ikincil 0.5 = 1) => 5
    const res = egitimDegerlendir(k, 'EGT-002', aciklar, mevcut, ['EGT-001']);
    expect(res.durum).toBe('uygun');
    expect(res.puan).toBe(5);
  });

  it('eleme: tamamlanan, seviye <= mevcut ve taslak/arşiv eğitimler elenir', () => {
    const k = miniKatalogKur();
    const aciklar = aciklariHesapla(k, 'ROL-A', { 'MUS-01': 1, 'URN-01': 0 });

    expect(egitimDegerlendir(k, 'EGT-005', aciklar, { 'MUS-01': 1 }, []).durum).toBe('elendi');
    expect(egitimDegerlendir(k, 'EGT-001', aciklar, { 'MUS-01': 1 }, []).durum).toBe('elendi');
    expect(egitimDegerlendir(k, 'EGT-003', aciklar, { 'URN-01': 0 }, ['EGT-003']).durum).toBe('elendi');
  });

  it('ön koşul kilidi: eksikse kilitli + mesaj döner, tamamlanınca uygun olur', () => {
    const k = miniKatalogKur();
    const mevcut = { 'MUS-01': 0, 'URN-01': 0 };
    const aciklar = aciklariHesapla(k, 'ROL-A', mevcut);

    const kilitli = egitimDegerlendir(k, 'EGT-002', aciklar, mevcut, []);
    expect(kilitli.durum).toBe('kilitli');
    expect(kilitli.kilit?.onKosul).toBe('EGT-001');
    expect(kilitli.kilit?.mesaj).toBe('Önce şunu al: Temel İletişim');
    expect(kilitli.puan).toBeGreaterThan(0);

    const acik = egitimDegerlendir(k, 'EGT-002', aciklar, mevcut, ['EGT-001']);
    expect(acik.durum).toBe('uygun');
  });

  it('kariyer kapsülü hedef unvan rol profiliyle hesaplanır ve puanı 0 kapsül atlanır', () => {
    const k = miniKatalogKur();
    const vitrin = vitrinKapsulleri(k, {
      unvanKodu: 'ROL-A',
      mevcut: { 'MUS-01': 0, 'URN-01': 0, 'LDR-01': 0 },
      tamamlananlar: [],
    });

    // KPS-01 yalnızca taslak EGT-005 içerdiği için puanı 0 -> yerine KPS-02 seçilmeli
    const hizli = vitrin.find((v) => v.kapsul.tip === 'hizli_kazanim');
    expect(hizli?.kapsul.kapsul_id).toBe('KPS-02');

    // KPS-03 hedef unvan ROL-B profilindeki LDR-01 üzerinden puan almalı
    const kariyer = vitrin.find((v) => v.kapsul.tip === 'kariyer_sicramasi');
    expect(kariyer?.kapsul.kapsul_id).toBe('KPS-03');
    expect(kariyer?.puan).toBe(4);
    expect(kariyer?.neden).toContain('Hedef rolün Ekip Koçluğu');

    const kps01 = kapsulPuani(k, 'KPS-01', { unvanKodu: 'ROL-A', mevcut: {}, tamamlananlar: [] });
    expect(kps01?.puan).toBe(0);
  });

  it('neden cümlesi metni beklenen biçimde üretilir', () => {
    const cumle1 = nedenCumlesi({
      yetkinlik_kodu: 'MUS-01',
      yetkinlikAd: 'Müşteri İhtiyacını Anlama',
      hedef: 2,
      mevcut: 1,
      kazandirdigi: 2,
      katki: 2,
    });
    expect(cumle1).toBe(
      'Rolün Müşteri İhtiyacını Anlama için seviye 2 bekliyor, sen 1 seviyesindesin. Bu eğitim seni 2 seviyesine taşır.'
    );

    const cumle0 = nedenCumlesi(
      {
        yetkinlik_kodu: 'LDR-01',
        yetkinlikAd: 'Vardiya Koçluğu',
        hedef: 2,
        mevcut: 0,
        kazandirdigi: 2,
        katki: 4,
      },
      { kariyer: true }
    );
    expect(cumle0).toBe(
      'Hedef rolün Vardiya Koçluğu için seviye 2 bekliyor, sen henüz başlangıçtasın. Bu eğitim seni 2 seviyesine taşır.'
    );
  });

  it('derin link ayrıştırma: geçersiz, tekrarlı ve bilinmeyen kodları eler', () => {
    const k = miniKatalogKur();
    const oneri = derinLinkAyristir(
      '#/vitrin?oneri=EGT-001,egt-001,EGT-999,EGT-005,BOZUK,EGT-003',
      k
    );
    expect(oneri).toEqual(['EGT-001', 'EGT-003']);

    const kiyasla = kiyaslaAyristir('#/kiyasla?e=EGT-001,EGT-002,EGT-003,EGT-004', k);
    expect(kiyasla).toEqual(['EGT-001', 'EGT-002', 'EGT-003']);
  });
});

describe('örnek veri ile SD-01 -> MMY-01 kabul senaryosu', () => {
  it('tüm mevcut seviyeler 1 iken vitrin 3 farklı tipte kapsül ve neden cümlesi döndürür', () => {
    const sampleDir = resolve('data/sample');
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
      dosyalar[f] = readFileSync(join(sampleDir, f), 'utf8');
    }
    const { hatalar, katalog } = dogrula(dosyalar);
    expect(hatalar).toEqual([]);
    expect(katalog).not.toBeNull();

    const vitrin = vitrinKapsulleri(katalog!, {
      unvanKodu: 'SD-01',
      hedefUnvan: 'MMY-01',
      mevcut: {
        'MUS-01': 1,
        'MUS-02': 1,
        'URN-01': 1,
        'URN-02': 1,
        'OPR-01': 1,
        'MUS-03': 1,
      },
      tamamlananlar: [],
    });

    expect(vitrin).toHaveLength(3);
    expect(new Set(vitrin.map((v) => v.kapsul.tip))).toEqual(
      new Set(['hizli_kazanim', 'derin_uzmanlik', 'kariyer_sicramasi'])
    );
    for (const k of vitrin) {
      expect(k.puan).toBeGreaterThan(0);
      expect(k.neden.length).toBeGreaterThan(20);
      expect(k.adimlar.every((a) => a.neden.length > 10)).toBe(true);
    }
  });
});
