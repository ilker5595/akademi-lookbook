import { DEMO_MODU, KARAR_WEBHOOK_URL, SEPET_WEBHOOK_URL } from './config.ts';

export type TalepDurumu =
  | 'Yönetici Onayı Bekliyor'
  | 'Yönetici Onaylı'
  | 'Yönetici Reddetti'
  | 'Sınıfa Atandı';

export interface EgitimTalebi {
  id: string;
  egitimKod: string;
  egitimAd: string;
  calisanAd: string;
  calisanEposta: string;
  sicilNo: string;
  departman: string;
  talepEden: 'Çalışan' | 'Yönetici';
  yoneticiAd: string;
  yoneticiEposta: string;
  not: string;
  yoneticiAciklamasi: string;
  kararTarihi: string | null;
  durum: TalepDurumu;
  sinifId: string | null;
  tarih: string;
}

export interface AkademiSinifi {
  id: string;
  sinifAd: string;
  egitimKod: string;
  egitimAd: string;
  tarih: string;
  lokasyon: string;
  egitmen: string;
  kontenjan: number;
  katilimciTalepIdleri: string[];
  olusturmaTarihi: string;
}

export interface PortalDurumu {
  talepler: EgitimTalebi[];
  siniflar: AkademiSinifi[];
}

/** SAP entegrasyonu gelene kadar departmandan toplu ekleme için örnek personel listesi */
export const DEMO_DEPARTMAN_PERSONELLERI: Record<
  string,
  Array<{ ad: string; sicil: string; eposta: string }>
> = {
  'İstinye Park Mağaza': [
    { ad: 'Ayşe Yılmaz', sicil: '10421', eposta: 'ayse.yilmaz@aydinli.com.tr' },
    { ad: 'Burak Şahin', sicil: '10435', eposta: 'burak.sahin@aydinli.com.tr' },
    { ad: 'Elif Aksoy', sicil: '10448', eposta: 'elif.aksoy@aydinli.com.tr' },
    { ad: 'Kemal Aydın', sicil: '10460', eposta: 'kemal.aydin@aydinli.com.tr' },
  ],
  'Zorlu Center Mağaza': [
    { ad: 'Emre Demir', sicil: '10892', eposta: 'emre.demir@aydinli.com.tr' },
    { ad: 'Deniz Arslan', sicil: '10904', eposta: 'deniz.arslan@aydinli.com.tr' },
    { ad: 'Seda Çelik', sicil: '10918', eposta: 'seda.celik@aydinli.com.tr' },
  ],
  'Merkez Kategori ve Satın Alma': [
    { ad: 'Merve Karalı', sicil: '20112', eposta: 'merve.karali@aydinli.com.tr' },
    { ad: 'Pınar Aşa', sicil: '20145', eposta: 'pinar.asa@aydinli.com.tr' },
    { ad: 'Yavuz Satılmış', sicil: '20188', eposta: 'yavuz.satilmis@aydinli.com.tr' },
  ],
};

const PORTAL_ANAHTAR = 'aydinli_akademi_portal_v2';
let bellek: PortalDurumu | null = null;

