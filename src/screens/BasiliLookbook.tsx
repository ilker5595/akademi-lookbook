import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { MARKA, SEZON_ADI } from '../config.ts';
import { TUR_ETIKETI, sureBicimle } from '../components/EgitimKarti.tsx';
import type { Katalog } from '../types.ts';

interface Props {
  katalog: Katalog;
}

export function BasiliLookbook({ katalog }: Props) {
  const [qrMap, setQrMap] = useState<Record<string, string>>({});

  useEffect(() => {
    let iptal = false;
    const taban = `${window.location.origin}${window.location.pathname}`;
    const yayindakiler = katalog.egitimler.filter((e) => e.durum === 'yayinda');

    Promise.all(
      yayindakiler.map(async (e) => {
        const url = `${taban}#/egitim/${e.egitim_id}`;
        const dataUrl = await QRCode.toDataURL(url, {
          width: 112,
          margin: 1,
          color: { dark: '#161513', light: '#ffffff' },
        });
        return [e.egitim_id, dataUrl] as const;
      })
    ).then((ciftler) => {
      if (iptal) return;
      setQrMap(Object.fromEntries(ciftler));
    });

    return () => {
      iptal = true;
    };
  }, [katalog]);

  const yayinSayisi = katalog.egitimler.filter((e) => e.durum === 'yayinda').length;

  return (
    <div className="basili-kok">
      <div className="yazdirma-gizli serit">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div className="ust-etiket">Saha Mola Odaları İçin A4 Çıktı</div>
            <strong>Basılı Lookbook Önizlemesi</strong>
            <p className="kucuk soluk" style={{ margin: '4px 0 0' }}>
              Her kapsül yeni bir A4 sayfasında başlar; her eğitim kartındaki QR kod
              doğrudan o eğitimin sayfasını açar.
            </p>
          </div>
          <button
            type="button"
            className="dugme dugme-vurgu"
            onClick={() => window.print()}
          >
            Yazdır / A4 PDF Kaydet
          </button>
        </div>
      </div>

      {/* Sezon Kapağı */}
      <section className="basili-kapak">
        <div className="ust-etiket">
          {SEZON_ADI} {katalog.ornek ? '· ÖRNEK VERİ' : ''}
        </div>
        <h1 className="ana-baslik" style={{ fontSize: 44, marginTop: 14 }}>
          {MARKA.ad}
        </h1>
        <p className="aciklama" style={{ fontSize: 16 }}>
          Mağaza ve merkez ekipleri için yetkinlik bazlı sezon eğitim koleksiyonu.
          Beğendiğin eğitimin yanındaki QR kodu telefonunla okutup prova kabinini
          izleyebilir ve tek dokunuşla talep oluşturabilirsin.
        </p>
        <div className="etiket-grup ust-bosluk-3">
          <span className="etiket etiket-koyu">{katalog.kapsuller.length} Kapsül</span>
          <span className="etiket">{yayinSayisi} Yayındaki Eğitim</span>
          <span className="etiket">{katalog.yetkinlikler.length} Yetkinlik</span>
        </div>
      </section>

      {/* Her kapsül için bir A4 sayfa */}
      {katalog.kapsuller.map((kapsul) => {
        const adimlar = katalog.adimlarByKapsul.get(kapsul.kapsul_id) ?? [];
        const hedefUnvan = katalog.unvanByKod.get(kapsul.hedef_unvan)?.ad ?? kapsul.hedef_unvan;
        return (
          <section key={kapsul.kapsul_id} className="basili-sayfa">
            <div className="ust-etiket">
              {kapsul.kapsul_id} · Hedef: {hedefUnvan}
            </div>
            <h2 className="alt-baslik" style={{ fontSize: 28 }}>
              {kapsul.ad}
            </h2>
            <p className="aciklama ust-bosluk-1">{kapsul.aciklama}</p>

            <div className="basili-kart-liste ust-bosluk-2">
              {adimlar.map((adim) => {
                const e = katalog.egitimById.get(adim.egitim_id);
                if (!e || e.durum !== 'yayinda') return null;
                const eslesmeler = katalog.eslesmeByEgitim.get(e.egitim_id) ?? [];
                const birincil =
                  eslesmeler.find((m) => m.agirlik === 'birincil') ?? eslesmeler[0];
                const yetAd = birincil
                  ? katalog.yetkinlikByKod.get(birincil.yetkinlik_kodu)?.ad
                  : '';
                const qrSrc = qrMap[e.egitim_id];

                return (
                  <article key={e.egitim_id} className="basili-kart">
                    <div style={{ flex: 1 }}>
                      <div className="kucuk soluk">
                        Adım {adim.sira} · {e.egitim_id} · {TUR_ETIKETI[e.tur]} ·{' '}
                        {sureBicimle(e.sure_saat)}
                      </div>
                      <h3
                        style={{
                          fontFamily: 'var(--font-baslik)',
                          fontSize: 18,
                          margin: '4px 0 6px',
                          fontWeight: 500,
                        }}
                      >
                        {e.ad}
                      </h3>
                      <p className="kucuk soluk" style={{ margin: '0 0 8px' }}>
                        {e.ozet}
                      </p>
                      {yetAd && birincil && (
                        <span className="etiket etiket-koyu">
                          {yetAd} · Sv.{birincil.kazandirdigi_seviye}
                        </span>
                      )}
                    </div>

                    <div className="basili-qr-kutu">
                      {qrSrc && (
                        <img
                          src={qrSrc}
                          alt={`${e.egitim_id} QR kodu`}
                          width={92}
                          height={92}
                        />
                      )}
                      <span className="kucuk soluk">#/egitim/{e.egitim_id}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
