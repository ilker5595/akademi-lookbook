/**
 * Akademi Lookbook — Tek Merkezî Ayar Dosyası (Arsha Kurumsal Tema)
 * Teknik olmayan biri içerik veya görünüm ayarı yapmak istediğinde yalnızca bu dosyayı düzenler.
 */

/** Kurumsal marka adı ve Arsha renk paleti */
export const MARKA = {
  /** Üst başlıkta ve tarayıcı sekmesinde görünen platform adı */
  ad: 'Aydınlı Akademi',
  renkler: {
    /** Ana sayfa arka plan rengi */
    zemin: '#ffffff',
    /** Ana metin rengi */
    metin: '#333b48',
    /** Yardımcı ve ikincil açıklamalar için metin rengi */
    ikincilMetin: '#5d6778',
    /** Arsha ana kurumsal lacivert (başlıklar ve üst menü) */
    lacivert: '#37517e',
    /** Arsha canlı mavi vurgu (birincil düğmeler ve bağlantılar) */
    vurgu: '#47b2e4',
    /** Açık gri-mavi bölüm arka planı */
    vurguZemin: '#f5f6f8',
    /** Kart ve tablo ayırıcı çizgi rengi */
    cizgi: '#e2e8f0',
    /** Kategori etiket renkleri */
    aileMusteri: '#e6f4fb',
    aileUrun: '#e7f5ee',
    aileOperasyon: '#edf1f8',
    aileLiderlik: '#f2ecfa',
  },
} as const;

/** Aktif eğitim dönemi */
export const SEZON_ADI = '2027 İlkbahar';

/** Anlamsal arama benzerlik eşiği (kalibre edilmiş değer) */
export const ARAMA_ESIGI = 0.84;

/** Açıkken anlamsal arama modeli dış ağ yerine public/models/ altından yüklenir */
export const MODEL_YEREL = false;

/** Açıkken webhook'lara gerçek istek atılmaz, gönderilecek JSON ekranda gösterilir */
export const DEMO_MODU = true;

/** Talep gönderildiğinde Activepieces veya Teams Workflows'a POST atılacak adres */
export const SEPET_WEBHOOK_URL = '';

/** Anonim sinyallerin gönderileceği webhook adresi */
export const SINYAL_WEBHOOK_URL = '';
