import * as fs from "node:fs";
import * as path from "node:path";
import XLSX from "xlsx";
import PptxGenJS from "pptxgenjs";

const PROJE_KOK = path.resolve(process.cwd());
const RAPOR_KLASORU = path.join(PROJE_KOK, "raporlar");
const FRAGMAN_KLASORU = path.join(RAPOR_KLASORU, "fragman-sunumlar");
const EGITMEN_KATALOG_YOLU =
  "/Users/ilkererdogan/.gemini/antigravity/brain/d841c8d6-4847-4a98-b831-650589bafe64/.user_uploaded/media_1796214744767_8256b6a0.xlsx";
const ENOCTA_KATALOG_YOLU =
  "/Users/ilkererdogan/.gemini/antigravity/brain/d841c8d6-4847-4a98-b831-650589bafe64/.user_uploaded/media_1796214732644_d88ca361.xlsx";
const WEB_EXCEL_YOLU = path.join(PROJE_KOK, "excel-katalog", "egitim_katalogu.xlsx");

fs.mkdirSync(FRAGMAN_KLASORU, { recursive: true });

export interface YetkinlikAgirlik {
  y1: number; // YET-01 Müşteriyle Başlarız
  y2: number; // YET-02 Markalarımıza Sahip Çıkarız
  y3: number; // YET-03 İnsanımızla Büyürüz
  y4: number; // YET-04 Cesaret ve Sonuç
  y5: number; // YET-05 Güvenle Hareket
}

const YETKINLIK_ADLARI = {
  y1: "Müşteriyle Başlarız",
  y2: "Markalarımıza Sahip Çıkarız",
  y3: "İnsanımızla Büyürüz",
  y4: "Cesaret ve Sonuç",
  y5: "Güvenle Hareket",
};

function anaYetkinlikBul(w: YetkinlikAgirlik): string {
  const entries: Array<[keyof YetkinlikAgirlik, number]> = [
    ["y1", w.y1],
    ["y2", w.y2],
    ["y3", w.y3],
    ["y4", w.y4],
    ["y5", w.y5],
  ];
  entries.sort((a, b) => b[1] - a[1]);
  return `${YETKINLIK_ADLARI[entries[0][0]]} (%${entries[0][1]})`;
}

function slugOlustur(metin: string): string {
  return metin
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
}

// ---------------------------------------------------------
// 1) 20 GLOBAL İNOVATİF EĞİTİM ÖNERİSİ (Hazır Giyim Perakendesi + Yeni Dünya)
// ---------------------------------------------------------
export interface InovatifEgitim {
  kod: string;
  baslik: string;
  globalBaslik: string;
  kaynakKurum: string;
  kaynakUrl: string;
  kategori: string;
  hedefKitle: string;
  sure: string;
  format: string;
  moduller: string[];
  agirlik: YetkinlikAgirlik;
  eslesmeGerekcesi: string;
  yoksunluklar: string;
  beklenenCiktilar: string;
  olcumYontemi: string;
  dosyaAdi: string;
}

