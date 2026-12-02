import { useEffect, useState } from 'react';
import {
  DEMO_BOLGELER,
  DEMO_BOLGE_ISI,
  DEMO_BULUNAMAYAN_ARAMALAR,
  DEMO_GRUP_UYARILARI,
} from '../data/demoVeri.ts';
import { sinyalGonderici } from '../engine/sinyalGonderici.ts';
import type { KullaniciDurumu } from '../state.ts';
import type { Katalog } from '../types.ts';

interface Props {
  katalog: Katalog;
  durum: KullaniciDurumu;
}

export function AkademiDemo({ katalog, durum }: Props) {
  const [, setYenile] = useState(0);

  useEffect(() => {
    return sinyalGonderici.aboneOl(() => setYenile((n) => n + 1));
  }, []);

  // Canlı oturumdaki bulunamadi aramalarını demo listesiyle birleştir
  const bulunamadiSayac = new Map<string, number>();
  for (const item of DEMO_BULUNAMAYAN_ARAMALAR) {
    bulunamadiSayac.set(item.terim, item.sayi);
  }
  for (const s of durum.sinyaller) {
    if (s.olay === 'bulunamadi' && s.deger) {
      const k = s.deger.toLocaleLowerCase('tr-TR');
      bulunamadiSayac.set(k, (bulunamadiSayac.get(k) ?? 0) + 1);
    }
  }
  const siraliBulunamadi = Array.from(bulunamadiSayac.entries()).sort(
    (a, b) => b[1] - a[1]
  );

  const kuyrukSayisi = sinyalGonderici.kuyrukSayisi();
  const sonPaket = sinyalGonderici.sonPaketAl();

  async function simdiPaketle() {
    await sinyalGonderici.bosalt();
    setYenile((n) => n + 1);
  }

  return (
    <div>
      <div className="serit serit-uyari">
        <strong>Demo verisi:</strong> Bölge ısı haritası ve grup açılabilir uyarıları
        uydurma örnek verilerdir; tarayıcıdaki kendi arama/tıklama sinyallerin de
        aşağıdaki anonim sinyal kuyruğuna canlı olarak eklenir.
      </div>

      <div className="ust-etiket">Akademi İhtiyaç Analizi · Demo</div>
      <h1 className="ana-baslik">Gömülü İhtiyaç Paneli</h1>
      <p className="aciklama">
        Yıllık anket yerine yıl boyu akan dört sinyal (açık, talep, bulunamayan arama,
        bölge yoğunluğu) tek ısı haritasında birleşir.
      </p>

      <section className="ust-bosluk-3">
        <div className="ust-etiket">Grup Açılabilir Uyarıları (Eşik: 10+ Talep)</div>
        <div className="izgara-3 ust-bosluk-1">
          {DEMO_GRUP_UYARILARI.map((u) => {
            const eg = katalog.egitimById.get(u.egitimId);
            return (
              <div key={`${u.egitimId}-${u.bolge}`} className="panel">
                <div className="etiket-grup">
                  <span className="etiket etiket-koyu">{u.bolge}</span>
                  <span className="etiket etiket-uyari">
                    {u.talepSayisi} talep (eşik {u.esik})
                  </span>
                </div>
                <h2 className="alt-baslik ust-bosluk-1" style={{ fontSize: 18 }}>
                  {eg?.ad ?? u.egitimId}
                </h2>
                <p className="kucuk soluk ust-bosluk-1" style={{ marginBottom: 0 }}>
                  {u.bolge} bölgesinde yeni sınıf veya canlı online oturum açılabilir.
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="ust-bosluk-3">
        <div className="ust-etiket">Yetkinlik × Bölge İhtiyaç Isı Haritası</div>
        <div className="tablo-sar ust-bosluk-1">
          <table>
            <thead>
              <tr>
                <th>Yetkinlik</th>
                {DEMO_BOLGELER.map((b) => (
                  <th key={b}>{b}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(DEMO_BOLGE_ISI).map(([yetKod, bolgeler]) => (
                <tr key={yetKod}>
                  <td>
                    <strong>{katalog.yetkinlikByKod.get(yetKod)?.ad ?? yetKod}</strong>
                  </td>
                  {DEMO_BOLGELER.map((b) => {
                    const skor = bolgeler[b] ?? 0;
                    const sinif =
                      skor >= 20
                        ? 'isi-yuksek'
                        : skor >= 12
                          ? 'isi-orta'
                          : 'isi-ok';
                    return (
                      <td key={b} className={`isi-hucre ${sinif}`}>
                        {skor}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="iki-sutun ust-bosluk-3">
        <section className="panel">
          <div className="ust-etiket">Katalog Açığı Göstergesi</div>
          <h2 className="alt-baslik">Sonuç Bulunamayan En Sık Aramalar</h2>
          <div className="tablo-sar ust-bosluk-2">
            <table>
              <thead>
                <tr>
                  <th>Aranan Terim</th>
                  <th>Arama Sayısı</th>
                </tr>
              </thead>
              <tbody>
                {siraliBulunamadi.map(([terim, sayi]) => (
                  <tr key={terim}>
                    <td>{terim}</td>
                    <td>
                      <strong>{sayi}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="ust-etiket">Anonim Toplu Sinyal Kuyruğu (30 sn)</div>
          <h2 className="alt-baslik">Webhook Gönderim Önizlemesi</h2>
          <p className="kucuk soluk ust-bosluk-1">
            Sicil, e-posta ve IP tutulmaz. Kuyrukta bekleyen olay:{' '}
            <strong>{kuyrukSayisi}</strong> · Bu oturumda toplam sinyal:{' '}
            <strong>{durum.sinyaller.length}</strong>.
          </p>
          <div className="ust-bosluk-2">
            <button
              type="button"
              className="dugme dugme-kucuk"
              onClick={simdiPaketle}
              disabled={kuyrukSayisi === 0}
            >
              Kuyruğu şimdi paketle (Demo)
            </button>
          </div>
          {sonPaket && (
            <div className="serit ust-bosluk-2" style={{ marginBottom: 0 }}>
              <strong>Demo: şu veri gönderilecekti</strong>
              <pre className="demo-kod">{JSON.stringify(sonPaket, null, 2)}</pre>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
