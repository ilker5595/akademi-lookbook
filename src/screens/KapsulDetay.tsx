import { EgitimKarti, sureBicimle } from '../components/EgitimKarti.tsx';
import { kapsulPuani } from '../engine/index.ts';
import type { KullaniciDurumu } from '../state.ts';
import type { Katalog } from '../types.ts';

interface Props {
  katalog: Katalog;
  kapsulId: string;
  durum: KullaniciDurumu;
  onSepetToggle: (id: string) => void;
  onKiyaslaToggle: (id: string) => void;
  onTumunuSepeteEkle: (idler: string[]) => void;
}

export function KapsulDetay({
  katalog,
  kapsulId,
  durum,
  onSepetToggle,
  onKiyaslaToggle,
  onTumunuSepeteEkle,
}: Props) {
  const sonuc = kapsulPuani(katalog, kapsulId, {
    unvanKodu: durum.unvanKodu,
    hedefUnvan: durum.hedefUnvan,
    mevcut: durum.mevcut,
    tamamlananlar: durum.tamamlananlar,
  });

  if (!sonuc) {
    return (
      <div className="panel">
        Kapsül bulunamadı.{' '}
        <a href="#/vitrin" style={{ textDecoration: 'underline' }}>
          Vitrine dön
        </a>
      </div>
    );
  }

  const kapatilanYetkinlikler = new Set<string>();
  for (const adim of sonuc.adimlar) {
    const eslesmeler = katalog.eslesmeByEgitim.get(adim.egitim.egitim_id) ?? [];
    for (const m of eslesmeler) {
      const y = katalog.yetkinlikByKod.get(m.yetkinlik_kodu);
      if (y) kapatilanYetkinlikler.add(y.ad);
    }
  }

  const eklenebilirler = sonuc.adimlar
    .map((a) => a.egitim.egitim_id)
    .filter((id) => !durum.tamamlananlar.includes(id));

  return (
    <div>
      <a href="#/vitrin" className="kucuk soluk">
        ← Vitrine dön
      </a>

      <div className="panel ust-bosluk-2">
        <div className="ust-etiket">
          Kapsül Koleksiyon · {sonuc.adimlar.length} eğitim ·{' '}
          {sureBicimle(sonuc.toplamSure)}
        </div>
        <h1 className="ana-baslik">{sonuc.kapsul.ad}</h1>
        <p className="aciklama">{sonuc.kapsul.aciklama}</p>

        <div className="neden-kutu ust-bosluk-2">
          <strong>Neden sana?</strong> {sonuc.neden}
        </div>

        <div className="etiket-grup ust-bosluk-2">
          {Array.from(kapatilanYetkinlikler).map((ad) => (
            <span key={ad} className="etiket etiket-koyu">
              {ad}
            </span>
          ))}
        </div>

        {eklenebilirler.length > 0 && (
          <div className="ust-bosluk-2">
            <button
              type="button"
              className="dugme dugme-vurgu"
              onClick={() => onTumunuSepeteEkle(eklenebilirler)}
            >
              Tümünü sepete ekle ({eklenebilirler.length} eğitim)
            </button>
          </div>
        )}
      </div>

      <section>
        <div className="bolum-baslik">
          <div>
            <div className="ust-etiket">Önerilen Sıra</div>
            <h2 className="alt-baslik">Kapsül Adımları</h2>
          </div>
        </div>

        <div className="izgara-3">
          {sonuc.adimlar.map((adim) => (
            <EgitimKarti
              key={adim.egitim.egitim_id}
              katalog={katalog}
              egitim={adim.egitim}
              durum={durum}
              neden={`Adım ${adim.sira}: ${adim.neden}`}
              kilitMesaji={adim.degerlendirme.kilit?.mesaj}
              onSepetToggle={onSepetToggle}
              onKiyaslaToggle={onKiyaslaToggle}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