export const INOVATIF_EGITIMLER: InovatifEgitim[] = [
  {
    kod: "INO-01",
    baslik: "Yapay Zekâ ile Perakende Karar Mühendisliği: Prompt'tan Kârlılığa",
    globalBaslik: "AI in Retail & Generative AI for Business Leaders",
    kaynakKurum: "MIT Sloan / Coursera & BoF",
    kaynakUrl: "https://www.coursera.org/specializations/generative-ai-for-leaders",
    kategori: "Yapay Zekâ & Dijital Dönüşüm",
    hedefKitle: "Merkez Uzman/Yönetici, Kategori, Planlama, Mağaza Müdürleri",
    sure: "6 Saat (2x3s)",
    format: "Hibrit Atölye + Canlı Prompt Lab",
    moduller: [
      "Modül 1: Hazır Giyimde Üretken YZ Kullanım Haritası (Trend, Stok, Kampanya)",
      "Modül 2: Rol Bazlı Prompt Mühendisliği (Satış Raporu, Müşteri İçgörüsü, E-Posta)",
      "Modül 3: Excel + Copilot / YZ ile 10 Dakikada Sezon ve Mağaza Anomali Analizi",
      "Modül 4: Yapay Zekâ Etiği, Kurumsal Veri Güvenliği ve Halüsinasyon Kontrolü",
    ],
    agirlik: { y1: 15, y2: 10, y3: 15, y4: 45, y5: 15 },
    eslesmeGerekcesi:
      "Veriye dayalı hızlı karar alma ve süreç sadeleştirmeyi (YET-04 %45) merkeze alırken, veri gizliliği ve şeffaf YZ kullanımıyla güven ilkesini (YET-05 %15) korur.",
    yoksunluklar:
      "Manuel raporlamada yüksek zaman kaybı, sezgiye dayalı karar alma, yeni nesil YZ araçlarından çekinme veya verisiz/güvensiz kullanım.",
    beklenenCiktilar:
      "Raporlama ve içerik hazırlama süresinde %30-40 hızlanma; her katılımcının kendi işine özel 5 doğrulanmış prompt şablonu üretmesi.",
    olcumYontemi:
      "Atölye sonu gerçek Aydınlı vaka ödevi + 30 gün sonra haftalık zaman tasarrufu anketi (Kirkpatrick L2-L3).",
    dosyaAdi: "",
  },
  {
    kod: "INO-02",
    baslik: "Lüks ve Premium Deneyim Mimarlığı: Pierre Cardin & Cacharel Dokunuşu",
    globalBaslik: "Management of Fashion and Luxury Companies",
    kaynakKurum: "Bocconi University (Coursera)",
    kaynakUrl: "https://www.coursera.org/learn/mafash",
    kategori: "Marka & Premium Satış",
    hedefKitle: "Mağaza Müdürleri, USD, RSD, Marka & Pazarlama Ekipleri",
    sure: "6 Saat",
    format: "Sınıf İçi Deneyim Laboratuvarı",
    moduller: [
      "Modül 1: Kitlesel Satıştan Premium Marka Deneyimine Geçiş Psikolojisi",
      "Modül 2: Marka Mirası Hikâyeleştirme (Pierre Cardin, Cacharel, U.S. Polo Assn.)",
      "Modül 3: 5 Duyulu Mağaza Atmosferi ve VIP Müşteri Karşılama Ritüelleri",
      "Modül 4: Fiyat İtirazını Marka Değerine Dönüştürme Senaryoları",
    ],
    agirlik: { y1: 35, y2: 45, y3: 5, y4: 10, y5: 5 },
    eslesmeGerekcesi:
      "Marka mirasını benimseme ve kalite detaylarına özen göstermeyi (YET-02 %45) üst düzey müşteri deneyimiyle (YET-01 %35) birleştirir.",
    yoksunluklar:
      "Ürünü yalnızca fiyat/indirim üzerinden satma eğilimi, marka hikâyesini aktaramama, premium müşteri beklentisini okuyamama.",
    beklenenCiktilar:
      "Full-price (indirimsiz) satış oranında +%8-12 artış, gizli müşteri marka deneyimi skorunda +10 puan iyileşme.",
    olcumYontemi:
      "Eğitim öncesi/sonrası 60 günlük mağaza sepet ortalaması (AOV), tam fiyatlı satış oranı ve gizli müşteri skoru (L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-03",
    baslik: "Omnichannel Müşteri Yolculuğu: Fiziksel Mağazadan Dijitale Kusursuz Köprü",
    globalBaslik: "Omnichannel Retail Strategy & Customer Journey",
    kaynakKurum: "Wharton Online / NRF RISE Up",
    kaynakUrl: "https://online.wharton.upenn.edu/",
    kategori: "Omnichannel & Müşteri Deneyimi",
    hedefKitle: "Mağaza Yöneticileri, E-Ticaret, CRM, Müşteri Hizmetleri",
    sure: "4 Saat",
    format: "Hibrit Vaka Çalışması",
    moduller: [
      "Modül 1: Yeni Nesil Müşteri: Webrooming, Showrooming ve Mobil İlk Temas",
      "Modül 2: Mağazada Yok Satmama: Endless Aisle, Click & Collect ve Stok Görünürlüğü",
      "Modül 3: Fiziksel ve Dijital Kanallarda Sürtünmesiz İade/Değişim Deneyimi",
      "Modül 4: Aydınlı Müşteri Yolculuk Haritası (Acı Noktası Avı Atölyesi)",
    ],
    agirlik: { y1: 50, y2: 15, y3: 10, y4: 20, y5: 5 },
    eslesmeGerekcesi:
      "Müşteri deneyimindeki kanal kopukluklarını fark edip değer yaratan çözümler üretmeyi (YET-01 %50) ticari sonuçla (YET-04 %20) bağlar.",
    yoksunluklar:
      "Mağaza ve e-ticaretin birbirini rakip görmesi, stok bulunamadığında müşteriyi kaybetme, kanal geçişlerinde şikâyet artışı.",
    beklenenCiktilar:
      "Mağazadan online sipariş yönlendirmede +%20 artış, çok kanallı müşteri NPS skorunda +8 puan yükseliş.",
    olcumYontemi:
      "Omnichannel sipariş adedi, iade/değişim şikâyet oranı ve NPS takibi (L3-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-04",
    baslik: "Moda Perakendesinde Veri Hikâyeleştirme: Rakamları Satışa Çevirmek",
    globalBaslik: "Data Storytelling & Retail Analytics",
    kaynakKurum: "Harvard Business School Online / McKinsey",
    kaynakUrl: "https://online.hbs.edu/courses/business-analytics/",
    kategori: "Veri Okuryazarlığı & Analitik",
    hedefKitle: "Kategori, Planlama, Bölge Müdürleri, Mağaza Müdürleri, Finans",
    sure: "6 Saat",
    format: "Uygulamalı Veri Atölyesi",
    moduller: [
      "Modül 1: Perakende KPI'larının Anatomisi (Dönüşüm, UPT, ATV, Sell-Through, GMROI)",
      "Modül 2: Ham Tablodan Yönetici Kararına: Görselleştirme ve Hikâye Kurgusu",
      "Modül 3: Bölge & Mağaza Karşılaştırmalarında Kök Neden Analizi",
      "Modül 4: 3 Dakikalık İkna Edici Veri Sunumu Pratiği",
    ],
    agirlik: { y1: 15, y2: 10, y3: 15, y4: 50, y5: 10 },
    eslesmeGerekcesi:
      "Veriye dayalı, ticari sağduyulu ve zamanında karar alma davranışını (YET-04 %50) doğrudan inşa eder.",
    yoksunluklar:
      "Raporların sadece sayı yığını olarak sunulması, KPI düşüşlerinin kök nedenini okuyamama, aksiyona dönmeyen toplantılar.",
    beklenenCiktilar:
      "Haftalık mağaza/kategori değerlendirme toplantılarında aksiyon karar hızında %25 artış, stok devir hızında iyileşme.",
    olcumYontemi:
      "Gerçek Aydınlı satış verisiyle hazırlanan 1 sayfalık aksiyon panosu değerlendirmesi + 90 günlük KPI takibi (L2-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-05",
    baslik: "Kişisel Stil Danışmanlığı ve Kapsül Gardırop Mimarisi",
    globalBaslik: "Fashion Styling & Clienteling Excellence",
    kaynakKurum: "Business of Fashion (BoF Education)",
    kaynakUrl: "https://www.businessoffashion.com/education/",
    kategori: "Ürün, Stil & Müşteri Deneyimi",
    hedefKitle: "Satış Danışmanları, USD, RSD, Görsel Düzenleme",
    sure: "4 Saat",
    format: "Mağaza / Stüdyo Uygulamalı",
    moduller: [
      "Modül 1: 30 Saniyede Müşteri Stil DNA'sı ve Yaşam Tarzı Analizi",
      "Modül 2: Renk Teorisi, Vücut Orantısı ve Kombin Mühendisliği",
      "Modül 3: 5 Parçadan 12 Kombin: Kapsül Gardırop ile Doğal İlave Satış (UPT)",
      "Modül 4: Kabin İçi Güven Veren Stil Koçluğu Pratiği",
    ],
    agirlik: { y1: 45, y2: 35, y3: 5, y4: 10, y5: 5 },
    eslesmeGerekcesi:
      "Müşteriyi anlayan kişiselleştirilmiş değer yaratmayı (YET-01 %45) moda ve marka estetiğiyle (YET-02 %35) birleştirir.",
    yoksunluklar:
      "Sadece beden soran reaktif satış yaklaşımı, kombin önerememe, düşük fiş başı ürün adedi (UPT).",
    beklenenCiktilar:
      "Fiş başı ürün adedinde (UPT) +%12-18 artış, kabin dönüşüm oranında gözle görülür yükseliş.",
    olcumYontemi:
      "Eğitim sonrası 30-60 günlük UPT ve çapraz kategori satış oranı ölçümü (L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-06",
    baslik: "Psikolojik Güvenlik ve Yüksek Performanslı Ekip Mimarisi",
    globalBaslik: "Psychological Safety & High-Performing Teams",
    kaynakKurum: "Harvard Business Publishing / Google re:Work",
    kaynakUrl: "https://rework.withgoogle.com/intl/en/guides/understanding-team-effectiveness",
    kategori: "Liderlik & Kurum Kültürü",
    hedefKitle: "Tüm Yöneticiler, Bölge Müdürleri, Mağaza Müdürleri, Takım Liderleri",
    sure: "4 Saat",
    format: "İnteraktif Liderlik Atölyesi",
    moduller: [
      "Modül 1: Hata Saklayan Kültürden Hatalardan Öğrenen Kültüre Geçiş",
      "Modül 2: Psikolojik Güvenliğin 4 Aşaması ve Liderin Mikro-Davranışları",
      "Modül 3: Zor Konuları Açıkça Konuşma ve Yargısız Dinleme Pratiği",
      "Modül 4: Ekip İçi Güven Anlaşması (Team Charter) Oluşturma",
    ],
    agirlik: { y1: 5, y2: 5, y3: 45, y4: 10, y5: 35 },
    eslesmeGerekcesi:
      "Farklılıklara değer verme ve hatalardan öğrenmeyi (YET-03 %45) açık, şeffaf ve güvene dayalı ilişkilerle (YET-05 %35) pekiştirir.",
    yoksunluklar:
      "Toplantılarda sessizlik, sorunların üst yönetime geç iletilmesi, ekip içi savunmacı iletişim ve yüksek personel devir hızı.",
    beklenenCiktilar:
      "Çalışan bağlılık anketinde ekip güveni skorunda +12 puan artış, gönüllü işten ayrılma oranında düşüş.",
    olcumYontemi:
      "Eğitim öncesi/sonrası 90 günlük Nabız (Pulse) Anketi ve 360 derece yönetici geri bildirimi (L3-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-07",
    baslik: "Sürdürülebilir Moda, Döngüsel Tekstil ve ESG Okuryazarlığı",
    globalBaslik: "Sustainable Fashion & Circular Economy",
    kaynakKurum: "Copenhagen Business School / BoF",
    kaynakUrl: "https://www.coursera.org/learn/sustainable-fashion",
    kategori: "Sürdürülebilirlik & Marka Geleceği",
    hedefKitle: "Tasarım, Üretim, Satın Alma, Pazarlama, Mağaza Yöneticileri",
    sure: "4 Saat",
    format: "Seminer + Vaka Atölyesi",
    moduller: [
      "Modül 1: Küresel Hazır Giyimde ESG, Karbon Ayak İzi ve AB Tekstil Regülasyonları",
      "Modül 2: Sürdürülebilir Kumaşlar, İzlenebilir Tedarik ve Atık Azaltma",
      "Modül 3: Yeşil Aklamadan (Greenwashing) Kaçınarak Şeffaf Marka İletişimi",
      "Modül 4: Aydınlı Markaları İçin Sürdürülebilirlik Değer Önerisi Tasarımı",
    ],
    agirlik: { y1: 15, y2: 45, y3: 5, y4: 10, y5: 25 },
    eslesmeGerekcesi:
      "Markaların geleceğine katkı sağlama ve sektör trendlerini izlemeyi (YET-02 %45) ilkeli, şeffaf ve sorumlu duruşla (YET-05 %25) birleştirir.",
    yoksunluklar:
      "Yeni nesil bilinçli müşterinin sürdürülebilirlik sorularına yanıt verememe, üretim ve tasarımda çevre standartlarını gözden kaçırma.",
    beklenenCiktilar:
      "Koleksiyon ve mağaza iletişiminde sürdürülebilir ürün hikâyelerinin doğru kullanımı; ESG uyum farkındalığında %90+ yeterlilik.",
    olcumYontemi:
      "Eğitim sonu vaka değerlendirmesi ve departman bazlı sürdürülebilirlik aksiyon taahhüt takibi (L2-L3).",
    dosyaAdi: "",
  },
  {
    kod: "INO-08",
    baslik: "Yeni Nesil (Z & Alfa) Kuşağı Yönetimi ve Çok Kuşaklı İş Birliği",
    globalBaslik: "Leading Across Generations & Future Workforce",
    kaynakKurum: "Stanford / LinkedIn Learning & Deloitte",
    kaynakUrl: "https://www.deloitte.com/global/en/issues/work/content/genz-millennialsurvey.html",
    kategori: "İnsan & Liderlik",
    hedefKitle: "Mağaza Müdürleri, Bölge Müdürleri, İK, Tüm İlk Kademe Yöneticiler",
    sure: "4 Saat",
    format: "Rol Oynama + Vaka Atölyesi",
    moduller: [
      "Modül 1: Z Kuşağı Çalışanlarının Motivasyon, Anlam ve Esneklik Kodları",
      "Modül 2: Emir-Komuta Yerine Mikro-Koçluk ve Anlık Geri Bildirim Ritmi",
      "Modül 3: İlk 90 Günde Erken İşten Ayrılmayı (Early Turnover) Önleme Stratejileri",
      "Modül 4: X, Y ve Z Kuşaklarını Tek Hedefte Buluşturan Ekip Pratikleri",
    ],
    agirlik: { y1: 5, y2: 10, y3: 55, y4: 10, y5: 20 },
    eslesmeGerekcesi:
      "Farklılıklara değer verme, birlikte gelişme ve etkili iletişimle (YET-03 %55) genç yeteneklerde güven oluşturmayı (YET-05 %20) hedefler.",
    yoksunluklar:
      "Mağazalarda yüksek ilk 90 gün işten ayrılma oranı, kuşaklar arası iletişim çatışması, motivasyon kaybı.",
    beklenenCiktilar:
      "Mağaza genç çalışan ilk 90 gün elde tutma (retention) oranında +%15-20 iyileşme.",
    olcumYontemi:
      "6 aylık yeni başlayan personel devir hızı karşılaştırması ve yönetici geri bildirim anketi (L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-09",
    baslik: "Sosyal Ticaret (Social Commerce) ve Kısa Video ile Marka Hikâyeleştirme",
    globalBaslik: "Social Commerce, Creator Economy & Digital Retail",
    kaynakKurum: "Meta Blueprint / BoF / Coursera",
    kaynakUrl: "https://www.coursera.org/specializations/digital-marketing",
    kategori: "Dijital Pazarlama & Marka",
    hedefKitle: "Pazarlama, E-Ticaret, Marka Yönetimi, Gönüllü Mağaza Marka Elçileri",
    sure: "4 Saat",
    format: "Uygulamalı İçerik Stüdyosu",
    moduller: [
      "Modül 1: Instagram, TikTok ve Canlı Yayın Ticaretinde Dönüşüm Dinamikleri",
      "Modül 2: 3 Saniyelik Kanca (Hook) Kuralı ile Ürün ve Kombin Anlatımı",
      "Modül 3: Mağaza Çalışanlarından Doğal Marka Elçileri (Employee Advocacy) Yaratma",
      "Modül 4: Marka Rehberi ve Kurumsal İtibar Kurallarına Uyumlu İçerik Üretimi",
    ],
    agirlik: { y1: 25, y2: 45, y3: 10, y4: 15, y5: 5 },
    eslesmeGerekcesi:
      "Markaları modern dijital kanallarda tutkuyla temsil etmeyi (YET-02 %45) müşterinin ilgisini çeken deneyimle (YET-01 %25) birleştirir.",
    yoksunluklar:
      "Dijital kampanyaların mağaza enerjisini yansıtamaması, düşük organik etkileşim ve marka dilinde tutarsızlık.",
    beklenenCiktilar:
      "Sosyal medya etkileşim oranında +%25 artış, dijital kampanyadan mağaza/web trafiğine dönüşüm artışı.",
    olcumYontemi:
      "Atölye içi örnek içerik üretimi + kampanya etkileşim/tıklama (CTR) metrikleri (L2-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-10",
    baslik: "Çevik Perakende (Agile Retail) ve Hızlı Deney Tasarımı",
    globalBaslik: "Agile Leadership & Rapid Experimentation",
    kaynakKurum: "MIT Sloan / Scrum.org / McKinsey",
    kaynakUrl: "https://www.coursera.org/specializations/agile-development",
    kategori: "Çeviklik & İnovasyon",
    hedefKitle: "Merkez Proje Yöneticileri, Kategori, BT, Pazarlama, Bölge Müdürleri",
    sure: "6 Saat",
    format: "Sprint Simülasyonu",
    moduller: [
      "Modül 1: Uzun Planlama Döngülerinden 2 Haftalık Çevik Sprintlere Geçiş",
      "Modül 2: Pilot Mağaza Testleri (A/B Deneyleri) ile Riski Küçültüp Hız Kazanma",
      "Modül 3: Departmanlar Arası Çapraz Fonksiyonel Çalışma ve Engel Kaldırma",
      "Modül 4: Retrospektif Kültürü: Hızlı Öğren, Sadeleştir, Ölçekle",
    ],
    agirlik: { y1: 15, y2: 10, y3: 25, y4: 45, y5: 5 },
    eslesmeGerekcesi:
      "Değişime hızlı uyum, sadeleştirme ve hız kazandırmayı (YET-04 %45) çapraz ekip iş birliğiyle (YET-03 %25) destekler.",
    yoksunluklar:
      "Bürokratik onay süreçleri nedeniyle sezon fırsatlarını kaçırma, departman siloları, başarısızlıktan korkarak deneyememe.",
    beklenenCiktilar:
      "Yeni kampanya ve proje devreye alma süresinde (Time-to-Market) %25-35 kısalma.",
    olcumYontemi:
      "90 gün içinde en az 1 çapraz ekip pilot sprintinin tamamlanma süresi ve başarı metriği (L3-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-11",
    baslik: "Nöro-Deneyim ve Davranışsal Ekonomi ile Müşteri Karar Psikolojisi",
    globalBaslik: "Behavioral Economics & Consumer Decision Science",
    kaynakKurum: "Duke University / University of Toronto (Coursera)",
    kaynakUrl: "https://www.coursera.org/learn/behavioral-economics",
    kategori: "Müşteri Psikolojisi & Satış",
    hedefKitle: "Satış, Pazarlama, Görsel Düzenleme, Fiyatlandırma, E-Ticaret",
    sure: "4 Saat",
    format: "İnteraktif Vaka & Deney Atölyesi",
    moduller: [
      "Modül 1: Müşteri Beyni Nasıl Karar Verir? (Sistem 1 vs. Sistem 2)",
      "Modül 2: Çapalama, Seçenek Paradoksu ve Kayıptan Kaçınma İlkeleri",
      "Modül 3: Mağaza İçi ve Web Sayfasında Etik Dürtme (Nudge) Tasarımı",
      "Modül 4: Manipülasyon Değil Güven: Müşteri Lehine Karar Kolaylaştırma",
    ],
    agirlik: { y1: 45, y2: 15, y3: 5, y4: 20, y5: 15 },
    eslesmeGerekcesi:
      "Müşterinin karar alma psikolojisini derinlemesine anlayarak değer yaratmayı (YET-01 %45) etik sınırlar içinde (YET-05 %15) öğretir.",
    yoksunluklar:
      "Müşteriye çok fazla seçenek sunup karar yorgunluğu yaratma, görsel ve fiyat algısını yönetememe.",
    beklenenCiktilar:
      "Müşteri dönüşüm oranında +%5-8 artış, kararsız müşteri kapanış süresinde kısalma.",
    olcumYontemi:
      "Pilot mağaza/sayfa A/B dönüşüm oranı testi ve saha gözlem formu (L3-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-12",
    baslik: "Ticari Sağduyu ve Kârlılık Simülasyonu: Mağaza & Kategori P&L Yönetimi",
    globalBaslik: "Retail Financial Acumen & Merchandising Profitability",
    kaynakKurum: "Wharton / NRF / Harvard Business Publishing",
    kaynakUrl: "https://nrf.com/career-center/rise-up",
    kategori: "Ticari Yetkinlik & Finans",
    hedefKitle: "Bölge Müdürleri, Mağaza Müdürleri, Kategori & Satın Alma Uzmanları",
    sure: "6 Saat",
    format: "İş Simülasyonu (Masaüstü / Dijital Oyun)",
    moduller: [
      "Modül 1: Ciro vs. Kârlılık: İndirim, İade ve Stok Maliyetinin P&L'e Etkisi",
      "Modül 2: Metrekare Verimliliği, Personel Verimliliği ve Açık-Alım (Open-to-Buy)",
      "Modül 3: Sezon İçi Markdown (İndirim) Kararlarının Matematiksel Modellemesi",
      "Modül 4: Canlı Mağaza & Kategori Kârlılık Simülasyon Yarışması",
    ],
    agirlik: { y1: 15, y2: 15, y3: 10, y4: 50, y5: 10 },
    eslesmeGerekcesi:
      "Ticari sağduyu, sorumluluk alma ve somut sonuç üretmeyi (YET-04 %50) finansal hesap verebilirlikle (YET-05 %10) doğrudan geliştirir.",
    yoksunluklar:
      "Sadece ciroya odaklanıp brüt kâr marjını eritme, stok maliyetini ve gider yönetimini okuyamama.",
    beklenenCiktilar:
      "Brüt kâr marjında +%1,5-3 puan koruma, gereksiz indirim ve stok fazlasında azalma.",
    olcumYontemi:
      "Simülasyon kârlılık skoru + takip eden çeyrekte mağaza/kategori brüt kâr gerçekleşmesi (L2-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-13",
    baslik: "Görsel Mağazacılık 4.0: Isı Haritaları ve Duyusal Deneyim Tasarımı",
    globalBaslik: "Visual Merchandising & Experiential Retail Design",
    kaynakKurum: "London College of Fashion / BoF",
    kaynakUrl: "https://www.arts.ac.uk/colleges/london-college-of-fashion",
    kategori: "Görsel Düzenleme & Marka",
    hedefKitle: "Görsel Düzenleme, Mağaza Müdürleri, RSD, Marka Ekipleri",
    sure: "6 Saat",
    format: "Saha & Mağaza Uygulamalı",
    moduller: [
      "Modül 1: Vitrinin 3 Saniye Kuralı: Yaya Trafiğini Mağazaya Çekme Bilimi",
      "Modül 2: Mağaza İçi Müşteri Akışı, Soğuk Bölgeleri Canlandırma ve Isı Haritası Okuma",
      "Modül 3: Renk Bloklama, Hikâye Masaları ve Çapraz Kombin Yerleşimi",
      "Modül 4: Pierre Cardin / Cacharel / U.S. Polo Assn. Marka Standartları Denetimi",
    ],
    agirlik: { y1: 35, y2: 45, y3: 5, y4: 15, y5: 0 },
    eslesmeGerekcesi:
      "Marka estetiği ve detaylara özen göstermeyi (YET-02 %45) mağaza içi müşteri keşif deneyimiyle (YET-01 %35) birleştirir.",
    yoksunluklar:
      "Standart dışı reyon dizilimi, düşük vitrin giriş oranı, soğuk bölgelerde ürünlerin satılmadan kalması.",
    beklenenCiktilar:
      "Mağaza giriş (footfall) dönüşümünde +%8-12 artış, görsel denetim skorlarında %90+ uyum.",
    olcumYontemi:
      "Eğitim öncesi/sonrası mağaza görsel denetim puanı ve vitrin/masa ürün satış hızı (L3-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-14",
    baslik: "Kriz Anında Liderlik, Bilişsel Esneklik ve Tükenmişlik Kalkanı",
    globalBaslik: "Resilient Leadership & Cognitive Agility Under Pressure",
    kaynakKurum: "Yale / Penn Positive Psychology / Harvard",
    kaynakUrl: "https://www.coursera.org/specializations/positivepsychology",
    kategori: "Yılmazlık & Liderlik",
    hedefKitle: "Tüm Yöneticiler, Yoğun Sezon Saha Liderleri, Merkez Uzmanları",
    sure: "4 Saat",
    format: "İnteraktif Atölye",
    moduller: [
      "Modül 1: Yüksek Baskı ve Sezon Piklerinde Beynin Stres Tepkisini Yönetmek",
      "Modül 2: Bilişsel Yeniden Çerçeveleme ve Belirsizlikte Net Karar Alma",
      "Modül 3: Ekip İçi Duygusal Bulaşmayı Yönetme ve Sakin Liderlik Duruşu",
      "Modül 4: Kişisel Enerji ve Odak Protokolü (Mikro-Yenilenme Alışkanlıkları)",
    ],
    agirlik: { y1: 5, y2: 5, y3: 35, y4: 35, y5: 20 },
    eslesmeGerekcesi:
      "Zorluklar karşısında kararlılığı korumayı (YET-04 %35), ekibe dingin destek vermeyi (YET-03 %35) ve tutarlı liderlik duruşunu (YET-05 %20) geliştirir.",
    yoksunluklar:
      "Yoğun kampanya/sezon dönemlerinde panik kararlar, ekip içi gerginlik, tükenmişlik ve devamsızlık artışı.",
    beklenenCiktilar:
      "Yüksek baskı dönemlerinde ekip memnuniyetinde istikrar, yönetici karar kalitesinde ve odak süresinde artış.",
    olcumYontemi:
      "Stres/yılmazlık öz-değerlendirme envanteri (ön-test/son-test) ve 60 günlük ekip nabız anketi (L2-L3).",
    dosyaAdi: "",
  },
  {
    kod: "INO-15",
    baslik: "Radikal Şeffaflık ve Geliştiren Geri Bildirim Sanatı",
    globalBaslik: "Radical Candor & Coaching Feedback Mastery",
    kaynakKurum: "Kim Scott / Center for Creative Leadership (CCL)",
    kaynakUrl: "https://www.ccl.org/articles/leading-effectively-articles/",
    kategori: "İletişim & Koçluk",
    hedefKitle: "Tüm Yöneticiler, RSD, Takım Liderleri, İK İş Ortakları",
    sure: "4 Saat",
    format: "Canlı Senaryo & Simülasyon",
    moduller: [
      "Modül 1: Kişisel Özen + Doğrudan Meydan Okuma: Radikal Şeffaflık Matrisi",
      "Modül 2: SBI (Durum-Davranış-Etki) Modeli ile Yargısız ve Somut Geri Bildirim",
      "Modül 3: Savunmaya Geçen Çalışanla Zor Konuşmaları Güvenle Yönetmek",
      "Modül 4: Geri Bildirim Almak: Liderin Kendi Kör Noktalarını Açması",
    ],
    agirlik: { y1: 5, y2: 5, y3: 50, y4: 10, y5: 30 },
    eslesmeGerekcesi:
      "Geri bildirimden yararlanma ve birlikte gelişimi (YET-03 %50) açık, dürüst ve şeffaf iletişimle (YET-05 %30) birleştirir.",
    yoksunluklar:
      "Performans sorunlarının yıl sonuna kadar ertelenmesi, kırıcı eleştiri veya aşırı çekingenlik nedeniyle gelişimin durması.",
    beklenenCiktilar:
      "Düzenli 1-1 geri bildirim görüşme oranında %85+ yaygınlaşma, performans gelişim hızında artış.",
    olcumYontemi:
      "Eğitim içi rol oynama rubriği + 60 gün sonra çalışanların 'Yöneticimden geliştirici geri bildirim alıyorum' skoru (L2-L3).",
    dosyaAdi: "",
  },
  {
    kod: "INO-16",
    baslik: "Veri Odaklı Tedarik Zinciri, Talep Tahminleme ve Hızlı Moda Çevikliği",
    globalBaslik: "Supply Chain Analytics & Fashion Operations",
    kaynakKurum: "MITx Supply Chain / Rutgers (Coursera)",
    kaynakUrl: "https://www.coursera.org/specializations/supply-chain-management",
    kategori: "Operasyon & Tedarik Zinciri",
    hedefKitle: "Tedarik Zinciri, Lojistik, Planlama, Üretim, Satın Alma",
    sure: "6 Saat",
    format: "Vaka + Süreç Simülasyonu",
    moduller: [
      "Modül 1: Hazır Giyimde Talep Tahmin Hatalarının Maliyeti (Yok Satma vs. Fazla Stok)",
      "Modül 2: Tedarik Süresi (Lead Time) Kısaltma ve Darboğaz Yönetimi",
      "Modül 3: Depo-Mağaza İkmal (Replenishment) Optimizasyonu ve Veri Akışı",
      "Modül 4: Tedarikçi Risk Yönetimi ve Kriz Senaryo Planlaması",
    ],
    agirlik: { y1: 20, y2: 10, y3: 10, y4: 50, y5: 10 },
    eslesmeGerekcesi:
      "Veriye dayalı planlama, sadeleştirme ve hız kazandırmayı (YET-04 %50) doğru ürünün doğru zamanda müşteriye ulaşmasıyla (YET-01 %20) bağlar.",
    yoksunluklar:
      "Beden kırılmaları (size-out), geç mağaza sevkiyatı, yüksek depo stok maliyeti ve departmanlar arası bilgi kopukluğu.",
    beklenenCiktilar:
      "Mağaza kritik beden bulunurluk oranında +%6-10 artış, stok devir süresinde iyileşme.",
    olcumYontemi:
      "Eğitim sonrası 1 çeyreklik beden bulunurluk (in-stock rate) ve zamanında teslimat (OTIF) KPI'ları (L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-17",
    baslik: "Kazan-Kazan Stratejik Müzakere ve Tedarikçi/Paydaş İlişkileri",
    globalBaslik: "Successful Negotiation: Essential Strategies and Skills",
    kaynakKurum: "University of Michigan / Harvard PON",
    kaynakUrl: "https://www.coursera.org/learn/negotiation-skills",
    kategori: "İş Geliştirme & İletişim",
    hedefKitle: "Satın Alma, Toptan Satış, Kiralama/AVM, Finans, Yöneticiler",
    sure: "6 Saat",
    format: "Müzakere Simülasyonu",
    moduller: [
      "Modül 1: Hazırlık Mimarisi: BATNA, ZOPA ve Güç Dengesi Analizi",
      "Modül 2: Fiyat Odaklı Pazarlıktan Değer Yaratan Müzakereye Geçiş",
      "Modül 3: Zor Tedarikçi, AVM ve Kurumsal Müşteri Masalarında İkna Taktikleri",
      "Modül 4: Uzun Vadeli Güven İnşası ve Sözleşme Sonrası İlişki Yönetimi",
    ],
    agirlik: { y1: 15, y2: 10, y3: 10, y4: 35, y5: 30 },
    eslesmeGerekcesi:
      "Ticari sağduyu ve sonuç odaklılığı (YET-04 %35) dürüst, ilkeli ve uzun vadeli güvene dayalı ortaklıklarla (YET-05 %30) dengeler.",
    yoksunluklar:
      "Hazırlıksız masaya oturma, gereksiz taviz verme veya agresif pazarlık sonucu uzun vadeli iş ortaklığını zedeleme.",
    beklenenCiktilar:
      "Satın alma ve kiralama görüşmelerinde ölçülebilir maliyet avantajı (%2-5) ve yüksek paydaş memnuniyeti.",
    olcumYontemi:
      "Simülasyon performans puanı + takip eden 2 çeyrekteki anlaşma tasarruf/koşul iyileşme raporu (L2-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-18",
    baslik: "Tasarım Odaklı Düşünme (Design Thinking) ile Müşteri İnovasyonu",
    globalBaslik: "Design Thinking for Innovation & Service Design",
    kaynakKurum: "IDEO U / University of Virginia Darden (Coursera)",
    kaynakUrl: "https://www.coursera.org/learn/uva-darden-design-thinking-innovation",
    kategori: "İnovasyon & Müşteri Deneyimi",
    hedefKitle: "Ürün Geliştirme, Tasarım, Pazarlama, E-Ticaret, İK, Mağaza Müdürleri",
    sure: "6 Saat",
    format: "Prototipleme Sprint Atölyesi",
    moduller: [
      "Modül 1: Empati Haritası: Müşterinin Söylemediği İhtiyacı Sahada Gözlemlemek",
      "Modül 2: Doğru Problemi Tanımlama ('Nasıl Yapabiliriz?' Çerçevesi)",
      "Modül 3: Hızlı Fikir Üretimi ve Düşük Maliyetli Prototip Tasarımı",
      "Modül 4: Gerçek Müşteri/Çalışan ile Test ve İterasyon Sunumu",
    ],
    agirlik: { y1: 40, y2: 15, y3: 20, y4: 25, y5: 0 },
    eslesmeGerekcesi:
      "Müşteriyi anlama ve müşteri odaklı yenilikçi çözümler geliştirmeyi (YET-01 %40) inisiyatif ve yaratıcı alternatif üretimiyle (YET-04 %25) destekler.",
    yoksunluklar:
      "Alışılmış kalıplarla sorun çözmeye çalışma, masa başında müşteri varsayımı yapma, yeni fikirlerin hayata geçememesi.",
    beklenenCiktilar:
      "Her atölyeden Aydınlı operasyonunda test edilebilir en az 3 somut iyileştirme prototipi çıkması.",
    olcumYontemi:
      "Atölye sonu prototip jürisi + 60 gün içinde sahada pilot uygulanan fikir sayısı (L2-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-19",
    baslik: "Siber Hijyen, KVKK ve Yapay Zekâ Çağında Kurumsal Güven",
    globalBaslik: "Cybersecurity for Everyone & Data Privacy Ethics",
    kaynakKurum: "University of Maryland / Google Cybersecurity (Coursera)",
    kaynakUrl: "https://www.coursera.org/learn/cybersecurity-for-everyone",
    kategori: "Etik, Uyum & Güvenlik",
    hedefKitle: "Tüm Merkez, Mağaza, E-Ticaret ve Lojistik Çalışanları",
    sure: "2 Saat",
    format: "E-Öğrenme + İnteraktif Phishing Simülasyonu",
    moduller: [
      "Modül 1: Sosyal Mühendislik, Oltalama (Phishing) ve Deepfake Dolandırıcılıkları",
      "Modül 2: Mağaza Kasa ve Müşteri Kişisel Verilerinin (KVKK) Korunması",
      "Modül 3: Kurumsal Veriyi Halka Açık Yapay Zekâ Araçlarına Sızdırmama Kuralları",
      "Modül 4: Şüpheli Durumda 60 Saniyede Bildirim ve Hesap Verebilirlik",
    ],
    agirlik: { y1: 10, y2: 10, y3: 5, y4: 10, y5: 65 },
    eslesmeGerekcesi:
      "Dürüst, ilkeli, hesap verebilir davranma ve müşteri/kurum verisinde güveni koruma (YET-05 %65) yetkinliğinin dijital sigortasıdır.",
    yoksunluklar:
      "Oltalama e-postalarına tıklama, müşteri telefon/e-posta verisini güvensiz paylaşma, gizli Excel tablolarını harici YZ'ye yükleme.",
    beklenenCiktilar:
      "Phishing simülasyonu tıklama oranında %70+ düşüş, KVKK ve veri güvenliği ihlal riskinde belirgin azalma.",
    olcumYontemi:
      "Eğitim sonu bilgi testi (%85 geçme) + çeyreklik BT phishing simülasyon raporları (L2-L4).",
    dosyaAdi: "",
  },
  {
    kod: "INO-20",
    baslik: "Kültürlerarası İletişim ve Küresel Moda Markası Temsili (CQ)",
    globalBaslik: "Cultural Intelligence (CQ) & Global Luxury Retail Service",
    kaynakKurum: "Cultural Intelligence Center / INSEAD",
    kaynakUrl: "https://culturalq.com/",
    kategori: "Global Yetkinlik & Müşteri Deneyimi",
    hedefKitle: "Turistik/A+ Mağazalar, Yurtdışı Operasyonlar, İhracat, Marka Yönetimi",
    sure: "4 Saat",
    format: "Vaka & İletişim Atölyesi",
    moduller: [
      "Modül 1: Kültürel Zekâ (CQ) Nedir? Uluslararası Müşteri Beklenti Haritası",
      "Modül 2: Orta Doğu, Avrupa, CIS ve Asya Müşteri Profillerinde Hizmet İncelikleri",
      "Modül 3: Dil Bariyerini Aşan Beden Dili, Nezaket ve Global Satış İngilizcesi Kalıpları",
      "Modül 4: Aydınlı Markalarını Uluslararası Arenada Temsil Standartları",
    ],
    agirlik: { y1: 40, y2: 30, y3: 20, y4: 5, y5: 5 },
    eslesmeGerekcesi:
      "Farklı kültürlerden müşterileri derinlemesine anlamayı (YET-01 %40), küresel marka değerini korumayı (YET-02 %30) ve farklılıklara saygıyı (YET-03 %20) güçlendirir.",
    yoksunluklar:
      "Yabancı müşterilerle iletişim çekingenliği, kültürel yanlış anlamalar nedeniyle yüksek sepet potansiyelini kaçırma.",
    beklenenCiktilar:
      "Tax-free / yabancı müşteri dönüşüm oranında +%12-15 artış, uluslararası operasyonlarda paydaş uyumu.",
    olcumYontemi:
      "Turistik/A+ mağazalarda tax-free işlem hacmi ve yabancı müşteri memnuniyet geri bildirimi (L4).",
    dosyaAdi: "",
  },
];

