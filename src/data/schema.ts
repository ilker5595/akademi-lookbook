import { z } from 'zod';

const seviyeAlani = z
  .number({
    required_error: 'Seviye alanı zorunludur',
    invalid_type_error: 'Seviye sayısal olmalıdır',
  })
  .superRefine((val, ctx) => {
    if (!Number.isInteger(val) || val < 1 || val > 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Seviye 1–3 arası olmalı, gelen: ${val}`,
      });
    }
  });

const zorunluMetin = (alanAdi: string) =>
  z
    .string({
      required_error: `${alanAdi} alanı zorunludur`,
      invalid_type_error: `${alanAdi} metin olmalıdır`,
    })
    .trim()
    .min(1, `${alanAdi} boş olamaz`);

export const yetkinlikSemasi = z.object({
  kod: zorunluMetin('kod').regex(
    /^[A-Z]{3}-\d{2}$/,
    'Yetkinlik kodu "MUS-01" biçiminde olmalıdır'
  ),
  ad: zorunluMetin('ad'),
  aile: z.enum(['Müşteri', 'Ürün', 'Operasyon', 'Liderlik'], {
    errorMap: () => ({
      message: 'Aile yalnızca Müşteri, Ürün, Operasyon veya Liderlik olabilir',
    }),
  }),
  tanim: zorunluMetin('tanim'),
  seviye_1: zorunluMetin('seviye_1'),
  seviye_2: zorunluMetin('seviye_2'),
  seviye_3: zorunluMetin('seviye_3'),
  esco_uri: z.string({ invalid_type_error: 'esco_uri metin olmalıdır' }).trim(),
  surum: z
    .number({
      required_error: 'surum alanı zorunludur',
      invalid_type_error: 'surum sayısal olmalıdır',
    })
    .int('surum tam sayı olmalıdır')
    .min(1, 'surum en az 1 olmalıdır'),
  durum: z.enum(['aktif', 'arsiv'], {
    errorMap: () => ({ message: 'Yetkinlik durumu aktif veya arsiv olmalıdır' }),
  }),
});

export const unvanSemasi = z.object({
  unvan_kodu: zorunluMetin('unvan_kodu'),
  ad: zorunluMetin('ad'),
  tip: z.enum(['merkez', 'saha'], {
    errorMap: () => ({ message: 'Unvan tipi merkez veya saha olmalıdır' }),
  }),
  basamak: z
    .number({
      required_error: 'basamak alanı zorunludur',
      invalid_type_error: 'basamak sayısal olmalıdır',
    })
    .int('basamak tam sayı olmalıdır')
    .min(1, 'basamak 1–5 arası olmalıdır')
    .max(5, 'basamak 1–5 arası olmalıdır'),
  sonraki_unvan: z
    .string({ invalid_type_error: 'sonraki_unvan metin olmalıdır' })
    .trim(),
});

export const rolProfiliSemasi = z.object({
  unvan_kodu: zorunluMetin('unvan_kodu'),
  yetkinlik_kodu: zorunluMetin('yetkinlik_kodu'),
  hedef_seviye: seviyeAlani,
  kritiklik: z.enum(['zorunlu', 'onerilen'], {
    errorMap: () => ({ message: 'kritiklik zorunlu veya onerilen olmalıdır' }),
  }),
});

export const egitimSemasi = z.object({
  egitim_id: zorunluMetin('egitim_id').regex(
    /^EGT-\d{3}$/,
    'Eğitim kimliği "EGT-001" biçiminde olmalıdır'
  ),
  ad: zorunluMetin('ad'),
  ozet: zorunluMetin('ozet'),
  kazanimlar: z
    .array(zorunluMetin('kazanimlar öğesi'), {
      required_error: 'kazanimlar listesi zorunludur',
      invalid_type_error: 'kazanimlar dizi olmalıdır',
    })
    .min(1, 'En az 1 kazanım girilmelidir'),
  tur: z.enum(['sinif', 'online', 'mikro', 'is_basinda'], {
    errorMap: () => ({
      message: 'tur yalnızca sinif, online, mikro veya is_basinda olabilir',
    }),
  }),
  sure_saat: z
    .number({
      required_error: 'sure_saat alanı zorunludur',
      invalid_type_error: 'sure_saat sayısal olmalıdır',
    })
    .positive('sure_saat sıfırdan büyük olmalıdır'),
  format: zorunluMetin('format'),
  kaynak: z.enum(['ic', 'dis'], {
    errorMap: () => ({ message: 'kaynak yalnızca ic veya dis olabilir' }),
  }),
  saglayici: zorunluMetin('saglayici'),
  hedef_kitle: zorunluMetin('hedef_kitle'),
  tanitim_linki: z
    .string({ invalid_type_error: 'tanitim_linki metin olmalıdır' })
    .trim(),
  enocta_id: zorunluMetin('enocta_id'),
  sezon: zorunluMetin('sezon'),
  durum: z.enum(['taslak', 'yayinda', 'arsiv'], {
    errorMap: () => ({
      message: 'Eğitim durumu taslak, yayinda veya arsiv olmalıdır',
    }),
  }),
});

export const egitimYetkinlikSemasi = z.object({
  egitim_id: zorunluMetin('egitim_id'),
  yetkinlik_kodu: zorunluMetin('yetkinlik_kodu'),
  kazandirdigi_seviye: seviyeAlani,
  agirlik: z.enum(['birincil', 'ikincil'], {
    errorMap: () => ({
      message: 'agirlik birincil veya ikincil olmalıdır',
    }),
  }),
  on_kosul_egitim: z
    .string({ invalid_type_error: 'on_kosul_egitim metin olmalıdır' })
    .trim(),
});

export const kapsulSemasi = z.object({
  kapsul_id: zorunluMetin('kapsul_id').regex(
    /^KPS-\d{2}$/,
    'Kapsül kimliği "KPS-01" biçiminde olmalıdır'
  ),
  ad: zorunluMetin('ad'),
  tip: z.enum(['hizli_kazanim', 'derin_uzmanlik', 'kariyer_sicramasi'], {
    errorMap: () => ({
      message:
        'tip hizli_kazanim, derin_uzmanlik veya kariyer_sicramasi olmalıdır',
    }),
  }),
  hedef_unvan: zorunluMetin('hedef_unvan'),
  aciklama: zorunluMetin('aciklama'),
});

export const kapsulAdimiSemasi = z.object({
  kapsul_id: zorunluMetin('kapsul_id'),
  sira: z
    .number({
      required_error: 'sira alanı zorunludur',
      invalid_type_error: 'sira sayısal olmalıdır',
    })
    .int('sira tam sayı olmalıdır')
    .min(1, 'sira en az 1 olmalıdır'),
  egitim_id: zorunluMetin('egitim_id'),
});

export const oturumSemasi = z.object({
  oturum_id: zorunluMetin('oturum_id'),
  egitim_id: zorunluMetin('egitim_id'),
  tarih: zorunluMetin('tarih').regex(
    /^\d{4}-\d{2}-\d{2}$/,
    'tarih YYYY-AA-GG biçiminde olmalıdır'
  ),
  lokasyon: zorunluMetin('lokasyon'),
  kontenjan: z
    .number({
      required_error: 'kontenjan alanı zorunludur',
      invalid_type_error: 'kontenjan sayısal olmalıdır',
    })
    .int('kontenjan tam sayı olmalıdır')
    .min(1, 'kontenjan en az 1 olmalıdır'),
  kalan: z
    .number({
      required_error: 'kalan alanı zorunludur',
      invalid_type_error: 'kalan sayısal olmalıdır',
    })
    .int('kalan tam sayı olmalıdır')
    .min(0, 'kalan negatif olamaz'),
});
