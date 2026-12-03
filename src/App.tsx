import { useEffect, useState } from 'react';
import { MARKA } from './config.ts';
import type { ExcelKatalogCiktisi } from './data/excelOku.ts';
import { AcikEgitimlerEkrani } from './portal/AcikEgitimlerEkrani.tsx';
import { AdminPaneli } from './portal/AdminPaneli.tsx';
import { KatalogEkrani } from './portal/KatalogEkrani.tsx';
import { VideoKatalogEkrani } from './portal/VideoKatalogEkrani.tsx';
import { YoneticiOnayEkrani } from './portal/YoneticiOnayEkrani.tsx';
import { YoneticiTalepEkrani } from './portal/YoneticiTalepEkrani.tsx';
import {
  portalKaydet,
  portalYukle,
  type AkademiSinifi,
  type EgitimTalebi,
  type PortalDurumu,
} from './portalState.ts';

type Rota =
  | { sayfa: 'katalog' }
  | { sayfa: 'video-katalog' }
  | { sayfa: 'acik-egitimler' }
  | { sayfa: 'yonetici' }
  | { sayfa: 'admin' }
  | { sayfa: 'onay'; talepId: string };

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function rotaOku(hash: string): Rota {
  const temiz = (hash || '').replace(/^#\/?/, '').split('?')[0];
  if (temiz === 'video-katalog') return { sayfa: 'video-katalog' };
  if (temiz === 'acik-egitimler') return { sayfa: 'acik-egitimler' };
  if (temiz === 'yonetici') return { sayfa: 'yonetici' };
  if (temiz === 'admin' || temiz === 'akademi' || temiz === 'excel') {
    return { sayfa: 'admin' };
  }
  if (temiz.startsWith('onay/')) {
    return { sayfa: 'onay', talepId: decodeURIComponent(temiz.slice(5)) };
  }
  return { sayfa: 'katalog' };
}

export default function App() {
  const [katalog, setKatalog] = useState<ExcelKatalogCiktisi | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [rota, setRota] = useState<Rota>(() => rotaOku(window.location.hash));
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
    const onHash = () => setRota(rotaOku(window.location.hash));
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

  function git(hedefHash: string) {
    window.location.hash = hedefHash;
    setRota(rotaOku(hedefHash));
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
    yeni: Omit<
      EgitimTalebi,
      'id' | 'tarih' | 'sinifId' | 'yoneticiAciklamasi' | 'kararTarihi'
    >
  ): EgitimTalebi {
    const kayit: EgitimTalebi = {
      ...yeni,
      id: 'TLP-' + Math.floor(1000 + Math.random() * 9000),
      tarih: new Date().toISOString(),
      sinifId: null,
      yoneticiAciklamasi: '',
      kararTarihi: null,
    };
    portalGuncelle((p) => ({
      ...p,
      talepler: [kayit, ...p.talepler],
    }));
    return kayit;
  }

  function topluTalepOlustur(
    liste: Array<
      Omit<
        EgitimTalebi,
        'id' | 'tarih' | 'sinifId' | 'yoneticiAciklamasi' | 'kararTarihi'
      >
    >
  ) {
    const simdi = new Date().toISOString();
    const yeniKayitlar: EgitimTalebi[] = liste.map((item, i) => ({
      ...item,
      id: 'TLP-' + Math.floor(1000 + Math.random() * 8000 + i),
      tarih: simdi,
      sinifId: null,
      yoneticiAciklamasi: 'Yönetici tarafından doğrudan talep edildi.',
      kararTarihi: simdi,
    }));
    portalGuncelle((p) => ({
      ...p,
      talepler: [...yeniKayitlar, ...p.talepler],
    }));
  }

  function yoneticiKarariKaydet(
    talepId: string,
    karar: 'onay' | 'red',
    aciklama: string
  ) {
    portalGuncelle((p) => ({
      ...p,
      talepler: p.talepler.map((t) =>
        t.id === talepId
          ? {
              ...t,
              durum: karar === 'onay' ? 'Yönetici Onaylı' : 'Yönetici Reddetti',
              yoneticiAciklamasi: aciklama,
              kararTarihi: new Date().toISOString(),
            }
          : t
      ),
    }));
  }

  function talepOnayla(talepId: string) {
    yoneticiKarariKaydet(talepId, 'onay', 'Akademi panelinden onaylandı.');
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
                git('#/');
              }}
            >
              <span className="arsha-logo-mark">AA</span>
              <span className="arsha-brand-title">{MARKA.ad}</span>
            </a>

            <nav className="arsha-nav" aria-label="Ana menü">
              <button
                type="button"
                className={`arsha-nav-btn ${rota.sayfa === 'katalog' ? 'active' : ''}`}
                onClick={() => git('#/')}
              >
                Eğitim Kataloğu
              </button>
              <button
                type="button"
                className={`arsha-nav-btn ${rota.sayfa === 'video-katalog' ? 'active' : ''}`}
                onClick={() => git('#/video-katalog')}
              >
                Video Katalog
              </button>
              <button
                type="button"
                className={`arsha-nav-btn ${rota.sayfa === 'acik-egitimler' ? 'active' : ''}`}
                onClick={() => git('#/acik-egitimler')}
              >
                Açık Eğitimler
              </button>
              <button
                type="button"
                className={`arsha-nav-btn ${rota.sayfa === 'yonetici' ? 'active' : ''}`}
                onClick={() => git('#/yonetici')}
              >
                Yönetici Talebi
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
              <button
                type="button"
                className={`arsha-nav-btn ${rota.sayfa === 'admin' ? 'active' : ''}`}
                style={{ opacity: 0.72, fontSize: 12 }}
                onClick={() => git('#/admin')}
                title="Yalnızca Akademi yöneticileri içindir"
              >
                Admin
              </button>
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

        {katalog && rota.sayfa === 'katalog' && (
          <KatalogEkrani
            katalog={katalog}
            onTalepOlustur={tekTalepOlustur}
            onOnayEkraninaGit={(id) => git(`#/onay/${id}`)}
          />
        )}

        {rota.sayfa === 'video-katalog' && (
          <VideoKatalogEkrani onTalepOlustur={tekTalepOlustur} />
        )}

        {rota.sayfa === 'acik-egitimler' && <AcikEgitimlerEkrani />}

        {katalog && rota.sayfa === 'yonetici' && (
          <YoneticiTalepEkrani
            katalog={katalog}
            onTopluTalepOlustur={topluTalepOlustur}
          />
        )}

        {rota.sayfa === 'onay' && (() => {
          const mevcut = portal.talepler.find((t) => t.id === rota.talepId);
          let gosterilecek = mevcut;
          if (!gosterilecek) {
            const qIndex = window.location.hash.indexOf('?');
            if (qIndex !== -1) {
              const sp = new URLSearchParams(window.location.hash.slice(qIndex + 1));
              const egitimAd = sp.get('egitim');
              const calisanAd = sp.get('calisan');
              if (egitimAd && calisanAd) {
                gosterilecek = {
                  id: rota.talepId,
                  egitimKod: sp.get('kod') || '',
                  egitimAd,
                  calisanAd,
                  calisanEposta: sp.get('ceposta') || '',
                  sicilNo: '',
                  departman: sp.get('dept') || 'Belirtilmedi',
                  talepEden: 'Çalışan',
                  yoneticiAd: '',
                  yoneticiEposta: sp.get('yeposta') || '',
                  not: sp.get('not') || '',
                  yoneticiAciklamasi: '',
                  kararTarihi: null,
                  durum: 'Yönetici Onayı Bekliyor',
                  sinifId: null,
                  tarih: new Date().toISOString(),
                };
              }
            }
          }
          return (
            <YoneticiOnayEkrani
              talep={gosterilecek}
              onKararKaydet={yoneticiKarariKaydet}
              onKatalogaDon={() => git('#/')}
            />
          );
        })()}

        {katalog && rota.sayfa === 'admin' && (
          <AdminPaneli
            katalog={katalog}
            portal={portal}
            onTalepOnayla={talepOnayla}
            onSinifOlustur={sinifOlustur}
            onYeniExcelYukle={setKatalog}
          />
        )}
      </main>
    </>
  );
}
