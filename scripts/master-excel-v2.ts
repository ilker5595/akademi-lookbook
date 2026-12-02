import * as fs from "node:fs";
import * as path from "node:path";
import ExcelJS from "exceljs";
import XLSX from "xlsx";
import { INOVATIF_EGITIMLER, type YetkinlikAgirlik } from "./rapor-ve-matris-uret.ts";

const PROJE_KOK = path.resolve(process.cwd());
const RAPOR_KLASORU = path.join(PROJE_KOK, "raporlar");
const MASTER_EXCEL = path.join(RAPOR_KLASORU, "Aydinli_Akademi_2027_Master_Katalog_ve_Matris.xlsx");
const EGITMEN_KATALOG_YOLU =
  "/Users/ilkererdogan/.gemini/antigravity/brain/d841c8d6-4847-4a98-b831-650589bafe64/.user_uploaded/media_1796214744767_8256b6a0.xlsx";
const ENOCTA_KATALOG_YOLU =
  "/Users/ilkererdogan/.gemini/antigravity/brain/d841c8d6-4847-4a98-b831-650589bafe64/.user_uploaded/media_1796214732644_d88ca361.xlsx";

const ENOCTA_PORTAL_BASE = "https://akademi.aydinli.com.tr/aydinliakademi/eep/main/";
const FRAGMAN_HTTPS_BASE = "https://ilker5595.github.io/akademi-lookbook/fragman-sunumlar/";

const YETKINLIK_KISA: Record<keyof YetkinlikAgirlik, string> = {
  y1: "YET-01 Müşteriyle Başlarız",
  y2: "YET-02 Markalarımıza Sahip Çıkarız",
  y3: "YET-03 İnsanımızla Büyürüz",
  y4: "YET-04 Cesaret ve Sonuç",
  y5: "YET-05 Güvenle Hareket",
};

function anaYetkinlikSec(w: YetkinlikAgirlik): string {
  const arr: Array<[keyof YetkinlikAgirlik, number]> = [
    ["y1", w.y1],
    ["y2", w.y2],
    ["y3", w.y3],
    ["y4", w.y4],
    ["y5", w.y5],
  ];
  arr.sort((a, b) => b[1] - a[1]);
  return YETKINLIK_KISA[arr[0][0]];
}

function slugTr(s: string): string {
  return s
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/â/g, "a")
    .replace(/î/g, "i")
    .replace(/û/g, "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function icerikMaddeleriCikar(icerik: string): string[] {
  return icerik
    .split(/\r?\n|\*/)
    .map((x) => x.replace(/^[•\-–\s]+/, "").trim())
    .filter((x) => x.length >= 4 && x.length <= 90)
    .slice(0, 3);
}

// Her iç eğitim için başlık + içerik + hedef kitleye özel, TEKRARSIZ analiz üretir
function benzersizIcEgitimAnalizi(ad: string, icerik: string, profil: string): {
  kategori: string;
  durum: string;
  agirlik: YetkinlikAgirlik;
  gerekce: string;
  yoksunluk: string;
  cikti: string;
  olcum: string;
} {
  const m = `${ad} ${icerik}`.toLocaleLowerCase("tr-TR");
  const maddeler = icerikMaddeleriCikar(icerik);
  const odakKonu = maddeler.length > 0 ? maddeler.slice(0, 2).join(" ve ") : ad;
  const kitle = profil && profil !== "?" ? profil.slice(0, 48) : "ilgili kadrolar";
  const durum = m.includes("onay aşamasında")
    ? "Onay Bekliyor"
    : m.includes("tasarım") || ad.includes("?")
      ? "Tasarım Aşamasında"
      : "Aktif";

  // Kategori & Yetkinlik ağırlığı
  let kategori = "İletişim & Kişisel Etkinlik";
  let agirlik: YetkinlikAgirlik = { y1: 20, y2: 15, y3: 40, y4: 10, y5: 15 };
  let kpi = `"${ad}" sonrası 30 günlük yönetici davranış gözlemi ve uygulama puanı (L2-L3).`;

  if (m.includes("şikayet") || m.includes("müşteri dönüşüm") || m.includes("müşteri deneyimi")) {
    kategori = "Satış & Müşteri Deneyimi";
    agirlik = { y1: 50, y2: 15, y3: 10, y4: 15, y5: 10 };
    kpi = `"${ad}" uygulanan mağazalarda 60 günlük dönüşüm oranı (CR) ve şikâyet/NPS değişimi (L4).`;
  } else if (m.includes("ilave satış") || m.includes("satış") || m.includes("exclusive") || m.includes("premium")) {
    kategori = "Satış & Müşteri Deneyimi";
    agirlik = { y1: 45, y2: 25, y3: 5, y4: 20, y5: 5 };
    kpi = `"${ad}" alan ${kitle} grubunda 30-60 günlük fiş başı ürün adedi (UPT) ve ortalama sepet tutarı (L4).`;
  } else if (m.includes("tekstil") || m.includes("ürün") || m.includes("denim") || m.includes("stil") || m.includes("kurumsal imaj")) {
    kategori = "Ürün, Tekstil & Marka";
    agirlik = { y1: 30, y2: 50, y3: 5, y4: 10, y5: 5 };
    kpi = `"${ad}" ön/son bilgi testi (%85 hedef) ve ürün/kalite kaynaklı müşteri iade oranı takibi (L2-L4).`;
  } else if (m.includes("oryantasyon") || m.includes("açılış") || m.includes("işbaşı") || m.includes("yeni mezun")) {
    kategori = "Oryantasyon & Kurum Kültürü";
    agirlik = { y1: 25, y2: 35, y3: 20, y4: 10, y5: 10 };
    kpi = `"${ad}" tamamlayan çalışanlarda ilk 90 gün elde tutma (retention) ve adaptasyon hızı (L3-L4).`;
  } else if (m.includes("perakende matematiği") || m.includes("rakip") || m.includes("excel") || m.includes("5s") || m.includes("hibrit zekâ")) {
    kategori = "Analitik, Veri & Operasyon";
    agirlik = { y1: 10, y2: 10, y3: 15, y4: 55, y5: 10 };
    kpi = `"${ad}" uygulamalı vaka sınavı + haftalık raporlama/operasyon zaman tasarrufu ölçümü (L2-L3).`;
  } else if (m.includes("4857") || m.includes("iş kanunu")) {
    kategori = "Hukuk, Etik & Uyum";
    agirlik = { y1: 0, y2: 5, y3: 20, y4: 20, y5: 55 };
    kpi = `"${ad}" mevzuat vaka testi + yıllık İK/Hukuk özlük ve vardiya uyum denetim skoru (L2-L4).`;
  } else if (m.includes("koçluk") || m.includes("liderlik") || m.includes("rehber") || m.includes("delegasyon") || m.includes("takım") || m.includes("assertive") || m.includes("çatışma")) {
    kategori = "Liderlik & Ekip Yönetimi";
    agirlik = { y1: 10, y2: 10, y3: 45, y4: 15, y5: 20 };
    kpi = `"${ad}" sonrası 90 günlük ekip nabız anketi, 360 yönetici geri bildirimi ve ekip devir hızı (L3-L4).`;
  } else if (m.includes("duygusal zeka") || m.includes("stres") || m.includes("zihinsel") || m.includes("bilinçaltı") || m.includes("yılmazlık") || m.includes("öğrenmeyi") || m.includes("drama") || m.includes("outdoor")) {
    kategori = "Kişisel Gelişim & Yılmazlık";
    agirlik = { y1: 10, y2: 10, y3: 45, y4: 20, y5: 15 };
    kpi = `"${ad}" öncesi/sonrası öz-farkındalık envanteri ve 60 günlük ekip içi iletişim geri bildirimi (L2-L3).`;
  }

  const anaYet = anaYetkinlikSec(agirlik);
  const gerekce = `"${ad}" içeriğindeki ${odakKonu} başlıkları, ${kitle} profilinde özellikle ${anaYet} davranış göstergelerini doğrudan sahaya taşır.`;
  const yoksunluk = `${kitle} grubunda "${ad}" kapsamındaki ${odakKonu} becerilerinin eksikliği; standart dışı uygulama, hız/kalite kaybı ve tekrarlı hatalara yol açar.`;
  const cikti = `Eğitim sonrasında ${kitle}, ${odakKonu} pratiklerini günlük iş akışına entegre ederek ölçülebilir performans ve hizmet kalitesi artışı sağlar.`;

  return { kategori, durum, agirlik, gerekce, yoksunluk, cikti, olcum: kpi };
}

