/**
 * Yönetici ve Akademi DEMO görünümleri için tamamen uydurma örnek veriler.
 * Gerçek kişisel veri (sicil, e-posta, performans notu) içermez.
 */

export interface DemoEkipUyesi {
  takmaAd: string;
  unvanKodu: string;
  seviyeler: Record<string, number>;
}

export interface DemoBekleyenOnay {
  id: string;
  takmaAd: string;
  unvanKodu: string;
  egitimId: string;
  tarih: string;
  not: string;
  durum: 'bekliyor' | 'onaylandi' | 'reddedildi';
}

export const DEMO_EKIP: DemoEkipUyesi[] = [
  { takmaAd: 'Danışman 1 (A.K.)', unvanKodu: 'SD-01', seviyeler: { 'MUS-01': 2, 'MUS-02': 1, 'URN-01': 2, 'URN-02': 1, 'OPR-01': 2, 'MUS-03': 1 } },
  { takmaAd: 'Danışman 2 (E.T.)', unvanKodu: 'SD-01', seviyeler: { 'MUS-01': 1, 'MUS-02': 1, 'URN-01': 1, 'URN-02': 1, 'OPR-01': 1, 'MUS-03': 0 } },
  { takmaAd: 'Danışman 3 (M.S.)', unvanKodu: 'SD-01', seviyeler: { 'MUS-01': 2, 'MUS-02': 2, 'URN-01': 1, 'URN-02': 2, 'OPR-01': 1, 'MUS-03': 1 } },
  { takmaAd: 'Danışman 4 (Z.Y.)', unvanKodu: 'SD-01', seviyeler: { 'MUS-01': 1, 'MUS-02': 0, 'URN-01': 2, 'URN-02': 1, 'OPR-01': 2, 'MUS-03': 1 } },
  { takmaAd: 'Danışman 5 (B.D.)', unvanKodu: 'SD-01', seviyeler: { 'MUS-01': 2, 'MUS-02': 1, 'URN-01': 1, 'URN-02': 1, 'OPR-01': 1, 'MUS-03': 1 } },
  { takmaAd: 'Görsel Uzman (D.A.)', unvanKodu: 'GD-01', seviyeler: { 'URN-01': 2, 'URN-02': 2, 'URN-03': 2, 'MUS-01': 1, 'OPR-03': 0 } },
  { takmaAd: 'Görsel Uzman (S.Ç.)', unvanKodu: 'GD-01', seviyeler: { 'URN-01': 1, 'URN-02': 2, 'URN-03': 1, 'MUS-01': 1, 'OPR-03': 1 } },
  { takmaAd: 'Müdür Yrd. (C.B.)', unvanKodu: 'MMY-01', seviyeler: { 'MUS-01': 3, 'MUS-02': 2, 'OPR-02': 2, 'OPR-03': 1, 'LDR-01': 1, 'URN-01': 2 } },
];

export const DEMO_BEKLEYEN_ONAYLAR: DemoBekleyenOnay[] = [
  {
    id: 'ONY-01',
    takmaAd: 'Danışman 2 (E.T.)',
    unvanKodu: 'SD-01',
    egitimId: 'EGT-003',
    tarih: '2026-12-01',
    not: 'Yoğun hafta sonu vardiyasında itiraz yönetimi pratiği için katılmak istiyorum.',
    durum: 'bekliyor',
  },
  {
    id: 'ONY-02',
    takmaAd: 'Danışman 4 (Z.Y.)',
    unvanKodu: 'SD-01',
    egitimId: 'EGT-005',
    tarih: '2026-12-01',
    not: 'Yeni sezon doğal lif ürünlerinde soruları daha hızlı yanıtlamak istiyorum.',
    durum: 'bekliyor',
  },
  {
    id: 'ONY-03',
    takmaAd: 'Müdür Yrd. (C.B.)',
    unvanKodu: 'MMY-01',
    egitimId: 'EGT-018',
    tarih: '2026-12-02',
    not: 'Sabah brieflerini kısaltmak için mikro modülü almak istiyorum.',
    durum: 'bekliyor',
  },
];

export const DEMO_BOLGELER = ['Marmara', 'İç Anadolu', 'Ege', 'Akdeniz'] as const;

/** Yetkinlik × Bölge toplam ihtiyaç skoru (açık + talep + bulunamayan arama bileşimi) */
export const DEMO_BOLGE_ISI: Record<string, Record<string, number>> = {
  'MUS-02': { Marmara: 28, 'İç Anadolu': 14, Ege: 19, Akdeniz: 11 },
  'URN-01': { Marmara: 22, 'İç Anadolu': 18, Ege: 9, Akdeniz: 15 },
  'OPR-01': { Marmara: 12, 'İç Anadolu': 7, Ege: 16, Akdeniz: 6 },
  'OPR-03': { Marmara: 17, 'İç Anadolu': 12, Ege: 8, Akdeniz: 13 },
  'LDR-01': { Marmara: 21, 'İç Anadolu': 9, Ege: 12, Akdeniz: 7 },
  'URN-03': { Marmara: 8, 'İç Anadolu': 11, Ege: 14, Akdeniz: 5 },
};

export interface DemoGrupUyarisi {
  egitimId: string;
  bolge: string;
  talepSayisi: number;
  esik: number;
}

export const DEMO_GRUP_UYARILARI: DemoGrupUyarisi[] = [
  { egitimId: 'EGT-003', bolge: 'Marmara', talepSayisi: 14, esik: 10 },
  { egitimId: 'EGT-005', bolge: 'İç Anadolu', talepSayisi: 11, esik: 10 },
  { egitimId: 'EGT-018', bolge: 'Ege', talepSayisi: 12, esik: 10 },
];

export const DEMO_BULUNAMAYAN_ARAMALAR: Array<{ terim: string; sayi: number }> = [
  { terim: 'stok sayımı', sayi: 13 },
  { terim: 'kayıp önleme ve alarm', sayi: 9 },
  { terim: 'depo raf düzeni', sayi: 7 },
  { terim: 'excel pivot tablo', sayi: 5 },
];
