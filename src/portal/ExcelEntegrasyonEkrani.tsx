import { useState, type ChangeEvent } from 'react';
import {
  excelTamponundanOku,
  type ExcelKatalogCiktisi,
} from '../data/excelOku.ts';
import { ENOCTA_TABAN_ADRESI } from '../integrations/enocta.ts';

interface Props {
  katalog: ExcelKatalogCiktisi;
  onYeniExcelYukle: (yeni: ExcelKatalogCiktisi) => void;
}

export function ExcelEntegrasyonEkrani({ katalog, onYeniExcelYukle }: Props) {
  const [hata, setHata] = useState<string | null>(null);
  const [yuklendiMesaj, setYuklendiMesaj] = useState<string | null>(null);

  async function dosyaSecildi(ev: ChangeEvent<HTMLInputElement>) {
    setHata(null);
    setYuklendiMesaj(null);
    const dosya = ev.target.files?.[0];
    if (!dosya) return;
    try {
      const tampon = await dosya.arrayBuffer();
      const sonuc = excelTamponundanOku(tampon, dosya.name, false);
      if (sonuc.egitimler.length === 0) {
        setHata('Excel dosyasında okunabilir eğitim satırı bulunamadı.');
        return;
      }
      onYeniExcelYukle(sonuc);
      setYuklendiMesaj(
        `"${dosya.name}" başarıyla okundu: ${sonuc.egitimler.length} eğitim anında kataloğa yansıtıldı!`
      );
    } catch (err) {
      setHata(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <section className="arsha-section light">
      <div className="arsha-container">
        <div className="arsha-section-title">
          <h2>Dinamik Excel Katalog ve Sistem Entegrasyonları</h2>
          <p>
            Excel dosyanızdaki sütun adları değişse veya yeni sütunlar eklense bile
            akıllı okuyucu tüm alanları otomatik tanır ve eksiksiz ekrana yansıtır.
          </p>
        </div>

        <div className="arsha-panel">
          <div className="dropzone">
            <strong style={{ color: 'var(--arsha-navy)', fontSize: 17 }}>
              Yeni Excel Kataloğunu Anında Yükle &amp; Test Et (.xlsx / .xls / .csv)
            </strong>
            <p className="small muted mt-1">
              Kendi Excel dosyanızı seçin — sütun adları farklı olsa bile otomatik
              eşleştirilip Katalog ekranında anında görünür.
            </p>
            <div className="mt-2">
              <label className="btn" style={{ cursor: 'pointer' }}>
                Excel Dosyası Seç
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={dosyaSecildi}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>

          {yuklendiMesaj && (
            <div className="alert-ok mt-2">{yuklendiMesaj}</div>
          )}
          {hata && (
            <div
              className="mt-2"
              style={{
                background: '#fdecec',
                color: '#8b1e1e',
                padding: 12,
                borderRadius: 8,
              }}
            >
              Hata: {hata}
            </div>
          )}

          <div className="mt-3">
            <strong style={{ color: 'var(--arsha-navy)' }}>
              Aktif Excel Sütun Tanıma Raporu ({katalog.kaynakDosya})
            </strong>
            <div className="table-wrap mt-1">
              <table>
                <thead>
                  <tr>
                    <th>Excel Sütun Başlığı</th>
                    <th>Sistemdeki Karşılığı</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(katalog.sutunRaporu.eslesenler).map(
                    ([baslik, alan]) => (
                      <tr key={baslik}>
                        <td>{baslik}</td>
                        <td>
                          <span className="badge badge-ok">{alan}</span>
                        </td>
                      </tr>
                    )
                  )}
                  {katalog.sutunRaporu.ekstraSutunlar.map((ekstra) => (
                    <tr key={ekstra}>
                      <td>{ekstra}</td>
                      <td>
                        <span className="badge">
                          Ek Bilgi (Detay ekranında otomatik gösterilir)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="course-grid mt-3">
          <article className="course-card">
            <span className="badge">RPA Klasör İzleyici</span>
            <h3>Otomatik Excel Okuma</h3>
            <p className="course-desc">
              <code>excel-katalog/</code> klasörüne yeni Excel koyduğunuzda veya
              kaydettiğinizde <code>npm run excel-izle</code> (ve gece 03:00 GitHub
              Actions) değişikliği otomatik okuyup uygulamayı ve canlı siteyi yeniler.
            </p>
          </article>

          <article className="course-card">
            <span className="badge badge-navy">SAP Altyapısı Hazır</span>
            <h3>SAP Günlük Personel Akışı</h3>
            <p className="course-desc">
              Sabah 06:00 SAP snapshot yapısına (<code>sicil_no</code>,{' '}
              <code>unvan</code>, <code>departman</code>,{' '}
              <code>yonetici_eposta</code>, <code>cep_telefonu</code>) uyumlu
              bağdaştırıcı (<code>src/integrations/sap.ts</code>) hazırdır.
            </p>
          </article>

          <article className="course-card">
            <span className="badge badge-navy">Enocta &amp; In-House Gömme</span>
            <h3>Enocta ve Portal Entegrasyonu</h3>
            <p className="course-desc">
              Eğitim detaylarından <code>{ENOCTA_TABAN_ADRESI}</code> adresine derin
              link hazırdır. In-house uygulamalara <code>?gomulu=1</code> parametresiyle
              üst menüsüz <code>&lt;iframe&gt;</code> olarak gömülebilir.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
