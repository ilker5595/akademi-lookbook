import * as fs from "node:fs";
import * as path from "node:path";
import XLSX from "xlsx";

const PROJE_KOK = path.resolve(process.cwd());
const RAPOR_KLASORU = path.join(PROJE_KOK, "raporlar");
const MASTER_EXCEL = path.join(RAPOR_KLASORU, "Aydinli_Akademi_2027_Master_Katalog_ve_Matris.xlsx");
const HTML_YOLU = path.join(RAPOR_KLASORU, "rapor.html");

function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function main() {
  const wb = XLSX.read(fs.readFileSync(MASTER_EXCEL), { type: "buffer" });
  const icRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets["Ic_Egitim_Yetkinlik_Matrisi"], { defval: "" });
  const inoRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets["Global_Inovatif_Oneriler"], { defval: "" });
  const enoctaRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets["Enocta_Yetkinlik_Eslesmesi"], { defval: "" });
  const depRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets["Departman_Beceri_Haritasi"], { defval: "" });

  const enoctaOncelikli = enoctaRows.filter((r) => String(r["Öncelik"]).startsWith("1")).slice(0, 14);

  // İç eğitim kategori dağılımı
  const katSayac = new Map<string, number>();
  for (const r of icRows) {
    const k = String(r["Kategori"] || "Diğer");
    katSayac.set(k, (katSayac.get(k) || 0) + 1);
  }
  const katListesi = [...katSayac.entries()].sort((a, b) => b[1] - a[1]);

  const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<title>Aydınlı Akademi 2027 — Stratejik Eğitim Kataloğu, Yetkinlik Matrisi ve ROI Raporu</title>
<style>
  @page {
    size: A4 portrait;
    margin: 9mm 11mm 10mm 11mm;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: #1e293b;
    font-size: 8.6pt;
    line-height: 1.36;
    background: #ffffff;
  }
  .page-break { page-break-after: always; }
  .avoid-break { page-break-inside: avoid; }

  /* Header Banner */
  .hero {
    background: linear-gradient(135deg, #223557 0%, #37517e 70%, #2d6a9f 100%);
    color: #ffffff;
    padding: 13px 18px;
    border-radius: 10px;
    border-left: 6px solid #47b2e4;
    margin-bottom: 10px;
  }
  .hero-kicker {
    font-size: 7.5pt;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    color: #93daf8;
    font-weight: 700;
    margin-bottom: 3px;
  }
  .hero h1 {
    margin: 0 0 4px 0;
    font-size: 16pt;
    line-height: 1.18;
    font-weight: 800;
  }
  .hero p {
    margin: 0;
    font-size: 8.4pt;
    color: #e2e8f0;
  }

  /* KPI Strip */
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 10px;
  }
  .kpi-card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-top: 3px solid #47b2e4;
    border-radius: 8px;
    padding: 8px 10px;
  }
  .kpi-val {
    font-size: 14.5pt;
    font-weight: 800;
    color: #37517e;
    line-height: 1.12;
  }
  .kpi-lbl {
    font-size: 7.3pt;
    color: #475569;
    margin-top: 2px;
    font-weight: 600;
  }

  /* Section Titles */
  h2 {
    font-size: 10.8pt;
    color: #37517e;
    border-bottom: 2px solid #47b2e4;
    padding-bottom: 3px;
    margin: 10px 0 6px 0;
    font-weight: 800;
  }
  h3 {
    font-size: 10pt;
    color: #223557;
    margin: 10px 0 5px 0;
    font-weight: 700;
  }

  /* Competency Grid */
  .comp-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 7px;
    margin-bottom: 12px;
  }
  .comp-card {
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    border-radius: 7px;
    padding: 8px;
  }
  .comp-code {
    font-size: 7.2pt;
    font-weight: 800;
    color: #0284c7;
    letter-spacing: 0.5px;
  }
  .comp-name {
    font-size: 8.2pt;
    font-weight: 800;
    color: #1e293b;
    margin: 2px 0 4px 0;
  }
  .comp-desc {
    font-size: 7.3pt;
    color: #475569;
    line-height: 1.3;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 12px;
    font-size: 8pt;
  }
  th {
    background: #37517e;
    color: #ffffff;
    text-align: left;
    padding: 6px 7px;
    font-weight: 700;
    font-size: 7.8pt;
  }
  td {
    border-bottom: 1px solid #e2e8f0;
    padding: 5.5px 7px;
    vertical-align: top;
  }
  tr:nth-child(even) td { background: #f8fafc; }

  .badge {
    display: inline-block;
    padding: 1.5px 6px;
    border-radius: 999px;
    font-size: 7pt;
    font-weight: 700;
    background: #e0f2fe;
    color: #0369a1;
  }
  .badge-green {
    background: #dcfce7;
    color: #166534;
  }
  .badge-navy {
    background: #e2e8f0;
    color: #1e3a5f;
  }

  /* Callout Box */
  .callout {
    background: #f0f9ff;
    border: 1px solid #bae6fd;
    border-left: 4px solid #0284c7;
    border-radius: 7px;
    padding: 10px 12px;
    margin: 10px 0;
  }
  .callout-title {
    font-weight: 800;
    color: #0369a1;
    margin-bottom: 3px;
    font-size: 8.8pt;
  }

  /* Innovative Course Cards */
  .ino-card {
    border: 1px solid #cbd5e1;
    border-left: 4px solid #37517e;
    border-radius: 7px;
    padding: 8px 10px;
    margin-bottom: 8px;
    background: #ffffff;
    page-break-inside: avoid;
  }
  .ino-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 4px;
  }
  .ino-title {
    font-size: 9.2pt;
    font-weight: 800;
    color: #223557;
  }
  .ino-meta {
    font-size: 7.5pt;
    color: #64748b;
    margin-bottom: 5px;
  }
  .ino-cols {
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    gap: 10px;
    font-size: 7.8pt;
  }
  .bar-row {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
    margin-top: 4px;
  }
  .pill-y {
    font-size: 7pt;
    font-weight: 700;
    padding: 1px 5px;
    border-radius: 4px;
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    color: #334155;
  }
  .pill-y.strong {
    background: #37517e;
    color: #ffffff;
    border-color: #37517e;
  }
  .footer-note {
    font-size: 7.4pt;
    color: #64748b;
    border-top: 1px solid #e2e8f0;
    padding-top: 6px;
    margin-top: 10px;
    display: flex;
    justify-content: space-between;
  }
