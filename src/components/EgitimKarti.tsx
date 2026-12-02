import type { Egitim, Katalog } from '../types.ts';
import type { KullaniciDurumu } from '../state.ts';

export const TUR_ETIKETI: Record<Egitim['tur'], string> = {
  sinif: 'Sınıf içi',
  online: 'Online',
  mikro: 'Mikro öğrenme',
  is_basinda: 'İş başında',
};

export const KAYNAK_ETIKETI: Record<Egitim['kaynak'], string> = {
  ic: 'İç kaynak',
  dis: 'Dış kaynak',
};

export function sureBicimle(saat: number): string {
  if (saat < 1) return `${Math.round(saat * 60)} dk`;
  return `${saat} sa`;
}

interface Props {
  katalog: Katalog;
  egitim: Egitim;
  durum: KullaniciDurumu;
  neden?: string;
  kilitMesaji?: string;
  onSepetToggle: (id: string) => void;
  onKiyaslaToggle: (id: string) => void;
}

export function EgitimKarti({
  katalog,
  egitim,
  durum,
  neden,
  kilitMesaji,
  onSepetToggle,
  onKiyaslaToggle,
}: Props) {
  const eslesmeler = katalog.eslesmeByEgitim.get(egitim.egitim_id) ?? [];
  const birincil = eslesmeler.find((m) => m.agirlik === 'birincil') ?? eslesmeler[0];
  const yet = birincil ? katalog.yetkinlikByKod.get(birincil.yetkinlik_kodu) : undefined;
  const aile = yet?.aile ?? 'Müşteri';
  const oturumlar = katalog.oturumByEgitim.get(egitim.egitim_id) ?? [];
  const siradaki = oturumlar[0];

  const sepette = durum.sepet.includes(egitim.egitim_id);
  const kiyaslamada = durum.kiyasla.includes(egitim.egitim_id);
  const tamamlandi = durum.tamamlananlar.includes(egitim.egitim_id);

  return (
    <article className="kart">
      <a href={`#/egitim/${egitim.egitim_id}`} className={`kart-kapak aile-${aile}`}>
        <div className="kart-ust-satir">
          <span>
            {TUR_ETIKETI[egitim.tur]} · {sureBicimle(egitim.sure_saat)}
          </span>
          <span>{KAYNAK_ETIKETI[egitim.kaynak]}</span>
        </div>
        <h3 className="kart-baslik">{egitim.ad}</h3>
      </a>

      <div className="kart-govde">
        <div className="etiket-grup">
          {yet && birincil && (
            <span className="etiket etiket-koyu">
              {yet.ad} · Sv.{birincil.kazandirdigi_seviye}
            </span>
          )}
          {siradaki && (
            <span className={`etiket ${siradaki.kalan === 0 ? 'etiket-uyari' : ''}`}>
              {siradaki.kalan === 0
                ? `${siradaki.tarih} · Kontenjan dolu`
                : `${siradaki.tarih} · ${siradaki.kalan}/${siradaki.kontenjan} yer`}
            </span>
          )}
          {kilitMesaji && <span className="etiket etiket-uyari">{kilitMesaji}</span>}
        </div>

        {neden ? (
          <div className="neden-kutu">{neden}</div>
        ) : (
          <p className="kucuk soluk" style={{ margin: 0 }}>
            {egitim.ozet}
          </p>
        )}

        <div className="kart-aksiyon">
          <a href={`#/egitim/${egitim.egitim_id}`} className="dugme dugme-ikincil dugme-kucuk">
            İncele
          </a>
          <button
            type="button"
            className={`dugme dugme-kucuk ${kiyaslamada ? 'dugme-vurgu' : 'dugme-ikincil'}`}
            onClick={() => onKiyaslaToggle(egitim.egitim_id)}
          >
            {kiyaslamada ? 'Kıyaslamada' : 'Kıyasla'}
          </button>
          {tamamlandi ? (
            <span className="etiket etiket-ok">Tamamlandı</span>
          ) : (
            <button
              type="button"
              className={`dugme dugme-kucuk ${sepette ? 'dugme-ikincil' : ''}`}
              onClick={() => onSepetToggle(egitim.egitim_id)}
            >
              {sepette ? 'Sepette ✓' : 'Sepete ekle'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