const ENOCTA_ONCELIK = new Set([
  "24ENC4411", "24ENC4410", "24ENC4413", "24ENC4414", "25ENC4940", "26ENC5396",
  "25ENC4824", "26ENC5436", "24ENC4398", "25ENC4662", "26ENC5021", "21ENC114",
  "24ENC4479", "18ENC104", "18ENC130", "18ENC106", "26ENC5515", "25ENC4829",
  "22ENC32", "24ENC4373", "26ENC5534", "26ENC5550", "25ENC4981", "25ENC4942",
  "25ENC4976", "21ENC03", "22ENC26", "25ENC4790", "25ENC4667", "25ENC4914",
  "22ENC42", "21ENC115", "24ENC4325",
]);

function enoctaAnaliz(ad: string, kat: string, yet: string, hedef: string): {
  agirlik: YetkinlikAgirlik;
  gerekce: string;
} {
  const m = `${ad} ${kat} ${yet}`.toLocaleLowerCase("tr-TR");
  let agirlik: YetkinlikAgirlik = { y1: 10, y2: 10, y3: 50, y4: 15, y5: 15 };
  if (m.includes("müşteri") || m.includes("satış") || m.includes("perakende") || m.includes("hizmet") || m.includes("ikna")) {
    agirlik = { y1: 50, y2: 20, y3: 10, y4: 15, y5: 5 };
  } else if (m.includes("marka") || m.includes("pazarlama") || m.includes("moda") || m.includes("tekstil") || m.includes("esg") || m.includes("sürdürülebilir")) {
    agirlik = { y1: 20, y2: 50, y3: 10, y4: 10, y5: 10 };
  } else if (m.includes("etik") || m.includes("kvkk") || m.includes("siber") || m.includes("rüşvet") || m.includes("yolsuzluk") || m.includes("güven") || m.includes("uyum") || m.includes("iş güvenliği") || m.includes("hukuk")) {
    agirlik = { y1: 5, y2: 10, y3: 10, y4: 10, y5: 65 };
  } else if (m.includes("yapay zeka") || m.includes("gpt") || m.includes("veri") || m.includes("power bi") || m.includes("excel") || m.includes("analitik") || m.includes("karar") || m.includes("okr") || m.includes("vuca") || m.includes("çevik") || m.includes("proje") || m.includes("finans") || m.includes("strateji")) {
    agirlik = { y1: 10, y2: 10, y3: 15, y4: 55, y5: 10 };
  }
  const anaYet = anaYetkinlikSec(agirlik);
  const yetEtiket = yet || kat || "genel gelişim";
  const hedefEtiket = hedef || "tüm çalışanlar";
  return {
    agirlik,
    gerekce: `"${ad}" paketi, ${yetEtiket} odağıyla ${hedefEtiket} grubunda ${anaYet} yetkinliğini pekiştirir.`,
  };
}