</style>
</head>
<body>

<!-- ==================== SAYFA 1: TEK SAYFALIK YÖNETİCİ ÖZETİ ==================== -->
<div class="page-break">
  <div class="hero">
    <div class="hero-kicker">AYDINLI GRUP • PİERRE CARDİN • CACHAREL • U.S. POLO ASSN.</div>
    <h1>Aydınlı Akademi 2027 — Tek Sayfalık Stratejik Yönetici Özeti</h1>
    <p>Yetkinlik Bazlı Kurumsal Eğitim Kataloğu, Global Hazır Giyim Perakendesi İnovasyon Haritası, Enocta Eşleşmesi ve Kanıta Dayalı ROI Raporu</p>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="kpi-val">${icRows.length}</div>
      <div class="kpi-lbl">Mevcut İç Eğitim (5 Yetkinlikle % Eşleştirildi)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-val">${inoRows.length}</div>
      <div class="kpi-lbl">Yeni Global İnovatif Program + 20 PPTX Fragman</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-val">${enoctaRows.length}</div>
      <div class="kpi-lbl">Enocta Paketi (Direkt Deep-Link & Yetkinlik Skoru)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-val">+%18,2</div>
      <div class="kpi-lbl">Ortalama Bileşik Verim Artışı (ATD 4,53x ROI)</div>
    </div>
  </div>

  <h2>1. Aydınlı Grup 5 Temel Yetkinlik Mimarisi</h2>
  <div class="comp-grid">
    <div class="comp-card">
      <div class="comp-code">YET-01</div>
      <div class="comp-name">Müşteriyle Başlarız</div>
      <div class="comp-desc">Müşteriyi anlar, deneyim sorunlarını fark eder, değer yaratan çözümler üretir ve memnuniyeti takip eder.</div>
    </div>
    <div class="comp-card">
      <div class="comp-code">YET-02</div>
      <div class="comp-name">Markalarımıza Sahip Çıkarız</div>
      <div class="comp-desc">Markalarını benimser, moda/sektör trendlerini izler, kalite ve detaya özen gösterir, tutkuyla temsil eder.</div>
    </div>
    <div class="comp-card">
      <div class="comp-code">YET-03</div>
      <div class="comp-name">İnsanımızla Büyürüz</div>
      <div class="comp-desc">İş birliği yapar, farklılıklara değer verir, geri bildirimden yararlanır, hatalardan öğrenir ve birlikte gelişir.</div>
    </div>
    <div class="comp-card">
      <div class="comp-code">YET-04</div>
      <div class="comp-name">Cesaret ve Sonuç</div>
      <div class="comp-desc">Veriye dayalı ve zamanında karar alır, ticari sağduyu ile sadeleştirir, hız kazandırır ve sonuç üretir.</div>
    </div>
    <div class="comp-card">
      <div class="comp-code">YET-05</div>
      <div class="comp-name">Güvenle Hareket</div>
      <div class="comp-desc">Dürüst, ilkeli, şeffaf ve tutarlı davranır; sözünün arkasında durur, hesap verebilir güven ilişkisi kurar.</div>
    </div>
  </div>

  <h2>2. Kanıta Dayalı Matematiksel Kazanç Özeti (Yetkinlik YOKSA vs. VARSA)</h2>
  <table>
    <thead>
      <tr>
        <th style="width:26%">Yetkinlik / Beceri Alanı</th>
        <th style="width:11%">Baz (Yoksa)</th>
        <th style="width:11%">Hedef (Varsa)</th>
        <th style="width:10%">Net Artış</th>
        <th style="width:42%">Neden ve Nasıl? (Kurumsal Perakende Mekaniği)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><b>YET-01 Müşteri & Omnichannel</b></td>
        <td>100</td><td>118</td><td><span class="badge badge-green">+%18,0</span></td>
        <td>Dönüşüm +%2 puan ve UPT 1,8→2,05 artışı ciroyu bileşik +%18 büyütür (Gallup Q12).</td>
      </tr>
      <tr>
        <td><b>YET-02 Marka & Premium Satış</b></td>
        <td>100</td><td>112</td><td><span class="badge badge-green">+%12,0</span></td>
        <td>Marka hikâyesi indirim baskısını azaltır; brüt kâr marjını +%2-3 puan korur (BoF/McKinsey).</td>
      </tr>
      <tr>
        <td><b>YET-03 Liderlik & Z Kuşağı</b></td>
        <td>100</td><td>121</td><td><span class="badge badge-green">+%21,0</span></td>
        <td>İlk 90 gün turnover düşüşü işe alım ve öğrenme kaybını %21+ azaltır (ATD/Gallup).</td>
      </tr>
      <tr>
        <td><b>YET-04 Veri, YZ & Ticari Sağduyu</b></td>
        <td>100</td><td>126</td><td><span class="badge badge-green">+%26,0</span></td>
        <td>Üretken YZ raporlamada haftalık 4-6 saat tasarruf, stok bulunurluğunda +%6-10 artış (McKinsey).</td>
      </tr>
      <tr>
        <td><b>YET-05 Siber Hijyen, KVKK & Etik</b></td>
        <td>100</td><td>114</td><td><span class="badge badge-green">+%14,0</span></td>
        <td>Phishing, KVKK ve iş hukuku ihlal risk maliyetlerinde %45-70 azalma (IBM/ATD).</td>
      </tr>
    </tbody>
  </table>

  <div class="callout">
    <div class="callout-title">100 Kişilik Pilot Finansal Simülasyonu (En Muhafazakâr Senaryo)</div>
    100 kişilik pilot grupta kişi başı <b>4.500 TL</b> yıllık eğitim yatırımı (toplam <b>450.000 TL</b>) karşılığında, küresel +%18 yerine yalnızca <b>%2,5'lik muhafazakâr verim artışı</b> dahi gerçekleştiğinde (kişi başı 1,2M TL yıllık katma değer tabanında) <b>3.000.000 TL brüt değer</b>, <b>2.550.000 TL net kazanç</b> ve <b>%566,7 ROI</b> üretilir.
  </div>

  <h2>3. 90 Günlük Uygulama Yol Haritası & Dijital Altyapı</h2>
  <table>
    <thead>
      <tr>
        <th style="width:20%">Faz</th>
        <th style="width:45%">Aksiyonlar</th>
        <th style="width:35%">Çıktı & Doğrulama</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><b>Faz 1 (Gün 1-30)</b></td>
        <td>Master Kataloğun canlı portala alınması, <code>apps.aydinli.com.tr/event</code> Açık Eğitimler sekmesinin yayına alınması, 5 öncelikli inovatif eğitimin fragman onayları.</td>
        <td>Tek noktadan talep + yönetici onay akışı + canlı açık eğitim takvimi.</td>
      </tr>
      <tr>
        <td><b>Faz 2 (Gün 31-60)</b></td>
        <td>10 pilot mağaza + merkez grubunda <i>YZ Karar Mühendisliği</i>, <i>Lüks Deneyim</i> ve <i>Psikolojik Güvenlik</i> pilotları + Enocta deep-link atamaları.</td>
        <td>Kirkpatrick L2 sınavları + 30 günlük davranış ve UPT/CR baz ölçümü.</td>
      </tr>
      <tr>
        <td><b>Faz 3 (Gün 61-90)</b></td>
        <td>Pilot KPI sonuçlarının (UPT, dönüşüm, turnover, zaman tasarrufu) kontrol grubuyla kıyaslanıp tüm Aydınlı Grup'a ölçeklenmesi.</td>
        <td>Üst yönetim ROI karnesi ve SAP/Enocta tam API entegrasyonu.</td>
      </tr>
    </tbody>
  </table>

  <div class="footer-note">
    <span>Aydınlı Akademi Stratejik Katalog Raporu — Sayfa 1 (Tek Sayfalık Yönetici Özeti)</span>
    <span>Aralık 2026 • Gizli / Kurum İçi</span>
  </div>
