import { EgitimKarti } from '../components/EgitimKarti.tsx';
import {
  aciklariHesapla,
  egitimDegerlendir,
  nedenCumlesi,
} from '../engine/index.ts';
import type { KullaniciDurumu } from '../state.ts';
import type { Katalog } from '../types.ts';

interface Props {
  katalog: Katalog;
  durum: KullaniciDurumu;
  onSepetToggle: (id: string) => void;
  onKiyaslaToggle: (id: string) => void;
}

export function Gardirop({
  katalog,
  durum,
  onSepetToggle,
  onKiyaslaToggle,
}: Props) {
  const unvan = katalog.unvanByKod.get(durum.unvanKodu);
  const hedefUnvan = durum.hedefUnvan
    ? katalog.unvanByKod.get(durum.hedefUnvan)
    : undefined;
  const aciklar = aciklariHesapla(katalog, durum.unvanKodu, durum.mevcut);

  // Sıradaki önerilen adım (en yüksek puanlı uygun eğitim)
  const uygunlar = katalog.egitimler
    .filter((e) => e.durum === 'yayinda')
    .map((egitim) => ({
      egitim,
      deg: egitimDegerlendir(
        katalog,
        egitim.egitim_id,
        aciklar,
        durum.mevcut,
        durum.tamamlananlar
      ),
    }))
    .filter((x) => x.deg.durum === 'uygun' && x.deg.puan > 0)
    .sort((a, b) => b.deg.puan - a.deg.puan || a.egitim.sure_saat - b.egitim.sure_saat);

  const siradaki = uygunlar[0];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div className="ust-etiket">
            {unvan?.ad ?? durum.unvanKodu}
            {hedefUnvan ? ` → ${hedefUnvan.ad}` : ''}
          </div>
          <h1 className="ana-baslik">Gardırobum</h1>
        </div>
        <a href="#/" className="dugme dugme-ikincil">
          Stil testini yenile
        </a>
      </div>

      <section className="panel ust-bosluk-2">
        <div className="ust-etiket">Yetkinliklerde Bugünkü ve Hedef Seviye</div>
        <div className="ust-bosluk-2" style={{ display: 'grid', gap: 14 }}>
          {aciklar.map((a) => {
            const yuzde = Math.min(100, Math.round((a.mevcut / a.hedef) * 100));
            return (
              <div key={a.yetkinlik_kodu}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: 14,
                  }}
                >
                  <span>
                    <strong>{a.yetkinlikAd}</strong>{' '}
                    <span className="kucuk soluk">
                      ({a.kritiklik === 'zorunlu' ? 'Zorunlu' : 'Önerilen'})
                    </span>
                  </span>
                  <span>
                    Bugün <strong>{a.mevcut}</strong> / Hedef{' '}
                    <strong>{a.hedef}</strong>
                  </span>
                </div>
                <div
                  className="cubuk-yol"
                  role="progressbar"
                  aria-valuenow={a.mevcut}
                  aria-valuemin={0}
                  aria-valuemax={a.hedef}
                  aria-label={a.yetkinlikAd}
                >
                  <div className="cubuk-dolgu" style={{ width: `${yuzde}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {siradaki && (
        <section className="ust-bosluk-3">
          <div className="ust-etiket">Sıradaki Önerilen Adım</div>
          <div className="izgara-3 ust-bosluk-1">
            <EgitimKarti
              katalog={katalog}
              egitim={siradaki.egitim}
              durum={durum}
              neden={nedenCumlesi(siradaki.deg.enBuyukKatki)}
              onSepetToggle={onSepetToggle}
              onKiyaslaToggle={onKiyaslaToggle}
            />
          </div>
        </section>
      )}

      <section className="panel ust-bosluk-3">
        <div className="ust-etiket">
          Tamamlanan Eğitimler ({durum.tamamlananlar.length})
        </div>
        {durum.tamamlananlar.length === 0 ? (
          <p className="kucuk soluk ust-bosluk-1">
            Henüz tamamlanan eğitim kaydı yok. Sepetten talep gönderip durumu
            &ldquo;Tamamlandı&rdquo; aşamasına ilerleterek test edebilirsin.
          </p>
        ) : (
          <ul className="kucuk ust-bosluk-1" style={{ paddingLeft: 18 }}>
            {durum.tamamlananlar.map((id) => (
              <li key={id}>
                <a
                  href={`#/egitim/${id}`}
                  style={{ textDecoration: 'underline' }}
                >
                  {katalog.egitimById.get(id)?.ad ?? id}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
