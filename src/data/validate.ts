import type { z } from 'zod';
import type { Bulgu, Katalog } from '../types.ts';
import { kayitSatirlari } from './satir.ts';
import {
  egitimSemasi,
  egitimYetkinlikSemasi,
  kapsulAdimiSemasi,
  kapsulSemasi,
  oturumSemasi,
  rolProfiliSemasi,
  unvanSemasi,
  yetkinlikSemasi,
} from './schema.ts';

const DOSYA_SEMALARI: Array<{
  dosya: string;
  anahtar: keyof Pick<
    Katalog,
    | 'yetkinlikler'
    | 'unvanlar'
    | 'rol_profilleri'
    | 'egitimler'
    | 'egitim_yetkinlik'
    | 'kapsuller'
    | 'kapsul_adimlari'
    | 'oturumlar'
  >;
  sema: z.ZodTypeAny;
  kimlikAlani: (r: Record<string, unknown>) => string | undefined;
}> = [
  {
    dosya: 'yetkinlikler.json',
    anahtar: 'yetkinlikler',
    sema: yetkinlikSemasi,
    kimlikAlani: (r) => (typeof r.kod === 'string' ? r.kod : undefined),
  },
  {
    dosya: 'unvanlar.json',
    anahtar: 'unvanlar',
    sema: unvanSemasi,
    kimlikAlani: (r) =>
      typeof r.unvan_kodu === 'string' ? r.unvan_kodu : undefined,
  },
  {
    dosya: 'rol_profilleri.json',
    anahtar: 'rol_profilleri',
    sema: rolProfiliSemasi,
    kimlikAlani: (r) =>
      typeof r.unvan_kodu === 'string' && typeof r.yetkinlik_kodu === 'string'
        ? `${r.unvan_kodu}/${r.yetkinlik_kodu}`
        : undefined,
  },
  {
    dosya: 'egitimler.json',
    anahtar: 'egitimler',
    sema: egitimSemasi,
    kimlikAlani: (r) =>
      typeof r.egitim_id === 'string' ? r.egitim_id : undefined,
  },
  {
    dosya: 'egitim_yetkinlik.json',
    anahtar: 'egitim_yetkinlik',
    sema: egitimYetkinlikSemasi,
    kimlikAlani: (r) =>
      typeof r.egitim_id === 'string' && typeof r.yetkinlik_kodu === 'string'
        ? `${r.egitim_id}/${r.yetkinlik_kodu}`
        : undefined,
  },
  {
    dosya: 'kapsuller.json',
    anahtar: 'kapsuller',
    sema: kapsulSemasi,
    kimlikAlani: (r) =>
      typeof r.kapsul_id === 'string' ? r.kapsul_id : undefined,
  },
  {
    dosya: 'kapsul_adimlari.json',
    anahtar: 'kapsul_adimlari',
    sema: kapsulAdimiSemasi,
    kimlikAlani: (r) =>
      typeof r.kapsul_id === 'string' && typeof r.egitim_id === 'string'
        ? `${r.kapsul_id}/${r.egitim_id}`
        : undefined,
  },
  {
    dosya: 'oturumlar.json',
    anahtar: 'oturumlar',
    sema: oturumSemasi,
    kimlikAlani: (r) =>
      typeof r.oturum_id === 'string' ? r.oturum_id : undefined,
  },
];

export function bulguBicimle(tip: 'HATA' | 'UYARI', b: Bulgu): string {
  const kimlik = b.kimlik ? ` (${b.kimlik})` : '';
  return `${tip} ${b.dosya} satır ${b.satir}${kimlik}: ${b.mesaj}`;
}

export function indeksleKatalog(ham: {
  ornek: boolean;
  olusturma?: string;
  yetkinlikler: Katalog['yetkinlikler'];
  unvanlar: Katalog['unvanlar'];
  rol_profilleri: Katalog['rol_profilleri'];
  egitimler: Katalog['egitimler'];
  egitim_yetkinlik: Katalog['egitim_yetkinlik'];
  kapsuller: Katalog['kapsuller'];
  kapsul_adimlari: Katalog['kapsul_adimlari'];
  oturumlar: Katalog['oturumlar'];
}): Katalog {
  const yetkinlikByKod = new Map(ham.yetkinlikler.map((y) => [y.kod, y]));
  const unvanByKod = new Map(ham.unvanlar.map((u) => [u.unvan_kodu, u]));
  const egitimById = new Map(ham.egitimler.map((e) => [e.egitim_id, e]));

  const eslesmeByEgitim = new Map<string, Katalog['egitim_yetkinlik']>();
  for (const ey of ham.egitim_yetkinlik) {
    const list = eslesmeByEgitim.get(ey.egitim_id) ?? [];
    list.push(ey);
    eslesmeByEgitim.set(ey.egitim_id, list);
  }

  const adimlarByKapsul = new Map<string, Katalog['kapsul_adimlari']>();
  for (const adim of ham.kapsul_adimlari) {
    const list = adimlarByKapsul.get(adim.kapsul_id) ?? [];
    list.push(adim);
    adimlarByKapsul.set(adim.kapsul_id, list);
  }
  for (const list of adimlarByKapsul.values()) {
    list.sort((a, b) => a.sira - b.sira);
  }

  const oturumByEgitim = new Map<string, Katalog['oturumlar']>();
  for (const o of ham.oturumlar) {
    const list = oturumByEgitim.get(o.egitim_id) ?? [];
    list.push(o);
    oturumByEgitim.set(o.egitim_id, list);
  }

  return {
    ...ham,
    yetkinlikByKod,
    unvanByKod,
    egitimById,
    eslesmeByEgitim,
    adimlarByKapsul,
    oturumByEgitim,
  };
}

