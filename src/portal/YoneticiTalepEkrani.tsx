import { useState, type FormEvent } from 'react';
import type { ExcelKatalogCiktisi } from '../data/excelOku.ts';
import {
  DEMO_DEPARTMAN_PERSONELLERI,
  type EgitimTalebi,
} from '../portalState.ts';

interface EkipSatiri {
  ad: string;
  sicil: string;
  eposta: string;
  departman: string;
}

interface Props {
  katalog: ExcelKatalogCiktisi;
  onTopluTalepOlustur: (
    kayitlar: Array<
      Omit<
        EgitimTalebi,
        'id' | 'tarih' | 'sinifId' | 'yoneticiAciklamasi' | 'kararTarihi'
      >
    >
  ) => void;
}

export function YoneticiTalepEkrani({ katalog, onTopluTalepOlustur }: Props) {
  const [yoneticiAd, setYoneticiAd] = useState('');
  const [yoneticiEposta, setYoneticiEposta] = useState('');
  const [seciliEgitimKod, setSeciliEgitimKod] = useState(
    katalog.egitimler[0]?.kod ?? ''
  );
  const [seciliDepartman, setSeciliDepartman] = useState(
    Object.keys(DEMO_DEPARTMAN_PERSONELLERI)[0]
  );
  const [topluYapistir, setTopluYapistir] = useState('');
  const [ekip, setEkip] = useState<EkipSatiri[]>([
    { ad: '', sicil: '', eposta: '', departman: '' },
  ]);
  const [not, setNot] = useState('');
  const [basariSayisi, setBasariSayisi] = useState<number | null>(null);

  function satirGuncelle(index: number, alan: keyof EkipSatiri, deger: string) {
    setEkip((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [alan]: deger } : s))
    );
  }

  function satirEkle() {
    setEkip((prev) => [...prev, { ad: '', sicil: '', eposta: '', departman: '' }]);
  }

  function satirSil(index: number) {
    setEkip((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }

  function departmandanTopluEkle() {
    const kisiler = DEMO_DEPARTMAN_PERSONELLERI[seciliDepartman] ?? [];
    if (kisiler.length === 0) return;
    const yeniSatirlar: EkipSatiri[] = kisiler.map((k) => ({
      ad: k.ad,
      sicil: k.sicil,
      eposta: k.eposta,
      departman: seciliDepartman,
    }));
    setEkip((prev) => {
      const mevcutDolu = prev.filter((s) => s.ad.trim());
      return [...mevcutDolu, ...yeniSatirlar];
    });
  }

  function metindenTopluEkle() {
    const satirlar = topluYapistir
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (satirlar.length === 0) return;

    const eklenenler: EkipSatiri[] = satirlar.map((satir) => {
      const parcalar = satir.split(/[,;\t]+/).map((p) => p.trim());
      return {
        ad: parcalar[0] ?? '',
        sicil: parcalar[1] ?? '',
        eposta: parcalar[2] ?? '',
        departman: parcalar[3] ?? seciliDepartman,
      };
    });

    setEkip((prev) => {
      const mevcutDolu = prev.filter((s) => s.ad.trim());
      return [...mevcutDolu, ...eklenenler];
    });
    setTopluYapistir('');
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
      calisanEposta: k.eposta.trim(),
      sicilNo: k.sicil.trim(),
      departman: k.departman.trim() || seciliDepartman,
      talepEden: 'Yönetici' as const,
      yoneticiAd: yoneticiAd.trim() || 'Yönetici',
      yoneticiEposta: yoneticiEposta.trim(),
      not: not.trim() || 'Yönetici tarafından departman için toplu talep edildi.',
      durum: 'Yönetici Onaylı' as const,
    }));

    onTopluTalepOlustur(yeniKayitlar);
    setBasariSayisi(yeniKayitlar.length);
    setEkip([{ ad: '', sicil: '', eposta: '', departman: '' }]);
    setNot('');
  }

  return (
    <section className="arsha-section light">
      <div className="arsha-container">
        <div className="arsha-section-title">
          <h2>Yönetici Ekip Eğitim Talebi</h2>
          <p>
            Departmanınızdaki tüm katılımcıları tek tıkla veya Excel&apos;den yapıştırarak
            toplu ekleyin; seçtiğiniz eğitim doğrudan onaylı olarak Akademi kayıtlarına
            düşsün.
          </p>
        </div>

        {basariSayisi !== null && (
          <div className="alert-ok" style={{ marginBottom: 20 }}>
            <strong>{basariSayisi} çalışan</strong> için eğitim talebi{' '}
            <strong>Yönetici Onaylı</strong> olarak Akademi kayıtlarına iletildi!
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

          {/* Departmandan veya Excel'den Toplu Katılımcı Ekleme */}
          <div
            className="mt-3"
            style={{
              padding: 16,
              borderRadius: 10,
              background: '#f0f7fc',
              border: '1px solid #cce7f7',
            }}
          >
            <strong style={{ color: 'var(--arsha-navy)' }}>
              Departman Katılımcılarını Toplu Ekle
            </strong>
            <div
              className="mt-2"
              style={{
                display: 'flex',
                gap: 10,
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <select
                value={seciliDepartman}
                onChange={(e) => setSeciliDepartman(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  background: '#fff',
                }}
              >
                {Object.keys(DEMO_DEPARTMAN_PERSONELLERI).map((dep) => (
                  <option key={dep} value={dep}>
                    {dep} ({DEMO_DEPARTMAN_PERSONELLERI[dep].length} kişi)
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-sm"
                onClick={departmandanTopluEkle}
              >
                Tüm Departmanı Listeye Ekle
              </button>
            </div>

            <div className="mt-2">
              <label className="field">
                Veya Excel&apos;den Toplu Yapıştır (Her satıra: Ad Soyad, Sicil, E-posta)
                <textarea
                  rows={3}
                  value={topluYapistir}
                  onChange={(e) => setTopluYapistir(e.target.value)}
                  placeholder={'Örn:\nAli Veli, 10511, ali.veli@aydinli.com.tr\nSeda Yılmaz, 10512, seda.yilmaz@aydinli.com.tr'}
                />
              </label>
              <button
                type="button"
                className="btn btn-outline btn-sm mt-1"
                onClick={metindenTopluEkle}
              >
                Yapıştırılanları Toplu Ekle
              </button>
            </div>
          </div>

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
                Katılacak Çalışan Listesi ({ekip.filter((k) => k.ad.trim()).length}{' '}
                kişi)
              </strong>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={satirEkle}
              >
                + Tek Satır Ekle
              </button>
            </div>

            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              {ekip.map((satir, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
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
                      placeholder="11420"
                    />
                  </label>
                  <label className="field">
                    E-posta
                    <input
                      type="email"
                      value={satir.eposta}
                      onChange={(e) => satirGuncelle(idx, 'eposta', e.target.value)}
                      placeholder="ad@aydinli.com.tr"
                    />
                  </label>
                  <label className="field">
                    Departman
                    <input
                      value={satir.departman}
                      onChange={(e) =>
                        satirGuncelle(idx, 'departman', e.target.value)
                      }
                      placeholder="Mağaza / Birim"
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
