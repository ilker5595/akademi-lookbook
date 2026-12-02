/**
 * Enocta LMS Entegrasyon Bağdaştırıcı Katmanı (Hazır Altyapı)
 *
 * Eğitimlerin Enocta üzerinde açılması ve tamamlama verilerinin alınması
 * için tek merkezî adres ve derin link yardımcısı.
 */

export const ENOCTA_TABAN_ADRESI = 'https://akademi.aydinligrup.com.tr';

export function enoctaEgitimLinki(enoctaId?: string): string {
  const temiz = String(enoctaId ?? '').trim();
  if (!temiz) return ENOCTA_TABAN_ADRESI;
  if (/^https?:\/\//i.test(temiz)) return temiz;
  return `${ENOCTA_TABAN_ADRESI}/eep/content/${encodeURIComponent(temiz)}`;
}

export interface EnoctaTamamlamaKaydi {
  sicil_no: string;
  enocta_id: string;
  tamamlanma_tarihi: string;
  puan?: number;
}
