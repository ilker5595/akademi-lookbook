import { useEffect, useState } from 'react';
import { MARKA } from './config.ts';
import type { ExcelKatalogCiktisi } from './data/excelOku.ts';
import { AkademiEkrani } from './portal/AkademiEkrani.tsx';
import { ExcelEntegrasyonEkrani } from './portal/ExcelEntegrasyonEkrani.tsx';
import { KatalogEkrani } from './portal/KatalogEkrani.tsx';
import { YoneticiTalepEkrani } from './portal/YoneticiTalepEkrani.tsx';
import {
  portalKaydet,
  portalYukle,
  type AkademiSinifi,
  type EgitimTalebi,
  type PortalDurumu,
} from './portalState.ts';

type Sekme = 'katalog' | 'yonetici' | 'akademi' | 'excel';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function sekmeAl(hash: string): Sekme {
  const temiz = (hash || '').replace(/^#\/?/, '').split('?')[0];
  if (temiz === 'yonetici') return 'yonetici';
  if (temiz === 'akademi') return 'akademi';
  if (temiz === 'excel') return 'excel';
  return 'katalog';
}

export default function App() {
  const [katalog, setKatalog] = useState<ExcelKatalogCiktisi | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [sekme, setSekme] = useState<Sekme>(() => sekmeAl(window.location.hash));
  const [portal, setPortal] = useState<PortalDurumu>(() => portalYukle());
  const [yuklemeOlayi, setYuklemeOlayi] =
    useState<BeforeInstallPromptEvent | null>(null);

  const gomuluMod = new URLSearchParams(window.location.search).get('gomulu') === '1';

  useEffect(() => {
    fetch('./data/excel-katalog.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Katalog yüklenemedi (${res.status})`);
        return res.json() as Promise<ExcelKatalogCiktisi>;
      })
      .then(setKatalog)
      .catch((err: unknown) => {
        setHata(err instanceof Error ? err.message : String(err));
      });
  }, []);

  useEffect(() => {
    const onHash = () => setSekme(sekmeAl(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const dinle = (ev: Event) => {
      ev.preventDefault();
      setYuklemeOlayi(ev as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', dinle);
    return () => window.removeEventListener('beforeinstallprompt', dinle);
  }, []);

  function gitSekme(yeni: Sekme) {
    setSekme(yeni);
    window.location.hash = yeni === 'katalog' ? '#/' : `#/${yeni}`;
    window.scrollTo({ top: 0 });
  }

  function portalGuncelle(fn: (onceki: PortalDurumu) => PortalDurumu) {
    setPortal((onceki) => {
      const yeni = fn(onceki);
      portalKaydet(yeni);
      return yeni;
    });
  }

  function tekTalepOlustur(
    yeni: Omit<EgitimTalebi, 'id' | 'tarih' | 'sinifId'>
  ): EgitimTalebi {
    const kayit: EgitimTalebi = {
      ...yeni,
      id: 'TLP-' + Math.floor(1000 + Math.random() * 9000),
      tarih: new Date().toISOString(),
      sinifId: null,
    };
    portalGuncelle((p) => ({
      ...p,
      talepler: [kayit, ...p.talepler],
    }));
    return kayit;
  }

  function topluTalepOlustur(
    liste: Array<Omit<EgitimTalebi, 'id' | 'tarih' | 'sinifId'>>
  ) {
    const simdi = new Date().toISOString();
    const yeniKayitlar: EgitimTalebi[] = liste.map((item, i) => ({
      ...item,
      id: 'TLP-' + Math.floor(1000 + Math.random() * 8000 + i),
      tarih: simdi,
      sinifId: null,
    }));
    portalGuncelle((p) => ({
      ...p,
      talepler: [...yeniKayitlar, ...p.talepler],
    }));
  }

  function talepOnayla(talepId: string) {
    portalGuncelle((p) => ({
      ...p,
      talepler: p.talepler.map((t) =>
        t.id === talepId ? { ...t, durum: 'Yönetici Onaylı' } : t
      ),
    }));
  }

  function sinifOlustur(sinif: Omit<AkademiSinifi, 'id' | 'olusturmaTarihi'>) {
    const yeniSinif: AkademiSinifi = {
      ...sinif,
      id: 'SNF-' + Math.floor(100 + Math.random() * 900),
      olusturmaTarihi: new Date().toISOString(),
    };
    const seciliSet = new Set(sinif.katilimciTalepIdleri);
    portalGuncelle((p) => ({
      siniflar: [yeniSinif, ...p.siniflar],
      talepler: p.talepler.map((t) =>
        seciliSet.has(t.id)
          ? { ...t, durum: 'Sınıfa Atandı', sinifId: yeniSinif.id }
          : t
      ),
    }));
  }

  async function uygulamayiYukle() {
    if (!yuklemeOlayi) return;
    await yuklemeOlayi.prompt();
    const sonuc = await yuklemeOlayi.userChoice;
    if (sonuc.outcome === 'accepted') setYuklemeOlayi(null);
  }

  const bekleyenSayisi = portal.talepler.filter(
    (t) => t.durum !== 'Sınıfa Atandı'
  ).length;

  return (
    <>
      {!gomuluMod && (
        <header className="arsha-header">
          <div className="arsha-header-inner">
            <a
              href="#/"
              className="arsha-brand"
              onClick={(e) => {
                e.preventDefault();
                gitSekme('katalog');
              }}
            >
              <span className="arsha-logo-mark">AA</span>
              <span className="arsha-brand-title">{MARKA.ad}</span>
            </a>

            <nav className="arsha-nav" aria-label="Ana menü">
              <button
                type="button"
                className={`arsha-nav-btn ${sekme === 'katalog' ? 'active' : ''}`}
                onClick={() => gitSekme('katalog')}
              >
                Eğitim Kataloğu
              </button>
              <button
                type="button"
                className={`arsha-nav-btn ${sekme === 'yonetici' ? 'active' : ''}`}
                onClick={() => gitSekme('yonetici')}
              >
                Yönetici Talebi
              </button>
              <button
                type="button"
                className={`arsha-nav-btn ${sekme === 'akademi' ? 'active' : ''}`}
                onClick={() => gitSekme('akademi')}
              >
                Akademi &amp; Sınıflar
                {bekleyenSayisi > 0 && (
                  <span className="arsha-pill-count">{bekleyenSayisi}</span>
                )}
              </button>
              <button
                type="button"
                className={`arsha-nav-btn ${sekme === 'excel' ? 'active' : ''}`}
                onClick={() => gitSekme('excel')}
              >
                Excel &amp; Entegrasyon
              </button>
              {yuklemeOlayi && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={uygulamayiYukle}
                >
                  Masaüstüne Yükle
                </button>
              )}
            </nav>
          </div>
        </header>
      )}

      <main>
        {hata && (
          <section className="arsha-section">
            <div className="arsha-container">
              <div className="arsha-panel" style={{ color: '#8b1e1e' }}>
                Hata: {hata}
              </div>
            </div>
          </section>
        )}

        {!katalog && !hata && (
          <section className="arsha-section">
            <div className="arsha-container muted">Katalog yükleniyor…</div>
          </section>
        )}

        {katalog && sekme === 'katalog' && (
          <KatalogEkrani
            katalog={katalog}
            onTalepOlustur={tekTalepOlustur}
          />
        )}

        {katalog && sekme === 'yonetici' && (
          <YoneticiTalepEkrani
            katalog={katalog}
            onTopluTalepOlustur={topluTalepOlustur}
          />
        )}

        {katalog && sekme === 'akademi' && (
          <AkademiEkrani
            portal={portal}
            onTalepOnayla={talepOnayla}
            onSinifOlustur={sinifOlustur}
          />
        )}

        {katalog && sekme === 'excel' && (
          <ExcelEntegrasyonEkrani
            katalog={katalog}
            onYeniExcelYukle={(yeni) => {
              setKatalog(yeni);
            }}
          />
        )}
      </main>
    </>
  );
}
