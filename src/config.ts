/**
 * Aydınlı Akademi — Tek Merkezî Ayar Dosyası (Arsha Kurumsal Tema)
 */

export const MARKA = {
  ad: 'Aydınlı Akademi',
  renkler: {
    zemin: '#ffffff',
    metin: '#333b48',
    ikincilMetin: '#5d6778',
    lacivert: '#37517e',
    vurgu: '#47b2e4',
    vurguZemin: '#f5f6f8',
    cizgi: '#e2e8f0',
    aileMusteri: '#e6f4fb',
    aileUrun: '#e7f5ee',
    aileOperasyon: '#edf1f8',
    aileLiderlik: '#f2ecfa',
  },
} as const;

/** Aktif eğitim dönemi */
export const SEZON_ADI = '2027 İlkbahar';

/** Admin paneline (#/admin) giriş için varsayılan PIN (canlıda Entra ID rolüne bağlanır) */
export const ADMIN_PIN = '2027';

/** Anlamsal arama benzerlik eşiği */
export const ARAMA_ESIGI = 0.84;

/** Açıkken anlamsal arama modeli public/models/ altından yüklenir */
export const MODEL_YEREL = false;

/** Açıkken webhook'lara gerçek istek atılmaz, sistem e-posta önizlemesi gösterilir */
export const DEMO_MODU = true;

/** Çalışan talep oluşturduğunda yöneticiye otomatik onay maili atacak Power Automate / Activepieces adresi */
export const SEPET_WEBHOOK_URL = '';

/** Yönetici onay/red verdiğinde çalışana otomatik bildirim maili atacak webhook adresi */
export const KARAR_WEBHOOK_URL = '';

/** Anonim sinyallerin gönderileceği webhook adresi */
export const SINYAL_WEBHOOK_URL = '';

/** Aydınlı Grup Açık Eğitimler / Etkinlik Portalı adresi */
export const ACIK_EGITIMLER_URL = 'https://apps.aydinli.com.tr/event/index.php';