function varsayilanPortal(): PortalDurumu {
  return {
    talepler: [
      {
        id: 'TLP-1001',
        egitimKod: 'EGT-003',
        egitimAd: 'Zor Durumlarda Sakin Kalma ve İtiraz Yönetimi',
        calisanAd: 'Ayşe Yılmaz',
        calisanEposta: 'ayse.yilmaz@aydinli.com.tr',
        sicilNo: '10421',
        departman: 'İstinye Park Mağaza',
        talepEden: 'Çalışan',
        yoneticiAd: 'Mert Kaya',
        yoneticiEposta: 'mert.kaya@aydinli.com.tr',
        not: 'Hafta sonu yoğunluğunda itiraz yönetimi pratiği için katılmak istiyorum.',
        yoneticiAciklamasi: 'Uygundur, vardiya planına göre katılabilir.',
        kararTarihi: '2026-12-01T10:15:00.000Z',
        durum: 'Yönetici Onaylı',
        sinifId: null,
        tarih: '2026-12-01T09:30:00.000Z',
      },
      {
        id: 'TLP-1002',
        egitimKod: 'EGT-003',
        egitimAd: 'Zor Durumlarda Sakin Kalma ve İtiraz Yönetimi',
        calisanAd: 'Emre Demir',
        calisanEposta: 'emre.demir@aydinli.com.tr',
        sicilNo: '10892',
        departman: 'Zorlu Center Mağaza',
        talepEden: 'Yönetici',
        yoneticiAd: 'Selin Arslan',
        yoneticiEposta: 'selin.arslan@aydinli.com.tr',
        not: 'Ekip gelişim planı kapsamında talep edildi.',
        yoneticiAciklamasi: 'Yönetici tarafından doğrudan talep edildi.',
        kararTarihi: '2026-12-01T11:15:00.000Z',
        durum: 'Yönetici Onaylı',
        sinifId: null,
        tarih: '2026-12-01T11:15:00.000Z',
      },
      {
        id: 'TLP-1003',
        egitimKod: 'EGT-005',
        egitimAd: 'Kumaşları Ayırt Etme: Doğal ve Teknik Lifler',
        calisanAd: 'Zeynep Koç',
        calisanEposta: 'zeynep.koc@aydinli.com.tr',
        sicilNo: '11204',
        departman: 'Cevahir Mağaza',
        talepEden: 'Çalışan',
        yoneticiAd: 'Can Öz',
        yoneticiEposta: 'can.oz@aydinli.com.tr',
        not: 'Yeni sezon doğal lif ürünlerini daha iyi anlatmak istiyorum.',
        yoneticiAciklamasi: '',
        kararTarihi: null,
        durum: 'Yönetici Onayı Bekliyor',
        sinifId: null,
        tarih: '2026-12-02T08:45:00.000Z',
      },
    ],
    siniflar: [],
  };
}

export function portalYukle(): PortalDurumu {
  try {
    const ham = window.localStorage.getItem(PORTAL_ANAHTAR);
    if (!ham) return bellek ?? varsayilanPortal();
    const okunan = JSON.parse(ham) as Partial<PortalDurumu>;
    return {
      talepler: Array.isArray(okunan.talepler)
        ? okunan.talepler
        : varsayilanPortal().talepler,
      siniflar: Array.isArray(okunan.siniflar) ? okunan.siniflar : [],
    };
  } catch {
    return bellek ?? varsayilanPortal();
  }
}

export function portalKaydet(durum: PortalDurumu): void {
  bellek = durum;
  try {
    window.localStorage.setItem(PORTAL_ANAHTAR, JSON.stringify(durum));
  } catch {
    // localStorage kısıtlıysa bellekte tut
  }
}

export function onayLinkiUret(talep: EgitimTalebi | string): string {
  const taban = `${window.location.origin}${window.location.pathname}`;
  if (typeof talep === 'string') {
    return `${taban}#/onay/${encodeURIComponent(talep)}`;
  }
  const params = new URLSearchParams({
    kod: talep.egitimKod,
    egitim: talep.egitimAd,
    calisan: talep.calisanAd,
    ceposta: talep.calisanEposta,
    dept: talep.departman,
    yeposta: talep.yoneticiEposta,
    not: talep.not,
  });
  return `${taban}#/onay/${encodeURIComponent(talep.id)}?${params.toString()}`;
}

/**
 * Sistem üzerinden yöneticiye otomatik e-posta akışını (Power Automate / Activepieces) tetikler.
 * Outlook açmaz; webhook URL tanımlıysa doğrudan POST atar, değilse demo modunda önizleme üretir.
 */