for (const e of INOVATIF_EGITIMLER) {
  e.dosyaAdi = `${e.kod}_${slugOlustur(e.baslik)}.pptx`;
}

// ---------------------------------------------------------
// 2) PPTX FRAGMAN SUNUMLARI ÜRETİCİ
// ---------------------------------------------------------
async function fragmanSunumUret(e: InovatifEgitim): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "Aydınlı Akademi";
  pptx.company = "Aydınlı Grup";
  pptx.title = e.baslik;
  pptx.subject = `${e.kod} — Eğitim Fragmanı`;

  const NAVY = "37517E";
  const DARK_NAVY = "223557";
  const SKY = "47B2E4";
  const LIGHT_BG = "F5F6F8";
  const TEXT = "2C3E50";
  const MUTED = "64748B";
  const WHITE = "FFFFFF";

  // SLAYT 1: KAPAK
  const s1 = pptx.addSlide();
  s1.background = { color: DARK_NAVY };
  s1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.22, h: 7.5, fill: { color: SKY } });
  s1.addText("AYDINLI AKADEMİ  |  2027 EĞİTİM FRAGMANI", {
    x: 0.7,
    y: 0.65,
    w: 11.5,
    h: 0.4,
    fontSize: 12,
    bold: true,
    color: SKY,
    fontFace: "Arial",
  });
  s1.addText(e.baslik, {
    x: 0.7,
    y: 1.4,
    w: 11.8,
    h: 1.8,
    fontSize: 32,
    bold: true,
    color: WHITE,
    fontFace: "Arial",
  });
  s1.addText(`Global Referans: ${e.globalBaslik} (${e.kaynakKurum})`, {
    x: 0.7,
    y: 3.45,
    w: 11.5,
    h: 0.6,
    fontSize: 15,
    italic: true,
    color: "CBD5E1",
    fontFace: "Arial",
  });

  // Bilgi kutuları
  const metaBoxes = [
    { label: "KOD & KATEGORİ", val: `${e.kod} • ${e.kategori}` },
    { label: "SÜRE & FORMAT", val: `${e.sure} • ${e.format}` },
    { label: "HEDEF KİTLE", val: e.hedefKitle },
  ];
  metaBoxes.forEach((b, idx) => {
    const x = 0.7 + idx * 4.05;
    s1.addShape(pptx.ShapeType.roundRect, {
      x,
      y: 4.7,
      w: 3.85,
      h: 1.5,
      fill: { color: NAVY },
      line: { color: SKY, width: 1 },
    });
    s1.addText(b.label, {
      x: x + 0.18,
      y: 4.85,
      w: 3.5,
      h: 0.3,
      fontSize: 10,
      bold: true,
      color: SKY,
      fontFace: "Arial",
    });
    s1.addText(b.val, {
      x: x + 0.18,
      y: 5.2,
      w: 3.5,
      h: 0.85,
      fontSize: 12,
      color: WHITE,
      fontFace: "Arial",
    });
  });

  s1.addText("Pierre Cardin  •  Cacharel  •  U.S. Polo Assn.  |  Aydınlı Grup Stratejik Yetkinlik Kataloğu", {
    x: 0.7,
    y: 6.85,
    w: 11.8,
    h: 0.35,
    fontSize: 10,
    color: "94A3B8",
    fontFace: "Arial",
  });

  // SLAYT 2: NEDEN BU EĞİTİM? (YOKSUNLUKLAR & ÇÖZÜM)
  const s2 = pptx.addSlide();
  s2.background = { color: LIGHT_BG };
  s2.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.95, fill: { color: NAVY } });
  s2.addText(`${e.kod}  |  Neden Bu Eğitim? Hangi Boşluğu Kapatır?`, {
    x: 0.6,
    y: 0.22,
    w: 12,
    h: 0.5,
    fontSize: 20,
    bold: true,
    color: WHITE,
    fontFace: "Arial",
  });

  // Sol kart: Davranış ve Beceri Yoksunlukları
  s2.addShape(pptx.ShapeType.roundRect, {
    x: 0.6,
    y: 1.35,
    w: 5.9,
    h: 4.8,
    fill: { color: WHITE },
    line: { color: "E2E8F0", width: 1 },
  });
  s2.addShape(pptx.ShapeType.rect, { x: 0.6, y: 1.35, w: 5.9, h: 0.1, fill: { color: "E11D48" } });
  s2.addText("GİDERİLEN DAVRANIŞ & BECERİ YOKSUNLUĞU", {
    x: 0.9,
    y: 1.65,
    w: 5.3,
    h: 0.4,
    fontSize: 13,
    bold: true,
    color: "BE123C",
    fontFace: "Arial",
  });
  s2.addText(e.yoksunluklar, {
    x: 0.9,
    y: 2.2,
    w: 5.3,
    h: 3.5,
    fontSize: 15,
    color: TEXT,
    fontFace: "Arial",
    valign: "top",
  });

  // Sağ kart: Beklenen Somut Çıktılar
  s2.addShape(pptx.ShapeType.roundRect, {
    x: 6.85,
    y: 1.35,
    w: 5.9,
    h: 4.8,
    fill: { color: WHITE },
    line: { color: "E2E8F0", width: 1 },
  });
  s2.addShape(pptx.ShapeType.rect, { x: 6.85, y: 1.35, w: 5.9, h: 0.1, fill: { color: "10B981" } });
  s2.addText("EĞİTİM SONRASI BEKLENEN SOMUT ÇIKTILAR", {
    x: 7.15,
    y: 1.65,
    w: 5.3,
    h: 0.4,
    fontSize: 13,
    bold: true,
    color: "047857",
    fontFace: "Arial",
  });
  s2.addText(e.beklenenCiktilar, {
    x: 7.15,
    y: 2.2,
    w: 5.3,
    h: 3.5,
    fontSize: 15,
    color: TEXT,
    fontFace: "Arial",
    valign: "top",
  });

  s2.addText(`Global Kaynak: ${e.kaynakUrl}`, {
    x: 0.6,
    y: 6.65,
    w: 12.1,
    h: 0.4,
    fontSize: 10,
    color: MUTED,
    fontFace: "Arial",
  });

  // SLAYT 3: MODÜL VE İÇERİK HARİTASI
  const s3 = pptx.addSlide();
  s3.background = { color: LIGHT_BG };
  s3.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.95, fill: { color: NAVY } });
  s3.addText(`${e.kod}  |  Eğitim Modülleri ve Uygulama Akışı`, {
    x: 0.6,
    y: 0.22,
    w: 12,
    h: 0.5,
    fontSize: 20,
    bold: true,
    color: WHITE,
    fontFace: "Arial",
  });

  e.moduller.forEach((m, idx) => {
    const y = 1.35 + idx * 1.32;
    s3.addShape(pptx.ShapeType.roundRect, {
      x: 0.6,
      y,
      w: 12.1,
      h: 1.08,
      fill: { color: WHITE },
      line: { color: "CBD5E1", width: 1 },
    });
    s3.addShape(pptx.ShapeType.roundRect, {
      x: 0.8,
      y: y + 0.2,
      w: 0.72,
      h: 0.68,
      fill: { color: SKY },
    });
    s3.addText(`0${idx + 1}`, {
      x: 0.8,
      y: y + 0.2,
      w: 0.72,
      h: 0.68,
      fontSize: 18,
      bold: true,
      color: WHITE,
      align: "center",
      valign: "middle",
      fontFace: "Arial",
    });
    s3.addText(m, {
      x: 1.75,
      y: y + 0.15,
      w: 10.7,
      h: 0.78,
      fontSize: 15,
      bold: false,
      color: TEXT,
      valign: "middle",
      fontFace: "Arial",
    });
  });

  // SLAYT 4: YETKİNLİK EŞLEŞME PROFİLİ
  const s4 = pptx.addSlide();
  s4.background = { color: LIGHT_BG };
  s4.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.95, fill: { color: NAVY } });
  s4.addText(`${e.kod}  |  Aydınlı Grup Yetkinlik Katkı Profili (%)`, {
    x: 0.6,
    y: 0.22,
    w: 12,
    h: 0.5,
    fontSize: 20,
    bold: true,
    color: WHITE,
    fontFace: "Arial",
  });

  const yetList = [
    { ad: "YET-01  Müşteriyle Başlarız", val: e.agirlik.y1 },
    { ad: "YET-02  Markalarımıza Sahip Çıkarız", val: e.agirlik.y2 },
    { ad: "YET-03  İnsanımızla Büyürüz", val: e.agirlik.y3 },
    { ad: "YET-04  Cesaretle Karar Alır, Sonuç Üretiriz", val: e.agirlik.y4 },
    { ad: "YET-05  Güvenle Hareket Ederiz", val: e.agirlik.y5 },
  ];

  yetList.forEach((item, idx) => {
    const y = 1.45 + idx * 0.85;
    s4.addText(item.ad, {
      x: 0.6,
      y,
      w: 4.8,
      h: 0.5,
      fontSize: 13,
      bold: true,
      color: TEXT,
      valign: "middle",
      fontFace: "Arial",
    });
    // Arka bar
    s4.addShape(pptx.ShapeType.roundRect, {
      x: 5.55,
      y: y + 0.1,
      w: 6.0,
      h: 0.32,
      fill: { color: "E2E8F0" },
    });
    // Dolu bar
    if (item.val > 0) {
      s4.addShape(pptx.ShapeType.roundRect, {
        x: 5.55,
        y: y + 0.1,
        w: Math.max(0.25, (6.0 * item.val) / 100),
        h: 0.32,
        fill: { color: item.val >= 35 ? NAVY : SKY },
      });
    }
    s4.addText(`%${item.val}`, {
      x: 11.75,
      y,
      w: 1.0,
      h: 0.5,
      fontSize: 14,
      bold: true,
      color: NAVY,
      valign: "middle",
      fontFace: "Arial",
    });
  });

  s4.addShape(pptx.ShapeType.roundRect, {
    x: 0.6,
    y: 5.8,
    w: 12.1,
    h: 1.25,
    fill: { color: WHITE },
    line: { color: SKY, width: 1.5 },
  });
  s4.addText(`Eşleşme Gerekçesi: ${e.eslesmeGerekcesi}`, {
    x: 0.85,
    y: 5.95,
    w: 11.6,
    h: 0.95,
    fontSize: 13,
    color: TEXT,
    valign: "middle",
    fontFace: "Arial",
  });

  // SLAYT 5: ÖLÇÜMLEME & ETKİ DOĞRULAMA
  const s5 = pptx.addSlide();
  s5.background = { color: DARK_NAVY };
  s5.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.14, fill: { color: SKY } });
  s5.addText(`${e.kod}  |  Ölçümleme, KPI ve Pilot Uygulama Planı`, {
    x: 0.7,
    y: 0.6,
    w: 11.8,
    h: 0.6,
    fontSize: 22,
    bold: true,
    color: WHITE,
    fontFace: "Arial",
  });

  s5.addShape(pptx.ShapeType.roundRect, {
    x: 0.7,
    y: 1.6,
    w: 11.9,
    h: 2.1,
    fill: { color: NAVY },
    line: { color: SKY, width: 1 },
  });
  s5.addText("KIRKPATRICK ÖLÇÜMLEME VE KPI MODELİ", {
    x: 1.0,
    y: 1.8,
    w: 11.3,
    h: 0.35,
    fontSize: 12,
    bold: true,
    color: SKY,
    fontFace: "Arial",
  });
  s5.addText(e.olcumYontemi, {
    x: 1.0,
    y: 2.25,
    w: 11.3,
    h: 1.25,
    fontSize: 16,
    color: WHITE,
    fontFace: "Arial",
  });

  const adimlar = [
    { t: "1. Hafta — Pilot Seçimi", d: "Hedef kitle ve kontrol grubu KPI baz değerlerinin kayıt altına alınması" },
    { t: "2. Hafta — Atölye & Uygulama", d: "Gerçek Aydınlı vakalarıyla interaktif eğitim ve eylem planı teslimi" },
    { t: "30-90. Gün — Etki Ölçümü", d: "Satış/verim KPI değişiminin ölçülüp tüm gruba ölçeklenmesi" },
  ];
  adimlar.forEach((a, idx) => {
    const x = 0.7 + idx * 4.05;
    s5.addShape(pptx.ShapeType.roundRect, {
      x,
      y: 4.15,
      w: 3.8,
      h: 2.2,
      fill: { color: "1E293B" },
      line: { color: "475569", width: 1 },
    });
    s5.addText(a.t, {
      x: x + 0.2,
      y: 4.35,
      w: 3.4,
      h: 0.45,
      fontSize: 13,
      bold: true,
      color: SKY,
      fontFace: "Arial",
    });
    s5.addText(a.d, {
      x: x + 0.2,
      y: 4.9,
      w: 3.4,
      h: 1.25,
      fontSize: 12,
      color: "E2E8F0",
      fontFace: "Arial",
    });
  });

  await pptx.writeFile({ fileName: path.join(FRAGMAN_KLASORU, e.dosyaAdi) });
}