</div>

<!-- ==================== SAYFA 2-4: 20 GLOBAL İNOVATİF EĞİTİM ÖNERİSİ ==================== -->
<div class="page-break">
  <h2>4. Global Hazır Giyim Perakendesi & Yeni Dünya Becerileri — 20 İnovatif Eğitim Önerisi</h2>
  <p style="margin-top:0;color:#475569;">Her başlık küresel lider kurumların (MIT, Harvard, Bocconi, Wharton, BoF, NRF, Google, IDEO) müfredatlarından esinlenerek Aydınlı Grup'un 5 yetkinliğine birebir uyarlanmış; her biri için ayrı bir <b>5 slaytlık PPTX Eğitim Fragmanı</b> üretilmiş ve Master Excel'de tıklanabilir linkle bağlanmıştır.</p>

  ${inoRows
    .map((r) => {
      const y1 = Number(r["YET-01 Müşteri (%)"] || 0);
      const y2 = Number(r["YET-02 Marka (%)"] || 0);
      const y3 = Number(r["YET-03 İnsan (%)"] || 0);
      const y4 = Number(r["YET-04 Cesaret/Sonuç (%)"] || 0);
      const y5 = Number(r["YET-05 Güven (%)"] || 0);
      const moduller = String(r["Eğitim İçeriği & Modüller"] || "")
        .split("\n")
        .filter(Boolean)
        .map((m) => `<div>• ${esc(m)}</div>`)
        .join("");
      return `
      <div class="ino-card">
        <div class="ino-head">
          <div class="ino-title">${esc(r["Kod"])} — ${esc(r["Önerilen İnovatif Başlık (TR)"])}</div>
          <span class="badge">${esc(r["Süre"])} • ${esc(r["Format"])}</span>
        </div>
        <div class="ino-meta"><b>Global Referans:</b> ${esc(r["Global Referans Başlık"])} (${esc(r["Kaynak Kurum"])}) &nbsp;|&nbsp; <b>Hedef Kitle:</b> ${esc(r["Hedef Kitle"])}</div>
        <div class="ino-cols">
          <div>
            <b>Modül İçerikleri:</b>
            ${moduller}
          </div>
          <div>
            <div><b>Giderilen Yoksunluk:</b> ${esc(r["Hangi Yoksunluklara Karşı Verilir?"])}</div>
            <div style="margin-top:3px;"><b>Beklenen Çıktı:</b> ${esc(r["Beklenen Somut Çıktılar"])}</div>
            <div style="margin-top:3px;"><b>Ölçümleme:</b> ${esc(r["Nasıl Ölçülür (KPI & Kirkpatrick)?"])}</div>
          </div>
        </div>
        <div class="bar-row">
          <span class="pill-y ${y1 >= 30 ? "strong" : ""}">YET-01 Müşteri: %${y1}</span>
          <span class="pill-y ${y2 >= 30 ? "strong" : ""}">YET-02 Marka: %${y2}</span>
          <span class="pill-y ${y3 >= 30 ? "strong" : ""}">YET-03 İnsan: %${y3}</span>
          <span class="pill-y ${y4 >= 30 ? "strong" : ""}">YET-04 Cesaret/Sonuç: %${y4}</span>
          <span class="pill-y ${y5 >= 30 ? "strong" : ""}">YET-05 Güven: %${y5}</span>
        </div>
      </div>`;
    })
    .join("")}
