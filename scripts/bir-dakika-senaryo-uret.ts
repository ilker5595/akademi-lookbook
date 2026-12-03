import * as fs from "node:fs";
import * as path from "node:path";
import ExcelJS from "exceljs";
import XLSX from "xlsx";
import { INOVATIF_EGITIMLER } from "./rapor-ve-matris-uret.ts";

const PROJE_KOK = path.resolve(process.cwd());
const RAPOR_KLASORU = path.join(PROJE_KOK, "raporlar");
const MASTER_EXCEL = path.join(RAPOR_KLASORU, "Aydinli_Akademi_2027_Master_Katalog_ve_Matris.xlsx");
const CIKTI_XLSX = path.join(RAPOR_KLASORU, "Aydinli_Akademi_82_Egitim_1Dk_Video_Senaryolari.xlsx");
const CIKTI_MD = path.join(RAPOR_KLASORU, "Aydinli_Akademi_82_Egitim_1Dk_Elif_Seslendirme_Metinleri.md");
const WEB_JSON = path.join(PROJE_KOK, "public", "data", "video-senaryolari.json");

function kisaltmalariAc(metin: string): string {
  return metin
    .replace(/\bSD\s*[-–/]\s*USD\b/g, "Satış Danışmanı ve Uzman Satış Danışmanı")
    .replace(/\bRSD\s*[-–/]\s*II\.?\s*Müdür\b/gi, "Rehber Satış Danışmanı ve İkinci Müdür")
    .replace(/\bSD\s*[-–/]\s*KS\s*[-–/]\s*DS\b/g, "Satış Danışmanı, Kasa Sorumlusu ve Depo Sorumlusu")
    .replace(/\bII\.?\s*Müdür\b/gi, "İkinci Müdür")
    .replace(/\bUSD\b/g, "Uzman Satış Danışmanı")
    .replace(/\bRSD\b/g, "Rehber Satış Danışmanı")
    .replace(/\bUDS\b/g, "Uzman Depo Sorumlusu")
    .replace(/\bUKS\b/g, "Uzman Kasa Sorumlusu")
    .replace(/\bMM\b/g, "Mağaza Müdürü")
    .replace(/\bKS\b/g, "Kasa Sorumlusu")
    .replace(/\bDS\b/g, "Depo Sorumlusu")
    .replace(/\bSD\b/g, "Satış Danışmanı")
    .replace(/\bYZ\b/g, "yapay zekâ");
}