// Ortak şık tablo biçimlendirici (wrapText + dinamik satır yüksekliği + kenarlık + zebra + başlık dondurma)
function sayfaBicimlendir(
  ws: ExcelJS.Worksheet,
  widths: number[],
  yuzdeSutunlari: number[] = []
) {
  ws.views = [{ state: "frozen", ySplit: 1 }];
  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: ws.rowCount, column: widths.length },
  };

  widths.forEach((w, idx) => {
    ws.getColumn(idx + 1).width = w;
  });

  const borderThin: Partial<ExcelJS.Borders> = {
    top: { style: "thin", color: { argb: "FFD9E2EC" } },
    left: { style: "thin", color: { argb: "FFD9E2EC" } },
    bottom: { style: "thin", color: { argb: "FFD9E2EC" } },
    right: { style: "thin", color: { argb: "FFD9E2EC" } },
  };

  // Başlık satırı
  const hRow = ws.getRow(1);
  hRow.height = 34;
  hRow.eachCell((cell) => {
    cell.font = { name: "Calibri", size: 10.5, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF37517E" } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = borderThin;
  });

  // Veri satırları + dinamik satır yüksekliği (yazı taşmasını tamamen engeller)
  for (let r = 2; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    let maxLines = 1;
    const isEven = r % 2 === 0;

    for (let c = 1; c <= widths.length; c++) {
      const cell = row.getCell(c);
      const val = cell.value;
      const isHyperlink =
        typeof val === "object" &&
        val !== null &&
        (("hyperlink" in val) ||
          ("formula" in val && String((val as { formula?: string }).formula).includes("HYPERLINK")));

      cell.font = {
        name: "Calibri",
        size: 10,
        bold: c <= 2,
        color: { argb: isHyperlink ? "FF0284C7" : "FF1E293B" },
        underline: isHyperlink,
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: isEven ? "FFFFFFFF" : "FFF8FAFC" },
      };
      cell.border = borderThin;

      const isPercent = yuzdeSutunlari.includes(c);
      if (isPercent) {
        cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
        cell.numFmt = '0"%"';
      } else {
        cell.alignment = { vertical: "top", horizontal: "left", wrapText: true };
      }

      // Satır sayısı hesabı
      let textLen = "";
      if (typeof val === "string") textLen = val;
      else if (typeof val === "number") textLen = String(val);
      else if (typeof val === "object" && val !== null && "result" in val) {
        textLen = String((val as { result?: unknown }).result ?? "");
      }
      if (textLen) {
        const colW = Math.max(10, widths[c - 1] - 3);
        const lines = textLen
          .split("\n")
          .reduce((acc, part) => acc + Math.max(1, Math.ceil(part.length / colW)), 0);
        if (lines > maxLines) maxLines = lines;
      }
    }
    row.height = Math.min(180, Math.max(24, maxLines * 14.5 + 8));
  }
}

