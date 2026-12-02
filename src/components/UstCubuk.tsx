import { MARKA } from '../config.ts';
import type { Rota } from '../router.ts';
import type { KullaniciDurumu } from '../state.ts';

interface Props {
  ornek: boolean;
  rota: Rota;
  durum: KullaniciDurumu;
}

export function UstCubuk({ ornek, rota, durum }: Props) {
  const kiyaslaHref =
    durum.kiyasla.length > 0
      ? `#/kiyasla?e=${durum.kiyasla.join(',')}`
      : '#/kiyasla';

  return (
    <header className="ust-cubuk">
      <a href="#ana-icerik" className="atla-link">
        İçeriğe atla
      </a>
      <div className="ust-ic">
        <div className="marka-grup">
          <a href="#/vitrin" className="marka-ad">
            {MARKA.ad}
          </a>
          {ornek && <span className="ornek-rozet">ÖRNEK VERİ</span>}
        </div>

        <nav className="nav-liste" aria-label="Ana gezinme">
          <a
            href="#/vitrin"
            className="nav-bag"
            aria-current={rota.sayfa === 'vitrin' ? 'page' : undefined}
          >
            Vitrin
          </a>
          <a
            href="#/koleksiyon"
            className="nav-bag"
            aria-current={rota.sayfa === 'koleksiyon' ? 'page' : undefined}
          >
            Koleksiyon
          </a>
          <a
            href={kiyaslaHref}
            className="nav-bag"
            aria-current={rota.sayfa === 'kiyasla' ? 'page' : undefined}
          >
            Kıyasla
            {durum.kiyasla.length > 0 && (
              <span className="sayac">{durum.kiyasla.length}</span>
            )}
          </a>
          <a
            href="#/sepet"
            className="nav-bag"
            aria-current={rota.sayfa === 'sepet' ? 'page' : undefined}
          >
            Sepet
            {durum.sepet.length > 0 && (
              <span className="sayac">{durum.sepet.length}</span>
            )}
          </a>
          <a
            href="#/gardirop"
            className="nav-bag"
            aria-current={rota.sayfa === 'gardirop' ? 'page' : undefined}
          >
            Gardırobum
          </a>
        </nav>
      </div>
      <div className="alt-serit yazdirma-gizli">
        <div className="alt-serit-ic">
          <span className="kucuk soluk">Demo ve Çıktı Görünümleri:</span>
          <div className="alt-serit-baglar">
            <a
              href="#/yonetici"
              aria-current={rota.sayfa === 'yonetici' ? 'page' : undefined}
            >
              Yönetici (Demo)
            </a>
            <a
              href="#/akademi"
              aria-current={rota.sayfa === 'akademi' ? 'page' : undefined}
            >
              Akademi Paneli (Demo)
            </a>
            <a
              href="#/basili"
              aria-current={rota.sayfa === 'basili' ? 'page' : undefined}
            >
              Basılı Lookbook (A4 + QR)
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
