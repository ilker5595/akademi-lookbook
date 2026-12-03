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

function temizMaddeler(ham: string): string[] {
  return ham
    .split(/\r?\n|\*|\|/)
    .map((x) =>
      x
        .replace(/^[•\-–\d\.\)\s"]+/, "")
        .replace(/[,;:\s"]+$/, "")
        .trim()
    )
    .filter((x) => x.length >= 4 && x.length <= 100)
    .slice(0, 5);
}

function birDakikaSenaryoUret(p: {
  ad: string;
  hedef: string;
  sure: string;
  maddeler: string[];
  yoksunluk: string;
  cikti: string;
  yetkinlik: string;
  isInovatif: boolean;
}): string {
  const adTemiz = p.ad.replace(/["?]+/g, "").trim();
  const mList = p.maddeler.length > 0 ? p.maddeler : [adTemiz];
  const baslik1 = mList.slice(0, 2).join(" ve ");
  const baslik2 = mList.slice(2, 4).join(", ");
  const kitle = p.hedef && p.hedef !== "?" ? p.hedef.replace(/\s+/g, " ").trim() : "Aydınlı Grup çalışma arkadaşlarımız";

  const icerikBolumu = baslik2
    ? `İlk olarak ${baslik1} konularını gerçek vakalarla masaya yatırıyoruz. Ardından ${baslik2} başlıklarında uygulamalı pratikler yaparak, öğrendiklerini ertesi gün işinde doğrudan kullanabileceğin hale getiriyoruz.`
    : `Program boyunca ${baslik1} konusunu teoride bırakmadan, Aydınlı Grup'un gerçek günlük iş senaryoları ve interaktif uygulamalarla birlikte işliyoruz.`;

  const problemVeKazanım = p.isInovatif
    ? `Özellikle ${p.yoksunluk.charAt(0).toLocaleLowerCase("tr-TR")}${p.yoksunluk.slice(1)} Eğitim sonunda hedefimiz çok net: ${p.cikti}`
    : `Bu eğitim, ${kitle} olarak günlük işinde karşılaştığın zorlukları daha hızlı, tutarlı ve özgüvenli yönetmeni sağlamak için kurgulandı. Aydınlı Grup'un "${p.yetkinlik}" yetkinliğini doğrudan besleyen bu içerikle, sahada hemen fark edilir somut bir beceri kazanacaksın.`;

  return [
    `Merhaba! ${adTemiz} eğitimine hoş geldin; bir dakikada bu eğitimde seni nelerin beklediğini özetleyeyim.`,
    `${p.sure} süren bu programda amacımız bilgiyi sadece dinlemek değil, birlikte uygulamak. ${icerikBolumu}`,
    problemVeKazanım,
    `Bu içerik tam bana göre diyorsan, hemen aşağıdaki "Eğitimi Talep Et" butonuna tıkla; talebin anında yöneticinin onayına iletilsin. Eğitimde görüşmek üzere!`,
  ].join(" ");
}

async function main() {
  const wbRead = XLSX.read(fs.readFileSync(MASTER_EXCEL), { type: "buffer" });
  const icRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    wbRead.Sheets["1_Ic_Egitim_Matrisi"],
    { defval: "" }
  );

  interface SenaryoSatir {
    kod: string;
    tur: string;
    ad: string;
    kategori: string;
    hedef: string;
    sure: string;
    yetkinlik: string;
    kelimeSayisi: number;
    tahminiSureSn: number;
    metin: string;
  }

  const liste: SenaryoSatir[] = [];

  for (const r of icRows) {
    const kod = String(r["Kod"] || "").trim();
    const ad = String(r["Eğitim Adı"] || "").trim();
    if (!ad) continue;
    const kategori = String(r["Kategori (Açılır Liste)"] || "").trim();
    const hedef = String(r["Hedef Kitle"] || "").trim();
    const sure = String(r["Süre"] || "3 Saat").trim();
    const yetkinlik = String(r["Ana Yetkinlik (Açılır Liste)"] || "").trim();
    const yoksunluk = String(r["Giderilen Davranış/Beceri Yoksunluğu"] || "").trim();
    const cikti = String(r["Beklenen Somut Çıktı"] || "").trim();
    const icerik = String(r["Mevcut İçerik Özeti"] || "").trim();

    const metin = birDakikaSenaryoUret({
      ad,
      hedef,
      sure,
      maddeler: temizMaddeler(icerik),
      yoksunluk,
      cikti,
      yetkinlik,
      isInovatif: false,
    });
    const kelimeSayisi = metin.split(/\s+/).filter(Boolean).length;
    liste.push({
      kod,
      tur: "Mevcut İç Eğitim",
      ad,
      kategori,
      hedef,
      sure,
      yetkinlik,
      kelimeSayisi,
      tahminiSureSn: Math.round((kelimeSayisi / 135) * 60),
      metin,
    });
  }

  for (const e of INOVATIF_EGITIMLER) {
    const metin = birDakikaSenaryoUret({
      ad: e.baslik,
      hedef: e.hedefKitle,
      sure: e.sure,
      maddeler: e.moduller.map((m) => m.replace(/^Modül\s+\d+:\s*/i, "")),
      yoksunluk: e.yoksunluklar,
      cikti: e.beklenenCiktilar,
      yetkinlik: e.kategori,
      isInovatif: true,
    });
    const kelimeSayisi = metin.split(/\s+/).filter(Boolean).length;
    liste.push({
      kod: e.kod,
      tur: "2027 İnovatif Öneri",
      ad: e.baslik,
      kategori: e.kategori,
      hedef: e.hedefKitle,
      sure: e.sure,
      yetkinlik: e.kategori,
      kelimeSayisi,
      tahminiSureSn: Math.round((kelimeSayisi / 135) * 60),
      metin,
    });
  }

  // ExcelJS çıktısı (taşmasız, Google AI Studio'ya kopyala-yapıştır hazır)
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("82_Egitim_1Dk_Elif_Senaryolari");
  ws.addRow([
    "Kod",
    "Kaynak",
    "Eğitim Adı",
    "Kategori",
    "Süre",
    "Hedef Kitle",
    "Kelime",
    "Tahmini Ses (Sn)",
    "Google AI Studio (Elif Sesi) — 1 Dakikalık Seslendirme Metni",
  ]);
  const widths = [12, 20, 36, 24, 13, 28, 10, 14, 88];
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));
  ws.views = [{ state: "frozen", ySplit: 1 }];
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: liste.length + 1, column: 9 } };

  const hRow = ws.getRow(1);
  hRow.height = 32;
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
      item.sure,
      item.hedef,
      item.kelimeSayisi,
      item.tahminiSureSn,
      item.metin,
    ]);
    const lines = Math.max(4, Math.ceil(item.metin.length / 82) + 1);
    r.height = Math.min(180, lines * 14.5 + 10);
    r.eachCell((c, col) => {
      c.font = { name: "Calibri", size: 10, bold: col === 1 || col === 3 };
      c.alignment = { vertical: "top", horizontal: col === 7 || col === 8 ? "center" : "left", wrapText: true };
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

  // Markdown çıktısı
  const mdLines = [
    "# Aydınlı Akademi 2027 — 82 Eğitim İçin 1 Dakikalık Seslendirme Metinleri (Google AI Studio / Elif Sesi)",
    "",
    "> **Google AI Studio Kullanım Notu:** Her eğitimin altındaki metni doğrudan kopyalayıp Google AI Studio → Speech / TTS (Elif sesi, doğal & sıcak kurumsal ton) içine yapıştırarak ~50–60 saniyelik `.mp3/.wav` ses dosyasını alabilirsiniz.",
    "",
    ...liste.flatMap((x) => [
      `## ${x.kod} — ${x.ad}`,
      `- **Kategori:** ${x.kategori} | **Süre:** ${x.sure} | **Tahmini Ses:** ~${x.tahminiSureSn} sn (${x.kelimeSayisi} kelime)`,
      "",
      `> ${x.metin}`,
      "",
    ]),
  ];
  fs.writeFileSync(CIKTI_MD, mdLines.join("\n"), "utf-8");

  // Web uygulaması için JSON çıktısı (Video Katalog ekranı doğrudan okur)
  const webJsonYolu = path.join(PROJE_KOK, "public", "data", "video-senaryolari.json");
  fs.mkdirSync(path.dirname(webJsonYolu), { recursive: true });
  fs.writeFileSync(webJsonYolu, JSON.stringify(liste, null, 2), "utf-8");

  console.log(`✓ ${liste.length} adet 1 dakikalık Elif seslendirme metni üretildi!`);
  console.log(`  Excel: ${CIKTI_XLSX}`);
  console.log(`  Markdown: ${CIKTI_MD}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
