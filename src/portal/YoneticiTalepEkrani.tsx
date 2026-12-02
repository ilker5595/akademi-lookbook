import { useState, type FormEvent } from 'react';
import type { ExcelKatalogCiktisi } from '../data/excelOku.ts';
import type { EgitimTalebi } from '../portalState.ts';

interface EkipSatiri {
  ad: string;
  sicil: string;
  departman: string;
}

interface Props {
  katalog: ExcelKatalogCiktisi;
  onTopluTalepOlustur: (
    kayitlar: Array<Omit<EgitimTalebi, 'id' | 'tarih' | 'sinifId'>>
  ) => void;
}

export function YoneticiTalepEkrani({ katalog, onTopluTalepOlustur }: Props) {
  const [yoneticiAd, setYoneticiAd] = useState('');
  const [yoneticiEposta, setYoneticiEposta] = useState('');
  const [seciliEgitimKod, setSeciliEgitimKod] = useState(
    katalog.egitimler[0]?.kod ?? ''
  );
  const [ekip, setEkip] = useState<EkipSatiri[]>([
    { ad: '', sicil: '', departman: '' },
  ]);
  const [not, setNot] = useState('');
  const [basariSayisi, setBasariSayisi] = useState<number | null>(null);

  function satirGuncelle(index: number, alan: keyof EkipSatiri, deger: string) {
    setEkip((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [alan]: deger } : s))
    );
  }

  function satirEkle() {
    setEkip((prev) => [...prev, { ad: '', sicil: '', departman: '' }]);
  }

  function satirSil(index: number) {
    setEkip((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }

  function gonder(ev: FormEvent) {
    ev.preventDefault();
    const egitim = katalog.egitimler.find((e) => e.kod === seciliEgitimKod);
    const gecerliCalisanlar = ekip.filter((k) => k.ad.trim());
    if (!egitim || gecerliCalisanlar.length === 0) return;

    const yeniKayitlar = gecerliCalisanlar.map((k) => ({
      egitimKod: egitim.kod,
      egitimAd: egitim.ad,
      calisanAd: k.ad.trim(),
      sicilNo: k.sicil.trim(),
      departman: k.departman.trim() || 'Belirtilmedi',
      talepEden: 'Yönetici' as const,
      yoneticiAd: yoneticiAd.trim() || 'Yönetici',
      yoneticiEposta: yoneticiEposta.trim(),
      not: not.trim() || 'Yönetici tarafından ekip için talep edildi.',
      durum: 'Yönetici Onaylı' as const,
    }));

    onTopluTalepOlustur(yeniKayitlar);
    setBasariSayisi(yeniKayitlar.length);
    setEkip([{ ad: '', sicil: '', departman: '' }]);
    setNot('');
  }

  return (
    <section className="arsha-section light">
      <div className="arsha-container">
        <div className="arsha-section-title">
          <h2>Yönetici Ekip Eğitim Talebi</h2>
          <p>
            Ekibinizdeki bir veya birden fazla çalışan için doğrudan eğitim seçip
            Akademi kayıtlarına iletin. Yönetici talepleri onaylı olarak doğrudan sınıf
            planlamasına düşer.
          </p>
        </div>

        {basariSayisi !== null && (
          <div className="alert-ok" style={{ marginBottom: 20 }}>
            <strong>{basariSayisi} çalışan</strong> için eğitim talebi{' '}
            <strong>Yönetici Onaylı</strong> olarak Akademi kayıtlarına eklendi!
          </div>
        )}

        <form className="arsha-panel" onSubmit={gonder}>
          <div className="form-grid">
            <label className="field">
              Yönetici Adı Soyadı *
              <input
                required
                value={yoneticiAd}
                onChange={(e) => setYoneticiAd(e.target.value)}
                placeholder="Örn: Mert Kaya"
              />
            </label>
            <label className="field">
              Yönetici E-posta Adresi *
              <input
                type="email"
                required
                value={yoneticiEposta}
                onChange={(e) => setYoneticiEposta(e.target.value)}
                placeholder="mert.kaya@aydinli.com.tr"
              />
            </label>
          </div>

          <label className="field mt-2">
            Talep Edilen Eğitim *
            <select
              required
              value={seciliEgitimKod}
              onChange={(e) => setSeciliEgitimKod(e.target.value)}
            >
              {katalog.egitimler.map((e) => (
                <option key={e.kod} value={e.kod}>
                  {e.kod} — {e.ad} ({e.kategori}
                  {e.sure ? `, ${e.sure}` : ''})
                </option>
              ))}
            </select>
          </label>

          <div className="mt-3">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <strong style={{ color: 'var(--arsha-navy)' }}>
                Katılacak Ekip Çalışanları
              </strong>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={satirEkle}
              >
                + Çalışan Satırı Ekle
              </button>
            </div>
            <p className="small muted mt-1">
              SAP entegrasyonu aktif olduğunda ekibinizdeki çalışanlar burada otomatik
              listelenecektir.
            </p>

            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              {ekip.map((satir, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                    gap: 10,
                    alignItems: 'end',
                    padding: 12,
                    background: 'var(--arsha-light)',
                    borderRadius: 8,
                  }}
                >
                  <label className="field">
                    Çalışan Adı Soyadı *
                    <input
                      required
                      value={satir.ad}
                      onChange={(e) => satirGuncelle(idx, 'ad', e.target.value)}
                      placeholder="Örn: Selin Demir"
                    />
                  </label>
                  <label className="field">
                    Sicil No
                    <input
                      value={satir.sicil}
                      onChange={(e) => satirGuncelle(idx, 'sicil', e.target.value)}
                      placeholder="Örn: 11420"
                    />
                  </label>
                  <label className="field">
                    Departman / Mağaza
                    <input
                      value={satir.departman}
                      onChange={(e) =>
                        satirGuncelle(idx, 'departman', e.target.value)
                      }
                      placeholder="Örn: Zorlu Mağaza"
                    />
                  </label>
                  {ekip.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => satirSil(idx)}
                    >
                      Sil
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <label className="field mt-2">
            Akademiye Not (İsteğe bağlı)
            <textarea
              rows={2}
              value={not}
              onChange={(e) => setNot(e.target.value)}
              placeholder="Tercih edilen tarih veya vardiya bilgisi..."
            />
          </label>

          <div className="mt-3">
            <button type="submit" className="btn btn-navy">
              Ekibim İçin Talep Oluştur
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