export async function yoneticiOnayMailiTetikle(talep: EgitimTalebi): Promise<{
  gonderildi: boolean;
  mod: 'canli' | 'demo';
  onayLinki: string;
  paket: Record<string, unknown>;
}> {
  const onayLinki = onayLinkiUret(talep);
  const paket = {
    olay: 'yonetici_onay_maili',
    alici_eposta: talep.yoneticiEposta,
    yonetici_eposta: talep.yoneticiEposta,
    calisan_ad: talep.calisanAd,
    calisan_eposta: talep.calisanEposta,
    departman: talep.departman,
    egitim_kod: talep.egitimKod,
    egitim_ad: talep.egitimAd,
    not: talep.not,
    konu: `Eğitim Onay Talebi: ${talep.egitimAd} — ${talep.calisanAd}`,
    mesaj: `${talep.calisanAd} (${talep.departman}), "${talep.egitimAd}" eğitimini talep etmektedir.`,
    onay_linki: onayLinki,
    talep,
  };

  if (!DEMO_MODU && SEPET_WEBHOOK_URL) {
    try {
      const appsScriptMi = SEPET_WEBHOOK_URL.includes('script.google.com');
      const res = await fetch(SEPET_WEBHOOK_URL, {
        method: 'POST',
        mode: appsScriptMi ? 'no-cors' : 'cors',
        headers: {
          'Content-Type': appsScriptMi
            ? 'text/plain;charset=utf-8'
            : 'application/json',
        },
        body: JSON.stringify(paket),
      });
      return {
        gonderildi: appsScriptMi ? true : res.ok,
        mod: 'canli',
        onayLinki,
        paket,
      };
    } catch {
      return { gonderildi: false, mod: 'canli', onayLinki, paket };
    }
  }

  return { gonderildi: true, mod: 'demo', onayLinki, paket };
}

/**
 * Yönetici onay veya red verdiğinde çalışanın e-postasına otomatik bilgilendirme tetikler.
 */
export async function calisanSonucMailiTetikle(
  talep: EgitimTalebi,
  karar: 'onay' | 'red',
  aciklama: string
): Promise<{
  gonderildi: boolean;
  mod: 'canli' | 'demo';
  paket: Record<string, unknown>;
}> {
  const kararMetni = karar === 'onay' ? 'ONAYLANDI' : 'REDDEDİLDİ';
  const paket = {
    olay: 'calisan_karar_maili',
    tip: 'yonetici_karari',
    alici_eposta: talep.calisanEposta,
    calisan_eposta: talep.calisanEposta,
    calisan_ad: talep.calisanAd,
    egitim_ad: talep.egitimAd,
    konu: `Eğitim Talebiniz ${kararMetni}: ${talep.egitimAd}`,
    mesaj: `Merhaba ${talep.calisanAd}, "${talep.egitimAd}" eğitim talebiniz yöneticiniz (${talep.yoneticiAd || talep.yoneticiEposta}) tarafından ${kararMetni}.${aciklama ? ` Yönetici açıklaması: "${aciklama}"` : ''}`,
    karar: kararMetni,
    yonetici_aciklamasi: aciklama,
    talep_id: talep.id,
  };

  if (!DEMO_MODU && KARAR_WEBHOOK_URL) {
    try {
      const appsScriptMi = KARAR_WEBHOOK_URL.includes('script.google.com');
      const res = await fetch(KARAR_WEBHOOK_URL, {
        method: 'POST',
        mode: appsScriptMi ? 'no-cors' : 'cors',
        headers: {
          'Content-Type': appsScriptMi
            ? 'text/plain;charset=utf-8'
            : 'application/json',
        },
        body: JSON.stringify(paket),
      });
      return { gonderildi: appsScriptMi ? true : res.ok, mod: 'canli', paket };
    } catch {
      return { gonderildi: false, mod: 'canli', paket };
    }
  }

  return { gonderildi: true, mod: 'demo', paket };
}

export function csvIndir(dosyaAdi: string, basliklar: string[], satirlar: string[][]) {
  const kacis = (v: string) =>
    /[";,\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  const icerik =
    '\uFEFF' +
    [basliklar.map(kacis).join(';'), ...satirlar.map((s) => s.map(kacis).join(';'))].join(
      '\n'
    );
  const blob = new Blob([icerik], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = dosyaAdi;
  a.click();
  URL.revokeObjectURL(url);
}
