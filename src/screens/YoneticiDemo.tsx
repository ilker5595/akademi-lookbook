import { useState } from 'react';
import {
  DEMO_BEKLEYEN_ONAYLAR,
  DEMO_EKIP,
  type DemoBekleyenOnay,
} from '../data/demoVeri.ts';
import type { Katalog } from '../types.ts';

interface Props {
  katalog: Katalog;
}

export function YoneticiDemo({ katalog }: Props) {
  const [onaylar, setOnaylar] = useState<DemoBekleyenOnay[]>(DEMO_BEKLEYEN_ONAYLAR);
  const [seciliKapsul, setSeciliKapsul] = useState<string>(
    katalog.kapsuller[0]?.kapsul_id ?? ''
  );
  const [atamaMesaji, setAtamaMesaji] = useState<string | null>(null);

  const yetkinlikSutunlari = Array.from(
    new Set(DEMO_EKIP.flatMap((u) => Object.keys(u.seviyeler)))
  );

  function kararVer(id: string, durum: 'onaylandi' | 'reddedildi') {
    setOnaylar((liste) =>
      liste.map((item) => (item.id === id ? { ...item, durum } : item))
    );
  }

  function kapsulAta() {
    const kapsul = katalog.kapsuller.find((k) => k.kapsul_id === seciliKapsul);
    if (!kapsul) return;
    setAtamaMesaji(
      `Demo: "${kapsul.ad}" (${kapsul.kapsul_id}) ekibe atama talebi olarak hazırlandı (gerçek kurulumda Grist talep tablosuna "yonetici_atamasi" olarak düşer).`
    );
  }

  return (
    <div>
      <div className="serit serit-uyari">
        <strong>Demo verisi:</strong> Bu ekrandaki 8 kişilik mağaza ekibi ve onay
        talepleri tamamen uydurmadır. Canlı kurulumda yalnızca yetkili yöneticilere
        açılır.
      </div>

      <div className="ust-etiket">Yönetici Görünümü · Demo</div>
      <h1 className="ana-baslik">Ekibimin Gardırobu</h1>
      <p className="aciklama">
        Ekibindeki 8 kişinin rol hedefine göre yetkinlik ısı haritası, bekleyen eğitim
        onayları ve toplu kapsül ataması.
      </p>

      <section className="ust-bosluk-3">
        <div className="ust-etiket">Yetkinlik × Kişi Isı Haritası (Mevcut / Hedef)</div>
        <div className="tablo-sar ust-bosluk-1">
          <table>
            <thead>
              <tr>
                <th>Ekip Üyesi</th>
                <th>Unvan</th>
                {yetkinlikSutunlari.map((kod) => (
                  <th key={kod}>{katalog.yetkinlikByKod.get(kod)?.ad ?? kod}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DEMO_EKIP.map((uye) => {
                const unvanAd =
                  katalog.unvanByKod.get(uye.unvanKodu)?.ad ?? uye.unvanKodu;
                const hedefler = new Map(
                  katalog.rol_profilleri
                    .filter((rp) => rp.unvan_kodu === uye.unvanKodu)
                    .map((rp) => [rp.yetkinlik_kodu, rp.hedef_seviye])
                );
                return (
                  <tr key={uye.takmaAd}>
                    <td>
                      <strong>{uye.takmaAd}</strong>
                    </td>
                    <td className="kucuk soluk">{unvanAd}</td>
                    {yetkinlikSutunlari.map((kod) => {
                      const hedef = hedefler.get(kod);
                      if (!hedef) {
                        return (
                          <td key={kod} className="isi-hucre isi-yok">
                            —
                          </td>
                        );
                      }
                      const mevcut = uye.seviyeler[kod] ?? 0;
                      const acik = hedef - mevcut;
                      const sinif =
                        acik <= 0
                          ? 'isi-ok'
                          : acik === 1
                            ? 'isi-orta'
                            : 'isi-yuksek';
                      return (
                        <td key={kod} className={`isi-hucre ${sinif}`}>
                          {mevcut} / {hedef}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="iki-sutun ust-bosluk-3">
        <section className="panel">
          <div className="ust-etiket">
            Bekleyen Onaylar ({onaylar.filter((o) => o.durum === 'bekliyor').length})
          </div>
          <div className="ust-bosluk-2" style={{ display: 'grid', gap: 12 }}>
            {onaylar.map((o) => {
              const egitim = katalog.egitimById.get(o.egitimId);
              return (
                <div
                  key={o.id}
                  style={{
                    padding: 12,
                    border: '1px solid var(--renk-cizgi)',
                    borderRadius: 'var(--yaricap-kucuk)',
                    background: 'var(--renk-yuzey)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <strong>{o.takmaAd}</strong>
                    <span className="kucuk soluk">{o.tarih}</span>
                  </div>
                  <div className="kucuk ust-bosluk-1">
                    Eğitim: <strong>{egitim?.ad ?? o.egitimId}</strong>
                  </div>
                  <p className="kucuk soluk" style={{ margin: '4px 0 10px' }}>
                    &ldquo;{o.not}&rdquo;
                  </p>
                  {o.durum === 'bekliyor' ? (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="dugme dugme-kucuk"
                        onClick={() => kararVer(o.id, 'onaylandi')}
                      >
                        Onayla
                      </button>
                      <button
                        type="button"
                        className="dugme dugme-ikincil dugme-kucuk"
                        onClick={() => kararVer(o.id, 'reddedildi')}
                      >
                        Sonraya bırak
                      </button>
                    </div>
                  ) : (
                    <span
                      className={`etiket ${o.durum === 'onaylandi' ? 'etiket-ok' : 'etiket-uyari'}`}
                    >
                      {o.durum === 'onaylandi' ? 'Onaylandı' : 'Sonraya bırakıldı'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="ust-etiket">Toplu Gelişim Aksiyonu</div>
          <h2 className="alt-baslik">Ekibe Kapsül Ata</h2>
          <p className="kucuk soluk ust-bosluk-1">
            Mağaza genelinde ortak açık görülen alan için tüm ekibe tek adımda kapsül
            önerebilirsin.
          </p>

          <label className="filtre-alan ust-bosluk-2">
            Atanacak Kapsül
            <select
              value={seciliKapsul}
              onChange={(e) => setSeciliKapsul(e.target.value)}
            >
              {katalog.kapsuller.map((k) => (
                <option key={k.kapsul_id} value={k.kapsul_id}>
                  {k.kapsul_id} · {k.ad}
                </option>
              ))}
            </select>
          </label>

          <div className="ust-bosluk-2">
            <button
              type="button"
              className="dugme dugme-vurgu"
              onClick={kapsulAta}
            >
              Ekibe kapsül ata
            </button>
          </div>

          {atamaMesaji && (
            <div className="serit ust-bosluk-2" style={{ marginBottom: 0 }}>
              <span className="kucuk">{atamaMesaji}</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