</div>

<!-- ==================== DEPARTMAN BECERİ HARİTASI ==================== -->
<div class="page-break">
  <h2>5. Yeni Dünyada Kurumsal Perakende — Departman Bazlı Beceri & Eğitim Haritası</h2>
  <p style="margin-top:0;color:#475569;">Aydınlı Grup'un 10 ana fonksiyonu için 2027 kritik becerileri, mevcut iç eğitimler, Enocta dijital paketleri ve yeni inovatif öneriler tek matriste birleştirilmiştir.</p>
  <table>
    <thead>
      <tr>
        <th style="width:15%">Departman</th>
        <th style="width:21%">2027 Kritik Beceriler</th>
        <th style="width:22%">İç Eğitim + Enocta</th>
        <th style="width:22%">Önerilen İnovatif Eğitimler</th>
        <th style="width:20%">Hedef KPI Etkisi</th>
      </tr>
    </thead>
    <tbody>
      ${depRows
        .map(
          (d) => `
        <tr class="avoid-break">
          <td><b>${esc(d["Departman / Fonksiyon"])}</b><br/><span class="badge badge-navy">${esc(d["Öncelikli Aydınlı Yetkinlikleri"])}</span></td>
          <td>${esc(d["2027 Kritik Beceri İhtiyaçları"])}</td>
          <td><b>İç:</b> ${esc(d["Destekleyen Mevcut İç Eğitimler"])}<br/><b>Enocta:</b> ${esc(d["Destekleyen Enocta Eğitimleri"])}</td>
          <td>${esc(d["Önerilen İnovatif Eğitimler"])}</td>
          <td>${esc(d["Beklenen Departman KPI Etkisi"])}</td>
        </tr>`
        )
        .join("")}
    </tbody>
  </table>