export function dogrula(dosyalar: Record<string, string>): {
  hatalar: Bulgu[];
  uyarilar: Bulgu[];
  katalog: Katalog | null;
} {
  const hatalar: Bulgu[] = [];
  const uyarilar: Bulgu[] = [];
  const tablolar: Record<string, unknown[]> = {};
  const satirHaritasi: Record<string, number[]> = {};
  let ornekBayrak = false;

  for (const tanim of DOSYA_SEMALARI) {
    const icerik = dosyalar[tanim.dosya];
    if (typeof icerik !== 'string') {
      hatalar.push({
        dosya: tanim.dosya,
        satir: 1,
        mesaj: 'Dosya eksik veya okunamadı.',
      });
      continue;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(icerik);
    } catch (err) {
      const detay = err instanceof Error ? err.message : String(err);
      hatalar.push({
        dosya: tanim.dosya,
        satir: 1,
        mesaj: `Geçersiz JSON biçimi: ${detay}`,
      });
      continue;
    }

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed) ||
      !Array.isArray((parsed as { kayitlar?: unknown }).kayitlar)
    ) {
      hatalar.push({
        dosya: tanim.dosya,
        satir: 1,
        mesaj:
          'Dosya kökü { "_ornek": true/false, "kayitlar": [...] } yapısında olmalıdır.',
      });
      continue;
    }

    const kok = parsed as { _ornek?: unknown; kayitlar: unknown[] };
    if (kok._ornek === true) {
      ornekBayrak = true;
    }

    const satirlar = kayitSatirlari(icerik);
    satirHaritasi[tanim.dosya] = satirlar;
    const gecerliKayitlar: unknown[] = [];

    kok.kayitlar.forEach((hamKayit, idx) => {
      const satir = satirlar[idx] ?? idx + 1;
      const kimlik =
        typeof hamKayit === 'object' && hamKayit !== null
          ? tanim.kimlikAlani(hamKayit as Record<string, unknown>)
          : undefined;

      const sonuc = tanim.sema.safeParse(hamKayit);
      if (!sonuc.success) {
        for (const issue of sonuc.error.issues) {
          const yol = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
          hatalar.push({
            dosya: tanim.dosya,
            satir,
            kimlik,
            mesaj: `${yol}${issue.message}`,
          });
        }
      } else {
        gecerliKayitlar.push(sonuc.data);
      }
    });

    tablolar[tanim.anahtar] = gecerliKayitlar;
  }

  // Temel şema hataları varsa çapraz referanslara devam etmeden önce eksik tabloları boş dizi yap
  const yetkinlikler = (tablolar.yetkinlikler ?? []) as Katalog['yetkinlikler'];
  const unvanlar = (tablolar.unvanlar ?? []) as Katalog['unvanlar'];
  const rolProfilleri = (tablolar.rol_profilleri ?? []) as Katalog['rol_profilleri'];
  const egitimler = (tablolar.egitimler ?? []) as Katalog['egitimler'];
  const egitimYetkinlik = (tablolar.egitim_yetkinlik ?? []) as Katalog['egitim_yetkinlik'];
  const kapsuller = (tablolar.kapsuller ?? []) as Katalog['kapsuller'];
  const kapsulAdimlari = (tablolar.kapsul_adimlari ?? []) as Katalog['kapsul_adimlari'];
  const oturumlar = (tablolar.oturumlar ?? []) as Katalog['oturumlar'];

  const satirAl = (dosya: string, idx: number) =>
    satirHaritasi[dosya]?.[idx] ?? idx + 1;

  // Benzersizlik kontrolleri
  function benzersizKontrol<T>(
    liste: T[],
    dosya: string,
    anahtarUret: (item: T) => string,
    etiket: string
  ): Set<string> {
    const gorulen = new Set<string>();
    liste.forEach((item, idx) => {
      const k = anahtarUret(item);
      if (gorulen.has(k)) {
        hatalar.push({
          dosya,
          satir: satirAl(dosya, idx),
          kimlik: k,
          mesaj: `Yinelenen ${etiket}: ${k}`,
        });
      } else {
        gorulen.add(k);
      }
    });
    return gorulen;
  }

  const yetKodlari = benzersizKontrol(yetkinlikler, 'yetkinlikler.json', (y) => y.kod, 'yetkinlik kodu');
  const unvanKodlari = benzersizKontrol(unvanlar, 'unvanlar.json', (u) => u.unvan_kodu, 'unvan kodu');
  benzersizKontrol(rolProfilleri, 'rol_profilleri.json', (r) => `${r.unvan_kodu}/${r.yetkinlik_kodu}`, 'unvan-yetkinlik eşleşmesi');
  const egitimIdleri = benzersizKontrol(egitimler, 'egitimler.json', (e) => e.egitim_id, 'eğitim kimliği');
  benzersizKontrol(egitimYetkinlik, 'egitim_yetkinlik.json', (ey) => `${ey.egitim_id}/${ey.yetkinlik_kodu}`, 'eğitim-yetkinlik eşleşmesi');
  const kapsulIdleri = benzersizKontrol(kapsuller, 'kapsuller.json', (k) => k.kapsul_id, 'kapsül kimliği');
  benzersizKontrol(oturumlar, 'oturumlar.json', (o) => o.oturum_id, 'oturum kimliği');

  // Yabancı anahtar: unvanlar.sonraki_unvan
  unvanlar.forEach((u, idx) => {
    if (u.sonraki_unvan && !unvanKodlari.has(u.sonraki_unvan)) {
      hatalar.push({
        dosya: 'unvanlar.json',
        satir: satirAl('unvanlar.json', idx),
        kimlik: u.unvan_kodu,
        mesaj: `Geçersiz sonraki_unvan referansı: '${u.sonraki_unvan}' unvanlar arasında yok.`,
      });
    }
  });

  // Yabancı anahtar + sayım: rol_profilleri
  const rolYetkinlikSayisi = new Map<string, number>();
  rolProfilleri.forEach((rp, idx) => {
    const satir = satirAl('rol_profilleri.json', idx);
    const kimlik = `${rp.unvan_kodu}/${rp.yetkinlik_kodu}`;
    if (!unvanKodlari.has(rp.unvan_kodu)) {
      hatalar.push({
        dosya: 'rol_profilleri.json',
        satir,
        kimlik,
        mesaj: `Geçersiz unvan_kodu: '${rp.unvan_kodu}' bulunamadı.`,
      });
    }
    if (!yetKodlari.has(rp.yetkinlik_kodu)) {
      hatalar.push({
        dosya: 'rol_profilleri.json',
        satir,
        kimlik,
        mesaj: `Geçersiz yetkinlik_kodu: '${rp.yetkinlik_kodu}' bulunamadı.`,
      });
    }
    rolYetkinlikSayisi.set(
      rp.unvan_kodu,
      (rolYetkinlikSayisi.get(rp.unvan_kodu) ?? 0) + 1
    );
  });

  unvanlar.forEach((u, idx) => {
    const sayi = rolYetkinlikSayisi.get(u.unvan_kodu) ?? 0;
    if (sayi < 5 || sayi > 8) {
      uyarilar.push({
        dosya: 'unvanlar.json',
        satir: satirAl('unvanlar.json', idx),
        kimlik: u.unvan_kodu,
        mesaj: `Rol profilinde 5–8 yetkinlik önerilir; şu an ${sayi} adet var.`,
      });
    }
  });

  // Yabancı anahtar + birincil sayım: egitim_yetkinlik
  const birincilSayisi = new Map<string, number>();
  egitimYetkinlik.forEach((ey, idx) => {
    const satir = satirAl('egitim_yetkinlik.json', idx);
    const kimlik = `${ey.egitim_id}/${ey.yetkinlik_kodu}`;
    if (!egitimIdleri.has(ey.egitim_id)) {
      hatalar.push({
        dosya: 'egitim_yetkinlik.json',
        satir,
        kimlik,
        mesaj: `Geçersiz egitim_id: '${ey.egitim_id}' bulunamadı.`,
      });
    }
    if (!yetKodlari.has(ey.yetkinlik_kodu)) {
      hatalar.push({
        dosya: 'egitim_yetkinlik.json',
        satir,
        kimlik,
        mesaj: `Geçersiz yetkinlik_kodu: '${ey.yetkinlik_kodu}' bulunamadı.`,
      });
    }
    if (ey.on_kosul_egitim && !egitimIdleri.has(ey.on_kosul_egitim)) {
      hatalar.push({
        dosya: 'egitim_yetkinlik.json',
        satir,
        kimlik,
        mesaj: `Geçersiz on_kosul_egitim: '${ey.on_kosul_egitim}' bulunamadı.`,
      });
    }
    if (ey.agirlik === 'birincil') {
      birincilSayisi.set(ey.egitim_id, (birincilSayisi.get(ey.egitim_id) ?? 0) + 1);
    }
  });

  // Yayındaki eğitim kuralları
  egitimler.forEach((e, idx) => {
    const satir = satirAl('egitimler.json', idx);
    if (e.durum === 'yayinda') {
      if ((birincilSayisi.get(e.egitim_id) ?? 0) < 1) {
        hatalar.push({
          dosya: 'egitimler.json',
          satir,
          kimlik: e.egitim_id,
          mesaj: 'Yayındaki eğitimin en az bir birincil yetkinliği olmalıdır.',
        });
      }
      if (!e.tanitim_linki) {
        uyarilar.push({
          dosya: 'egitimler.json',
          satir,
          kimlik: e.egitim_id,
          mesaj: 'Tanıtım linki boş (yayınlanabilir ama prova kabini için önerilir).',
        });
      }
    }
  });

  // Kapsüller ve adımları
  kapsuller.forEach((k, idx) => {
    if (!unvanKodlari.has(k.hedef_unvan)) {
      hatalar.push({
        dosya: 'kapsuller.json',
        satir: satirAl('kapsuller.json', idx),
        kimlik: k.kapsul_id,
        mesaj: `Geçersiz hedef_unvan: '${k.hedef_unvan}' bulunamadı.`,
      });
    }
  });

  const kapsulAdimSayisi = new Map<string, number>();
  kapsulAdimlari.forEach((ka, idx) => {
    const satir = satirAl('kapsul_adimlari.json', idx);
    const kimlik = `${ka.kapsul_id}/${ka.egitim_id}`;
    if (!kapsulIdleri.has(ka.kapsul_id)) {
      hatalar.push({
        dosya: 'kapsul_adimlari.json',
        satir,
        kimlik,
        mesaj: `Geçersiz kapsul_id: '${ka.kapsul_id}' bulunamadı.`,
      });
    }
    if (!egitimIdleri.has(ka.egitim_id)) {
      hatalar.push({
        dosya: 'kapsul_adimlari.json',
        satir,
        kimlik,
        mesaj: `Geçersiz egitim_id: '${ka.egitim_id}' bulunamadı.`,
      });
    }
    kapsulAdimSayisi.set(
      ka.kapsul_id,
      (kapsulAdimSayisi.get(ka.kapsul_id) ?? 0) + 1
    );
  });

  kapsuller.forEach((k, idx) => {
    const adimSay = kapsulAdimSayisi.get(k.kapsul_id) ?? 0;
    if (adimSay < 2 || adimSay > 5) {
      uyarilar.push({
        dosya: 'kapsuller.json',
        satir: satirAl('kapsuller.json', idx),
        kimlik: k.kapsul_id,
        mesaj: `Kapsülde 2–5 eğitim adımı önerilir; şu an ${adimSay} adım var.`,
      });
    }
  });

  // Oturumlar
  oturumlar.forEach((o, idx) => {
    const satir = satirAl('oturumlar.json', idx);
    if (!egitimIdleri.has(o.egitim_id)) {
      hatalar.push({
        dosya: 'oturumlar.json',
        satir,
        kimlik: o.oturum_id,
        mesaj: `Geçersiz egitim_id: '${o.egitim_id}' bulunamadı.`,
      });
    }
    if (o.kalan > o.kontenjan) {
      hatalar.push({
        dosya: 'oturumlar.json',
        satir,
        kimlik: o.oturum_id,
        mesaj: `Kalan yer (${o.kalan}) toplam kontenjandan (${o.kontenjan}) büyük olamaz.`,
      });
    }
  });

  if (hatalar.length > 0) {
    return { hatalar, uyarilar, katalog: null };
  }

  const katalog = indeksleKatalog({
    ornek: ornekBayrak,
    yetkinlikler,
    unvanlar,
    rol_profilleri: rolProfilleri,
    egitimler,
    egitim_yetkinlik: egitimYetkinlik,
    kapsuller,
    kapsul_adimlari: kapsulAdimlari,
    oturumlar,
  });

  return { hatalar, uyarilar, katalog };
}
