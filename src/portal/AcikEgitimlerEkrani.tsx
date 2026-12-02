import { useState } from 'react';
import { ACIK_EGITIMLER_URL } from '../config.ts';

export function AcikEgitimlerEkrani() {
  const [yenilemeSayaci, setYenilemeSayaci] = useState(0);
  const [yuklendi, setYuklendi] = useState(false);

  return (
    <>
      <section className="arsha-hero" style={{ paddingBottom: 32 }}>
        <div className="arsha-container">
          <div className="arsha-hero-kicker">CANLI ETKİNLİK ENTEGRASYONU</div>
          <h1>Açık Eğitimler ve Etkinlik Takvimi</h1>
          <p>
            Aydınlı Grup etkinlik portalında (<code>apps.aydinli.com.tr/event</code>)
            açtığınız tüm açık eğitimler ve seminerler bu ekranda otomatik olarak
            görüntülenir.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
            <a
              href={ACIK_EGITIMLER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              Yeni Sekmede Aç ↗
            </a>
            <button
              type="button"
              className="btn btn-outline"
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                borderColor: 'rgba(255,255,255,0.65)',
              }}
              onClick={() => {
                setYuklendi(false);
                setYenilemeSayaci((c) => c + 1);
              }}
            >
              Listeyi Yenile ↻
            </button>
          </div>
        </div>
      </section>

      <section className="arsha-section" style={{ paddingTop: 28 }}>
        <div className="arsha-container">
          <div className="arsha-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
                padding: '12px 18px',
                background: '#f5f6f8',
                borderBottom: '1px solid #e2e8f0',
                fontSize: 13,
              }}
            >
              <div>
                <strong>Canlı Kaynak:</strong>{' '}
                <a
                  href={ACIK_EGITIMLER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#37517e', fontWeight: 600 }}
                >
                  {ACIK_EGITIMLER_URL}
                </a>
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                {yuklendi
                  ? 'Bağlantı yüklendi. Şirket içi ağ / VPN dışındaysanız "Yeni Sekmede Aç" butonunu kullanabilirsiniz.'
                  : 'Açık eğitim portalı yükleniyor…'}
              </div>
            </div>

            <iframe
              key={yenilemeSayaci}
              src={ACIK_EGITIMLER_URL}
              title="Aydınlı Grup Açık Eğitimler Portalı"
              onLoad={() => setYuklendi(true)}
              style={{
                width: '100%',
                height: '78vh',
                minHeight: 620,
                border: 0,
                display: 'block',
                background: '#ffffff',
              }}
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            />
          </div>

          <div
            className="arsha-panel"
            style={{
              marginTop: 16,
              padding: '14px 18px',
              background: '#f0f9ff',
              borderColor: '#bae6fd',
              fontSize: 13,
              color: '#334155',
            }}
          >
            <strong>Kurumsal Ağ & Gömülü Görünüm Notu:</strong> Eğer yukarıdaki çerçeve
            şirket sunucusunun <code>X-Frame-Options</code> güvenlik politikası veya VPN
            kısıtı nedeniyle boş görünürse, üstteki <strong>"Yeni Sekmede Aç ↗"</strong>{' '}
            butonuyla doğrudan açabilir; BT ekibinden <code>apps.aydinli.com.tr/event</code>{' '}
            için <code>frame-ancestors</code> izni veya JSON etkinlik akışı isteyerek tam
            yerel kart görünümüne geçebilirsiniz.
          </div>
        </div>
      </section>
    </>
  );
}