async function main() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Aydınlı Akademi";
  wb.created = new Date();

  // =========================================================================
  // GİZLİ REFERANS SAYFASI: _Listeler (Excel Veri Doğrulama Açılır Listeleri)
  // =========================================================================
  const wsList = wb.addWorksheet("_Listeler", { state: "hidden" });
  const listCols: Record<string, string[]> = {
    A: [
      "YET-01 Müşteriyle Başlarız",
      "YET-02 Markalarımıza Sahip Çıkarız",
      "YET-03 İnsanımızla Büyürüz",
      "YET-04 Cesaret ve Sonuç",
      "YET-05 Güvenle Hareket",
    ],
    B: [
      "Satış & Müşteri Deneyimi",
      "Ürün, Tekstil & Marka",
      "Liderlik & Ekip Yönetimi",
      "İletişim & Kişisel Etkinlik",
      "Kişisel Gelişim & Yılmazlık",
      "Analitik, Veri & Operasyon",
      "Oryantasyon & Kurum Kültürü",
      "Hukuk, Etik & Uyum",
      "Yapay Zekâ & Dijital Dönüşüm",
      "Omnichannel & Müşteri Deneyimi",
      "Sürdürülebilirlik & Marka Geleceği",
    ],
    C: ["Aktif", "Tasarım Aşamasında", "Onay Bekliyor", "Revize Edilecek", "Pasif"],
    D: ["Öneri", "Pilot Seçildi", "Tasarım Başladı", "Yayında", "Ertelendi"],
    E: ["1 - Stratejik Öncelik", "2 - Standart Katalog", "3 - İncelemede"],
    F: ["Sınıf", "Online", "Sınıf / Online", "Hibrit Atölye", "E-Öğrenme", "Mağaza Uygulamalı"],
    G: ["Kritik (Q1-Q2)", "Yüksek (Q2-Q3)", "Standart (Q3-Q4)"],
  };
  Object.entries(listCols).forEach(([col, vals]) => {
    vals.forEach((v, i) => {
      wsList.getCell(`${col}${i + 1}`).value = v;
    });
  });

  // =========================================================================
  // SAYFA 0: 0_Yonetici_Ozeti (Açılış & Kullanım Rehberi)
  // =========================================================================
  const ws0 = wb.addWorksheet("0_Yonetici_Ozeti");
  ws0.mergeCells("A1:F1");
  ws0.getCell("A1").value = "AYDINLI AKADEMİ 2027 — MASTER EĞİTİM KATALOĞU & YETKİNLİK MATRİSİ";
  ws0.getCell("A1").font = { name: "Calibri", size: 16, bold: true, color: { argb: "FFFFFFFF" } };
  ws0.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF223557" } };
  ws0.getCell("A1").alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws0.getRow(1).height = 38;

  ws0.mergeCells("A2:F2");
  ws0.getCell("A2").value =
    "Pierre Cardin • Cacharel • U.S. Polo Assn.  |  Enocta Portalı: https://akademi.aydinli.com.tr/aydinliakademi/eep/main/";
  ws0.getCell("A2").font = { name: "Calibri", size: 10.5, italic: true, color: { argb: "FFE2E8F0" } };
  ws0.getCell("A2").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF37517E" } };
  ws0.getCell("A2").alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws0.getRow(2).height = 24;

  ws0.addRow([]);
  const ozetBaslik = ws0.addRow(["Sayfa Adı", "İçerik Kapsamı", "Kayıt Sayısı", "Açılır Liste (Veri Doğrulama) Sütunları", "Linkler & Entegrasyon", "Kullanım Notu"]);
  ozetBaslik.height = 28;
  ozetBaslik.eachCell((c) => {
    c.font = { name: "Calibri", size: 10.5, bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF37517E" } };
    c.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });

  const ozetSatirlar = [
    ["1_Ic_Egitim_Matrisi", "Mevcut 62 Aydınlı iç eğitiminin 5 yetkinlikle % eşleşmesi", "62 Eğitim", "Kategori, Format, Ana Yetkinlik, Durum", "İç Eğitmen Kataloğu", "Her eğitim için benzersiz gerekçe, yoksunluk ve KPI"],
    ["2_Global_Inovatif_Oneriler", "Hazır giyim perakendesi & yeni dünya için 20 inovatif program", "20 Program", "Kategori, Ana Yetkinlik, Onay Durumu", "20 Tıklanabilir PPTX Fragman + Global Kaynak Linki", "ZIP'i klasöre çıkarınca PPTX linkleri tek tıkla açılır"],
    ["3_Enocta_Yetkinlik_Matrisi", "Enocta kataloğundaki 748 eğitimin Aydınlı yetkinlik eşleşmesi", "748 Paket", "Öncelik, Aydınlı Ana Yetkinlik, Katalog Durumu", "Aydınlı Enocta Portalı (?activity=ID destekli) + Enocta Katalog Tanıtım Linki", "R sütununa Activity ID (ör. 674) yazıldığında link otomatik ?activity=674 olur"],
    ["4_Departman_Beceri_Haritasi", "10 kurumsal departmanın 2027 kritik becerileri & eğitim seti", "10 Departman", "Öncelik Seviyesi", "İç + Enocta + İnovatif Eşleşme", "Departman bazlı yıllık eğitim planlaması için"],
    ["5_ROI_ve_Verim_Matematigi", "Yetkinlik YOKSA vs. VARSA verim analizi ve 100 kişilik pilot ROI", "5 Yetkinlik + Simülasyon", "Canlı Excel Formülleri", "ATD, Gallup, McKinsey, BoF Referanslı", "Sarı hücrelere kendi rakamlarınızı girip canlı ROI görün"],
  ];
  ozetSatirlar.forEach((s, idx) => {
    const r = ws0.addRow(s);
    r.height = 40;
    r.eachCell((c, colNum) => {
      c.font = { name: "Calibri", size: 10, bold: colNum === 1 };
      c.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: idx % 2 === 0 ? "FFFFFFFF" : "FFF8FAFC" } };
      c.border = {
        top: { style: "thin", color: { argb: "FFD9E2EC" } },
        left: { style: "thin", color: { argb: "FFD9E2EC" } },
        bottom: { style: "thin", color: { argb: "FFD9E2EC" } },
        right: { style: "thin", color: { argb: "FFD9E2EC" } },
      };
    });
  });
  [28, 38, 16, 32, 38, 42].forEach((w, i) => (ws0.getColumn(i + 1).width = w));

  // =========================================================================
  // SAYFA 1: 1_Ic_Egitim_Matrisi (62 GERÇEK İÇ EĞİTİM — TEKRARSIZ & AÇILIR LİSTELİ)
  // =========================================================================
  const ws1 = wb.addWorksheet("1_Ic_Egitim_Matrisi");
  ws1.addRow([
    "Kod",
    "Eğitim Adı",
    "Kategori (Açılır Liste)",
    "Durum (Açılır Liste)",
    "İç Eğitmen(ler)",
    "Hedef Kitle",
    "Süre",
    "Format (Açılır Liste)",
    "Ana Yetkinlik (Açılır Liste)",
    "YET-01 Müşteri",
    "YET-02 Marka",
    "YET-03 İnsan",
    "YET-04 Cesaret/Sonuç",
    "YET-05 Güven",
    "Eşleşme Gerekçesi (Eğitime Özel)",
    "Giderilen Davranış/Beceri Yoksunluğu",
    "Beklenen Somut Çıktı",
    "Ölçümleme & KPI",
    "Mevcut İçerik Özeti",
  ]);

  const wbIc = XLSX.read(fs.readFileSync(EGITMEN_KATALOG_YOLU), { type: "buffer" });
  const icMap = new Map<string, { ad: string; egitmenler: string[]; icerik: string; profil: string; sure: string; format: string }>();
  for (const sheetName of wbIc.SheetNames) {
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wbIc.Sheets[sheetName], { defval: "" });
    for (const r of rows) {
      const adHam = String(r["Eğitim Adı"] || "").replace(/\s+/g, " ").trim();
      if (!adHam || adHam.toLocaleLowerCase("tr-TR").includes("tasarım aşam")) continue;
      const key = adHam.toLocaleLowerCase("tr-TR");
      const egitmen = sheetName.trim();
      const icerik = String(r["İçerik"] || "").replace(/\r\n/g, "\n").trim();
      const profil = String(r["Katılımcı Profili"] || r["Mağaza Katılımcı Profili"] || "Tüm Kadrolar").replace(/\s+/g, " ").trim();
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
        const ex = icMap.get(key)!;
        if (!ex.egitmenler.includes(egitmen)) ex.egitmenler.push(egitmen);
        if (icerik.length > ex.icerik.length) ex.icerik = icerik;
        if (profil.length > ex.profil.length && profil !== "Tüm Kadrolar") ex.profil = profil;
      }
    }
  }

  let icNo = 1;
  for (const item of icMap.values()) {
    const analiz = benzersizIcEgitimAnalizi(item.ad, item.icerik, item.profil);
    ws1.addRow([
      `AYD-IC-${String(icNo).padStart(2, "0")}`,
      item.ad,
      analiz.kategori,
      analiz.durum,
      item.egitmenler.join(", "),
      item.profil,
      item.sure,
      item.format,
      anaYetkinlikSec(analiz.agirlik),
      analiz.agirlik.y1,
      analiz.agirlik.y2,
      analiz.agirlik.y3,
      analiz.agirlik.y4,
      analiz.agirlik.y5,
      analiz.gerekce,
      analiz.yoksunluk,
      analiz.cikti,
      analiz.olcum,
      item.icerik.slice(0, 380),
    ]);
    icNo++;
  }
  sayfaBicimlendir(
    ws1,
    [12, 34, 24, 18, 24, 24, 13, 16, 28, 11, 11, 11, 12, 11, 42, 42, 42, 38, 44],
    [10, 11, 12, 13, 14]
  );
  // Veri Doğrulama Açılır Listeleri (Sayfa 1)
  for (let r = 2; r <= ws1.rowCount; r++) {
    ws1.getCell(`C${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$B$1:$B$11"] };
    ws1.getCell(`D${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$C$1:$C$5"] };
    ws1.getCell(`H${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$F$1:$F$6"] };
    ws1.getCell(`I${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$A$1:$A$5"] };
  }

  // =========================================================================
  // SAYFA 2: 2_Global_Inovatif_Oneriler (20 İNOVATİF PROGRAM + PPTX & GLOBAL LİNK)
  // =========================================================================
  const ws2 = wb.addWorksheet("2_Global_Inovatif_Oneriler");
  ws2.addRow([
    "Kod",
    "Önerilen İnovatif Başlık (TR)",
    "Onay Durumu (Açılır Liste)",
    "Kategori (Açılır Liste)",
    "Global Referans Başlık",
    "Kaynak Kurum",
    "Global Kaynak Linki",
    "Fragman Sunum (PPTX)",
    "Hedef Kitle",
    "Süre & Format",
    "Eğitim Modülleri ve İçerikleri",
    "Ana Yetkinlik (Açılır Liste)",
    "YET-01 Müşteri",
    "YET-02 Marka",
    "YET-03 İnsan",
    "YET-04 Cesaret/Sonuç",
    "YET-05 Güven",
    "Eşleşme Gerekçesi",
    "Hangi Yoksunluklara Karşı Verilir?",
    "Beklenen Somut Çıktılar",
    "Ölçümleme & KPI (Kirkpatrick)",
  ]);

  INOVATIF_EGITIMLER.forEach((e) => {
    const row = ws2.addRow([
      e.kod,
      e.baslik,
      "Öneri",
      e.kategori,
      e.globalBaslik,
      e.kaynakKurum,
      { text: "Global Kaynağı Aç ↗", hyperlink: e.kaynakUrl },
      { text: "▶ Fragman Sunumu Aç (PPTX)", hyperlink: `${FRAGMAN_HTTPS_BASE}${e.dosyaAdi}` },
      e.hedefKitle,
      `${e.sure}\n${e.format}`,
      e.moduller.join("\n"),
      anaYetkinlikSec(e.agirlik),
      e.agirlik.y1,
      e.agirlik.y2,
      e.agirlik.y3,
      e.agirlik.y4,
      e.agirlik.y5,
      e.eslesmeGerekcesi,
      e.yoksunluklar,
      e.beklenenCiktilar,
      e.olcumYontemi,
    ]);
    const r = row.number;
    ws2.getCell(`C${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$D$1:$D$5"] };
    ws2.getCell(`D${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$B$1:$B$11"] };
    ws2.getCell(`L${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$A$1:$A$5"] };
  });
  sayfaBicimlendir(
    ws2,
    [10, 38, 18, 24, 34, 22, 20, 26, 28, 20, 48, 28, 11, 11, 11, 12, 11, 42, 42, 42, 40],
    [13, 14, 15, 16, 17]
  );

  // =========================================================================
  // SAYFA 3: 3_Enocta_Yetkinlik_Matrisi (748 ENOCTA + GERÇEK AYDINLI & KATALOG LİNKLERİ)
  // =========================================================================
  const ws3 = wb.addWorksheet("3_Enocta_Yetkinlik_Matrisi");
  ws3.addRow([
    "Öncelik (Açılır Liste)",
    "CRM Kodu",
    "Enocta Eğitim Adı",
    "Ana Kategori",
    "Enocta Yetkinliği",
    "Hedef Kitle",
    "Seviye",
    "Süre (Dk)",
    "İçerik Ortağı",
    "Aydınlı Ana Yetkinlik (Açılır Liste)",
    "YET-01 Müşteri",
    "YET-02 Marka",
    "YET-03 İnsan",
    "YET-04 Cesaret/Sonuç",
    "YET-05 Güven",
    "Eşleşme Gerekçesi (Pakete Özel)",
    "Katalog Durumu (Açılır Liste)",
    "Aydınlı Activity ID (Ör: 674)",
    "Aydınlı Akademi Linki (Canlı)",
    "Enocta Katalog Tanıtım Linki",
  ]);

  const wbEn = XLSX.read(fs.readFileSync(ENOCTA_KATALOG_YOLU), { type: "buffer" });
  const enHam = XLSX.utils.sheet_to_json<Record<string, unknown>>(wbEn.Sheets["Enocta Katalog"], { defval: "" });
  const enSirali = enHam
    .map((r) => {
      const crm = String(r["CRM Eğitim Kodu"] || r["Paket Kodu"] || "").trim();
      const ad = String(r["Eğitim Paketi Adı"] || "").trim();
      const kat = String(r["Ana Kategori"] || "").trim();
      const yet = String(r["Yetkinlik"] || "").trim();
      const hedef = String(r["Hedef Kitle"] || "").trim();
      const seviye = String(r["Seviye"] || "").trim();
      const sure = Number(r["Toplam Süre"] || 0);
      const ortak = String(r["İçerik Ortağı"] || "").trim();
      const oncelik = ENOCTA_ONCELIK.has(crm) ? "1 - Stratejik Öncelik" : "2 - Standart Katalog";
      const analiz = enoctaAnaliz(ad, kat, yet, hedef);
      return {
        _s: ENOCTA_ONCELIK.has(crm) ? 0 : 1,
        oncelik,
        crm,
        ad,
        kat,
        yet,
        hedef,
        seviye,
        sure,
        ortak,
        analiz,
      };
    })
    .sort((a, b) => a._s - b._s);

  enSirali.forEach((e) => {
    const katalogUrl = `https://enoctakatalog.enocta.com/egitim-detay/${slugTr(e.ad)}`;
    const row = ws3.addRow([
      e.oncelik,
      e.crm,
      e.ad,
      e.kat,
      e.yet,
      e.hedef,
      e.seviye,
      e.sure,
      e.ortak,
      anaYetkinlikSec(e.analiz.agirlik),
      e.analiz.agirlik.y1,
      e.analiz.agirlik.y2,
      e.analiz.agirlik.y3,
      e.analiz.agirlik.y4,
      e.analiz.agirlik.y5,
      e.analiz.gerekce,
      e._s === 0 ? "Önerilen" : "Aktif",
      "", // R sütunu: Aydınlı Activity ID girilince S sütunu otomatik ?activity=<ID> linki üretir!
      "", // formül aşağıda set edilecek
      { text: "Katalog Detayı ↗", hyperlink: katalogUrl },
    ]);
    const r = row.number;
    ws3.getCell(`S${r}`).value = {
      formula: `IF(R${r}<>"",HYPERLINK("${ENOCTA_PORTAL_BASE}?activity="&R${r},"Aydınlı Akademi'de Aç ↗"),HYPERLINK("${ENOCTA_PORTAL_BASE}","Aydınlı Akademi Portalı ↗"))`,
      result: "Aydınlı Akademi Portalı ↗",
    };
    ws3.getCell(`A${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$E$1:$E$3"] };
    ws3.getCell(`J${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$A$1:$A$5"] };
    ws3.getCell(`Q${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$C$1:$C$5"] };
  });

  sayfaBicimlendir(
    ws3,
    [22, 14, 40, 22, 26, 20, 12, 10, 24, 28, 10, 10, 10, 11, 10, 44, 16, 18, 25, 20],
    [11, 12, 13, 14, 15]
  );

  // =========================================================================
  // SAYFA 4: 4_Departman_Beceri_Haritasi (10 DEPARTMAN + AÇILIR LİSTE)
  // =========================================================================
  const ws4 = wb.addWorksheet("4_Departman_Beceri_Haritasi");
  ws4.addRow([
    "Departman / Fonksiyon",
    "Öncelik Seviyesi (Açılır Liste)",
    "2027 Kritik Beceri İhtiyaçları",
    "Destekleyen Mevcut İç Eğitimler",
    "Destekleyen Enocta Paketleri",
    "Önerilen İnovatif Eğitimler",
    "Öncelikli Aydınlı Yetkinlikleri",
    "Beklenen Departman KPI Etkisi",
  ]);
  const depData = [
    ["Mağazacılık & Saha Operasyon", "Kritik (Q1-Q2)", "Premium müşteri deneyimi, omnichannel satış, kişisel stil danışmanlığı, Z kuşağı koçluğu, perakende matematiği", "Satışta Başarının Anahtarları, 4 Adımda İlave Satış, Müşteri Dönüşüm Odaklı Satış, Perakende Matematiği, Stil Matematiği", "21ENC114 Perakende SD Serisi, 24ENC4479 Temel Perakende Aritmetiği, 25ENC4824 YZ ile Perakende Adaptasyon", "INO-02 Lüks/Premium Deneyim, INO-03 Omnichannel Yolculuk, INO-05 Stil Danışmanlığı, INO-08 Z Kuşağı Yönetimi", "YET-01 (%40), YET-02 (%25), YET-04 (%20)", "Dönüşüm (+%5-8), UPT (+%12-18), Gizli Müşteri (+10 puan), İlk 90 Gün Retention (+%15)"],
    ["Kategori, Planlama & Merchandising", "Kritik (Q1-Q2)", "Veri hikâyeleştirme, sezon P&L & GMROI yönetimi, üretken YZ ile talep/trend analizi, çevik deneme", "Excel İleri Seviye, Perakende Matematiği, Perakendede Rakip Analizi, Hibrit Zekâ", "26ENC5436 Verinin Gücü ile Karar Verme, 24ENC4398 A'dan Z'ye Power BI, 25ENC4662 Veri Okuryazarlığı", "INO-01 YZ Karar Mühendisliği, INO-04 Veri Hikâyeleştirme, INO-12 Ticari Sağduyu & P&L, INO-10 Çevik Perakende", "YET-04 (%50), YET-01 (%25), YET-02 (%15)", "Brüt Kâr Marjı (+%1,5-3 puan), Sell-Through (+%6), Stok Devir Hızı (+%10)"],
    ["Tasarım & Ürün Geliştirme", "Yüksek (Q2-Q3)", "Sürdürülebilir tekstil & ESG, tasarım odaklı düşünme (Design Thinking), üretken YZ ile koleksiyon konsepti", "Temel Tekstil & Ürün Bilgisi, Denimin Büyülü Hikayesi, Stil Matematiği, Temel Yaratıcı Drama", "25ENC4790 ESG Yaklaşımı, 26ENC5396 Generative AI 101, 24ENC4414 YZ için Analitik Düşünce", "INO-07 Sürdürülebilir Moda & ESG, INO-18 Design Thinking, INO-02 Lüks/Premium Marka Mirası", "YET-02 (%45), YET-01 (%30), YET-04 (%15)", "İlk Fiyat Satış Oranı (+%8), Numune Onay Hızı (+%20), Sürdürülebilir Ürün Payı"],
    ["E-Ticaret & Dijital Deneyim", "Kritik (Q1-Q2)", "Omnichannel mimari, davranışsal ekonomi & CRO, sosyal ticaret, YZ destekli kişiselleştirme", "Müşteri Dönüşüm Odaklı Satış, Nöro Satış, Hibrit Zekâ, Excel Orta/İleri", "22ENC32 Dijital/Fiziksel Müşteri Deneyimi, 24ENC4410 Üretken YZ ile Müşteri Deneyimi, 24ENC4373 Dijital Kalp", "INO-03 Omnichannel Yolculuk, INO-11 Nöro-Deneyim & Karar Psikolojisi, INO-09 Social Commerce", "YET-01 (%45), YET-04 (%30), YET-02 (%15)", "Web/App Dönüşüm (+%10), Sepet Terk (-%8), Omnichannel Sipariş Payı (+%20)"],
    ["Pazarlama & Marka Yönetimi", "Yüksek (Q2-Q3)", "Kısa video & sosyal ticaret hikâyeleştirme, lüks marka konumlandırma, veri odaklı kampanya ROI, ESG iletişimi", "Kurumsal İmaj, Temel Sunum Becerileri, Nöro Satış, Hibrit Zekâ", "26ENC5515 Müşteri DNA'sı, 25ENC4829 Memnuniyetten Sadakate, 24ENC4411 Üretken YZ ile Satış", "INO-09 Social Commerce, INO-02 Lüks/Premium Deneyim, INO-07 Sürdürülebilir Moda, INO-11 Nöro-Deneyim", "YET-02 (%45), YET-01 (%35), YET-04 (%15)", "Organik Etkileşim (+%25), Marka NPS (+8 puan), Kampanya ROAS Artışı"],
    ["Tedarik Zinciri, Satın Alma & Lojistik", "Yüksek (Q2-Q3)", "Talep tahminleme & ikmal analitiği, stratejik müzakere, tedarikçi risk & ESG uyumu, yalın/5S", "5S Eğitimi, Excel İleri Seviye, Zaman Yönetimi & Delegasyon, Çatışma Yönetimi", "24ENC4325 Profesyoneller İçin Müzakere, 21ENC03 VUCA Stratejik Yönetim, 25ENC4790 ESG", "INO-16 Veri Odaklı Tedarik Zinciri, INO-17 Kazan-Kazan Müzakere, INO-10 Çevik Perakende", "YET-04 (%45), YET-05 (%25), YET-01 (%15)", "Kritik Beden Bulunurluğu (+%6-10), OTIF (%96+), Satın Alma Tasarrufu (%2-5)"],
    ["Üretim & Kalite Yönetimi", "Standart (Q3-Q4)", "Sürdürülebilir üretim standartları, 5S & yalın kalite, veri odaklı kök neden analizi, çapraz iş birliği", "Temel Tekstil & Ürün Bilgisi, 5S Eğitimi, İletişim Becerileri, Etkin Takım Oluşturma", "25ENC4790 ESG Yaklaşımı, 25ENC4667 Etik İlkeler, 24ENC4413 Ekip Üyesi Olarak YZ", "INO-07 Sürdürülebilir Moda & Döngüsel Tekstil, INO-10 Çevik Süreçler, INO-06 Psikolojik Güvenlik", "YET-02 (%35), YET-04 (%35), YET-05 (%20)", "Kalite Kaynaklı İade/Fire (-%15), Üretim Çevrim Süresi (-%10)"],
    ["Finans, Muhasebe & Mali Kontrol", "Yüksek (Q2-Q3)", "YZ & otomasyon destekli raporlama, ticari iş ortaklığı (Finance BP), veri hikâyeleştirme, etik & uyum", "Excel İleri Seviye, Etkili PowerPoint, Temel Sunum Becerileri, Hibrit Zekâ", "24ENC4398 Power BI, 22ENC42 Rüşvet/Yolsuzlukla Mücadele, 25ENC4914 KVKK, 26ENC5436 Verinin Gücü", "INO-01 YZ Karar Mühendisliği, INO-04 Veri Hikâyeleştirme, INO-12 P&L Simülasyonu, INO-19 Siber Hijyen", "YET-04 (%45), YET-05 (%40), YET-03 (%10)", "Aylık Kapanış & Raporlama Hızı (+%30), Bütçe Sapma Doğruluğu, %100 Uyum"],
    ["İnsan Kaynakları & Aydınlı Akademi", "Kritik (Q1-Q2)", "İnsan analitiği (People Analytics), psikolojik güvenlik, radikal şeffaflık & koçluk, çok kuşaklı yetenek tutma", "Birebir Koçluk (Adler), Duygusal Zeka 1-2, 4857 İş Kanunu, Liderlik Psikolojisi, Güçlü Soru Sorma", "26ENC5534 Agentic Leadership, 25ENC4942 Geri Bildirimin Gücü, 25ENC4976 Performansın Gücü, 26ENC5550 CQ", "INO-06 Psikolojik Güvenlik, INO-08 Z Kuşağı Yönetimi, INO-15 Radikal Şeffaflık, INO-14 Krizde Yılmazlık", "YET-03 (%50), YET-05 (%25), YET-04 (%15)", "Çalışan Bağlılığı (+12 puan), Gönüllü Turnover (-%20), Eğitim ROI (4x+)"],
    ["BT, Veri Analitiği & Dijital Altyapı", "Yüksek (Q2-Q3)", "Kurumsal üretken YZ mimarisi, siber güvenlik & KVKK, çevik ürün yönetimi, iş birimleriyle yalın iletişim", "Hibrit Zekâ, İletişim Becerileri, Zaman Yönetimi & Delegasyon, Temel Sunum Becerileri", "26ENC5021 Siber Hijyen 101, 25ENC4940 Kendi GPT'ni Tasarla, 26ENC5396 GenAI 101, 22ENC26 OKR", "INO-19 Siber Hijyen & KVKK, INO-01 YZ Karar Mühendisliği, INO-10 Çevik Perakende, INO-18 Design Thinking", "YET-04 (%40), YET-05 (%35), YET-03 (%15)", "Phishing Tıklama (-%70), Proje Teslim Hızı (+%25), İç Müşteri Memnuniyeti (+15 puan)"],
  ];
  depData.forEach((d) => {
    const row = ws4.addRow(d);
    ws4.getCell(`B${row.number}`).dataValidation = { type: "list", allowBlank: true, formulae: ["=_Listeler!$G$1:$G$3"] };
  });
  sayfaBicimlendir(ws4, [28, 18, 38, 38, 38, 38, 26, 36]);

  // =========================================================================
  // SAYFA 5: 5_ROI_ve_Verim_Matematigi (CANLI FORMÜLLÜ & ŞIK)
  // =========================================================================
  const ws5 = wb.addWorksheet("5_ROI_ve_Verim_Matematigi");
  ws5.addRow([
    "Yetkinlik / Beceri Alanı",
    "Yetkinlik YOKSA Baz Verim",
    "Yetkinlik VARSA Hedef Verim",
    "Net Verim Artışı (%)",
    "Matematiksel Mekanizma (Neden & Nasıl?)",
    "Kanıta Dayalı Küresel Referans",
  ]);
  const roiRows = [
    ["YET-01 Müşteriyle Başlarız (Satış, Stil & Omnichannel)", 100, 118, { formula: "(C2-B2)/B2", result: 0.18 }, "Dönüşüm +%2 puan ve UPT 1,8→2,05 çıktığında Ciro = Trafik × Dönüşüm × Sepet formülüyle bileşik +%18 büyür.", "Gallup Q12 (2024): Yüksek müşteri odaklı ekiplerde +%18 satış verimliliği, +%23 kârlılık."],
    ["YET-02 Markalarımıza Sahip Çıkarız (Premium Deneyim & Ürün)", 100, 112, { formula: "(C3-B3)/B3", result: 0.12 }, "Marka hikâyesi ve ürün uzmanlığı indirim baskısını azaltır; full-price satış payı artışı brüt marjı +%2-3 puan korur.", "BoF / McKinsey: Marka deneyimi eğitimi alan moda perakendecilerinde +%10-15 daha yüksek CLV."],
    ["YET-03 İnsanımızla Büyürüz (Koçluk, Psikolojik Güvenlik & Z Kuşağı)", 100, 121, { formula: "(C4-B4)/B4", result: 0.21 }, "İlk 90 gün işten ayrılma oranı %35→%24 indiğinde işe alım, oryantasyon ve öğrenme eğrisi kaybı %21+ azalır.", "Gallup: %21-%51 daha düşük personel devir hızı; ATD: %57 daha yüksek çalışan elde tutma."],
    ["YET-04 Cesaret ve Sonuç (Veri Analitiği, YZ & Ticari Sağduyu)", 100, 126, { formula: "(C5-B5)/B5", result: 0.26 }, "Üretken YZ ve veri okuryazarlığı haftalık raporlamada kişi başı 4-6 saat tasarruf; stok bulunurluğunda +%6-10 artış.", "McKinsey GenAI: Bilgi çalışanlarında %20-35 görev hızlanması; ATD: Çalışan başı +%218 gelir verimliliği."],
    ["YET-05 Güvenle Hareket (KVKK, Siber Hijyen, 4857 & Etik)", 100, 114, { formula: "(C6-B6)/B6", result: 0.14 }, "Phishing, KVKK ve iş hukuku ihlal risk maliyetlerinin (Olasılık × Etki) %45-70 azaltılması net kârı korur.", "IBM Cost of a Data Breach / ATD: Düzenli güvenlik ve etik eğitimi uyum/ihlal maliyetini %45-70 düşürür."],
    ["ORTALAMA BİLEŞİK VERİM ETKİSİ", { formula: "AVERAGE(B2:B6)", result: 100 }, { formula: "AVERAGE(C2:C6)", result: 118.2 }, { formula: "(C7-B7)/B7", result: 0.182 }, "5 yetkinliğin bütüncül gelişimi hem gelir artışını hem maliyet/risk düşüşünü eş zamanlı tetikler.", "ATD Benchmark: Her 1 birim stratejik eğitim yatırımı ortalama 4,53 birim geri dönüş (ROI %353) üretir."],
  ];
  roiRows.forEach((r) => ws5.addRow(r));
  ws5.addRow([]);
  ws5.addRow(["AYDINLI GRUP 100 KİŞİLİK PİLOT FİNANSAL SİMÜLASYONU (Sarı hücreleri kendi rakamlarınızla güncelleyebilirsiniz)", "", "", "", "", ""]);
  const simRows: Array<[string, number | { formula: string; result: number }, string, string, boolean]> = [
    ["Pilot Katılımcı Sayısı", 100, "Kişi", "Örnek: 10 mağaza + merkez pilot grubu", true],
    ["Kişi Başı Yıllık Eğitim Yatırımı", 4500, "TL", "İç eğitmen + mevcut Enocta lisansı ile optimize edilmiş maliyet", true],
    ["Toplam Pilot Eğitim Yatırımı", { formula: "B10*B11", result: 450000 }, "TL", "Katılımcı × Kişi başı yatırım", false],
    ["Kişi Başı Yıllık Baz Katma Değer / Satış Etkisi", 1200000, "TL", "Muhafazakâr kurumsal perakende kişi başı yıllık değer tabanı", true],
    ["Muhafazakâr Net Verim Artışı Varsayımı (Küresel %18 yerine %2,5)", 0.025, "%", "En temkinli senaryo: yalnızca %2,5 artış baz alınmıştır", true],
    ["Yıllık Brüt Katma Değer Artışı (Pilot Grup)", { formula: "B10*B13*B14", result: 3000000 }, "TL", "100 kişi × Baz değer × %2,5", false],
    ["NET FİNANSAL KAZANÇ (Brüt Değer - Yatırım)", { formula: "B15-B12", result: 2550000 }, "TL", "Yatırım düşüldükten sonraki net kazanç", false],
    ["EĞİTİM YATIRIMI GERİ DÖNÜŞ ORANI (ROI %)", { formula: "(B15-B12)/B12", result: 5.667 }, "%", "Muhafazakâr %2,5 artışta dahi elde edilen net ROI", false],
  ];
  simRows.forEach(([lbl, val, birim, aciklama, isInput]) => {
    const r = ws5.addRow([lbl, val, birim, "", aciklama, ""]);
    if (isInput) {
      r.getCell(2).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF3C7" } };
    }
    if (birim === "%") r.getCell(2).numFmt = "0.0%";
    else if (birim === "TL") r.getCell(2).numFmt = "#,##0";
  });

  sayfaBicimlendir(ws5, [46, 18, 18, 16, 54, 48]);
  // Yüzde formatlarını koru (D2:D7)
  for (let r = 2; r <= 7; r++) {
    ws5.getCell(`D${r}`).numFmt = "0.0%";
    ws5.getCell(`D${r}`).alignment = { vertical: "middle", horizontal: "center" };
  }
  // Sarı giriş hücrelerini tekrar vurgula
  [10, 11, 13, 14].forEach((r) => {
    ws5.getCell(`B${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF3C7" } };
  });
  ws5.getCell("B14").numFmt = "0.0%";
  ws5.getCell("B17").numFmt = "0.0%";
  ws5.getCell("B17").font = { name: "Calibri", size: 11, bold: true, color: { argb: "FF047857" } };

  await wb.xlsx.writeFile(MASTER_EXCEL);
  console.log(`✓ Yeni ExcelJS Master Katalog üretildi: ${MASTER_EXCEL}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
