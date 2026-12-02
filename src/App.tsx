import { useCallback, useEffect, useState } from 'react';
import { UstCubuk } from './components/UstCubuk.tsx';
import { indeksleKatalog } from './data/validate.ts';
import { git, rotaAyristir, type Rota } from './router.ts';
import { EgitimDetay } from './screens/EgitimDetay.tsx';
import { Gardirop } from './screens/Gardirop.tsx';
import { KapsulDetay } from './screens/KapsulDetay.tsx';
import { Kiyasla } from './screens/Kiyasla.tsx';
import { Koleksiyon } from './screens/Koleksiyon.tsx';
import { Sepet } from './screens/Sepet.tsx';
import { StilTesti } from './screens/StilTesti.tsx';
import { Vitrin } from './screens/Vitrin.tsx';
import {
  TALEP_ASAMALARI,
  durumKaydet,
  durumYukle,
  type KullaniciDurumu,
  type SinyalOlayi,
  type TalepKaydi,
} from './state.ts';
import { temaUygula } from './tema.ts';
import type { Katalog } from './types.ts';

type HamKatalogJson = Omit<
  Katalog,
  | 'yetkinlikByKod'
  | 'unvanByKod'
  | 'egitimById'
  | 'eslesmeByEgitim'
  | 'adimlarByKapsul'
  | 'oturumByEgitim'
>;