// ---------------------------------------------------------
// 3) İÇ EĞİTİM YETKİNLİK SKORLAMA MOTORU (62 GERÇEK EĞİTİM)
// ---------------------------------------------------------
function icEgitimAnalizEt(ad: string, icerik: string, profil: string): {
  agirlik: YetkinlikAgirlik;
  gerekce: string;
  yoksunluk: string;
  cikti: string;
  olcum: string;
  kategori: string;
} {
  const metin = `${ad} ${icerik} ${profil}`.toLocaleLowerCase("tr-TR");

  if (metin.includes("şikayet") || metin.includes("müşteri dönüşüm") || metin.includes("müşteri deneyimi")) {
    return {
      agirlik: { y1: 50, y2: 15, y3: 10, y4: 15, y5: 10 },
      gerekce: "Müşteri sorunlarını hızla çözme, memnuniyeti ve dönüşümü artırma davranışını (YET-01) doğrudan güçlendirir.",
      yoksunluk: "Şikâyet anında savunmacı tutum, kararsız müşteriyi mağazadan boş çıkarma, müşteri kaybı.",
      cikti: "Müşteri dönüşüm oranında artış, şikâyetin sadakate dönme oranında iyileşme.",
      olcum: "Mağaza dönüşüm oranı (CR), NPS ve müşteri şikâyet çözüm süresi (L4).",
      kategori: "Satış & Müşteri Deneyimi",
    };
  }
  if (metin.includes("ilave satış") || metin.includes("satışta başarının") || metin.includes("satış ve hizmet") || metin.includes("nöro satış") || metin.includes("exclusive") || metin.includes("premium satış")) {
    return {
      agirlik: { y1: 45, y2: 25, y3: 5, y4: 20, y5: 5 },
      gerekce: "Müşteri ihtiyacını doğru okuyup değer önerisi sunmayı (YET-01) marka algısı (YET-02) ve satış sonucuyla (YET-04) birleştirir.",
      yoksunluk: "Tek üründe kalma, pasif satış yaklaşımı, çapraz ürün önerememe ve düşük sepet tutarı.",
      cikti: "Fiş başı ürün adedinde (UPT) ve ortalama sepet tutarında (ATV) ölçülebilir artış.",
      olcum: "Eğitim öncesi/sonrası 60 günlük UPT, ATV ve gizli müşteri skoru (L4).",
      kategori: "Satış & Müşteri Deneyimi",
    };
  }
  if (metin.includes("tekstil") || metin.includes("ürün bilgisi") || metin.includes("ürünlerin dili") || metin.includes("denim") || metin.includes("stil matematiği") || metin.includes("kurumsal imaj")) {
    return {
      agirlik: { y1: 30, y2: 50, y3: 5, y4: 10, y5: 5 },
      gerekce: "Ürün, kumaş ve stil uzmanlığıyla marka kalitesini sahada temsil etmeyi (YET-02) ve müşteriye güvenle danışmanlık vermeyi (YET-01) sağlar.",
      yoksunluk: "Kumaş/bakım sorularına yanıt verememe, ürün değerini anlatamama, marka standartlarından kopuk temsil.",
      cikti: "Müşteriye doğru ürün önerisi, iade oranında düşüş ve marka algısında güçlenme.",
      olcum: "Ürün bilgisi ön/son testi (%85 hedef) ve kalite kaynaklı iade oranı takibi (L2-L4).",
      kategori: "Ürün, Tekstil & Marka",
    };
  }
  if (metin.includes("oryantasyon") || metin.includes("yeni mağaza açılış") || metin.includes("işbaşı")) {
    return {
      agirlik: { y1: 25, y2: 35, y3: 20, y4: 10, y5: 10 },
      gerekce: "Yeni başlayan çalışanların Aydınlı markalarını tanımasını (YET-02), müşteri kültürünü (YET-01) ve ekip uyumunu (YET-03) hızlandırır.",
      yoksunluk: "Kurum/marka değerlerini bilmeme, uzun adaptasyon süresi, ilk 90 günde işten ayrılma riski.",
      cikti: "İşe adaptasyon süresinde %30 kısalma ve ilk 90 gün elde tutma oranında artış.",
      olcum: "30. ve 90. gün oryantasyon değerlendirmesi ve yeni başlayan turnover oranı (L2-L4).",
      kategori: "Oryantasyon & Kurum Kültürü",
    };
  }
  if (metin.includes("perakende matematiği") || metin.includes("rakip analizi") || metin.includes("excel") || metin.includes("5s") || metin.includes("hibrit zekâ")) {
    return {
      agirlik: { y1: 10, y2: 10, y3: 15, y4: 55, y5: 10 },
      gerekce: "Veriye dayalı analiz, operasyonel sadeleştirme ve ticari sağduyu ile sonuç üretme yetkinliğini (YET-04) doğrudan besler.",
      yoksunluk: "KPI'ları yorumlayamama, manuel tablo hataları, dağınık depo/süreç yönetimi ve yavaş karar alma.",
      cikti: "Raporlama hızında artış, doğru KPI yorumu ve operasyonel verimlilik kazanımı.",
      olcum: "Uygulamalı sınav/vaka puanı ve operasyonel hata/zaman tasarrufu ölçümü (L2-L3).",
      kategori: "Analitik, Veri & Operasyon",
    };
  }
  if (metin.includes("4857") || metin.includes("iş kanunu")) {
    return {
      agirlik: { y1: 0, y2: 5, y3: 20, y4: 20, y5: 55 },
      gerekce: "Yasal uyum, ilkeli yönetim, tutarlı karar ve hesap verebilirlik (YET-05) ilkesinin temel güvencesidir.",
      yoksunluk: "Mevzuata aykırı özlük/vardiya uygulaması, hukuki yaptırım ve çalışan güveni kaybı riski.",
      cikti: "Yasal uyumsuzluk kaynaklı iş davası ve ceza riskinde sıfıra yakınlaşma.",
      olcum: "Vaka sınavı + İK/Hukuk yıllık mevzuat uyum denetim skoru (L2-L4).",
      kategori: "Hukuk, Etik & Uyum",
    };
  }
  if (metin.includes("koçluk") || metin.includes("liderlik") || metin.includes("rehber") || metin.includes("delegasyon") || metin.includes("takım") || metin.includes("assertive") || metin.includes("çatışma")) {
    return {
      agirlik: { y1: 10, y2: 10, y3: 45, y4: 15, y5: 20 },
      gerekce: "Ekip iş birliği, geri bildirim ve birlikte gelişimi (YET-03) güvene dayalı şeffaf liderlikle (YET-05) pekiştirir.",
      yoksunluk: "Mikro yönetim, delegasyon eksikliği, ekip içi çözülmeyen çatışmalar ve düşük motivasyon.",
      cikti: "Ekip bağlılığında artış, daha sağlıklı delege edilen iş yükü ve yüksek yönetici etkinliği.",
      olcum: "Çalışan bağlılık anketi, yönetici 360 geri bildirimi ve ekip devir hızı (L3-L4).",
      kategori: "Liderlik & Ekip Yönetimi",
    };
  }
  if (metin.includes("duygusal zeka") || metin.includes("stres") || metin.includes("zihinsel kas") || metin.includes("bilinçaltı") || metin.includes("yılmazlık") || metin.includes("öğrenmeyi öğren") || metin.includes("yaratıcı drama") || metin.includes("outdoor")) {
    return {
      agirlik: { y1: 10, y2: 10, y3: 45, y4: 20, y5: 15 },
      gerekce: "Öz farkındalık, öğrenmeye açıklık ve zorluklar karşısında dayanıklılığı (YET-03 & YET-04) güçlendirir.",
      yoksunluk: "Stres altında tepkisel iletişim, empati eksikliği, değişime direnç ve tükenmişlik.",
      cikti: "Duygusal öz-düzenleme becerisinde artış, daha uyumlu ve dayanıklı çalışma ortamı.",
      olcum: "Eğitim öncesi/sonrası öz-değerlendirme envanteri ve 60 günlük davranış gözlemi (L2-L3).",
      kategori: "Kişisel Gelişim & Yılmazlık",
    };
  }
  // İletişim, Diksiyon, Sunum, PowerPoint, Networking, Söyleşiler
  return {
    agirlik: { y1: 20, y2: 15, y3: 40, y4: 10, y5: 15 },
    gerekce: "Etkili, açık ve ikna edici iletişim (YET-03 & YET-05) ile müşteri ve paydaş etkileşim kalitesini (YET-01) artırır.",
    yoksunluk: "Anlaşılmayan mesajlar, zayıf sunum/temsil gücü, paydaşlar arası yanlış anlaşılmalar.",
    cikti: "Daha net toplantı ve sunum çıktıları, güçlü kurumsal temsil ve yüksek iletişim memnuniyeti.",
    olcum: "Uygulamalı sunum/iletişim rubriği ve 30 günlük yönetici gözlemi (L2-L3).",
    kategori: "İletişim & Kişisel Etkinlik",
  };
}

