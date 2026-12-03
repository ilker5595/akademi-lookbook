import { useMemo, useState, type FormEvent } from 'react';
import { KURUMSAL_TALEP_FORM_URL, MARKA } from '../config.ts';
import type { ExcelEgitim, ExcelKatalogCiktisi } from '../data/excelOku.ts';
import { asciiKatla } from '../engine/arama.ts';
import { enoctaEgitimLinki } from '../integrations/enocta.ts';
import {
  yoneticiOnayMailiTetikle,
  type EgitimTalebi,
} from '../portalState.ts';

interface Props {
  katalog: ExcelKatalogCiktisi;
  onTalepOlustur: (
    yeni: Omit<
      EgitimTalebi,
      'id' | 'tarih' | 'sinifId' | 'yoneticiAciklamasi' | 'kararTarihi'
    >
  ) => EgitimTalebi;
  onOnayEkraninaGit: (talepId: string) => void;
}

export function KatalogEkrani({
  katalog,
  onTalepOlustur,
  onOnayEkraninaGit,
}: Props) {
  const [arama, setArama] = useState('');
  const [seciliKategori, setSeciliKategori] = useState('Tümü');
  const [seciliTur, setSeciliTur] = useState('Tümü');
  const [gorunenAdet, setGorunenAdet] = useState(48);
  const [detayEgitim, setDetayEgitim] = useState<ExcelEgitim | null>(null);
  const [talepEgitim, setTalepEgitim] = useState<ExcelEgitim | null>(null);

  const [calisanAd, setCalisanAd] = useState('');
  const [calisanEposta, setCalisanEposta] = useState('');
  const [sicilNo, setSicilNo] = useState('');
  const [departman, setDepartman] = useState('');
  const [yoneticiAd, setYoneticiAd] = useState('');
  const [yoneticiEposta, setYoneticiEposta] = useState('');
  const [not, setNot] = useState('');
  const [gonderimSonucu, setGonderimSonucu] = useState<{
    talep: EgitimTalebi;
    mod: 'canli' | 'demo';
    onayLinki: string;
  } | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);

  const kategoriler = useMemo(() => {
    const set = new Set(katalog.egitimler.map((e) => e.kategori).filter(Boolean));
    return ['Tümü', ...Array.from(set)];
  }, [katalog.egitimler]);

  const turler = useMemo(() => {
    const set = new Set(katalog.egitimler.map((e) => e.tur).filter(Boolean));
    return ['Tümü', ...Array.from(set)];
  }, [katalog.egitimler]);

  const filtrelenen = useMemo(() => {
    const q = asciiKatla(arama);
    return katalog.egitimler.filter((e) => {
      if (seciliKategori !== 'Tümü' && e.kategori !== seciliKategori) return false;
      if (seciliTur !== 'Tümü' && e.tur !== seciliTur) return false;
      if (!q) return true;
      const metin = asciiKatla(
        [
          e.kod,
          e.ad,
          e.kategori,
          e.ozet,
          e.kazanimlar.join(' '),
          e.hedef_kitle,
          e.saglayici,
          ...Object.values(e.ekstraAlanlar),
        ].join(' ')
      );
      return q.split(' ').every((parca) => metin.includes(parca));
    });
  }, [katalog.egitimler, arama, seciliKategori, seciliTur]);

  function talepModalAc(egitim: ExcelEgitim) {
    setDetayEgitim(null);
    setGonderimSonucu(null);
    setTalepEgitim(egitim);
  }

  async function talepGonder(ev: FormEvent) {
    ev.preventDefault();
    if (!talepEgitim || !calisanAd.trim() || !yoneticiEposta.trim()) return;
    setGonderiliyor(true);

    const kayit = onTalepOlustur({
      egitimKod: talepEgitim.kod,
      egitimAd: talepEgitim.ad,
      calisanAd: calisanAd.trim(),
      calisanEposta: calisanEposta.trim(),
      sicilNo: sicilNo.trim(),
      departman: departman.trim() || 'Belirtilmedi',
      talepEden: 'Çalışan',
      yoneticiAd: yoneticiAd.trim(),
      yoneticiEposta: yoneticiEposta.trim(),
      not: not.trim(),
      durum: 'Yönetici Onayı Bekliyor',
    });

    const mailRes = await yoneticiOnayMailiTetikle(kayit);
    setGonderimSonucu({
      talep: kayit,
      mod: mailRes.mod,
      onayLinki: mailRes.onayLinki,
    });
    setNot('');
    setGonderiliyor(false);
  }

  return (
    <>
      <section className="arsha-hero">
        <div className="arsha-hero-inner">
          <div>
            <h1>{MARKA.ad} Eğitim Kataloğu</h1>
            <p>
              Tüm güncel eğitimler Excel kataloğumuzdan otomatik aktarılır. İstediğiniz
              eğitimin içeriğini inceleyip tek adımda yöneticinizin onayına
              gönderebilirsiniz.
            </p>
          </div>

          <div className="arsha-search-bar" role="search">
            <input
              type="search"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="Eğitim adı, konu, kategori veya hedef kitle ara..."
              aria-label="Eğitim kataloğunda ara"
            />
            {arama && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setArama('')}
              >
                Temizle
              </button>
            )}
          </div>

          <div className="small" style={{ opacity: 0.85 }}>
            Toplam <strong>{katalog.egitimler.length}</strong> güncel eğitim · Son
            güncelleme:{' '}
            {new Date(katalog.guncellemeZamani).toLocaleDateString('tr-TR')}
          </div>
        </div>
      </section>

      <section className="arsha-section light">
        <div className="arsha-container">
          <div className="filter-bar">
            <div className="filter-pills" role="group" aria-label="Kategori filtresi">
              {kategoriler.map((kat) => (
                <button
                  key={kat}
                  type="button"
                  className={`filter-pill ${seciliKategori === kat ? 'active' : ''}`}
                  onClick={() => setSeciliKategori(kat)}
                >
                  {kat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label className="small muted" htmlFor="turFiltre">
                Tür:
              </label>
              <select
                id="turFiltre"
                value={seciliTur}
                onChange={(e) => setSeciliTur(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: 999,
                  border: '1px solid var(--arsha-border)',
                  background: '#fff',
                  fontSize: 13,
                }}
              >
                {turler.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtrelenen.length === 0 ? (
            <div className="arsha-panel">
              Aramanıza uyan eğitim bulunamadı. Filtreleri temizleyip tekrar
              deneyebilirsiniz.
            </div>
          ) : (
            <>
              <div className="course-grid">
                {filtrelenen.slice(0, gorunenAdet).map((e) => (
                  <article key={e.kod} className="course-card">
                    <div className="course-top">
                      <span className="badge">{e.kategori}</span>
                      <span className="badge badge-navy">
                        {e.tur || 'Eğitim'} {e.sure ? `· ${e.sure}` : ''}
                      </span>
                    </div>

                    <h3>{e.ad}</h3>
                    <p className="course-desc">
                      {e.ozet || 'Eğitim detayları için incele butonuna tıklayın.'}
                    </p>

                    <div className="course-meta">
                      {e.seviye && <span>• {e.seviye}</span>}
                      {e.hedef_kitle && <span>• {e.hedef_kitle}</span>}
                      {e.tarih && e.tarih !== 'İsteğe Bağlı' && (
                        <span>• {e.tarih}</span>
                      )}
                    </div>

                    <div className="course-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => setDetayEgitim(e)}
                      >
                        Detayları Gör
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => talepModalAc(e)}
                      >
                        Eğitim Talep Et
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              {filtrelenen.length > gorunenAdet && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: 10,
                    marginTop: 24,
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setGorunenAdet((n) => n + 48)}
                  >
                    Daha Fazla Göster ({gorunenAdet} / {filtrelenen.length})
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setGorunenAdet(filtrelenen.length)}
                  >
                    Tümünü Göster ({filtrelenen.length})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Eğitim Detay Modalı */}
      {detayEgitim && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetayEgitim(null)}
        >
          <div className="modal-box" onClick={(ev) => ev.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="badge">{detayEgitim.kategori}</span>
                  <span className="badge badge-navy">{detayEgitim.kod}</span>
                  {detayEgitim.seviye && (
                    <span className="badge badge-navy">{detayEgitim.seviye}</span>
                  )}
                </div>
                <h2>{detayEgitim.ad}</h2>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setDetayEgitim(null)}
              >
                Kapat
              </button>
            </div>

            {detayEgitim.ozet && (
              <div>
                <strong style={{ color: 'var(--arsha-navy)' }}>Eğitim Özeti</strong>
                <p className="mt-1">{detayEgitim.ozet}</p>
              </div>
            )}

            {detayEgitim.kazanimlar.length > 0 && (
              <div className="mt-2">
                <strong style={{ color: 'var(--arsha-navy)' }}>Kazanımlar</strong>
                <ul className="mt-1" style={{ paddingLeft: 20 }}>
                  {detayEgitim.kazanimlar.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="table-wrap mt-2">
              <table>
                <tbody>
                  {detayEgitim.sure && (
                    <tr>
                      <th>Süre</th>
                      <td>{detayEgitim.sure}</td>
                    </tr>
                  )}
                  {detayEgitim.tur && (
                    <tr>
                      <th>Tür</th>
                      <td>{detayEgitim.tur}</td>
                    </tr>
                  )}
                  {detayEgitim.hedef_kitle && (
                    <tr>
                      <th>Hedef Kitle</th>
                      <td>{detayEgitim.hedef_kitle}</td>
                    </tr>
                  )}
                  {detayEgitim.saglayici && (
                    <tr>
                      <th>Sağlayıcı / Eğitmen</th>
                      <td>{detayEgitim.saglayici}</td>
                    </tr>
                  )}
                  {detayEgitim.sezon && (
                    <tr>
                      <th>Sezon / Dönem</th>
                      <td>{detayEgitim.sezon}</td>
                    </tr>
                  )}
                  {detayEgitim.tarih && (
                    <tr>
                      <th>Planlanan Tarih</th>
                      <td>{detayEgitim.tarih}</td>
                    </tr>
                  )}
                  {detayEgitim.lokasyon && (
                    <tr>
                      <th>Lokasyon</th>
                      <td>{detayEgitim.lokasyon}</td>
                    </tr>
                  )}
                  {detayEgitim.kontenjan && (
                    <tr>
                      <th>Kontenjan</th>
                      <td>{detayEgitim.kontenjan}</td>
                    </tr>
                  )}
                  <tr>
                    <th>Enocta (Aydınlı Akademi)</th>
                    <td>
                      {detayEgitim.enocta_id ? `${detayEgitim.enocta_id} · ` : ''}
                      <a
                        href={enoctaEgitimLinki(detayEgitim.enocta_id)}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'var(--arsha-accent)', fontWeight: 600 }}
                      >
                        Aydınlı Akademi&apos;de Aç ↗
                      </a>
                    </td>
                  </tr>
                  {Object.entries(detayEgitim.ekstraAlanlar).map(([k, v]) => (
                    <tr key={k}>
                      <th>{k}</th>
                      <td>
                        {/^https?:\/\//i.test(v) ? (
                          <a
                            href={v}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--arsha-accent)', fontWeight: 600 }}
                          >
                            Sayfayı Aç ↗
                          </a>
                        ) : (
                          v
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              className="mt-3"
              style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}
            >
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setDetayEgitim(null)}
              >
                Vazgeç
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => talepModalAc(detayEgitim)}
              >
                Bu Eğitimi Talep Et
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Çalışan Eğitim Talep Modalı — Outlook açmaz, sistem üzerinden gönderir */}
      {talepEgitim && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setTalepEgitim(null)}
        >
          <div className="modal-box" onClick={(ev) => ev.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="badge">Çalışan Eğitim Talebi</span>
                <h2>{talepEgitim.ad}</h2>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setTalepEgitim(null)}
              >
                Kapat
              </button>
            </div>

            {gonderimSonucu ? (
              <div>
                <div className="alert-ok">
                  <strong>
                    Talebiniz sistem üzerinden iletildi ({gonderimSonucu.talep.id})!
                  </strong>
                  <p style={{ margin: '6px 0 0' }}>
                    <strong>{gonderimSonucu.talep.yoneticiEposta}</strong> adresine
                    otomatik onay e-postası tetiklendi ve talep Akademi kayıtlarına
                    alındı. Yöneticiniz onay/red verdiğinde sonuç{' '}
                    <strong>{gonderimSonucu.talep.calisanEposta}</strong> adresinize
                    otomatik e-posta ile bildirilecektir.
                  </p>
                </div>

                {/* Yöneticiye giden e-postanın birebir önizlemesi */}
                <div className="alert-info mt-2">
                  <strong>
                    Yöneticiye Giden E-posta Önizlemesi{' '}
                    {gonderimSonucu.mod === 'demo' ? '(Demo Modu)' : ''}
                  </strong>
                  <div className="small mt-1">
                    <div>
                      <strong>Kime:</strong> {gonderimSonucu.talep.yoneticiEposta}
                    </div>
                    <div>
                      <strong>Konu:</strong> Eğitim Onay Talebi:{' '}
                      {gonderimSonucu.talep.egitimAd} —{' '}
                      {gonderimSonucu.talep.calisanAd}
                    </div>
                    <p style={{ margin: '8px 0' }}>
                      {gonderimSonucu.talep.calisanAd} (
                      {gonderimSonucu.talep.departman}), &ldquo;
                      {gonderimSonucu.talep.egitimAd}&rdquo; eğitimini talep
                      etmektedir. Talebi onaylamak veya reddetmek için aşağıdaki
                      butona tıklayın:
                    </p>
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      onClick={() => {
                        const id = gonderimSonucu.talep.id;
                        setTalepEgitim(null);
                        onOnayEkraninaGit(id);
                      }}
                    >
                      Talebi İncele ve Onayla / Reddet →
                    </button>
                  </div>
                </div>

                <div
                  className="mt-2"
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}
                >
                  <a
                    href={KURUMSAL_TALEP_FORM_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="btn"
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        `${gonderimSonucu.talep.egitimKod} — ${gonderimSonucu.talep.egitimAd}`
                      );
                    }}
                  >
                    📧 Gerçek Outlook Maili İçin Kurumsal Formu Aç ↗
                  </a>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setTalepEgitim(null)}
                  >
                    Kataloğa Dön
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={talepGonder}>
                <div className="form-grid">
                  <label className="field">
                    Adınız Soyadınız *
                    <input
                      required
                      value={calisanAd}
                      onChange={(e) => setCalisanAd(e.target.value)}
                      placeholder="Örn: İlker Erdoğan"
                    />
                  </label>
                  <label className="field">
                    E-posta Adresiniz (Onay/Red sonucu için) *
                    <input
                      type="email"
                      required
                      value={calisanEposta}
                      onChange={(e) => setCalisanEposta(e.target.value)}
                      placeholder="ad.soyad@aydinli.com.tr"
                    />
                  </label>
                  <label className="field">
                    Sicil No
                    <input
                      value={sicilNo}
                      onChange={(e) => setSicilNo(e.target.value)}
                      placeholder="Örn: 10452"
                    />
                  </label>
                  <label className="field">
                    Departman / Mağaza *
                    <input
                      required
                      value={departman}
                      onChange={(e) => setDepartman(e.target.value)}
                      placeholder="Örn: İstinye Park Mağaza"
                    />
                  </label>
                  <label className="field">
                    Yönetici Adı
                    <input
                      value={yoneticiAd}
                      onChange={(e) => setYoneticiAd(e.target.value)}
                      placeholder="Örn: Gamze Atamer"
                    />
                  </label>
                  <label className="field">
                    Yönetici E-posta Adresi *
                    <input
                      type="email"
                      required
                      value={yoneticiEposta}
                      onChange={(e) => setYoneticiEposta(e.target.value)}
                      placeholder="yonetici@aydinli.com.tr"
                    />
                  </label>
                </div>

                <label className="field mt-2">
                  Kısa Not (İsteğe bağlı)
                  <textarea
                    rows={3}
                    value={not}
                    onChange={(e) => setNot(e.target.value)}
                    placeholder="Bu eğitime neden katılmak istiyorsunuz?"
                  />
                </label>

                <div
                  className="mt-3"
                  style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}
                >
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setTalepEgitim(null)}
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="btn"
                    disabled={gonderiliyor}
                  >
                    {gonderiliyor
                      ? 'Gönderiliyor...'
                      : 'Talebi Sistem Üzerinden Gönder'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
