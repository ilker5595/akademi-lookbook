/**
 * SAP Günlük Personel Entegrasyonu Bağdaştırıcı Katmanı (Hazır Altyapı)
 *
 * Aydınlı Grup sabah 06:00 SAP snapshot yapısına göre tasarlanmıştır:
 * sicil_no, ad_soyad, unvan, departman, bolge, yonetici_ad, yonetici_eposta,
 * cep_telefonu, aktif.
 *
 * Not: Statik ön yüze kişisel veri gömülmez; bu bağdaştırıcı kurumsal iç
 * API veya Grist/Activepieces katmanı devreye alındığında doğrudan kullanılır.
 */

export interface SapCalisan {
  sicil_no: string;
  ad_soyad: string;
  eposta: string;
  cep_telefonu: string;
  unvan: string;
  departman: string;
  bolge: string;
  yonetici_sicil: string;
  yonetici_ad: string;
  yonetici_eposta: string;
  aktif: boolean;
}

export function sapKaydiniEsle(ham: Record<string, unknown>): SapCalisan {
  const metin = (k: string) => String(ham[k] ?? '').trim();
  const aktifHam = String(ham.aktif ?? ham.DURUM ?? 'true').toLowerCase();
  return {
    sicil_no: metin('sicil_no') || metin('PERNR'),
    ad_soyad: metin('ad_soyad') || metin('ENAME'),
    eposta: metin('eposta') || metin('EMAIL'),
    cep_telefonu: metin('cep_telefonu') || metin('MOBILE'),
    unvan: metin('unvan') || metin('PLANS_TXT'),
    departman: metin('departman') || metin('ORGEH_TXT'),
    bolge: metin('bolge') || metin('BOLGE'),
    yonetici_sicil: metin('yonetici_sicil') || metin('MGR_PERNR'),
    yonetici_ad: metin('yonetici_ad') || metin('MGR_NAME'),
    yonetici_eposta: metin('yonetici_eposta') || metin('MGR_EMAIL'),
    aktif: aktifHam !== 'false' && aktifHam !== '0' && aktifHam !== 'pasif',
  };
}
