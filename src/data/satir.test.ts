import { describe, expect, it } from 'vitest';
import { kayitSatirlari } from './satir.ts';

describe('kayitSatirlari', () => {
  it('kayitlar dizisindeki her üst düzey nesnenin 1-tabanlı satır numarasını döndürür', () => {
    const json = `{
  "_ornek": true,
  "kayitlar": [
    {"kod": "MUS-01", "ad": "İlk {süslü}"},
    {"kod": "MUS-02", "ad": "Kaçış \\"{\\" testi"},
    {
      "kod": "MUS-03"
    }
  ]
}`;
    expect(kayitSatirlari(json)).toEqual([4, 5, 6]);
  });

  it('boş kayitlar dizisi için boş dizi döndürür', () => {
    const json = '{\n  "_ornek": true,\n  "kayitlar": []\n}';
    expect(kayitSatirlari(json)).toEqual([]);
  });
});