// ---------------------------------------------------------
// 4) ENOCTA YETKİNLİK EŞLEŞTİRME MOTORU (748 PAKET)
// ---------------------------------------------------------
const ENOCTA_ONCELIK_KODLARI = new Set([
  "24ENC4411", "24ENC4410", "24ENC4413", "24ENC4414", "25ENC4940", "26ENC5396",
  "25ENC4824", "26ENC5436", "24ENC4398", "25ENC4662", "26ENC5021", "21ENC114",
  "24ENC4479", "18ENC104", "18ENC130", "18ENC106", "26ENC5515", "25ENC4829",
  "22ENC32", "24ENC4373", "26ENC5534", "26ENC5550", "25ENC4981", "25ENC4942",
  "25ENC4976", "21ENC03", "22ENC26", "25ENC4790", "25ENC4667", "25ENC4914",
  "22ENC42", "21ENC115", "24ENC4325",
]);

function enoctaYetkinlikSkorla(ad: string, kat: string, yet: string): {
  agirlik: YetkinlikAgirlik;
  gerekce: string;
} {
  const m = `${ad} ${kat} ${yet}`.toLocaleLowerCase("tr-TR");
  if (m.includes("müşteri") || m.includes("satış") || m.includes("perakende") || m.includes("hizmet") || m.includes("ikna")) {
    return {
      agirlik: { y1: 50, y2: 20, y3: 10, y4: 15, y5: 5 },
      gerekce: "Müşteri deneyimi, satış ve perakende hizmet standartlarını doğrudan destekler.",
    };
  }
  if (m.includes("marka") || m.includes("pazarlama") || m.includes("moda") || m.includes("tekstil") || m.includes("esg") || m.includes("sürdürülebilir")) {
    return {
      agirlik: { y1: 20, y2: 50, y3: 10, y4: 10, y5: 10 },
      gerekce: "Marka değeri, pazarlama vizyonu ve sürdürülebilir gelecek bilincini besler.",
    };
  }
  if (m.includes("etik") || m.includes("kvkk") || m.includes("siber") || m.includes("rüşvet") || m.includes("yolsuzluk") || m.includes("güven") || m.includes("uyum") || m.includes("iş güvenliği") || m.includes("hukuk")) {
    return {
      agirlik: { y1: 5, y2: 10, y3: 10, y4: 10, y5: 65 },
      gerekce: "İlkeli davranış, veri güvenliği, yasal uyum ve kurumsal güven kültürünü korur.",
    };
  }
  if (m.includes("yapay zeka") || m.includes("gpt") || m.includes("veri") || m.includes("power bi") || m.includes("excel") || m.includes("analitik") || m.includes("karar") || m.includes("okr") || m.includes("vuca") || m.includes("çevik") || m.includes("proje") || m.includes("finans") || m.includes("strateji")) {
    return {
      agirlik: { y1: 10, y2: 10, y3: 15, y4: 55, y5: 10 },
      gerekce: "Veriye dayalı karar alma, dijital çeviklik ve sonuç odaklılığı güçlendirir.",
    };
  }
  return {
    agirlik: { y1: 10, y2: 10, y3: 50, y4: 15, y5: 15 },
    gerekce: "İletişim, iş birliği, geri bildirim, liderlik ve sürekli gelişimi destekler.",
  };
}