export default function App() {
  const [katalog, setKatalog] = useState<Katalog | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [rota, setRota] = useState<Rota>(() => rotaAyristir(window.location.hash));
  const [durum, setDurum] = useState<KullaniciDurumu>(() => durumYukle());

  useEffect(() => {
    temaUygula();
    fetch('./data/catalog.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Katalog yüklenemedi (${res.status})`);
        return res.json() as Promise<HamKatalogJson>;
      })
      .then((ham) => setKatalog(indeksleKatalog(ham)))
      .catch((err: unknown) => {
        setHata(err instanceof Error ? err.message : String(err));
      });
  }, []);

  useEffect(() => {
    const onHash = () => setRota(rotaAyristir(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const guncelle = useCallback(
    (fn: (onceki: KullaniciDurumu) => KullaniciDurumu) => {
      setDurum((onceki) => {
        const yeni = fn(onceki);
        durumKaydet(yeni);
        return yeni;
      });
    },
    []
  );

  const sinyalKaydet = useCallback(
    (olay: SinyalOlayi, deger: string) => {
      guncelle((d) => ({
        ...d,
        sinyaller: [
          {
            olay,
            zaman: new Date().toISOString(),
            unvan_kodu: d.unvanKodu,
            deger,
          },
          ...d.sinyaller.slice(0, 199),
        ],
      }));
    },
    [guncelle]
  );

  function unvanSec(unvanKodu: string) {
    const sonraki = katalog?.unvanByKod.get(unvanKodu)?.sonraki_unvan ?? '';
    guncelle((d) => ({ ...d, unvanKodu, hedefUnvan: sonraki }));
  }

  function hedefSec(hedefUnvan: string) {
    guncelle((d) => ({ ...d, hedefUnvan }));
  }

  function seviyeSec(yetkinlikKodu: string, seviye: number) {
    guncelle((d) => ({
      ...d,
      mevcut: { ...d.mevcut, [yetkinlikKodu]: seviye },
    }));
  }

  function testiTamamla() {
    guncelle((d) => ({ ...d, stilTestiTamam: true }));
    git('#/vitrin');
  }

  function sepetToggle(id: string) {
    guncelle((d) => ({
      ...d,
      sepet: d.sepet.includes(id)
        ? d.sepet.filter((x) => x !== id)
        : [...d.sepet, id],
    }));
  }

  function tumunuSepeteEkle(idler: string[]) {
    guncelle((d) => ({
      ...d,
      sepet: Array.from(new Set([...d.sepet, ...idler])),
    }));
    git('#/sepet');
  }

  function favoriToggle(id: string) {
    guncelle((d) => ({
      ...d,
      favoriler: d.favoriler.includes(id)
        ? d.favoriler.filter((x) => x !== id)
        : [...d.favoriler, id],
    }));
  }

  function kiyaslaToggle(id: string) {
    guncelle((d) => {
      if (d.kiyasla.includes(id)) {
        return { ...d, kiyasla: d.kiyasla.filter((x) => x !== id) };
      }
      if (d.kiyasla.length >= 3) return d;
      return { ...d, kiyasla: [...d.kiyasla, id] };
    });
  }

  function talepGonder(not: string) {
    guncelle((d) => {
      const zaman = new Date().toISOString();
      const demoJson = {
        tur: 'talep',
        zaman,
        egitim_idler: d.sepet,
        kapsul_id: null,
        unvan_kodu: d.unvanKodu,
        hedef_unvan: d.hedefUnvan,
        not,
        stil_testi: d.mevcut,
      };
      const kayit: TalepKaydi = {
        id: 'TLP-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
        egitim_idler: d.sepet,
        kapsul_id: null,
        unvan_kodu: d.unvanKodu,
        hedef_unvan: d.hedefUnvan,
        not,
        durum: TALEP_ASAMALARI[0],
        zaman,
        demoJson,
      };
      return {
        ...d,
        sepet: [],
        talepler: [kayit, ...d.talepler],
      };
    });
  }

  function asamaIlerlet(talepId: string) {
    guncelle((d) => {
      let yeniTamamlananlar = d.tamamlananlar;
      const talepler = d.talepler.map((t) => {
        if (t.id !== talepId) return t;
        const idx = TALEP_ASAMALARI.indexOf(t.durum);
        if (idx < 0 || idx >= TALEP_ASAMALARI.length - 1) return t;
        const sonraki = TALEP_ASAMALARI[idx + 1];
        if (sonraki === 'Tamamlandı') {
          yeniTamamlananlar = Array.from(
            new Set([...yeniTamamlananlar, ...t.egitim_idler])
          );
        }
        return { ...t, durum: sonraki };
      });
      return { ...d, talepler, tamamlananlar: yeniTamamlananlar };
    });
  }

  if (hata) {
    return (
      <main className="sayfa">
        <div className="serit serit-uyari">Hata: {hata}</div>
      </main>
    );
  }

  if (!katalog) {
    return (
      <main className="sayfa">
        <p className="soluk">Katalog yükleniyor…</p>
      </main>
    );
  }

  return (
    <>
      <UstCubuk ornek={katalog.ornek} rota={rota} durum={durum} />
      <main id="ana-icerik" className="sayfa">
        {rota.sayfa === 'giris' && (
          <StilTesti
            katalog={katalog}
            durum={durum}
            onUnvanSec={unvanSec}
            onHedefSec={hedefSec}
            onSeviyeSec={seviyeSec}
            onTamamla={testiTamamla}
          />
        )}

        {rota.sayfa === 'vitrin' && (
          <Vitrin
            katalog={katalog}
            durum={durum}
            hamHash={rota.hamHash}
            onSepetToggle={sepetToggle}
            onKiyaslaToggle={kiyaslaToggle}
            onSinyalKaydet={sinyalKaydet}
          />
        )}

        {rota.sayfa === 'kapsul' && (
          <KapsulDetay
            katalog={katalog}
            kapsulId={rota.id}
            durum={durum}
            onSepetToggle={sepetToggle}
            onKiyaslaToggle={kiyaslaToggle}
            onTumunuSepeteEkle={tumunuSepeteEkle}
          />
        )}

        {rota.sayfa === 'egitim' && (
          <EgitimDetay
            katalog={katalog}
            egitimId={rota.id}
            durum={durum}
            onSepetToggle={sepetToggle}
            onKiyaslaToggle={kiyaslaToggle}
            onFavoriToggle={favoriToggle}
          />
        )}

        {rota.sayfa === 'kiyasla' && (
          <Kiyasla
            katalog={katalog}
            durum={durum}
            hamHash={rota.hamHash}
            onSepetToggle={sepetToggle}
            onKiyaslaToggle={kiyaslaToggle}
          />
        )}

        {rota.sayfa === 'koleksiyon' && (
          <Koleksiyon
            katalog={katalog}
            durum={durum}
            onSepetToggle={sepetToggle}
            onKiyaslaToggle={kiyaslaToggle}
          />
        )}

        {rota.sayfa === 'sepet' && (
          <Sepet
            katalog={katalog}
            durum={durum}
            onSepettenCikar={sepetToggle}
            onTalepGonder={talepGonder}
            onAsamaIlerlet={asamaIlerlet}
          />
        )}

        {rota.sayfa === 'gardirop' && (
          <Gardirop
            katalog={katalog}
            durum={durum}
            onSepetToggle={sepetToggle}
            onKiyaslaToggle={kiyaslaToggle}
          />
        )}
      </main>
    </>
  );
}