function temizMaddeler(ham: string): string[] {
  return ham
    .split(/\r?\n|\*|\|/)
    .map((x) =>
      x
        .replace(/^[•\-–\d\.\)\s"]+/, "")
        .replace(/[,;:\s"]+$/, "")
        .trim()
    )
    .filter((x) => x.length >= 4 && x.length <= 105)
    .slice(0, 5);
}

function kategoriDetaylari(kategori: string, ad: string, hedef: string): {
  gereklilikler: string;
  beslenme: string;
  kaynaklar: string;
} {
  const m = `${kategori} ${ad}`.toLocaleLowerCase("tr-TR");
  if (m.includes("yapay zek") || m.includes("veri") || m.includes("excel") || m.includes("analitik")) {
    return {
      gereklilikler: `Temel ofis/bilgisayar kullanımı; derse kendi işinizden 1 gerçek tablo veya rapor örneğiyle gelmeniz önerilir (${hedef}).`,
      beslenme: "Eğitim sonrası 2 hafta boyunca her gün 1 iş raporunuzu yeni şablon/prompt ile uygulayın ve ekibinizle paylaşın.",
      kaynaklar: "Enocta: 26ENC5396 Generative AI 101, 26ENC5436 Verinin Gücü, 24ENC4398 Power BI • Aydınlı Akademi Portalı",
    };
  }
  if (m.includes("satış") || m.includes("müşteri") || m.includes("omni") || m.includes("lüks") || m.includes("premium")) {
    return {
      gereklilikler: `Temel Oryantasyon tamamlamış olmak ve mağaza/müşteri temas deneyimine sahip olmak (${hedef}).`,
      beslenme: "Eğitim sonrası 30 gün boyunca her gün en az 3 müşteride yeni karşılama/kombin pratiğini deneyip mağaza müdürünüzle geri bildirim alın.",
      kaynaklar: "Enocta: 21ENC114 Perakende SD Serisi, 24ENC4479 Perakende Aritmetiği, 26ENC5515 Müşteri DNA'sı • BoF Education",
    };
  }
  if (m.includes("tekstil") || m.includes("ürün") || m.includes("stil") || m.includes("denim") || m.includes("görsel") || m.includes("sürdürülebilir")) {
    return {
      gereklilikler: `Ön koşul gerekmez; güncel Pierre Cardin, Cacharel ve U.S. Polo Assn. sezon koleksiyonlarına göz atmış olmanız faydalıdır (${hedef}).`,
      beslenme: "Her yeni sezon geçişinde kumaş etiketleri ve lookbook rehberleriyle 15 dakikalık ekip içi ürün/kombin paylaşımı yapın.",
      kaynaklar: "Enocta: 18ENC104 Tekstil Zincir Mağazasında Satış, 25ENC4790 ESG Yaklaşımı • Aydınlı Sezon Lookbook Rehberi",
    };
  }
  if (m.includes("lider") || m.includes("koçluk") || m.includes("psikolojik") || m.includes("kuşağ") || m.includes("şeffaf") || m.includes("çatışma")) {
    return {
      gereklilikler: `Ekip yöneten veya yöneticiliğe hazırlanan kadrolar (${hedef}); atölyeye güncel 1 ekip senaryosuyla katılmanız beklenir.`,
      beslenme: "Eğitim sonrası 60 gün boyunca ekibinizle düzenli 15 dakikalık 1-1 geri bildirim görüşmeleri yapın ve gelişim notu tutun.",
      kaynaklar: "Enocta: 26ENC5534 Agentic Leadership, 25ENC4942 Geri Bildirimin Gücü, 25ENC4976 Performansın Gücü • HBR Liderlik",
    };
  }
  if (m.includes("hukuk") || m.includes("4857") || m.includes("siber") || m.includes("kvkk") || m.includes("etik")) {
    return {
      gereklilikler: `Ön koşul yoktur; Aydınlı Grup kurumsal politikaları ve günlük operasyon süreçlerine aşina olmanız yeterlidir (${hedef}).`,
      beslenme: "Çeyreklik kurumsal uyum bültenlerini ve BT güvenlik hatırlatmalarını takip ederek ekibinizde güncel kalmasını sağlayın.",
      kaynaklar: "Enocta: 25ENC4914 KVKK, 26ENC5021 Siber Hijyen 101, 25ENC4667 Etik İlkeler • Aydınlı İK & Hukuk Rehberi",
    };
  }
  return {
    gereklilikler: `Ön koşul gerekmez; interaktif uygulamalara aktif katılım ve kamera/not defteri hazırlığı yeterlidir (${hedef}).`,
    beslenme: "Eğitimden sonraki ilk 21 günde seçtiğiniz 2 mikro-alışkanlığı günlük toplantı ve iletişimlerinize uygulayıp gelişiminizi gözlemleyin.",
    kaynaklar: "Enocta: 21ENC115 Yeni Çağda İknanın İncelikleri, 26ENC5550 CQ • Aydınlı Akademi Gelişim Kütüphanesi",
  };
}

function sureDkHesapla(sureStr: string): string {
  const m = sureStr.match(/(\d+(?:[.,]\d+)?)/);
  if (!m) return `${sureStr} (detay programda)`;
  const saat = Number(m[1].replace(",", "."));
  if (Number.isNaN(saat) || saat <= 0) return sureStr;
  const dk = Math.round(saat * 60);
  return `${sureStr} (${dk} dakika)`;
}

function tamSenaryoUret(p: {
  ad: string;
  sureDetay: string;
  maddeler: string[];
  kazanim: string;
  gereklilikler: string;
  beslenme: string;
  kaynaklar: string;
}): string {
  const adTemiz = p.ad.replace(/["?]+/g, "").trim();
  const mList = p.maddeler.length > 0 ? p.maddeler : [adTemiz];
  const konuMetni = mList.slice(0, 3).join(", ");

  return kisaltmalariAc([
    `Merhaba! ${adTemiz} eğitiminin bir dakikalık özetine hoş geldin.`,
    `Toplam ${p.sureDetay} süren bu eğitimde ${konuMetni} başlıklarını gerçek Aydınlı Grup senaryolarıyla uygulamalı olarak işliyoruz.`,
    `Katılım gereklilikleri çok net: ${p.gereklilikler}`,
    `Peki bu eğitim sana ne kazandıracak? ${p.kazanim}`,
    `Eğitim bittiğinde gelişimin durmuyor: ${p.beslenme} Ayrıca kendini daha fazla beslemek için ${p.kaynaklar} kaynaklarından devam edebilirsin.`,
    `Bu program tam ihtiyacın olan içerikse, hemen videonun altındaki "Bu Eğitimi Talep Et" butonuna tıkla; talebin anında yöneticinin onayına gitsin!`,
  ].join(" "));
}

async function main() {
  const wbRead = XLSX.read(fs.readFileSync(MASTER_EXCEL), { type: "buffer" });
  const icRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    wbRead.Sheets["1_Ic_Egitim_Matrisi"],
    { defval: "" }
  );

  interface VideoSenaryo {
    kod: string;
    tur: string;
    ad: string;
    kategori: string;
    hedef: string;
    sure: string;
    sureDetay: string;
    yetkinlik: string;
    icerikMaddeleri: string[];
    gereklilikler: string;
    kazanimlar: string;
    egitimSonrasiBeslenme: string;
    onerilenKaynaklar: string;
    kelimeSayisi: number;
    tahminiSureSn: number;
    metin: string;
  }

  const liste: VideoSenaryo[] = [];

  for (const r of icRows) {
    const kod = String(r["Kod"] || "").trim();
    const ad = String(r["Eğitim Adı"] || "").trim();
    if (!ad) continue;
    const kategori = String(r["Kategori (Açılır Liste)"] || "").trim();
    const hedef = String(r["Hedef Kitle"] || "Tüm Kadrolar").trim();
    const sure = String(r["Süre"] || "3 Saat").trim();
    const sureDetay = sureDkHesapla(sure);
    const yetkinlik = String(r["Ana Yetkinlik (Açılır Liste)"] || "").trim();
    const cikti = String(r["Beklenen Somut Çıktı"] || "").trim();
    const icerik = String(r["Mevcut İçerik Özeti"] || "").trim();
    const maddeler = temizMaddeler(icerik);
    const detay = kategoriDetaylari(kategori, ad, hedef);

    const metin = tamSenaryoUret({
      ad,
      sureDetay,
      maddeler,
      kazanim: cikti,
      gereklilikler: detay.gereklilikler,
      beslenme: detay.beslenme,
      kaynaklar: detay.kaynaklar,
    });
    const kelimeSayisi = metin.split(/\s+/).filter(Boolean).length;
    liste.push({
      kod,
      tur: "Mevcut İç Eğitim",
      ad,
      kategori,
      hedef,
      sure,
      sureDetay,
      yetkinlik,
      icerikMaddeleri: maddeler.length > 0 ? maddeler : [ad],
      gereklilikler: detay.gereklilikler,
      kazanimlar: cikti,
      egitimSonrasiBeslenme: detay.beslenme,
      onerilenKaynaklar: detay.kaynaklar,
      kelimeSayisi,
      tahminiSureSn: Math.round((kelimeSayisi / 135) * 60),
      metin,
    });
  }

  for (const e of INOVATIF_EGITIMLER) {
    const sureDetay = sureDkHesapla(e.sure);
    const maddeler = e.moduller.map((m) => m.replace(/^Modül\s+\d+:\s*/i, ""));
    const detay = kategoriDetaylari(e.kategori, e.baslik, e.hedefKitle);
    const kaynaklar = `${detay.kaynaklar} • Global Referans: ${e.kaynakKurum} (${e.kaynakUrl})`;

    const metin = tamSenaryoUret({
      ad: e.baslik,
      sureDetay,
      maddeler,
      kazanim: e.beklenenCiktilar,
      gereklilikler: detay.gereklilikler,
      beslenme: detay.beslenme,
      kaynaklar: `${detay.kaynaklar} ve ${e.kaynakKurum} referans materyalleri`,
    });
    const kelimeSayisi = metin.split(/\s+/).filter(Boolean).length;
    liste.push({
      kod: e.kod,
      tur: "2027 İnovatif Öneri",
      ad: e.baslik,
      kategori: e.kategori,
      hedef: e.hedefKitle,
      sure: e.sure,
      sureDetay,
      yetkinlik: e.kategori,
      icerikMaddeleri: maddeler,
      gereklilikler: detay.gereklilikler,
      kazanimlar: e.beklenenCiktilar,
      egitimSonrasiBeslenme: detay.beslenme,
      onerilenKaynaklar: kaynaklar,
      kelimeSayisi,
      tahminiSureSn: Math.round((kelimeSayisi / 135) * 60),
      metin,
    });
  }

  // ExcelJS çıktısı
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("82_Egitim_1Dk_Video_Senaryo");
  ws.addRow([
    "Kod",
    "Kaynak",
    "Eğitim Adı",
    "Kategori",
    "Süre (Saat / Dakika)",
    "Katılım Gereklilikleri",
    "Ne Kazandıracak?",
    "Eğitim Sonrası Nasıl Beslenir?",
    "Bakılacak Kaynaklar & Enocta",
    "Tahmini Video (Sn)",
    "Gemini TTS (Elif Tonu) — Tam Seslendirme Metni",
  ]);
  const widths = [12, 18, 34, 22, 20, 36, 38, 38, 40, 14, 78];
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));
  ws.views = [{ state: "frozen", ySplit: 1 }];
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: liste.length + 1, column: 11 } };

  const hRow = ws.getRow(1);
  hRow.height = 34;
  hRow.eachCell((c) => {
    c.font = { name: "Calibri", size: 10.5, bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF37517E" } };
    c.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });

  liste.forEach((item, idx) => {
    const r = ws.addRow([
      item.kod,
      item.tur,
      item.ad,
      item.kategori,
      item.sureDetay,
      item.gereklilikler,
      item.kazanimlar,
      item.egitimSonrasiBeslenme,
      item.onerilenKaynaklar,
      item.tahminiSureSn,
      item.metin,
    ]);
    const lines = Math.max(5, Math.ceil(item.metin.length / 72) + 1);
    r.height = Math.min(200, lines * 14.5 + 10);
    r.eachCell((c, col) => {
      c.font = { name: "Calibri", size: 10, bold: col === 1 || col === 3 };
      c.alignment = { vertical: "top", horizontal: col === 10 ? "center" : "left", wrapText: true };
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: idx % 2 === 0 ? "FFFFFFFF" : "FFF8FAFC" } };
      c.border = {
        top: { style: "thin", color: { argb: "FFD9E2EC" } },
        left: { style: "thin", color: { argb: "FFD9E2EC" } },
        bottom: { style: "thin", color: { argb: "FFD9E2EC" } },
        right: { style: "thin", color: { argb: "FFD9E2EC" } },
      };
    });
  });

  await wb.xlsx.writeFile(CIKTI_XLSX);

  const mdLines = [
    "# Aydınlı Akademi 2027 — 82 Eğitim Tam Video Senaryoları (Süre, Gereklilik, Kazanım & Devam Kaynakları)",
    "",
    ...liste.flatMap((x) => [
      `## ${x.kod} — ${x.ad}`,
      `- **Süre:** ${x.sureDetay} | **Tahmini Video:** ~${x.tahminiSureSn} sn`,
      `- **Gereklilikler:** ${x.gereklilikler}`,
      `- **Ne Kazandıracak?:** ${x.kazanimlar}`,
      `- **Eğitim Sonrası Beslenme:** ${x.egitimSonrasiBeslenme}`,
      `- **Bakılacak Kaynaklar:** ${x.onerilenKaynaklar}`,
      "",
      `> ${x.metin}`,
      "",
    ]),
  ];
  fs.writeFileSync(CIKTI_MD, mdLines.join("\n"), "utf-8");

  fs.mkdirSync(path.dirname(WEB_JSON), { recursive: true });
  fs.writeFileSync(WEB_JSON, JSON.stringify(liste, null, 2), "utf-8");

  console.log(`✓ ${liste.length} eğitim tam kapsamlı video senaryosu ve web JSON üretildi!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
