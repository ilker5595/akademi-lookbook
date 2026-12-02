import { SEZON_ADI } from '../config.ts';
import type { Katalog } from '../types.ts';
import type { KullaniciDurumu } from '../state.ts';

interface Props {
  katalog: Katalog;
  durum: KullaniciDurumu;
  onUnvanSec: (unvanKodu: string) => void;
  onHedefSec: (hedefUnvan: string) => void;
  onSeviyeSec: (yetkinlikKodu: string, seviye: number) => void;
  onTamamla: () => void;
}

export function StilTesti({
  katalog,
  durum,
  onUnvanSec,
  onHedefSec,
  onSeviyeSec,
  onTamamla,
}: Props) {
  const rolYetkinlikleri = katalog.rol_profilleri.filter(
    (rp) => rp.unvan_kodu === durum.unvanKodu
  );
  const onerilenSonraki =
    katalog.unvanByKod.get(durum.unvanKodu)?.sonraki_unvan ?? '';

  return (
    <div className="test-kutu">
      <div className="ust-etiket">{SEZON_ADI} · 2 Dakikalık Stil Testi</div>
      <h1 className="ana-baslik">Sana Özel Öğrenme Koleksiyonu</h1>
      <p className="aciklama">
        Uzun eğitim listelerinde kaybolmak yerine rolünü, hedefini ve bugünkü saha
        pratiğini seç; vitrin sana uyan 3 kapsülle açılsın.
      </p>

      {durum.stilTestiTamam && (
        <div className="ust-bosluk-2">
          <a href="#/vitrin" className="dugme dugme-ikincil">
            Mevcut vitrinime dön →
          </a>
        </div>
      )}

      <section className="panel ust-bosluk-3">
        <div className="ust-etiket">1. Bugünkü Rolün</div>
        <div className="secim-izgara">
          {katalog.unvanlar.map((u) => {
            const secili = durum.unvanKodu === u.unvan_kodu;
            return (
              <button
                key={u.unvan_kodu}
                type="button"
                className="secim-kart"
                aria-pressed={secili}
                onClick={() => onUnvanSec(u.unvan_kodu)}
              >
                <strong>{u.ad}</strong>
                <span className="kucuk" style={{ opacity: 0.8 }}>
                  {u.tip === 'saha' ? 'Saha' : 'Merkez'} · Basamak {u.basamak}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel ust-bosluk-2">
        <div className="ust-etiket">2. Hedef Rolün (Kariyer Sıçraması İçin)</div>
        <div className="secim-izgara">
          <button
            type="button"
            className="secim-kart"
            aria-pressed={durum.hedefUnvan === ''}
            onClick={() => onHedefSec('')}
          >
            <strong>Mevcut rolümde ustalaşmak</strong>
            <span className="kucuk" style={{ opacity: 0.8 }}>
              Şimdilik bir üst unvan hedeflemiyorum
            </span>
          </button>
          {katalog.unvanlar.map((u) => {
            const mevcutRol = u.unvan_kodu === durum.unvanKodu;
            const secili = !mevcutRol && durum.hedefUnvan === u.unvan_kodu;
            const onerilen = !mevcutRol && u.unvan_kodu === onerilenSonraki;
            return (
              <button
                key={u.unvan_kodu}
                type="button"
                className="secim-kart"
                disabled={mevcutRol}
                aria-pressed={secili}
                onClick={() => onHedefSec(u.unvan_kodu)}
              >
                <strong>
                  {u.ad}
                  {mevcutRol ? ' (Mevcut rolün)' : onerilen ? ' (Önerilen)' : ''}
                </strong>
                <span className="kucuk" style={{ opacity: 0.8 }}>
                  {u.tip === 'saha' ? 'Saha' : 'Merkez'} · Basamak {u.basamak}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel ust-bosluk-2">
        <div className="ust-etiket">
          3. Beden Tablosu · Davranış Öz Değerlendirmesi ({rolYetkinlikleri.length}{' '}
          yetkinlik)
        </div>
        <p className="kucuk soluk ust-bosluk-1" style={{ margin: '6px 0 0' }}>
          Her yetkinlikte bugün sahada düzenli uyguladığın ifadeyi seç (0 Henüz değil · 1
          Tanır · 2 Uygular · 3 Başkasına aktarır).
        </p>

        {rolYetkinlikleri.map((rp) => {
          const yet = katalog.yetkinlikByKod.get(rp.yetkinlik_kodu);
          if (!yet) return null;
          const seciliSeviye = durum.mevcut[rp.yetkinlik_kodu];

          const secenekler: Array<{ seviye: number; etiket: string; metin: string }> = [
            { seviye: 0, etiket: 'Henüz değil', metin: 'Bu alanda henüz başlangıçtayım.' },
            { seviye: 1, etiket: '1 · Tanır', metin: yet.seviye_1 },
            { seviye: 2, etiket: '2 · Uygular', metin: yet.seviye_2 },
            { seviye: 3, etiket: '3 · Aktarır', metin: yet.seviye_3 },
          ];

          return (
            <div
              key={yet.kod}
              style={{
                marginTop: 18,
                paddingTop: 14,
                borderTop: '1px solid var(--renk-cizgi)',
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
                <strong>{yet.ad}</strong>
                <span className="etiket">
                  {rp.kritiklik === 'zorunlu' ? 'Zorunlu' : 'Önerilen'} · Rol hedefi Sv.
                  {rp.hedef_seviye}
                </span>
              </div>

              <div className="davranis-liste">
                {secenekler.map((s) => {
                  const secili = seciliSeviye === s.seviye;
                  return (
                    <button
                      key={s.seviye}
                      type="button"
                      className="davranis-secenek"
                      aria-pressed={secili}
                      onClick={() => onSeviyeSec(yet.kod, s.seviye)}
                    >
                      <span
                        className={`etiket ${secili ? 'etiket-koyu' : ''}`}
                        style={{ whiteSpace: 'nowrap' }}
                      >
                        {s.etiket}
                      </span>
                      <span className="kucuk">{s.metin}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      <div
        className="ust-bosluk-3"
        style={{ display: 'flex', justifyContent: 'flex-end' }}
      >
        <button type="button" className="dugme" onClick={onTamamla}>
          Vitrinimi Hazırla →
        </button>
      </div>
    </div>
  );
}
