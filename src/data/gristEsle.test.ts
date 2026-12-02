import { describe, expect, it } from 'vitest';
import { envDosyasiAyristir, gristKaydiniEsle } from './gristEsle.ts';

describe('gristEsle', () => {
  it('Grist alanlarını şema tiplerine dönüştürür ve yardımcı sütunları atlar', () => {
    const kayit = gristKaydiniEsle('egitimler', {
      egitim_id: 'EGT-001',
      ad: 'Test Eğitim',
      kazanimlar: 'Kazanım 1; Kazanım 2',
      sure_saat: '1,5',
      tanitim_linki: null,
      gristHelper_Display: 'ignore',
    });

    expect(kayit).toEqual({
      egitim_id: 'EGT-001',
      ad: 'Test Eğitim',
      kazanimlar: ['Kazanım 1', 'Kazanım 2'],
      sure_saat: 1.5,
      tanitim_linki: '',
    });
  });

  it('.env satırlarını yorumları atlayarak ayrıştırır', () => {
    const env = envDosyasiAyristir(`
      # Yorum satırı
      GRIST_URL=https://docs.getgrist.com
      GRIST_DOC_ID="doc123"
      GRIST_API_KEY='gizli'
    `);
    expect(env).toEqual({
      GRIST_URL: 'https://docs.getgrist.com',
      GRIST_DOC_ID: 'doc123',
      GRIST_API_KEY: 'gizli',
    });
  });
});
