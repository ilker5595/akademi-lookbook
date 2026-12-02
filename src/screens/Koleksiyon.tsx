import { useState } from 'react';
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

export function Koleksiyon({
  katalog,
  durum,
  onSepetToggle,
  onKiyaslaToggle,
}: Props) {
  const [aile, setAile] = useState('');
  const [yetkinlik, setYetkinlik] = useState('');
  const [seviye, setSeviye] = useState('');
  const [sure, setSure] = useState('');
  const [tur, setTur] = useState('');
  const [kaynak, setKaynak] = useState('');
  const [sezon, setSezon] = useState('');

  const yayindakiler = katalog.egitimler.filter((e) => e.durum === 'yayinda');
  const sezonlar = Array.from(new Set(yayindakiler.map((e) => e.sezon)));
  const aciklar = aciklariHesapla(katalog, durum.unvanKodu, durum.mevcut);

  const filtrelenen = yayindakiler.filter((e) => {
    const eslesmeler = katalog.eslesmeByEgitim.get(e.egitim_id) ?? [];
    if (aile) {
      const aileUygun = eslesmeler.some(
        (m) => katalog.yetkinlikByKod.get(m.yetkinlik_kodu)?.aile === aile
      );
      if (!aileUygun) return false;
    }
    if (yetkinlik && !eslesmeler.some((m) => m.yetkinlik_kodu === yetkinlik)) {
      return false;
    }
    if (seviye && !eslesmeler.some((m) => m.kazandirdigi_seviye === Number(seviye))) {
      return false;
    }
    if (sure === 'kisa' && e.sure_saat > 1) return false;
    if (sure === 'orta' && (e.sure_saat <= 1 || e.sure_saat > 2)) return false;
    if (sure === 'uzun' && e.sure_saat <= 2) return false;
    if (tur && e.tur !== tur) return false;
    if (kaynak && e.kaynak !== kaynak) return false;
    if (sezon && e.sezon !== sezon) return false;
    return true;
  });

  function sifirla() {
    setAile('');
    setYetkinlik('');
    setSeviye('');
    setSure('');
    setTur('');
    setKaynak('');
    setSezon('');
  }

  return (
    <div>
      <div className="ust-etiket">Filtrelenebilir Katalog</div>
      <h1 className="ana-baslik">Tüm Koleksiyon ({filtrelenen.length})</h1>
      <p className="aciklama">
        Aile, yetkinlik, seviye, süre, tür, kaynak veya sezona göre tüm yayındaki
        eğitimleri süzebilirsin.
      </p>

      <div className="filtre-cubugu">
        <label className="filtre-alan">
          Aile
          <select value={aile} onChange={(e) => setAile(e.target.value)}>
            <option value="">Tümü</option>
            <option value="Müşteri">Müşteri</option>
            <option value="Ürün">Ürün</option>
            <option value="Operasyon">Operasyon</option>
            <option value="Liderlik">Liderlik</option>
          </select>
        </label>

        <label className="filtre-alan">
          Yetkinlik
          <select value={yetkinlik} onChange={(e) => setYetkinlik(e.target.value)}>
            <option value="">Tümü</option>
            {katalog.yetkinlikler.map((y) => (
              <option key={y.kod} value={y.kod}>
                {y.ad}
              </option>
            ))}
          </select>
        </label>

        <label className="filtre-alan">
          Seviye
          <select value={seviye} onChange={(e) => setSeviye(e.target.value)}>
            <option value="">Tümü</option>
            <option value="1">Seviye 1 · Tanır</option>
            <option value="2">Seviye 2 · Uygular</option>
            <option value="3">Seviye 3 · Aktarır</option>
          </select>
        </label>

        <label className="filtre-alan">
          Süre
          <select value={sure} onChange={(e) => setSure(e.target.value)}>
            <option value="">Tümü</option>
            <option value="kisa">1 saat ve altı</option>
            <option value="orta">1 – 2 saat</option>
            <option value="uzun">2 saat üzeri</option>
          </select>
        </label>

        <label className="filtre-alan">
          Tür
          <select value={tur} onChange={(e) => setTur(e.target.value)}>
            <option value="">Tümü</option>
            <option value="mikro">Mikro öğrenme</option>
            <option value="online">Online</option>
            <option value="sinif">Sınıf içi</option>
            <option value="is_basinda">İş başında</option>
          </select>
        </label>

        <label className="filtre-alan">
          Kaynak
          <select value={kaynak} onChange={(e) => setKaynak(e.target.value)}>
            <option value="">Tümü</option>
            <option value="ic">İç kaynak</option>
            <option value="dis">Dış kaynak</option>
          </select>
        </label>

        <label className="filtre-alan">
          Sezon
          <select value={sezon} onChange={(e) => setSezon(e.target.value)}>
            <option value="">Tümü</option>
            {sezonlar.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      {(aile || yetkinlik || seviye || sure || tur || kaynak || sezon) && (
        <div style={{ marginBottom: 16 }}>
          <button
            type="button"
            className="dugme dugme-ikincil dugme-kucuk"
            onClick={sifirla}
          >
            Filtreleri temizle
          </button>
        </div>
      )}

      {filtrelenen.length === 0 ? (
        <div className="panel soluk">Seçili filtrelere uyan eğitim bulunamadı.</div>
      ) : (
        <div className="izgara-3">
          {filtrelenen.map((egitim) => {
            const deg = egitimDegerlendir(
              katalog,
              egitim.egitim_id,
              aciklar,
              durum.mevcut,
              durum.tamamlananlar
            );
            return (
              <EgitimKarti
                key={egitim.egitim_id}
                katalog={katalog}
                egitim={egitim}
                durum={durum}
                neden={deg.enBuyukKatki ? nedenCumlesi(deg.enBuyukKatki) : undefined}
                kilitMesaji={deg.kilit?.mesaj}
                onSepetToggle={onSepetToggle}
                onKiyaslaToggle={onKiyaslaToggle}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
