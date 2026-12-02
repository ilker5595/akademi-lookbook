import { TUR_ETIKETI, sureBicimle } from '../components/EgitimKarti.tsx';
import { aciklariHesapla, kiyaslaAyristir } from '../engine/index.ts';
import type { KullaniciDurumu } from '../state.ts';
import type { Katalog } from '../types.ts';

interface Props {
  katalog: Katalog;
  durum: KullaniciDurumu;
  hamHash: string;
  onSepetToggle: (id: string) => void;
  onKiyaslaToggle: (id: string) => void;
}

export function Kiyasla({
  katalog,
  durum,
  hamHash,
  onSepetToggle,
  onKiyaslaToggle,
}: Props) {
  const urlKodlari = kiyaslaAyristir(hamHash, katalog);
  const kodlar = urlKodlari.length > 0 ? urlKodlari : durum.kiyasla;
  const egitimler = kodlar
    .map((k) => katalog.egitimById.get(k))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  const aciklar = aciklariHesapla(katalog, durum.unvanKodu, durum.mevcut);
  const acikByYet = new Map(aciklar.map((a) => [a.yetkinlik_kodu, a]));

  if (egitimler.length === 0) {
    return (
      <div className="panel">
        <div className="ust-etiket">Yan Yana Kıyaslama</div>
        <h1 className="ana-baslik">Kıyaslama listen boş</h1>
        <p className="aciklama">
          En fazla 3 eğitimi süre, format, seviye kazancı ve kontenjan açısından yan
          yana görmek için kartlardaki &ldquo;Kıyasla&rdquo; düğmesini kullan.
        </p>
        <div className="ust-bosluk-2">
          <a href="#/koleksiyon" className="dugme">
            Koleksiyona git
          </a>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="ust-etiket">En Fazla 3 Eğitim Yan Yana</div>
      <h1 className="ana-baslik">Eğitim Kıyaslama</h1>

      <div className="tablo-sar ust-bosluk-2">
        <table>
          <thead>
            <tr>
              <th>Ölçüt</th>
              {egitimler.map((e) => (
                <th key={e.egitim_id}>
                  <a
                    href={`#/egitim/${e.egitim_id}`}
                    style={{ textDecoration: 'underline' }}
                  >
                    {e.ad}
                  </a>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>Süre</strong>
              </td>
              {egitimler.map((e) => (
                <td key={e.egitim_id}>{sureBicimle(e.sure_saat)}</td>
              ))}
            </tr>
            <tr>
              <td>
                <strong>Format ve Tür</strong>
              </td>
              {egitimler.map((e) => (
                <td key={e.egitim_id}>
                  {TUR_ETIKETI[e.tur]} · {e.format}
                </td>
              ))}
            </tr>
            <tr>
              <td>
                <strong>Seviye Kazancı</strong>
              </td>
              {egitimler.map((e) => {
                const eslesmeler = katalog.eslesmeByEgitim.get(e.egitim_id) ?? [];
                return (
                  <td key={e.egitim_id}>
                    {eslesmeler.map((m) => (
                      <div key={m.yetkinlik_kodu}>
                        {katalog.yetkinlikByKod.get(m.yetkinlik_kodu)?.ad ??
                          m.yetkinlik_kodu}{' '}
                        → Sv.{m.kazandirdigi_seviye} ({m.agirlik})
                      </div>
                    ))}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td>
                <strong>Kapattığı Açık</strong>
              </td>
              {egitimler.map((e) => {
                const eslesmeler = katalog.eslesmeByEgitim.get(e.egitim_id) ?? [];
                const kapanan = eslesmeler.filter((m) => {
                  const a = acikByYet.get(m.yetkinlik_kodu);
                  return a && a.acik > 0 && m.kazandirdigi_seviye > a.mevcut;
                });
                return (
                  <td key={e.egitim_id}>
                    {kapanan.length > 0
                      ? kapanan
                          .map((m) => {
                            const a = acikByYet.get(m.yetkinlik_kodu)!;
                            return `${a.yetkinlikAd} (Sv.${a.mevcut}→${a.hedef})`;
                          })
                          .join(', ')
                      : 'Mevcut rolde doğrudan açık yok'}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td>
                <strong>Kontenjan</strong>
              </td>
              {egitimler.map((e) => {
                const o = (katalog.oturumByEgitim.get(e.egitim_id) ?? [])[0];
                return (
                  <td key={e.egitim_id}>
                    {o
                      ? o.kalan === 0
                        ? `${o.tarih} · Kontenjan dolu`
                        : `${o.tarih} · ${o.kalan}/${o.kontenjan} yer`
                      : 'Kendi hızında (Enocta)'}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td>
                <strong>İşlem</strong>
              </td>
              {egitimler.map((e) => {
                const sepette = durum.sepet.includes(e.egitim_id);
                return (
                  <td key={e.egitim_id}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className={`dugme dugme-kucuk ${sepette ? 'dugme-ikincil' : ''}`}
                        onClick={() => onSepetToggle(e.egitim_id)}
                      >
                        {sepette ? 'Sepette ✓' : 'Sepete ekle'}
                      </button>
                      <button
                        type="button"
                        className="dugme dugme-ikincil dugme-kucuk"
                        onClick={() => onKiyaslaToggle(e.egitim_id)}
                      >
                        Çıkar
                      </button>
                    </div>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
