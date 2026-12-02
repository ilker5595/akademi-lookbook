export type TalepDurumu =
  | 'Yönetici Onayı Bekliyor'
  | 'Yönetici Onaylı'
  | 'Sınıfa Atandı';

export interface EgitimTalebi {
  id: string;
  egitimKod: string;
  egitimAd: string;
  calisanAd: string;
  sicilNo: string;
  departman: string;
  talepEden: 'Çalışan' | 'Yönetici';
  yoneticiAd: string;
  yoneticiEposta: string;
  not: string;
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

const PORTAL_ANAHTAR = 'aydinli_akademi_portal_v1';
let bellek: PortalDurumu | null = null;

function varsayilanPortal(): PortalDurumu {
  return {
    talepler: [
      {
        id: 'TLP-1001',
        egitimKod: 'EGT-003',
        egitimAd: 'Zor Durumlarda Sakin Kalma ve İtiraz Yönetimi',
        calisanAd: 'Ayşe Yılmaz',
        sicilNo: '10421',
        departman: 'İstinye Park Mağaza',
        talepEden: 'Çalışan',
        yoneticiAd: 'Mert Kaya',
        yoneticiEposta: 'mert.kaya@aydinli.com.tr',
        not: 'Hafta sonu yoğunluğunda itiraz yönetimi pratiği için katılmak istiyorum.',
        durum: 'Yönetici Onaylı',
        sinifId: null,
        tarih: '2026-12-01T09:30:00.000Z',
      },
      {
        id: 'TLP-1002',
        egitimKod: 'EGT-003',
        egitimAd: 'Zor Durumlarda Sakin Kalma ve İtiraz Yönetimi',
        calisanAd: 'Emre Demir',
        sicilNo: '10892',
        departman: 'Zorlu Center Mağaza',
        talepEden: 'Yönetici',
        yoneticiAd: 'Selin Arslan',
        yoneticiEposta: 'selin.arslan@aydinli.com.tr',
        not: 'Ekip gelişim planı kapsamında talep edildi.',
        durum: 'Yönetici Onaylı',
        sinifId: null,
        tarih: '2026-12-01T11:15:00.000Z',
      },
      {
        id: 'TLP-1003',
        egitimKod: 'EGT-005',
        egitimAd: 'Kumaşları Ayırt Etme: Doğal ve Teknik Lifler',
        calisanAd: 'Zeynep Koç',
        sicilNo: '11204',
        departman: 'Cevahir Mağaza',
        talepEden: 'Çalışan',
        yoneticiAd: 'Can Öz',
        yoneticiEposta: 'can.oz@aydinli.com.tr',
        not: 'Yeni sezon doğal lif ürünlerini daha iyi anlatmak istiyorum.',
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

export function yoneticiMailtoLinki(talep: EgitimTalebi): string {
  const konu = `Eğitim Talebi: ${talep.egitimAd} — ${talep.calisanAd}`;
  const govde = [
    `Merhaba ${talep.yoneticiAd || 'Sayın Yönetici'},`,
    '',
    `${talep.calisanAd} (${talep.departman}${talep.sicilNo ? `, Sicil: ${talep.sicilNo}` : ''}) aşağıdaki eğitimi talep etmektedir:`,
    '',
    `• Eğitim: ${talep.egitimAd} (${talep.egitimKod})`,
    talep.not ? `• Açıklama: ${talep.not}` : '',
    `• Talep No: ${talep.id}`,
    '',
    'Onaylamanız halinde talep Akademi sınıf planlamasına alınacaktır.',
    'İyi çalışmalar,',
    'Aydınlı Akademi',
  ]
    .filter((satir, i, arr) => !(satir === '' && arr[i - 1] === ''))
    .join('\n');

  return `mailto:${encodeURIComponent(talep.yoneticiEposta)}?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(govde)}`;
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
