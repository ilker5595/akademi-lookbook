/**
 * Akademi Lookbook — Tek Merkezî Ayar Dosyası
 * Teknik olmayan biri içerik veya görünüm ayarı yapmak istediğinde yalnızca bu dosyayı düzenler.
 */

/** Kurumsal marka adı ve WCAG AA kontrastlı renk paleti */
export const MARKA = {
  /** Üst başlıkta ve basılı çıktıda görünen platform adı */
  ad: 'Akademi Lookbook',
  renkler: {
    /** Ana sayfa arka plan rengi */
    zemin: '#ffffff',
    /** Ana metin rengi (beyaz zemin üzerinde yüksek kontrast) */
    metin: '#161513',
    /** Yardımcı ve ikincil açıklamalar için metin rengi (AA uyumlu) */
    ikincilMetin: '#524d47',
    /** Birincil düğme ve odak vurgusu rengi */
    vurgu: '#7a441f',
    /** Vurgu kutuları için yumuşak arka plan rengi */
    vurguZemin: '#f6ede4',
    /** Kart ve tablo ayırıcı çizgi rengi */
    cizgi: '#dfd8ce',
    /** Müşteri yetkinlik ailesi kart rengi */
    aileMusteri: '#f3e4d7',
    /** Ürün yetkinlik ailesi kart rengi */
    aileUrun: '#e3ece2',
    /** Operasyon yetkinlik ailesi kart rengi */
    aileOperasyon: '#e3e8f0',
    /** Liderlik yetkinlik ailesi kart rengi */
    aileLiderlik: '#ece3ee',
  },
} as const;

/** Vitrinde öne çıkarılan aktif eğitim dönemi */
export const SEZON_ADI = '2027 İlkbahar';

/**
 * Anlamsal arama benzerlik eşiği (altında kalırsa "Aradığını bulamadık" döner).
 * Kalibrasyon (Xenova/multilingual-e5-small, q8):
 * - Katalog içi örnek sorgular en iyi skor: 0.850 – 0.895
 * - Katalog dışı örnek sorgular ("stok sayımı", "forklift ehliyeti"): 0.808 – 0.826
 * Bu nedenle 0.84 değeri yanlış pozitifleri keserken doğru eşleşmeleri korur.
 */
export const ARAMA_ESIGI = 0.84;

/** Açıkken anlamsal arama modeli dış ağ yerine public/models/ altından yüklenir */
export const MODEL_YEREL = false;

/** Açıkken webhook'lara gerçek istek atılmaz, gönderilecek JSON ekranda gösterilir */
export const DEMO_MODU = true;

/** Sepet gönderildiğinde Activepieces veya Teams Workflows'a POST atılacak adres */
export const SEPET_WEBHOOK_URL = '';

/** Anonim arama/favori sinyallerinin toplu gönderileceği webhook adresi */
export const SINYAL_WEBHOOK_URL = '';
