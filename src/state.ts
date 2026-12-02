export const TALEP_ASAMALARI = [
  'Bekliyor',
  'Onaylandı',
  'Grup açıldı',
  'Davet geldi',
  'Tamamlandı',
] as const;

export type TalepAsamasi = (typeof TALEP_ASAMALARI)[number];

export interface TalepKaydi {
  id: string;
  egitim_idler: string[];
  kapsul_id: string | null;
  unvan_kodu: string;
  hedef_unvan: string;
  not: string;
  durum: TalepAsamasi;
  zaman: string;
  demoJson: Record<string, unknown>;
}

export type SinyalOlayi =
  | 'arama'
  | 'bulunamadi'
  | 'favori'
  | 'tanitim_izlendi'
  | 'kapsul_acildi';

export interface AnonimSinyal {
  olay: SinyalOlayi;
  zaman: string;
  unvan_kodu: string;
  deger: string;
}

export interface KullaniciDurumu {
  unvanKodu: string;
  hedefUnvan: string;
  mevcut: Record<string, number>;
  stilTestiTamam: boolean;
  sepet: string[];
  favoriler: string[];
  kiyasla: string[];
  tamamlananlar: string[];
  talepler: TalepKaydi[];
  sinyaller: AnonimSinyal[];
}

const DEPO_ANAHTARI = 'akademi_lookbook_durum_v2';
let bellekYedegi: KullaniciDurumu | null = null;

export function varsayilanDurum(): KullaniciDurumu {
  return {
    unvanKodu: 'SD-01',
    hedefUnvan: 'MMY-01',
    mevcut: {},
    stilTestiTamam: false,
    sepet: [],
    favoriler: [],
    kiyasla: [],
    tamamlananlar: [],
    talepler: [],
    sinyaller: [],
  };
}

export function durumYukle(): KullaniciDurumu {
  try {
    const ham = window.localStorage.getItem(DEPO_ANAHTARI);
    if (!ham) return bellekYedegi ?? varsayilanDurum();
    const okunan = JSON.parse(ham) as Partial<KullaniciDurumu>;
    return {
      ...varsayilanDurum(),
      ...okunan,
      mevcut: { ...(okunan.mevcut ?? {}) },
    };
  } catch {
    return bellekYedegi ?? varsayilanDurum();
  }
}

export function durumKaydet(durum: KullaniciDurumu): void {
  bellekYedegi = durum;
  try {
    window.localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(durum));
  } catch {
    // localStorage erişilemiyorsa bellekYedegi ile devam edilir
  }
}
