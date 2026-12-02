import {
  EgitimKarti,
  KAYNAK_ETIKETI,
  TUR_ETIKETI,
  sureBicimle,
} from '../components/EgitimKarti.tsx';
import {
  aciklariHesapla,
  egitimDegerlendir,
  nedenCumlesi,
} from '../engine/index.ts';
import type { KullaniciDurumu } from '../state.ts';
import type { Katalog } from '../types.ts';

interface Props {
  katalog: Katalog;
  egitimId: string;
  durum: KullaniciDurumu;
  onSepetToggle: (id: string) => void;
  onKiyaslaToggle: (id: string) => void;
  onFavoriToggle: (id: string) => void;
  onTanitimIzle: (id: string) => void;
}

export function EgitimDetay({
  katalog,
  egitimId,
  durum,
  onSepetToggle,
  onKiyaslaToggle,
  onFavoriToggle,
  onTanitimIzle,
}: Props) {
  const egitim = katalog.egitimById.get(egitimId);
  if (!egitim) {
    return (
      <div className="panel">
        Eğitim bulunamadı.{' '}
        <a href="#/vitrin" style={{ textDecoration: 'underline' }}>
          Vitrine dön
        </a>
      </div>
    );
  }

  const eslesmeler = katalog.eslesmeByEgitim.get(egitimId) ?? [];
  const birincil = eslesmeler.find((m) => m.agirlik === 'birincil') ?? eslesmeler[0];
  const aile =
    (birincil ? katalog.yetkinlikByKod.get(birincil.yetkinlik_kodu)?.aile : undefined) ??
    'Müşteri';

  const aciklar = aciklariHesapla(katalog, durum.unvanKodu, durum.mevcut);
  const deg = egitimDegerlendir(
    katalog,
    egitimId,
    aciklar,
    durum.mevcut,
    durum.tamamlananlar
  );
  const oturumlar = katalog.oturumByEgitim.get(egitimId) ?? [];

  // Bunu alanlar şunu da aldı: aynı kapsüllerde geçen diğer yayındaki eğitimler
  const ilgiliKapsuller = new Set(
    katalog.kapsul_adimlari
      .filter((a) => a.egitim_id === egitimId)
      .map((a) => a.kapsul_id)
  );
  const ortakIds = new Set<string>();
  for (const adim of katalog.kapsul_adimlari) {
    if (ilgiliKapsuller.has(adim.kapsul_id) && adim.egitim_id !== egitimId) {
      const diger = katalog.egitimById.get(adim.egitim_id);
      if (diger && diger.durum === 'yayinda') ortakIds.add(adim.egitim_id);
    }
  }
  const birlikteAlinanlar = Array.from(ortakIds)
    .slice(0, 3)
    .map((id) => katalog.egitimById.get(id)!);

  const sepette = durum.sepet.includes(egitimId);
  const favoride = durum.favoriler.includes(egitimId);
  const kiyaslamada = durum.kiyasla.includes(egitimId);
  const tamamlandi = durum.tamamlananlar.includes(egitimId);

  const onKosulEgitim = deg.kilit
    ? katalog.egitimById.get(deg.kilit.onKosul)
    : undefined;

  return (
    <div>
      <a href="#/vitrin" className="kucuk soluk">
        ← Vitrine dön
      </a>

      <div className="iki-sutun ust-bosluk-2">
        <div>
          <div
            className={`kart-kapak aile-${aile}`}
            style={{ borderRadius: 'var(--yaricap)', minHeight: 144 }}
          >
            <div className="kart-ust-satir">
              <span>
                {egitim.egitim_id} · {TUR_ETIKETI[egitim.tur]} ·{' '}
                {sureBicimle(egitim.sure_saat)}
              </span>
              <span>
                {KAYNAK_ETIKETI[egitim.kaynak]} · {egitim.saglayici}
              </span>
            </div>
            <h1 className="ana-baslik" style={{ margin: 0 }}>
              {egitim.ad}
            </h1>
          </div>

          {deg.kilit && (
            <div className="serit serit-uyari ust-bosluk-2" style={{ marginBottom: 0 }}>
              <strong>Ön koşul uyarısı:</strong> {deg.kilit.mesaj}.{' '}
              {onKosulEgitim && (
                <a
                  href={`#/egitim/${onKosulEgitim.egitim_id}`}
                  style={{ textDecoration: 'underline', fontWeight: 600 }}
                >
                  Ön koşul eğitimini incele →
                </a>
              )}
            </div>
          )}

          <div className="neden-kutu ust-bosluk-2">
            <strong>Neden sana?</strong> {nedenCumlesi(deg.enBuyukKatki)}
          </div>

          <section className="panel ust-bosluk-2">
            <div className="ust-etiket">Künye ve Kazanımlar</div>
            <p className="ust-bosluk-1">{egitim.ozet}</p>
            <ul className="kucuk" style={{ paddingLeft: 18, margin: '8px 0 0' }}>
              {egitim.kazanimlar.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
            <p className="kucuk soluk ust-bosluk-2" style={{ marginBottom: 0 }}>
              Format: {egitim.format} · Hedef kitle: {egitim.hedef_kitle} · Sezon:{' '}
              {egitim.sezon} · Enocta ID: {egitim.enocta_id}
            </p>
          </section>

          <section className="panel ust-bosluk-2">
            <div className="ust-etiket">
              Beden Tablosu · 1 Tanır · 2 Uygular · 3 Başkasına Aktarır
            </div>
            <div className="ust-bosluk-2" style={{ display: 'grid', gap: 10 }}>
              {eslesmeler.map((m) => {
                const yet = katalog.yetkinlikByKod.get(m.yetkinlik_kodu);
                const mevcut = durum.mevcut[m.yetkinlik_kodu] ?? 0;
                return (
                  <div
                    key={`${m.egitim_id}-${m.yetkinlik_kodu}`}
                    style={{
                      padding: 12,
                      borderRadius: 'var(--yaricap-kucuk)',
                      background: 'var(--renk-yuzey)',
                      border: '1px solid var(--renk-cizgi)',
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
                      <strong>
                        {yet?.ad ?? m.yetkinlik_kodu}{' '}
                        <span className="kucuk soluk">({m.agirlik})</span>
                      </strong>
                      <span className="etiket etiket-koyu">
                        Bugün: Sv.{mevcut} → Eğitim: Sv.{m.kazandirdigi_seviye}
                      </span>
                    </div>
                    <div className="etiket-grup ust-bosluk-1">
                      {[1, 2, 3].map((sv) => {
                        const cls =
                          sv === m.kazandirdigi_seviye
                            ? 'etiket-koyu'
                            : sv === mevcut
                              ? 'etiket-ok'
                              : '';
                        return (
                          <span key={sv} className={`etiket ${cls}`}>
                            Sv.{sv}
                            {sv === mevcut ? ' (Sen)' : ''}
                            {sv === m.kazandirdigi_seviye ? ' (Hedef)' : ''}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <aside style={{ display: 'grid', gap: 16 }}>
          <section className="panel">
            <div className="ust-etiket">Prova Kabini</div>
            <p className="kucuk soluk ust-bosluk-1">
              Kayıt olmadan önce 1–2 dakikalık tanıtımı incele.
            </p>
            {egitim.tanitim_linki ? (
              <div
                style={{
                  padding: 16,
                  borderRadius: 'var(--yaricap-kucuk)',
                  background: '#161513',
                  color: '#f5f2eb',
                }}
              >
                <div className="kucuk" style={{ opacity: 0.8 }}>
                  Tanıtım videosu hazır
                </div>
                <p style={{ margin: '6px 0 12px', fontSize: 14 }}>{egitim.ad}</p>
                <a
                  href={egitim.tanitim_linki}
                  target="_blank"
                  rel="noreferrer"
                  className="dugme dugme-vurgu dugme-kucuk"
                  onClick={() => onTanitimIzle(egitimId)}
                >
                  Tanıtımı yeni sekmede aç ↗
                </a>
              </div>
            ) : (
              <div
                style={{
                  padding: 20,
                  border: '1px dashed var(--renk-cizgi)',
                  borderRadius: 'var(--yaricap-kucuk)',
                  background: 'var(--renk-yuzey)',
                  textAlign: 'center',
                }}
              >
                <strong>Tanıtım videosu yakında</strong>
                <p className="kucuk soluk" style={{ margin: '4px 0 0' }}>
                  Akademi bu eğitim için 1–2 dakikalık prova videosunu hazırlıyor.
                </p>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="ust-etiket">Gerçek Kontenjan ve İşlemler</div>
            {oturumlar.length > 0 ? (
              <div className="ust-bosluk-1" style={{ display: 'grid', gap: 8 }}>
                {oturumlar.map((o) => (
                  <div
                    key={o.oturum_id}
                    className="kucuk"
                    style={{
                      padding: 10,
                      borderRadius: 'var(--yaricap-kucuk)',
                      background: 'var(--renk-yuzey)',
                    }}
                  >
                    <strong>{o.tarih}</strong> · {o.lokasyon}
                    <div>
                      {o.kalan === 0 ? (
                        <span className="etiket etiket-uyari">Kontenjan dolu</span>
                      ) : (
                        <strong>
                          {o.kontenjan} kişilik sınıfta {o.kalan} yer kaldı
                        </strong>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="kucuk soluk ust-bosluk-1">
                Kendi hızında Enocta üzerinden alınabilir.
              </p>
            )}

            <div className="ust-bosluk-2" style={{ display: 'grid', gap: 8 }}>
              {tamamlandi ? (
                <span className="etiket etiket-ok">Bu eğitimi tamamladın</span>
              ) : (
                <button
                  type="button"
                  className={`dugme ${sepette ? 'dugme-ikincil' : ''}`}
                  onClick={() => onSepetToggle(egitimId)}
                >
                  {sepette ? 'Sepetten çıkar' : 'Sepete ekle'}
                </button>
              )}
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className={`dugme dugme-ikincil`}
                  style={{ flex: 1 }}
                  onClick={() => onFavoriToggle(egitimId)}
                >
                  {favoride ? 'Favoride ★' : 'Favoriye ekle'}
                </button>
                <button
                  type="button"
                  className={`dugme ${kiyaslamada ? 'dugme-vurgu' : 'dugme-ikincil'}`}
                  style={{ flex: 1 }}
                  onClick={() => onKiyaslaToggle(egitimId)}
                >
                  {kiyaslamada ? 'Kıyaslamada' : 'Kıyasla'}
                </button>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {birlikteAlinanlar.length > 0 && (
        <section>
          <div className="bolum-baslik">
            <div>
              <div className="ust-etiket">Aynı Kapsüllerden</div>
              <h2 className="alt-baslik">Bunu alanlar şunu da aldı</h2>
            </div>
          </div>
          <div className="izgara-3">
            {birlikteAlinanlar.map((diger) => {
              const digerDeg = egitimDegerlendir(
                katalog,
                diger.egitim_id,
                aciklar,
                durum.mevcut,
                durum.tamamlananlar
              );
              return (
                <EgitimKarti
                  key={diger.egitim_id}
                  katalog={katalog}
                  egitim={diger}
                  durum={durum}
                  neden={nedenCumlesi(digerDeg.enBuyukKatki)}
                  kilitMesaji={digerDeg.kilit?.mesaj}
                  onSepetToggle={onSepetToggle}
                  onKiyaslaToggle={onKiyaslaToggle}
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
