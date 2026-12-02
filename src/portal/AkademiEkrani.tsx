import { useState, type FormEvent } from 'react';
import {
  csvIndir,
  type AkademiSinifi,
  type EgitimTalebi,
  type PortalDurumu,
} from '../portalState.ts';

interface Props {
  portal: PortalDurumu;
  onTalepOnayla: (talepId: string) => void;
  onSinifOlustur: (
    sinif: Omit<AkademiSinifi, 'id' | 'olusturmaTarihi'>
  ) => void;
}

export function AkademiEkrani({
  portal,
  onTalepOnayla,
  onSinifOlustur,
}: Props) {
  const [seciliIdler, setSeciliIdler] = useState<string[]>([]);
  const [sinifAd, setSinifAd] = useState('');
  const [tarih, setTarih] = useState('2026-12-20');
  const [lokasyon, setLokasyon] = useState('İstanbul Eğitim Merkezi');
  const [egitmen, setEgitmen] = useState('');
  const [kontenjan, setKontenjan] = useState('16');
  const [bilgi, setBilgi] = useState<string | null>(null);

  const sinifBekleyen = portal.talepler.filter(
    (t) => t.durum !== 'Sınıfa Atandı'
  ).length;

  function secimToggle(id: string) {
    setSeciliIdler((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function sinifKaydet(ev: FormEvent) {
    ev.preventDefault();
    if (seciliIdler.length === 0) return;
    const ilkTalep = portal.talepler.find((t) => t.id === seciliIdler[0]);
    if (!ilkTalep) return;

    onSinifOlustur({
      sinifAd: sinifAd.trim() || `${ilkTalep.egitimAd} — Grup`,
      egitimKod: ilkTalep.egitimKod,
      egitimAd: ilkTalep.egitimAd,
      tarih,
      lokasyon: lokasyon.trim() || 'Online',
      egitmen: egitmen.trim() || 'Akademi Eğitmeni',
      kontenjan: Number(kontenjan) || 16,
      katilimciTalepIdleri: seciliIdler,
    });

    setBilgi(
      `"${sinifAd.trim() || ilkTalep.egitimAd}" sınıfı ${seciliIdler.length} katılımcı ile oluşturuldu.`
    );
    setSeciliIdler([]);
    setSinifAd('');
  }

  function tumTalepleriIndir() {
    csvIndir(
      'akademi-egitim-talepleri.csv',
      [
        'Talep No',
        'Eğitim Kodu',
        'Eğitim Adı',
        'Çalışan',
        'Sicil No',
        'Departman',
        'Talep Eden',
        'Yönetici',
        'Yönetici E-posta',
        'Durum',
        'Not',
      ],
      portal.talepler.map((t) => [
        t.id,
        t.egitimKod,
        t.egitimAd,
        t.calisanAd,
        t.sicilNo,
        t.departman,
        t.talepEden,
        t.yoneticiAd,
        t.yoneticiEposta,
        t.durum,
        t.not,
      ])
    );
  }

  function sinifKatilimciIndir(s: AkademiSinifi) {
    const katilimcilar = portal.talepler.filter((t) =>
      s.katilimciTalepIdleri.includes(t.id)
    );
    csvIndir(
      `sinif-${s.id}.csv`,
      ['Sınıf', 'Tarih', 'Lokasyon', 'Çalışan', 'Sicil No', 'Departman', 'Yönetici E-posta'],
      katilimcilar.map((k: EgitimTalebi) => [
        s.sinifAd,
        s.tarih,
        s.lokasyon,
        k.calisanAd,
        k.sicilNo,
        k.departman,
        k.yoneticiEposta,
      ])
    );
  }

  return (
    <section className="arsha-section light">
      <div className="arsha-container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div className="arsha-section-title" style={{ marginBottom: 16 }}>
            <h2>Akademi Kayıtları ve Sınıf Oluşturma</h2>
            <p>
              Çalışan ve yönetici talepleri burada toplanır. Talepleri seçip tek
              adımda sınıf oluşturabilir ve Excel/CSV rapor çekebilirsiniz.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ marginBottom: 16 }}
            onClick={tumTalepleriIndir}
          >
            Tüm Talepleri Excel/CSV İndir
          </button>
        </div>

        <div className="stat-grid">
          <div className="stat-box">
            <div className="stat-num">{portal.talepler.length}</div>
            <div className="stat-label">Toplam Gelen Talep</div>
          </div>
          <div className="stat-box">
            <div className="stat-num">{sinifBekleyen}</div>
            <div className="stat-label">Sınıf Planlaması Bekleyen</div>
          </div>
          <div className="stat-box">
            <div className="stat-num">{portal.siniflar.length}</div>
            <div className="stat-label">Oluşturulan Sınıflar</div>
          </div>
        </div>

        {bilgi && (
          <div className="alert-ok" style={{ marginBottom: 18 }}>
            {bilgi}
          </div>
        )}

        {/* Gelen Talepler Tablosu */}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th style={{ width: 38 }}>Seç</th>
                <th>Çalışan</th>
                <th>Departman / Mağaza</th>
                <th>Eğitim</th>
                <th>Talep Eden / Yönetici</th>
                <th>Durum</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {portal.talepler.map((t) => {
                const secilebilir =
                  t.durum !== 'Sınıfa Atandı' && t.durum !== 'Yönetici Reddetti';
                const durumSinif =
                  t.durum === 'Sınıfa Atandı'
                    ? 'badge-ok'
                    : t.durum === 'Yönetici Onaylı'
                      ? 'badge'
                      : 'badge-warn';
                return (
                  <tr key={t.id}>
                    <td>
                      <input
                        type="checkbox"
                        disabled={!secilebilir}
                        checked={seciliIdler.includes(t.id)}
                        onChange={() => secimToggle(t.id)}
                        aria-label={`${t.calisanAd} talebini seç`}
                      />
                    </td>
                    <td>
                      <strong>{t.calisanAd}</strong>
                      {t.sicilNo && (
                        <div className="small muted">Sicil: {t.sicilNo}</div>
                      )}
                      {t.calisanEposta && (
                        <div className="small muted">{t.calisanEposta}</div>
                      )}
                    </td>
                    <td>{t.departman}</td>
                    <td>
                      <strong>{t.egitimAd}</strong>
                      <div className="small muted">{t.egitimKod}</div>
                    </td>
                    <td>
                      <span className="badge badge-navy">{t.talepEden}</span>
                      <div className="small muted mt-1">
                        {t.yoneticiEposta || t.yoneticiAd}
                      </div>
                      {t.yoneticiAciklamasi && (
                        <div className="small muted">
                          Not: &ldquo;{t.yoneticiAciklamasi}&rdquo;
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${durumSinif}`}>{t.durum}</span>
                    </td>
                    <td>
                      {t.durum === 'Yönetici Onayı Bekliyor' ? (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <a
                            href={`#/onay/${t.id}`}
                            className="btn btn-outline btn-sm"
                          >
                            Onay Linki
                          </a>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => onTalepOnayla(t.id)}
                          >
                            Onayla
                          </button>
                        </div>
                      ) : (
                        <span className="small muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Sınıf Oluşturma Formu */}
        <form className="arsha-panel mt-3" onSubmit={sinifKaydet}>
          <strong style={{ color: 'var(--arsha-navy)', fontSize: 17 }}>
            Seçili Taleplerden Sınıf Oluştur ({seciliIdler.length} kişi seçili)
          </strong>
          <p className="small muted mt-1">
            Yukarıdaki tablodan sınıfına almak istediğiniz çalışanları işaretleyin ve
            sınıf bilgilerini doldurun.
          </p>

          <div className="form-grid mt-2">
            <label className="field">
              Sınıf Adı
              <input
                value={sinifAd}
                onChange={(e) => setSinifAd(e.target.value)}
                placeholder="Örn: İtiraz Yönetimi — Aralık Grup 1"
              />
            </label>
            <label className="field">
              Tarih *
              <input
                type="date"
                required
                value={tarih}
                onChange={(e) => setTarih(e.target.value)}
              />
            </label>
            <label className="field">
              Lokasyon / Online *
              <input
                required
                value={lokasyon}
                onChange={(e) => setLokasyon(e.target.value)}
              />
            </label>
            <label className="field">
              Eğitmen
              <input
                value={egitmen}
                onChange={(e) => setEgitmen(e.target.value)}
                placeholder="Örn: Selin Kaya"
              />
            </label>
            <label className="field">
              Kontenjan
              <input
                type="number"
                min={1}
                value={kontenjan}
                onChange={(e) => setKontenjan(e.target.value)}
              />
            </label>
          </div>

          <div className="mt-2">
            <button
              type="submit"
              className="btn btn-navy"
              disabled={seciliIdler.length === 0}
            >
              Sınıfı Oluştur ({seciliIdler.length} Katılımcı)
            </button>
          </div>
        </form>

        {/* Oluşturulan Sınıflar */}
        {portal.siniflar.length > 0 && (
          <div className="mt-3">
            <div className="arsha-section-title">
              <h2>Oluşturulan Sınıflar</h2>
            </div>
            <div className="course-grid">
              {portal.siniflar.map((s) => {
                const kisiler = portal.talepler.filter((t) =>
                  s.katilimciTalepIdleri.includes(t.id)
                );
                return (
                  <article key={s.id} className="course-card">
                    <div className="course-top">
                      <span className="badge badge-ok">{s.tarih}</span>
                      <span className="badge badge-navy">
                        {kisiler.length} / {s.kontenjan} kişi
                      </span>
                    </div>
                    <h3>{s.sinifAd}</h3>
                    <p className="small muted" style={{ margin: 0 }}>
                      {s.lokasyon} · Eğitmen: {s.egitmen}
                    </p>
                    <ul className="small" style={{ margin: '6px 0', paddingLeft: 18 }}>
                      {kisiler.map((k) => (
                        <li key={k.id}>
                          {k.calisanAd} ({k.departman})
                        </li>
                      ))}
                    </ul>
                    <div className="course-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => sinifKatilimciIndir(s)}
                      >
                        Katılımcı Listesini İndir (CSV)
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
