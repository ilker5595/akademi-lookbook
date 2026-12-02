import { describe, expect, it } from 'vitest';
import { csvAyristir, csvSatiriniDonustur } from './csv.ts';

describe('csv toplu içe aktarım', () => {
  it('tırnaklı virgül ve noktalı virgüllü kazanımları doğru ayrıştırır', () => {
    const csv = `egitim_id,ad,ozet,kazanimlar,sure_saat
EGT-001,"Kumaş, Kalıp ve Bakım","Doğal lifleri tanıma","Etiket okuma; Bakım önerisi","1,5"`;
    const satirlar = csvAyristir(csv);
    expect(satirlar).toHaveLength(1);
    const kayit = csvSatiriniDonustur('egitimler', satirlar[0]);
    expect(kayit.ad).toBe('Kumaş, Kalıp ve Bakım');
    expect(kayit.kazanimlar).toEqual(['Etiket okuma', 'Bakım önerisi']);
    expect(kayit.sure_saat).toBe(1.5);
  });
});