// ---------------------------------------------------------
// 5) DEPARTMAN BECERİ HARİTASI
// ---------------------------------------------------------
const DEPARTMAN_HARITASI = [
  {
    departman: "Mağazacılık & Saha Operasyon",
    kritikBeceriler: "Premium müşteri deneyimi, omnichannel satış, kişisel stil danışmanlığı, Z kuşağı koçluğu, perakende matematiği",
    icEgitimler: "Satışta Başarının Anahtarları, 4 Adımda İlave Satış, Müşteri Dönüşüm Odaklı Satış, Perakende Matematiği, Stil Matematiği",
    enoctaEgitimler: "21ENC114 Perakende SD Serisi, 24ENC4479 Temel Perakende Aritmetiği, 25ENC4824 YZ ile Perakende Adaptasyon",
    inovatifEgitimler: "INO-02 Lüks/Premium Deneyim, INO-03 Omnichannel Yolculuk, INO-05 Stil Danışmanlığı, INO-08 Z Kuşağı Yönetimi",
    anaYetkinlikler: "YET-01 (%40), YET-02 (%25), YET-04 (%20)",
    hedefKpi: "Dönüşüm Oranı (+%5-8), UPT (+%12-18), Gizli Müşteri (+10 puan), İlk 90 Gün Retention (+%15)",
  },
  {
    departman: "Kategori, Planlama & Merchandising",
    kritikBeceriler: "Veri hikâyeleştirme, sezon P&L & GMROI yönetimi, üretken YZ ile talep/trend analizi, çevik deneme",
    icEgitimler: "Excel İleri Seviye, Perakende Matematiği, Perakendede Rakip Analizi, Hibrit Zekâ",
    enoctaEgitimler: "26ENC5436 Verinin Gücü ile Karar Verme, 24ENC4398 A'dan Z'ye Power BI, 25ENC4662 Veri Okuryazarlığı",
    inovatifEgitimler: "INO-01 YZ Karar Mühendisliği, INO-04 Veri Hikâyeleştirme, INO-12 Ticari Sağduyu & P&L, INO-10 Çevik Perakende",
    anaYetkinlikler: "YET-04 (%50), YET-01 (%25), YET-02 (%15)",
    hedefKpi: "Brüt Kâr Marjı (+%1,5-3 puan), Sell-Through (+%6), Stok Devir Hızı (+%10)",
  },
  {
    departman: "Tasarım & Ürün Geliştirme",
    kritikBeceriler: "Sürdürülebilir tekstil & ESG, tasarım odaklı düşünme (Design Thinking), üretken YZ ile koleksiyon konsepti, marka DNA'sı",
    icEgitimler: "Temel Tekstil & Ürün Bilgisi, Denimin Büyülü Hikayesi, Stil Matematiği, Temel Yaratıcı Drama",
    enoctaEgitimler: "25ENC4790 ESG Yaklaşımı, 26ENC5396 Generative AI 101, 24ENC4414 YZ için Analitik & Eleştirel Düşünce",
    inovatifEgitimler: "INO-07 Sürdürülebilir Moda & ESG, INO-18 Design Thinking, INO-02 Lüks/Premium Marka Mirası",
    anaYetkinlikler: "YET-02 (%45), YET-01 (%30), YET-04 (%15)",
    hedefKpi: "Koleksiyon İlk Fiyat Satış Oranı (+%8), Numune Onay Hızı (+%20), Sürdürülebilir Ürün Payı",
  },
  {
    departman: "E-Ticaret & Dijital Deneyim",
    kritikBeceriler: "Omnichannel mimari, davranışsal ekonomi & CRO (dönüşüm optimizasyonu), sosyal ticaret, YZ destekli kişiselleştirme",
    icEgitimler: "Müşteri Dönüşüm Odaklı Satış, Nöro Satış, Hibrit Zekâ, Excel Orta/İleri",
    enoctaEgitimler: "22ENC32 Dijital ve Fiziksel Kanallarda Müşteri Deneyimi, 24ENC4410 Üretken YZ ile Müşteri Deneyimi, 24ENC4373 Yeni Müşteri Dijital Kalp",
    inovatifEgitimler: "INO-03 Omnichannel Yolculuk, INO-11 Nöro-Deneyim & Karar Psikolojisi, INO-09 Social Commerce",
    anaYetkinlikler: "YET-01 (%45), YET-04 (%30), YET-02 (%15)",
    hedefKpi: "Web/App Dönüşüm Oranı (+%10), Sepet Terk Oranı (-%8), Omnichannel Sipariş Payı (+%20)",
  },
  {
    departman: "Pazarlama & Marka Yönetimi",
    kritikBeceriler: "Kısa video & sosyal ticaret hikâyeleştirme, lüks marka konumlandırma, veri odaklı kampanya ROI, yeşil aklama olmadan ESG iletişimi",
    icEgitimler: "Kurumsal İmaj, Temel Sunum Becerileri, Nöro Satış, Hibrit Zekâ",
    enoctaEgitimler: "26ENC5515 Müşteri DNA'sı, 25ENC4829 Memnuniyetten Sadakate, 24ENC4411 Üretken YZ ile Satış Süreci",
    inovatifEgitimler: "INO-09 Social Commerce, INO-02 Lüks/Premium Deneyim, INO-07 Sürdürülebilir Moda, INO-11 Nöro-Deneyim",
    anaYetkinlikler: "YET-02 (%45), YET-01 (%35), YET-04 (%15)",
    hedefKpi: "Organik Etkileşim (+%25), Marka Bilinirliği & NPS (+8 puan), Kampanya ROAS Artışı",
  },
  {
    departman: "Tedarik Zinciri, Satın Alma & Lojistik",
    kritikBeceriler: "Talep tahminleme & ikmal analitiği, stratejik müzakere, tedarikçi risk & ESG uyumu, yalın/5S süreç yönetimi",
    icEgitimler: "5S Eğitimi, Excel İleri Seviye, Zaman Yönetimi & Delegasyon, Çatışma Yönetimi",
    enoctaEgitimler: "24ENC4325 Profesyoneller İçin Müzakere, 21ENC03 VUCA Dünyasında Stratejik Yönetim, 25ENC4790 ESG",
    inovatifEgitimler: "INO-16 Veri Odaklı Tedarik Zinciri, INO-17 Kazan-Kazan Müzakere, INO-10 Çevik Perakende",
    anaYetkinlikler: "YET-04 (%45), YET-05 (%25), YET-01 (%15)",
    hedefKpi: "Kritik Beden Bulunurluğu (+%6-10), OTIF Zamanında Teslimat (%96+), Satın Alma Tasarrufu (%2-5)",
  },
  {
    departman: "Üretim & Kalite Yönetimi",
    kritikBeceriler: "Sürdürülebilir üretim standartları, 5S & yalın kalite, veri odaklı kök neden analizi, çapraz ekip iş birliği",
    icEgitimler: "Temel Tekstil & Ürün Bilgisi, 5S Eğitimi, İletişim Becerileri, Etkin Takım Oluşturma",
    enoctaEgitimler: "25ENC4790 ESG Yaklaşımı, 25ENC4667 Etik İlkeler, 24ENC4413 Ekip Üyesi Olarak YZ",
    inovatifEgitimler: "INO-07 Sürdürülebilir Moda & Döngüsel Tekstil, INO-10 Çevik Süreçler, INO-06 Psikolojik Güvenlik",
    anaYetkinlikler: "YET-02 (%35), YET-04 (%35), YET-05 (%20)",
    hedefKpi: "Kalite Kaynaklı İade/Fire Oranı (-%15), Üretim Çevrim Süresi (-%10)",
  },
  {
    departman: "Finans, Muhasebe & Mali Kontrol",
    kritikBeceriler: "YZ & otomasyon destekli finansal raporlama, ticari iş ortaklığı (Finance BP), veri hikâyeleştirme, etik & uyum",
    icEgitimler: "Excel İleri Seviye, Etkili PowerPoint, Temel Sunum Becerileri, Hibrit Zekâ",
    enoctaEgitimler: "24ENC4398 Power BI, 22ENC42 Rüşvet ve Yolsuzlukla Mücadele, 25ENC4914 KVKK, 26ENC5436 Verinin Gücü",
    inovatifEgitimler: "INO-01 YZ Karar Mühendisliği, INO-04 Veri Hikâyeleştirme, INO-12 P&L Simülasyonu, INO-19 Siber Hijyen",
    anaYetkinlikler: "YET-04 (%45), YET-05 (%40), YET-03 (%10)",
    hedefKpi: "Aylık Kapanış & Raporlama Hızı (+%30), Bütçe Sapma Doğruluğu, %100 Uyum",
  },
  {
    departman: "İnsan Kaynakları & Aydınlı Akademi",
    kritikBeceriler: "İnsan analitiği (People Analytics), psikolojik güvenlik, radikal şeffaflık & koçluk, çok kuşaklı yetenek tutma, YZ destekli L&D",
    icEgitimler: "Birebir Koçluk (Adler), Duygusal Zeka 1-2, 4857 İş Kanunu, Liderlik Psikolojisi, Güçlü Soru Sorma",
    enoctaEgitimler: "26ENC5534 Agentic Leadership, 25ENC4942 Geri Bildirimin Gücü, 25ENC4976 Performansın Gücü, 26ENC5550 CQ",
    inovatifEgitimler: "INO-06 Psikolojik Güvenlik, INO-08 Z Kuşağı Yönetimi, INO-15 Radikal Şeffaflık, INO-14 Krizde Yılmazlık",
    anaYetkinlikler: "YET-03 (%50), YET-05 (%25), YET-04 (%15)",
    hedefKpi: "Çalışan Bağlılığı (+12 puan), Gönüllü Turnover (-%20), Eğitim ROI (4x+)",
  },
  {
    departman: "BT, Veri Analitiği & Dijital Altyapı",
    kritikBeceriler: "Kurumsal üretken YZ mimarisi, siber güvenlik & KVKK, çevik ürün yönetimi, iş birimleriyle yalın iletişim",
    icEgitimler: "Hibrit Zekâ, İletişim Becerileri, Zaman Yönetimi & Delegasyon, Temel Sunum Becerileri",
    enoctaEgitimler: "26ENC5021 Siber Hijyen 101, 25ENC4940 Kendi GPT'ni Tasarla, 26ENC5396 GenAI 101, 22ENC26 OKR",
    inovatifEgitimler: "INO-19 Siber Hijyen & KVKK, INO-01 YZ Karar Mühendisliği, INO-10 Çevik Perakende, INO-18 Design Thinking",
    anaYetkinlikler: "YET-04 (%40), YET-05 (%35), YET-03 (%15)",
    hedefKpi: "Phishing Tıklama (-%70), Proje Teslim Hızı (+%25), İç Müşteri Memnuniyeti (+15 puan)",
  },
];