</div>

<!-- ==================== MEVCUT İÇ EĞİTİM & ENOCTA STRATEJİK ÖZET ==================== -->
<div>
  <h2>6. Mevcut İç Eğitim Envanteri (62 Eğitim) & Stratejik Enocta Eşleşmesi</h2>
  <div style="display:grid;grid-template-columns:1fr 1.35fr;gap:14px;margin-bottom:10px;">
    <div>
      <h3>Mevcut 62 İç Eğitimin Kategori Dağılımı</h3>
      <table>
        <thead><tr><th>Kategori</th><th style="width:24%">Eğitim Adedi</th></tr></thead>
        <tbody>
          ${katListesi
            .map(([k, n]) => `<tr><td>${esc(k)}</td><td><b>${n}</b></td></tr>`)
            .join("")}
        </tbody>
      </table>
      <div class="callout">
        <div class="callout-title">Açık Eğitimler & Canlı Sistem Entegrasyonu</div>
        <code>https://apps.aydinli.com.tr/event/index.php</code> açık eğitim portalı, Aydınlı Akademi web uygulamasının ana menüsüne <b>"Açık Eğitimler"</b> sekmesi olarak gömülmüştür. Tüm 62 iç eğitim ve 20 inovatif öneri web kataloğunda aranabilir ve talep edilebilir durumdadır.
      </div>
    </div>
    <div>
      <h3>Enocta Katalogundan Seçilmiş Stratejik Öncelikli Paketler (748 İçinden İlk 14)</h3>
      <table>
        <thead>
          <tr>
            <th style="width:18%">CRM Kodu</th>
            <th style="width:46%">Enocta Eğitim Adı</th>
            <th style="width:26%">Aydınlı Ana Yetkinlik</th>
            <th style="width:10%">Süre</th>
          </tr>
        </thead>
        <tbody>
          ${enoctaOncelikli
            .map(
              (r) => `
            <tr>
              <td><code>${esc(r["CRM Kodu"])}</code></td>
              <td>${esc(r["Enocta Eğitim Adı"])}</td>
              <td>${esc(r["Aydınlı Ana Yetkinlik"])}</td>
              <td>${esc(r["Süre (Dk)"])} dk</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
  </div>

  <div class="footer-note">
    <span>Tam veri seti (62 İç + 20 İnovatif + 748 Enocta + 10 Departman + Canlı ROI Formülleri): Aydinli_Akademi_2027_Master_Katalog_ve_Matris.xlsx</span>
    <span>Aydınlı Akademi • 2027</span>
  </div>
</div>

</body>
</html>`;

  fs.writeFileSync(HTML_YOLU, html, "utf-8");
  console.log(`✓ HTML rapor oluşturuldu: ${HTML_YOLU}`);
}

main();
