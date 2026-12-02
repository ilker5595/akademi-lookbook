import { useState, type FormEvent } from 'react';
import { ADMIN_PIN } from '../config.ts';
import type { ExcelKatalogCiktisi } from '../data/excelOku.ts';
import type { AkademiSinifi, PortalDurumu } from '../portalState.ts';
import { AkademiEkrani } from './AkademiEkrani.tsx';
import { ExcelEntegrasyonEkrani } from './ExcelEntegrasyonEkrani.tsx';

interface Props {
  katalog: ExcelKatalogCiktisi;
  portal: PortalDurumu;
  onTalepOnayla: (talepId: string) => void;
  onSinifOlustur: (
    sinif: Omit<AkademiSinifi, 'id' | 'olusturmaTarihi'>
  ) => void;
  onYeniExcelYukle: (yeni: ExcelKatalogCiktisi) => void;
}

const ADMIN_OTURUM_KEY = 'aydinli_akademi_admin_ok';

export function AdminPaneli({
  katalog,
  portal,
  onTalepOnayla,
  onSinifOlustur,
  onYeniExcelYukle,
}: Props) {
  const [yetkili, setYetkili] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_OTURUM_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [pin, setPin] = useState('');
  const [pinHata, setPinHata] = useState(false);
  const [altSekme, setAltSekme] = useState<'siniflar' | 'excel'>('siniflar');

  function girisYap(ev: FormEvent) {
    ev.preventDefault();
    if (pin.trim() === ADMIN_PIN) {
      setYetkili(true);
      setPinHata(false);
      try {
        window.sessionStorage.setItem(ADMIN_OTURUM_KEY, '1');
      } catch {
        // ignore
      }
    } else {
      setPinHata(true);
    }
  }

  function cikisYap() {
    setYetkili(false);
    setPin('');
    try {
      window.sessionStorage.removeItem(ADMIN_OTURUM_KEY);
    } catch {
      // ignore
    }
  }

  if (!yetkili) {
    return (
      <section className="arsha-section light">
        <div className="arsha-container" style={{ maxWidth: 440 }}>
          <form className="arsha-panel" onSubmit={girisYap}>
            <span className="badge badge-navy">Sadece Akademi Yönetimi</span>
            <h2 style={{ margin: '10px 0 6px', color: 'var(--arsha-navy)' }}>
              Akademi Admin Girişi
            </h2>
            <p className="small muted" style={{ margin: 0 }}>
              Sınıf oluşturma, gelen talepler ve Excel katalog yönetimi yalnızca
              Akademi ekibine açıktır.
            </p>

            <label className="field mt-2">
              Admin Şifresi (PIN)
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setPinHata(false);
                }}
                placeholder="Varsayılan demo PIN: 2027"
              />
            </label>

            {pinHata && (
              <div className="small mt-1" style={{ color: '#b52b27' }}>
                Hatalı şifre. (Demo PIN: 2027 — src/config.ts üzerinden
                değiştirilebilir.)
              </div>
            )}

            <div className="mt-2">
              <button type="submit" className="btn btn-navy" style={{ width: '100%' }}>
                Admin Paneline Gir
              </button>
            </div>
          </form>
        </div>
      </section>
    );
  }

  return (
    <div>
      <div
        style={{
          background: '#edf2f7',
          borderBottom: '1px solid var(--arsha-border)',
          padding: '10px 20px',
        }}
      >
        <div
          className="arsha-container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`filter-pill ${altSekme === 'siniflar' ? 'active' : ''}`}
              onClick={() => setAltSekme('siniflar')}
            >
              Akademi Kayıtları &amp; Sınıflar ({portal.talepler.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${altSekme === 'excel' ? 'active' : ''}`}
              onClick={() => setAltSekme('excel')}
            >
              Excel Katalog &amp; Entegrasyon
            </button>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={cikisYap}
          >
            Admin Çıkışı
          </button>
        </div>
      </div>

      {altSekme === 'siniflar' ? (
        <AkademiEkrani
          portal={portal}
          onTalepOnayla={onTalepOnayla}
          onSinifOlustur={onSinifOlustur}
        />
      ) : (
        <ExcelEntegrasyonEkrani
          katalog={katalog}
          onYeniExcelYukle={onYeniExcelYukle}
        />
      )}
    </div>
  );
}