// ---------------------------------------------------------
// 6) ANA ÇALIŞTIRICI
// ---------------------------------------------------------
async function main() {
  console.log("1/4 — 20 adet PPTX eğitim fragmanı üretiliyor...");
  for (const e of INOVATIF_EGITIMLER) {
    await fragmanSunumUret(e);
  }
  console.log(`   ✓ ${INOVATIF_EGITIMLER.length} adet PPTX sunum oluşturuldu: ${FRAGMAN_KLASORU}`);

  console.log("2/4 — Aydınlı iç eğitmen kataloğu okunuyor ve yetkinlik matrisi oluşturuluyor...");
  const wbIc = XLSX.read(fs.readFileSync(EGITMEN_KATALOG_YOLU), { type: "buffer" });
  const icMap = new Map<
    string,
    {
      ad: string;
      egitmenler: string[];
      icerik: string;
      profil: string;
      sure: string;
      format: string;
    }
  >();

  for (const sheetName of wbIc.SheetNames) {
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wbIc.Sheets[sheetName], { defval: "" });
    for (const r of rows) {
      const adHam = String(r["Eğitim Adı"] || "").replace(/\s+/g, " ").trim();
      if (!adHam || adHam.toLocaleLowerCase("tr-TR").includes("tasarım aşam")) continue;
      const key = adHam.toLocaleLowerCase("tr-TR");
      const egitmen = sheetName.trim();
      const icerik = String(r["İçerik"] || "").replace(/\r\n/g, "\n").trim();
      const profil = String(r["Katılımcı Profili"] || r["Mağaza Katılımcı Profili"] || "Tüm Kadrolar")
        .replace(/\s+/g, " ")
        .trim();
      const sureHam = String(r["Süre (Saat) "] ?? r["Süre (saat)"] ?? r["Süre (Saat)"] ?? "").replace(/\s+/g, " ").trim();
      const formatHam = String(r["Türü"] || "Sınıf / Online").replace(/\s+/g, " ").trim();

      if (!icMap.has(key)) {
        icMap.set(key, {
          ad: adHam,
          egitmenler: [egitmen],
          icerik,
          profil,
          sure: sureHam && !isNaN(Number(sureHam)) ? `${sureHam} Saat` : sureHam || "3 Saat",
          format: formatHam || "Sınıf / Online",
        });
      } else {
        const mevcut = icMap.get(key)!;
        if (!mevcut.egitmenler.includes(egitmen)) mevcut.egitmenler.push(egitmen);
        if (icerik.length > mevcut.icerik.length) mevcut.icerik = icerik;
        if (profil.length > mevcut.profil.length && profil !== "Tüm Kadrolar") mevcut.profil = profil;
      }
    }
  }

  const icMatrisSatirlari: Array<Record<string, unknown>> = [];
  const webKatalogSatirlari: Array<Record<string, unknown>> = [];

  let icNo = 1;
  for (const item of icMap.values()) {
    const kod = `AYD-IC-${String(icNo).padStart(2, "0")}`;
    const analiz = icEgitimAnalizEt(item.ad, item.icerik, item.profil);
    icMatrisSatirlari.push({
      "Eğitim Kodu": kod,
      "Eğitim Adı": item.ad,
      "Kategori": analiz.kategori,
      "İç Eğitmen(ler)": item.egitmenler.join(", "),
      "Hedef Kitle": item.profil,
      "Süre": item.sure,
      "Format": item.format,
      "Ana Yetkinlik": anaYetkinlikBul(analiz.agirlik),
      "YET-01 Müşteriyle Başlarız (%)": analiz.agirlik.y1,
      "YET-02 Markalarımıza Sahip Çıkarız (%)": analiz.agirlik.y2,
      "YET-03 İnsanımızla Büyürüz (%)": analiz.agirlik.y3,
      "YET-04 Cesaret ve Sonuç (%)": analiz.agirlik.y4,
      "YET-05 Güvenle Hareket (%)": analiz.agirlik.y5,
      "Toplam (%)": analiz.agirlik.y1 + analiz.agirlik.y2 + analiz.agirlik.y3 + analiz.agirlik.y4 + analiz.agirlik.y5,
      "Eşleşme Gerekçesi": analiz.gerekce,
      "Giderilen Davranış/Beceri Yoksunluğu": analiz.yoksunluk,
      "Beklenen Somut Çıktı": analiz.cikti,
      "Ölçümleme & KPI": analiz.olcum,
      "Mevcut İçerik Özeti": item.icerik.slice(0, 450),
    });

    webKatalogSatirlari.push({
      "Eğitim Kodu": kod,
      "Eğitim Adı": item.ad,
      "Kategori": analiz.kategori,
      "Seviye": item.profil.toLowerCase().includes("müdür") || item.profil.toLowerCase().includes("yönetici") ? "Yönetici" : "Tüm Seviyeler",
      "Format": item.format,
      "Süre": item.sure,
      "Hedef Kitle": item.profil,
      "Eğitmen": item.egitmenler.join(", "),
      "Kısa Açıklama": item.icerik ? item.icerik.replace(/\n+/g, " • ").slice(0, 260) : analiz.gerekce,
      "İçerik / Modüller": item.icerik || analiz.gerekce,
      "Kazanımlar": analiz.cikti,
      "Yetkinlikler": `${anaYetkinlikBul(analiz.agirlik)} | ${analiz.gerekce}`,
      "Enocta Kodu": "",
      "SAP Kodu": `SAP-${kod}`,
      "Ölçümleme KPI": analiz.olcum,
    });
    icNo++;
  }

  console.log(`   ✓ ${icMatrisSatirlari.length} adet benzersiz iç eğitim analiz edildi.`);

  console.log("3/4 — Enocta kataloğu (748 eğitim) Aydınlı yetkinlikleriyle eşleştiriliyor...");
  const wbEnocta = XLSX.read(fs.readFileSync(ENOCTA_KATALOG_YOLU), { type: "buffer" });
  const enoctaHam = XLSX.utils.sheet_to_json<Record<string, unknown>>(wbEnocta.Sheets["Enocta Katalog"], { defval: "" });
  const enoctaSatirlari = enoctaHam
    .map((r) => {
      const crmKod = String(r["CRM Eğitim Kodu"] || r["Paket Kodu"] || "").trim();
      const ad = String(r["Eğitim Paketi Adı"] || "").trim();
      const anaKat = String(r["Ana Kategori"] || "").trim();
      const enoctaYet = String(r["Yetkinlik"] || "").trim();
      const hedef = String(r["Hedef Kitle"] || "").trim();
      const seviye = String(r["Seviye"] || "").trim();
      const sure = Number(r["Toplam Süre"] || 0);
      const ortak = String(r["İçerik Ortağı"] || "").trim();
      const oncelik = ENOCTA_ONCELIK_KODLARI.has(crmKod) ? "1 - Stratejik Öncelik" : "2 - Standart Katalog";
      const skor = enoctaYetkinlikSkorla(ad, anaKat, enoctaYet);
      return {
        _sort: ENOCTA_ONCELIK_KODLARI.has(crmKod) ? 0 : 1,
        "Öncelik": oncelik,
        "CRM Kodu": crmKod,
        "Enocta Eğitim Adı": ad,
        "Ana Kategori": anaKat,
        "Enocta Yetkinliği": enoctaYet,
        "Hedef Kitle": hedef,
        "Seviye": seviye,
        "Süre (Dk)": sure,
        "İçerik Ortağı": ortak,
        "Aydınlı Ana Yetkinlik": anaYetkinlikBul(skor.agirlik),
        "YET-01 Müşteri (%)": skor.agirlik.y1,
        "YET-02 Marka (%)": skor.agirlik.y2,
        "YET-03 İnsan (%)": skor.agirlik.y3,
        "YET-04 Cesaret/Sonuç (%)": skor.agirlik.y4,
        "YET-05 Güven (%)": skor.agirlik.y5,
        "Eşleşme Gerekçesi": skor.gerekce,
        "Enocta Linki": crmKod ? `https://akademi.aydinligrup.com.tr/eep/content/${crmKod}` : "",
      };
    })
    .sort((a, b) => a._sort - b._sort);

  const enoctaTemiz = enoctaSatirlari.map(({ _sort, ...rest }) => rest);

  // Master Workbook Oluştur
  console.log("4/4 — Master Excel (5 Sayfa) ve Web Kataloğu yazılıyor...");
  const masterWb = XLSX.utils.book_new();

  // Sayfa 1: İç Eğitim Yetkinlik Matrisi
  const ws1 = XLSX.utils.json_to_sheet(icMatrisSatirlari);
  ws1["!cols"] = [
    { wch: 12 }, { wch: 38 }, { wch: 24 }, { wch: 26 }, { wch: 26 }, { wch: 12 }, { wch: 14 },
    { wch: 28 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 11 },
    { wch: 44 }, { wch: 42 }, { wch: 42 }, { wch: 38 }, { wch: 48 },
  ];
  XLSX.utils.book_append_sheet(masterWb, ws1, "Ic_Egitim_Yetkinlik_Matrisi");

  // Sayfa 2: Global İnovatif Öneriler (PPTX + Global Link formülleriyle)
  const inoRows = INOVATIF_EGITIMLER.map((e) => ({
    "Kod": e.kod,
    "Önerilen İnovatif Başlık (TR)": e.baslik,
    "Global Referans Başlık": e.globalBaslik,
    "Kaynak Kurum": e.kaynakKurum,
    "Global Eğitim Linki": e.kaynakUrl,
    "Fragman Sunum (PPTX)": `fragman-sunumlar/${e.dosyaAdi}`,
    "Kategori": e.kategori,
    "Hedef Kitle": e.hedefKitle,
    "Süre": e.sure,
    "Format": e.format,
    "Eğitim İçeriği & Modüller": e.moduller.join("\n"),
    "Ana Yetkinlik": anaYetkinlikBul(e.agirlik),
    "YET-01 Müşteri (%)": e.agirlik.y1,
    "YET-02 Marka (%)": e.agirlik.y2,
    "YET-03 İnsan (%)": e.agirlik.y3,
    "YET-04 Cesaret/Sonuç (%)": e.agirlik.y4,
    "YET-05 Güven (%)": e.agirlik.y5,
    "Eşleşme Gerekçesi": e.eslesmeGerekcesi,
    "Hangi Yoksunluklara Karşı Verilir?": e.yoksunluklar,
    "Beklenen Somut Çıktılar": e.beklenenCiktilar,
    "Nasıl Ölçülür (KPI & Kirkpatrick)?": e.olcumYontemi,
  }));
  const ws2 = XLSX.utils.json_to_sheet(inoRows);
  // Tıklanabilir HYPERLINK formüllerini ekle (Col E = index 4 Global Link, Col F = index 5 PPTX Link)
  INOVATIF_EGITIMLER.forEach((e, idx) => {
    const r = idx + 2;
    ws2[`E${r}`] = {
      t: "s",
      f: `HYPERLINK("${e.kaynakUrl}","Global Kaynağı Aç ↗")`,
      v: "Global Kaynağı Aç ↗",
    };
    ws2[`F${r}`] = {
      t: "s",
      f: `HYPERLINK("fragman-sunumlar/${e.dosyaAdi}","▶ Fragman Sunumu Aç (PPTX)")`,
      v: "▶ Fragman Sunumu Aç (PPTX)",
    };
  });
  ws2["!cols"] = [
    { wch: 10 }, { wch: 44 }, { wch: 36 }, { wch: 24 }, { wch: 22 }, { wch: 26 },
    { wch: 24 }, { wch: 32 }, { wch: 15 }, { wch: 22 }, { wch: 52 }, { wch: 26 },
    { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 },
    { wch: 44 }, { wch: 44 }, { wch: 44 }, { wch: 42 },
  ];
  XLSX.utils.book_append_sheet(masterWb, ws2, "Global_Inovatif_Oneriler");

  // Sayfa 3: Enocta Yetkinlik Eşleşmesi
  const ws3 = XLSX.utils.json_to_sheet(enoctaTemiz);
  enoctaTemiz.forEach((row, idx) => {
    const link = String(row["Enocta Linki"] || "");
    if (link) {
      const r = idx + 2;
      ws3[`Q${r}`] = {
        t: "s",
        f: `HYPERLINK("${link}","Enocta'da Aç ↗")`,
        v: "Enocta'da Aç ↗",
      };
    }
  });
  ws3["!cols"] = [
    { wch: 22 }, { wch: 14 }, { wch: 44 }, { wch: 24 }, { wch: 28 }, { wch: 20 },
    { wch: 12 }, { wch: 10 }, { wch: 24 }, { wch: 26 }, { wch: 11 }, { wch: 11 },
    { wch: 11 }, { wch: 11 }, { wch: 11 }, { wch: 42 }, { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(masterWb, ws3, "Enocta_Yetkinlik_Eslesmesi");

  // Sayfa 4: Departman Beceri Haritası
  const ws4 = XLSX.utils.json_to_sheet(
    DEPARTMAN_HARITASI.map((d) => ({
      "Departman / Fonksiyon": d.departman,
      "2027 Kritik Beceri İhtiyaçları": d.kritikBeceriler,
      "Destekleyen Mevcut İç Eğitimler": d.icEgitimler,
      "Destekleyen Enocta Eğitimleri": d.enoctaEgitimler,
      "Önerilen İnovatif Eğitimler": d.inovatifEgitimler,
      "Öncelikli Aydınlı Yetkinlikleri": d.anaYetkinlikler,
      "Beklenen Departman KPI Etkisi": d.hedefKpi,
    }))
  );
  ws4["!cols"] = [
    { wch: 30 }, { wch: 44 }, { wch: 44 }, { wch: 44 }, { wch: 44 }, { wch: 28 }, { wch: 40 },
  ];
  XLSX.utils.book_append_sheet(masterWb, ws4, "Departman_Beceri_Haritasi");

  // Sayfa 5: ROI ve Verim Matematiği (Canlı Formüllerle)
  const roiAoa: unknown[][] = [
    ["AYDINLI AKADEMİ 2027 — KANITA DAYALI VERİM & ROI MATEMATİĞİ"],
    ["Kaynaklar: ATD State of the Industry, Gallup Q12 Meta-Analysis (2024), McKinsey Retail & Leadership Research, BoF/McKinsey State of Fashion"],
    [],
    [
      "Yetkinlik / Beceri Alanı",
      "Yetkinlik YOKSA Baz Verim Endeksi",
      "Yetkinlik VARSA Hedef Verim Endeksi",
      "Net Verim Artışı (%)",
      "Matematiksel Mekanizma (Neden & Nasıl?)",
      "Kanıta Dayalı Küresel Referans",
    ],
    [
      "YET-01 Müşteriyle Başlarız (Satış, Stil & Omnichannel)",
      100,
      118,
      { f: "(C5-B5)/B5", t: "n", z: "0.0%" },
      "Dönüşüm oranı %18→%20 (+2 puan) ve UPT 1,8→2,05 çıktığında mağaza bazlı ciro = Trafik × Dönüşüm × Sepet formülüyle bileşik +%18 büyür.",
      "Gallup Q12: Yüksek bağlılık ve müşteri odaklı ekiplerde +%18 satış verimliliği, +%23 kârlılık.",
    ],
    [
      "YET-02 Markalarımıza Sahip Çıkarız (Premium Deneyim & Ürün)",
      100,
      112,
      { f: "(C6-B6)/B6", t: "n", z: "0.0%" },
      "Marka hikâyesi ve ürün bilgisi güçlü satış ekipleri indirim baskısını azaltır; full-price satış payının %8 artması brüt kâr marjını +%2-3 puan korur.",
      "BoF / McKinsey: Marka deneyimi eğitimi alan moda perakendecilerinde +%10-15 daha yüksek müşteri yaşam boyu değeri (CLV).",
    ],
    [
      "YET-03 İnsanımızla Büyürüz (Koçluk, Psikolojik Güvenlik & Z Kuşağı)",
      100,
      121,
      { f: "(C7-B7)/B7", t: "n", z: "0.0%" },
      "İlk 90 gün işten ayrılma oranı %35'ten %24'e indiğinde yeni işe alım, oryantasyon ve öğrenme eğrisi kaybı %21+ azalır; ekip üretkenliği yükselir.",
      "Gallup: Güçlü liderlik ve geri bildirimle %21-%51 daha düşük personel devir hızı; ATD: %57 daha yüksek elde tutma.",
    ],
    [
      "YET-04 Cesaret ve Sonuç (Veri Analitiği, YZ & Ticari Sağduyu)",
      100,
      126,
      { f: "(C8-B8)/B8", t: "n", z: "0.0%" },
      "Üretken YZ ve veri okuryazarlığı haftalık raporlama/planlama süresinden kişi başı 4-6 saat tasarruf sağlar; stok devir ve beden bulunurluğu +%6-10 artar.",
      "McKinsey GenAI & Retail: Bilgi çalışanlarında %20-35 görev hızlanması; ATD: Kapsamlı eğitimde çalışan başı +%218 gelir verimliliği.",
    ],
    [
      "YET-05 Güvenle Hareket (KVKK, Siber Hijyen, 4857 & Etik)",
      100,
      114,
      { f: "(C9-B9)/B9", t: "n", z: "0.0%" },
      "Siber saldırı, KVKK cezası ve iş hukuku uyuşmazlık maliyetlerinin (beklenen kayıp = Olasılık × Etki) %70 azaltılması net kârı doğrudan korur.",
      "IBM Cost of a Data Breach / ATD: Düzenli güvenlik ve etik eğitimi ihlal ve uyum maliyetlerini %45-70 oranında düşürür.",
    ],
    [
      "ORTALAMA BİLEŞİK VERİM ETKİSİ",
      { f: "AVERAGE(B5:B9)", t: "n" },
      { f: "AVERAGE(C5:C9)", t: "n" },
      { f: "(C10-B10)/B10", t: "n", z: "0.0%" },
      "5 yetkinliğin bütüncül gelişimi hem gelir artışını (satış + marj) hem maliyet düşüşünü (turnover + zaman + risk) eş zamanlı tetikler.",
      "ATD Benchmark: Her 1 birim stratejik eğitim yatırımı ortalama 4,53 birim kurumsal geri dönüş (ROI %353) üretir.",
    ],
    [],
    ["AYDINLI GRUP 100 KİŞİLİK PİLOT FİNANSAL SİMÜLASYONU (Sarı hücreleri kendi rakamlarınızla güncelleyebilirsiniz)"],
    ["Parametre", "Değer", "Birim", "Açıklama"],
    ["Pilot Katılımcı Sayısı", 100, "Kişi", "Örnek: 10 mağaza + merkez pilot grubu"],
    ["Kişi Başı Yıllık Eğitim Yatırımı (İç + Enocta + Tasarım)", 4500, "TL", "İç eğitmen + mevcut Enocta lisansı ile optimize edilmiş maliyet"],
    ["Toplam Pilot Eğitim Yatırımı", { f: "B14*B15", t: "n", z: "#,##0" }, "TL", "Katılımcı × Kişi başı yatırım"],
    ["Kişi Başı Yıllık Ortalama Katma Değer / Satış Etkisi (Baz)", 1200000, "TL", "Muhafazakâr kurumsal perakende kişi başı yıllık ciro/değer tabanı"],
    ["Muhafazakâr Net Verim Artışı Varsayımı (Küresel %18 yerine %2,5)", 0.025, "%", "En temkinli senaryoda dahi sadece %2,5 artış baz alınmıştır"],
    ["Yıllık Brüt Katma Değer Artışı (Pilot Grup)", { f: "B14*B17*B18", t: "n", z: "#,##0" }, "TL", "100 kişi × Baz değer × %2,5"],
    ["NET FİNANSAL KAZANÇ (Brüt Katma Değer - Yatırım)", { f: "B19-B16", t: "n", z: "#,##0" }, "TL", "Yatırım maliyeti düşüldükten sonraki net kazanç"],
    ["EĞİTİM YATIRIMI GERİ DÖNÜŞ ORANI (ROI %)", { f: "(B19-B16)/B16", t: "n", z: "0.0%" }, "%", "Muhafazakâr %2,5 verim artışında bile elde edilen ROI"],
  ];
  const ws5 = XLSX.utils.aoa_to_sheet(roiAoa);
  ws5["!cols"] = [{ wch: 46 }, { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 58 }, { wch: 52 }];
  XLSX.utils.book_append_sheet(masterWb, ws5, "ROI_ve_Verim_Matematigi");

  const masterExcelYolu = path.join(RAPOR_KLASORU, "Aydinli_Akademi_2027_Master_Katalog_ve_Matris.xlsx");
  fs.writeFileSync(masterExcelYolu, XLSX.write(masterWb, { type: "buffer", bookType: "xlsx" }));
  console.log(`   ✓ Master Excel oluşturuldu: ${masterExcelYolu}`);

  // Web uygulaması excel-katalog/egitim_katalogu.xlsx dosyasını Aydınlı'nın GERÇEK iç eğitimleri + 20 inovatif öneriyle güncelle
  const webTumSatirlar = [
    ...webKatalogSatirlari,
    ...INOVATIF_EGITIMLER.map((e) => ({
      "Eğitim Kodu": e.kod,
      "Eğitim Adı": `${e.baslik} [2027 İnovatif Öneri]`,
      "Kategori": e.kategori,
      "Seviye": "2027 İnovatif Program",
      "Format": e.format,
      "Süre": e.sure,
      "Hedef Kitle": e.hedefKitle,
      "Eğitmen": `Aydınlı Akademi (${e.kaynakKurum} Referanslı)`,
      "Kısa Açıklama": `${e.beklenenCiktilar} (${e.globalBaslik})`,
      "İçerik / Modüller": e.moduller.join(" | "),
      "Kazanımlar": e.beklenenCiktilar,
      "Yetkinlikler": `${anaYetkinlikBul(e.agirlik)} | ${e.eslesmeGerekcesi}`,
      "Enocta Kodu": "",
      "SAP Kodu": `SAP-${e.kod}`,
      "Ölçümleme KPI": e.olcumYontemi,
      "Global Kaynak": e.kaynakUrl,
    })),
  ];
  const webWb = XLSX.utils.book_new();
  const webWs = XLSX.utils.json_to_sheet(webTumSatirlar);
  XLSX.utils.book_append_sheet(webWb, webWs, "Egitim_Katalogu");
  fs.writeFileSync(WEB_EXCEL_YOLU, XLSX.write(webWb, { type: "buffer", bookType: "xlsx" }));
  console.log(`   ✓ Web Excel kataloğu güncellendi (${webTumSatirlar.length} eğitim): ${WEB_EXCEL_YOLU}`);
}

if (process.argv[1] && process.argv[1].endsWith("rapor-ve-matris-uret.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
