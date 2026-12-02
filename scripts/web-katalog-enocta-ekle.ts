import * as fs from "node:fs";
import * as path from "node:path";
import XLSX from "xlsx";

const PROJE_KOK = path.resolve(process.cwd());
const WEB_EXCEL = path.join(PROJE_KOK, "excel-katalog", "egitim_katalogu.xlsx");
const MASTER_EXCEL = path.join(PROJE_KOK, "raporlar", "Aydinli_Akademi_2027_Master_Katalog_ve_Matris.xlsx");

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

function main() {
  const webWb = XLSX.read(fs.readFileSync(WEB_EXCEL), { type: "buffer" });
  const mevcutSatirlar = XLSX.utils
    .sheet_to_json<Record<string, unknown>>(webWb.Sheets[webWb.SheetNames[0]], { defval: "" })
    .filter((r) => String(r["Kategori"] || "").trim() !== "Enocta");

  const masterWb = XLSX.read(fs.readFileSync(MASTER_EXCEL), { type: "buffer" });
  const enoctaSatirlar = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    masterWb.Sheets["3_Enocta_Yetkinlik_Matrisi"],
    { defval: "" }
  );

  const kullanilanKodlar = new Set(mevcutSatirlar.map((r) => String(r["Eğitim Kodu"] || "")));
  const enoctaWebSatirlar: Array<Record<string, unknown>> = [];

  enoctaSatirlar.forEach((r, idx) => {
    const crm = String(r["CRM Kodu"] || "").trim() || `ENO-${String(idx + 1).padStart(3, "0")}`;
    let kod = crm;
    if (kullanilanKodlar.has(kod)) kod = `${crm}-${idx + 1}`;
    kullanilanKodlar.add(kod);

    const ad = String(r["Enocta Eğitim Adı"] || "").trim();
    if (!ad) return;
    const anaKat = String(r["Ana Kategori"] || "").trim();
    const enoctaYet = String(r["Enocta Yetkinliği"] || "").trim();
    const hedef = String(r["Hedef Kitle"] || "Tüm Çalışanlar").trim();
    const seviye = String(r["Seviye"] || "Temel").trim();
    const sureDk = Number(r["Süre (Dk)"] || 0);
    const ortak = String(r["İçerik Ortağı"] || "Enocta").trim();
    const aydinliYet = String(r["Aydınlı Ana Yetkinlik (Açılır Liste)"] || "").trim();
    const gerekce = String(r["Eşleşme Gerekçesi (Pakete Özel)"] || "").trim();
    const oncelik = String(r["Öncelik (Açılır Liste)"] || "").trim();

    enoctaWebSatirlar.push({
      "Eğitim Kodu": kod,
      "Eğitim Adı": ad,
      "Kategori": "Enocta",
      "Seviye": seviye,
      "Format": "E-Öğrenme (Enocta)",
      "Süre": sureDk > 0 ? `${sureDk} Dakika` : "E-Öğrenme",
      "Hedef Kitle": hedef,
      "Eğitmen": ortak,
      "Kısa Açıklama": gerekce || `${anaKat} • ${enoctaYet}`,
      "İçerik / Modüller": `${anaKat}${enoctaYet ? ` • Yetkinlik: ${enoctaYet}` : ""}${oncelik.startsWith("1") ? " • Stratejik Öncelikli Paket" : ""}`,
      "Kazanımlar": `${aydinliYet} yetkinliğini dijital e-öğrenme modülüyle destekler.`,
      "Yetkinlikler": aydinliYet,
      "Enocta Kodu": crm,
      "SAP Kodu": `SAP-ENO-${crm}`,
      "Ölçümleme KPI": "Enocta tamamlama ve modül sonu değerlendirme sınavı (L2)",
      "Global Kaynak": `https://enoctakatalog.enocta.com/egitim-detay/${slugTr(ad)}`,
    });
  });

  const tumSatirlar = [...mevcutSatirlar, ...enoctaWebSatirlar];
  const yeniWb = XLSX.utils.book_new();
  const yeniWs = XLSX.utils.json_to_sheet(tumSatirlar);
  XLSX.utils.book_append_sheet(yeniWb, yeniWs, "Egitim_Katalogu");
  fs.writeFileSync(WEB_EXCEL, XLSX.write(yeniWb, { type: "buffer", bookType: "xlsx" }));
  console.log(
    `✓ Web kataloğu güncellendi: ${mevcutSatirlar.length} mevcut + ${enoctaWebSatirlar.length} Enocta = ${tumSatirlar.length} toplam eğitim.`
  );
}

main();
