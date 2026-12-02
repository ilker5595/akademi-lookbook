import { useEffect, useState } from 'react';
import { MARKA, SEZON_ADI } from './config.ts';
import { temaUygula } from './tema.ts';

interface KatalogOzet {
  ornek: boolean;
  yetkinlikler: unknown[];
  unvanlar: unknown[];
  egitimler: unknown[];
  kapsuller: unknown[];
}

export default function App() {
  const [katalog, setKatalog] = useState<KatalogOzet | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    temaUygula();
    fetch('./data/catalog.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Katalog yüklenemedi (${res.status})`);
        return res.json() as Promise<KatalogOzet>;
      })
      .then(setKatalog)
      .catch((err: unknown) => {
        setHata(err instanceof Error ? err.message : String(err));
      });
  }, []);

  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--renk-zemin, #ffffff)',
        color: 'var(--renk-metin, #161513)',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: '32px 20px',
      }}
    >
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--renk-vurgu, #7a441f)',
            }}
          >
            {SEZON_ADI}
          </span>
          {katalog?.ornek && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                backgroundColor: 'var(--renk-vurgu-zemin, #f6ede4)',
                color: 'var(--renk-vurgu, #7a441f)',
                border: '1px solid var(--renk-cizgi, #dfd8ce)',
              }}
            >
              ÖRNEK VERİ
            </span>
          )}
        </div>

        <h1 style={{ fontFamily: 'Georgia, serif', fontWeight: 500, marginTop: 8 }}>
          {MARKA.ad}
        </h1>

        {hata && <p style={{ color: '#8b2b1d' }}>Hata: {hata}</p>}

        {katalog && (
          <section
            style={{
              marginTop: 20,
              padding: 20,
              borderRadius: 12,
              border: '1px solid var(--renk-cizgi, #dfd8ce)',
            }}
          >
            <p style={{ margin: 0, color: 'var(--renk-ikincil-metin, #524d47)' }}>
              Katalog yüklendi: <strong>{katalog.yetkinlikler.length}</strong> yetkinlik,{' '}
              <strong>{katalog.unvanlar.length}</strong> unvan,{' '}
              <strong>{katalog.egitimler.length}</strong> eğitim,{' '}
              <strong>{katalog.kapsuller.length}</strong> kapsül.
            </p>
            <p style={{ margin: '12px 0 0', fontSize: 14 }}>
              Faz 1 (iskelet, veri modeli, doğrulama ve öneri motoru) tamamlandı.
              Faz 2&apos;de ekranlar gelecek.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
