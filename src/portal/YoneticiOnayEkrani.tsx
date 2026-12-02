import { useState } from 'react';
import {
  calisanSonucMailiTetikle,
  type EgitimTalebi,
} from '../portalState.ts';

interface Props {
  talep: EgitimTalebi | undefined;
  onKararKaydet: (
    talepId: string,
    karar: 'onay' | 'red',
    aciklama: string
  ) => void;
  onKatalogaDon: () => void;
}

export function YoneticiOnayEkrani({
  talep,
  onKararKaydet,
  onKatalogaDon,
}: Props) {
  const [aciklama, setAciklama] = useState(talep?.yoneticiAciklamasi ?? '');
  const [gonderilenMail, setGonderilenMail] = useState<{
    mod: 'canli' | 'demo';
    paket: Record<string, unknown>;
  } | null>(null);
  const [isleniyor, setIsleniyor] = useState(false);

  if (!talep) {
    return (
      <section className="arsha-section light">
        <div className="arsha-container">
          <div className="arsha-panel">
            <h2 style={{ margin: 0, color: 'var(--arsha-navy)' }}>
              Talep kaydı bulunamadı
            </h2>
            <p className="muted mt-1">
              Bu onay bağlantısı geçersiz olabilir veya farklı bir tarayıcıda
              oluşturulmuş demo kaydı olabilir.
            </p>
            <button type="button" className="btn mt-2" onClick={onKatalogaDon}>
              Eğitim Kataloğuna Dön
            </button>
          </div>
        </div>
      </section>
    );
  }

  async function kararVer(karar: 'onay' | 'red') {
    if (!talep) return;
    setIsleniyor(true);
    const temizAciklama = aciklama.trim();
    onKararKaydet(talep.id, karar, temizAciklama);
    const sonuc = await calisanSonucMailiTetikle(talep, karar, temizAciklama);
    setGonderilenMail({ mod: sonuc.mod, paket: sonuc.paket });
    setIsleniyor(false);
  }

  const kararVerildi =
    talep.durum === 'Yönetici Onaylı' ||
    talep.durum === 'Yönetici Reddetti' ||
    talep.durum === 'Sınıfa Atandı';

  return (
    <section className="arsha-section light">
      <div className="arsha-container" style={{ maxWidth: 760 }}>
        <div className="arsha-section-title">
          <h2>Yönetici Eğitim Talep Onayı</h2>
          <p>
            Yönetici e-postasındaki onay bağlantısından açılan değerlendirme ekranı.
            Kararınız anında Akademi kayıtlarına işlenir ve çalışana e-posta ile
            bildirilir.
          </p>
        </div>

        <div className="arsha-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              paddingBottom: 14,
              borderBottom: '1px solid var(--arsha-border)',
            }}
          >
            <div>
              <span className="badge badge-navy">{talep.id}</span>{' '}
              <span
                className={`badge ${
                  talep.durum === 'Yönetici Reddetti'
                    ? 'badge-warn'
                    : talep.durum === 'Yönetici Onaylı' ||
                        talep.durum === 'Sınıfa Atandı'
                      ? 'badge-ok'
                      : ''
                }`}
              >
                {talep.durum}
              </span>
            </div>
            <span className="small muted">
              Talep tarihi: {new Date(talep.tarih).toLocaleString('tr-TR')}
            </span>
          </div>

          <div className="table-wrap mt-2">
            <table>
              <tbody>
                <tr>
                  <th style={{ width: '34%' }}>Talep Eden Çalışan</th>
                  <td>
                    <strong>{talep.calisanAd}</strong>
                    {talep.sicilNo ? ` (Sicil: ${talep.sicilNo})` : ''}
                  </td>
                </tr>
                <tr>
                  <th>Çalışan E-posta</th>
                  <td>{talep.calisanEposta || 'Belirtilmedi'}</td>
                </tr>
                <tr>
                  <th>Departman / Mağaza</th>
                  <td>{talep.departman}</td>
                </tr>
                <tr>
                  <th>Talep Edilen Eğitim</th>
                  <td>
                    <strong>{talep.egitimAd}</strong> ({talep.egitimKod})
                  </td>
                </tr>
                <tr>
                  <th>Çalışanın Notu</th>
                  <td>{talep.not || '—'}</td>
                </tr>
                <tr>
                  <th>Onaylayacak Yönetici</th>
                  <td>
                    {talep.yoneticiAd || 'Yönetici'} ({talep.yoneticiEposta})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-3">
            <label className="field">
              Yönetici Açıklaması / Notu (Çalışana giden e-postada yer alır)
              <textarea
                rows={3}
                value={aciklama}
                onChange={(e) => setAciklama(e.target.value)}
                placeholder="Örn: Vardiya planına uygun olduğu için onaylıyorum / Yoğun sezon sonrası tekrar değerlendirelim..."
                disabled={isleniyor}
              />
            </label>

            <div
              className="mt-2"
              style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
            >
              <button
                type="button"
                className="btn"
                disabled={isleniyor}
                onClick={() => void kararVer('onay')}
              >
                ✓ Talebi Onayla
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ borderColor: '#d9534f', color: '#b52b27' }}
                disabled={isleniyor}
                onClick={() => void kararVer('red')}
              >
                ✕ Talebi Reddet
              </button>
            </div>
          </div>

          {kararVerildi && (
            <div className="alert-ok mt-3">
              <strong>Karar kaydedildi: {talep.durum}</strong>
              {talep.yoneticiAciklamasi && (
                <div className="mt-1">
                  Yönetici açıklaması: &ldquo;{talep.yoneticiAciklamasi}&rdquo;
                </div>
              )}
              <div className="small mt-1">
                Bilgilendirme e-postası{' '}
                <strong>{talep.calisanEposta || talep.calisanAd}</strong> adresine
                sistem üzerinden iletildi
                {gonderilenMail?.mod === 'demo'
                  ? ' (Demo modu — canlıda Power Automate/Activepieces otomatik gönderir).'
                  : '.'}
              </div>
            </div>
          )}

          {gonderilenMail && (
            <div className="alert-info mt-2">
              <strong>Çalışana Gönderilen Otomatik E-posta Önizlemesi</strong>
              <div className="small mt-1">
                <div>
                  <strong>Alıcı:</strong> {String(gonderilenMail.paket.alici_eposta || '—')}
                </div>
                <div>
                  <strong>Konu:</strong> {String(gonderilenMail.paket.konu)}
                </div>
                <div className="mt-1">{String(gonderilenMail.paket.mesaj)}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
