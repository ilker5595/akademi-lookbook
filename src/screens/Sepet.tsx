import { useState } from 'react';
import { DEMO_MODU, SEPET_WEBHOOK_URL } from '../config.ts';
import { TUR_ETIKETI, sureBicimle } from '../components/EgitimKarti.tsx';
import { TALEP_ASAMALARI, type KullaniciDurumu } from '../state.ts';
import type { Katalog } from '../types.ts';

interface Props {
  katalog: Katalog;
  durum: KullaniciDurumu;
  onSepettenCikar: (id: string) => void;
  onTalepGonder: (not: string) => void;
  onAsamaIlerlet: (talepId: string) => void;
}

export function Sepet({
  katalog,
  durum,
  onSepettenCikar,
  onTalepGonder,
  onAsamaIlerlet,
}: Props) {
  const [not, setNot] = useState('');
  const sepetEgitimleri = durum.sepet
    .map((id) => katalog.egitimById.get(id))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  const demoAktif = DEMO_MODU || !SEPET_WEBHOOK_URL;
  const sonTalep = durum.talepler[0];

  function gonder() {
    if (sepetEgitimleri.length === 0) return;
    onTalepGonder(not.trim());
    setNot('');
  }

  return (
    <div>
      <div className="ust-etiket">Talep ve Kargo Takibi</div>
      <h1 className="ana-baslik">Sepetim ve Taleplerim</h1>

      <section className="panel ust-bosluk-2">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <strong>Seçilen Eğitimler ({sepetEgitimleri.length})</strong>
          {demoAktif && (
            <span className="etiket etiket-uyari">
              Demo modu: gerçek webhook isteği gönderilmez
            </span>
          )}
        </div>

        {sepetEgitimleri.length === 0 ? (
          <p className="kucuk soluk ust-bosluk-2">
            Sepetin şu an boş.{' '}
            <a href="#/vitrin" style={{ textDecoration: 'underline' }}>
              Vitrinden kapsül veya eğitim seçebilirsin.
            </a>
          </p>
        ) : (
          <>
            <div className="ust-bosluk-2" style={{ display: 'grid', gap: 10 }}>
              {sepetEgitimleri.map((e) => (
                <div
                  key={e.egitim_id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    borderRadius: 'var(--yaricap-kucuk)',
                    background: 'var(--renk-yuzey)',
                  }}
                >
                  <div>
                    <a
                      href={`#/egitim/${e.egitim_id}`}
                      style={{ fontWeight: 600, textDecoration: 'underline' }}
                    >
                      {e.ad}
                    </a>
                    <div className="kucuk soluk">
                      {TUR_ETIKETI[e.tur]} · {sureBicimle(e.sure_saat)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="dugme dugme-ikincil dugme-kucuk"
                    onClick={() => onSepettenCikar(e.egitim_id)}
                  >
                    Çıkar
                  </button>
                </div>
              ))}
            </div>

            <label
              className="filtre-alan ust-bosluk-2"
              style={{ maxWidth: 560 }}
            >
              Yöneticime not (isteğe bağlı)
              <textarea
                rows={3}
                value={not}
                onChange={(e) => setNot(e.target.value)}
                placeholder="Örn: Önümüzdeki ay mağaza vardiyasına uygun olan oturuma katılmak istiyorum."
                style={{
                  padding: 10,
                  borderRadius: 'var(--yaricap-kucuk)',
                  border: '1px solid var(--renk-cizgi)',
                  resize: 'vertical',
                }}
              />
            </label>

            <div className="ust-bosluk-2">
              <button
                type="button"
                className="dugme dugme-vurgu"
                onClick={gonder}
              >
                Yöneticime gönder
              </button>
            </div>
          </>
        )}
      </section>

      {sonTalep && demoAktif && (
        <section className="serit ust-bosluk-2" style={{ marginBottom: 0 }}>
          <div className="ust-etiket">Webhook Önizlemesi</div>
          <strong>Demo: şu veri gönderilecekti</strong>
          <p className="kucuk soluk ust-bosluk-1" style={{ margin: '4px 0 0' }}>
            Kişisel kimlik (sicil/e-posta) içermez; yalnızca eğitim kodları, rol ve
            stil testi özeti yer alır.
          </p>
          <pre className="demo-kod">
            {JSON.stringify(sonTalep.demoJson, null, 2)}
          </pre>
        </section>
      )}

      <section className="panel ust-bosluk-3">
        <div className="ust-etiket">Kargo Takibi</div>
        <h2 className="alt-baslik">Gönderilen Talepler ({durum.talepler.length})</h2>

        {durum.talepler.length === 0 ? (
          <p className="kucuk soluk ust-bosluk-1">Henüz gönderilmiş talep yok.</p>
        ) : (
          <div className="ust-bosluk-2" style={{ display: 'grid', gap: 14 }}>
            {durum.talepler.map((t) => {
              const aktifIdx = TALEP_ASAMALARI.indexOf(t.durum);
              const bitti = aktifIdx === TALEP_ASAMALARI.length - 1;
              return (
                <div
                  key={t.id}
                  style={{
                    padding: 14,
                    border: '1px solid var(--renk-cizgi)',
                    borderRadius: 'var(--yaricap-kucuk)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <strong>
                        {t.egitim_idler
                          .map((id) => katalog.egitimById.get(id)?.ad ?? id)
                          .join(', ')}
                      </strong>
                      {t.not && (
                        <div className="kucuk soluk">Not: {t.not}</div>
                      )}
                    </div>
                    {!bitti ? (
                      <button
                        type="button"
                        className="dugme dugme-ikincil dugme-kucuk"
                        onClick={() => onAsamaIlerlet(t.id)}
                      >
                        Sonraki duruma ilerlet →
                      </button>
                    ) : (
                      <span className="etiket etiket-ok">Tamamlandı</span>
                    )}
                  </div>

                  <div className="asama-satir">
                    {TALEP_ASAMALARI.map((asama, idx) => {
                      const cls =
                        idx < aktifIdx
                          ? 'etiket-ok'
                          : idx === aktifIdx
                            ? 'etiket-koyu'
                            : '';
                      return (
                        <span key={asama} className={`etiket ${cls}`}>
                          {asama}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
