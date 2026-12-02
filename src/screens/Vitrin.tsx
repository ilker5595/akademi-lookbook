import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ARAMA_ESIGI, SEZON_ADI } from '../config.ts';
import { EgitimKarti, sureBicimle } from '../components/EgitimKarti.tsx';
import {
  aciklariHesapla,
  derinLinkAyristir,
  egitimDegerlendir,
  kelimeAra,
  nedenCumlesi,
  vektorleSirala,
  vitrinKapsulleri,
  type AramaSonucu,
} from '../engine/index.ts';
import { anlamsalIstemci, type AramaMotorDurumu } from '../engine/aramaIstemci.ts';
import type { KullaniciDurumu, SinyalOlayi } from '../state.ts';
import type { Kapsul, Katalog } from '../types.ts';

const KAPSUL_TIP_ETIKET: Record<Kapsul['tip'], string> = {
  hizli_kazanim: 'Hızlı Kazanım',
  derin_uzmanlik: 'Derin Uzmanlık',
  kariyer_sicramasi: 'Kariyer Sıçraması',
};

interface Props {
  katalog: Katalog;
  durum: KullaniciDurumu;
  hamHash: string;
  onSepetToggle: (id: string) => void;
  onKiyaslaToggle: (id: string) => void;
  onSinyalKaydet: (olay: SinyalOlayi, deger: string) => void;
}

export function Vitrin({
  katalog,
  durum,
  hamHash,
  onSepetToggle,
  onKiyaslaToggle,
  onSinyalKaydet,
}: Props) {
  const [sorguGirdisi, setSorguGirdisi] = useState('');
  const [aktifSorgu, setAktifSorgu] = useState('');
  const [motorDurumu, setMotorDurumu] = useState<AramaMotorDurumu>(() =>
    anlamsalIstemci.durumAl()
  );
  const [anlamsalSonuc, setAnlamsalSonuc] = useState<{
    sorgu: string;
    bulundu: boolean;
    sonuclar: AramaSonucu[];
  } | null>(null);
  const sonBulunamadiRef = useRef('');

  useEffect(() => {
    anlamsalIstemci.baslat();
    return anlamsalIstemci.aboneOl(setMotorDurumu);
  }, []);

  // Model hazır olunca veya sorgu değişince sessizce anlamsal sıralamaya geç
  useEffect(() => {
    if (!aktifSorgu) {
      setAnlamsalSonuc(null);
      return;
    }
    if (motorDurumu !== 'hazir') return;
    const gommeler = anlamsalIstemci.gommelerAl();
    if (!gommeler) return;

    let iptal = false;
    anlamsalIstemci.sorguVektoruAl(aktifSorgu).then((vektor) => {
      if (iptal || !vektor) return;
      const res = vektorleSirala(katalog, gommeler, vektor, ARAMA_ESIGI);
      setAnlamsalSonuc({
        sorgu: aktifSorgu,
        bulundu: res.bulundu,
        sonuclar: res.sonuclar,
      });
      if (!res.bulundu && sonBulunamadiRef.current !== `sem:${aktifSorgu}`) {
        sonBulunamadiRef.current = `sem:${aktifSorgu}`;
        onSinyalKaydet('bulunamadi', aktifSorgu);
      }
    });
    return () => {
      iptal = true;
    };
  }, [aktifSorgu, motorDurumu, katalog, onSinyalKaydet]);

  const unvan = katalog.unvanByKod.get(durum.unvanKodu);
  const hedefUnvan = durum.hedefUnvan
    ? katalog.unvanByKod.get(durum.hedefUnvan)
    : undefined;

  const derinKodlar = derinLinkAyristir(hamHash, katalog);
  const aciklar = aciklariHesapla(katalog, durum.unvanKodu, durum.mevcut);

  const kapsuller = vitrinKapsulleri(katalog, {
    unvanKodu: durum.unvanKodu,
    hedefUnvan: durum.hedefUnvan,
    mevcut: durum.mevcut,
    tamamlananlar: durum.tamamlananlar,
  });

  const anlamsalAktif = anlamsalSonuc && anlamsalSonuc.sorgu === aktifSorgu;
  const kelimeSonuclari = aktifSorgu ? kelimeAra(katalog, aktifSorgu) : [];
  const gosterilenSonuclar = anlamsalAktif
    ? anlamsalSonuc.sonuclar
    : kelimeSonuclari;
  const aramaBulundu = anlamsalAktif
    ? anlamsalSonuc.bulundu
    : kelimeSonuclari.length > 0;

  const yeniGelenler = katalog.egitimler
    .filter((e) => e.durum === 'yayinda' && e.sezon === SEZON_ADI)
    .slice(0, 3);

  function aramaGonder(ev: FormEvent) {
    ev.preventDefault();
    const temiz = sorguGirdisi.trim();
    setAktifSorgu(temiz);
    if (!temiz) return;
    onSinyalKaydet('arama', temiz);
    if (motorDurumu !== 'hazir') {
      const hizli = kelimeAra(katalog, temiz);
      if (hizli.length === 0 && sonBulunamadiRef.current !== `kw:${temiz}`) {
        sonBulunamadiRef.current = `kw:${temiz}`;
        onSinyalKaydet('bulunamadi', temiz);
      }
    }
  }

  return (
    <div>
      {derinKodlar.length > 0 && (
        <section className="serit" aria-label="Senin için seçilen eğitimler">
          <div className="ust-etiket">Kişisel Derin Link</div>
          <h2 className="alt-baslik">Senin için seçildi</h2>
          <p className="kucuk soluk ust-bosluk-1" style={{ margin: '4px 0 14px' }}>
            Bu seçki yalnızca eğitim kodlarıyla açıldı; kişisel kimlik verisi içermez.
          </p>
          <div className="izgara-3">
            {derinKodlar.map((kod) => {
              const egitim = katalog.egitimById.get(kod);
              if (!egitim) return null;
              const deg = egitimDegerlendir(
                katalog,
                kod,
                aciklar,
                durum.mevcut,
                durum.tamamlananlar
              );
              return (
                <EgitimKarti
                  key={kod}
                  katalog={katalog}
                  egitim={egitim}
                  durum={durum}
                  neden={nedenCumlesi(deg.enBuyukKatki)}
                  kilitMesaji={deg.kilit?.mesaj}
                  onSepetToggle={onSepetToggle}
                  onKiyaslaToggle={onKiyaslaToggle}
                />
              );
            })}
          </div>
        </section>
      )}

      <section>
        <div className="ust-etiket">
          {SEZON_ADI} · {unvan?.ad ?? durum.unvanKodu}
          {hedefUnvan ? ` → ${hedefUnvan.ad}` : ''}
        </div>
        <h1 className="ana-baslik">Hoş geldin, vitrinin hazır</h1>
        <p className="aciklama">
          Rolüne ve beden tablona göre seçilen üç kapsül. Hangisini seçeceğine karar
          vermekte zorlanıyorsan doğru yerdesin.{' '}
          <a href="#/" style={{ textDecoration: 'underline', fontWeight: 600 }}>
            Stil testini güncelle
          </a>
        </p>

        <form className="arama-form" onSubmit={aramaGonder} role="search">
          <input
            type="search"
            value={sorguGirdisi}
            onChange={(e) => setSorguGirdisi(e.target.value)}
            placeholder="Ne geliştirmek istiyorsun? (örn: sinirli müşteriyle nasıl konuşurum)"
            aria-label="Eğitim ara"
          />
          <button type="submit" className="dugme dugme-kucuk">
            Ara
          </button>
        </form>
        <p className="kucuk soluk" style={{ margin: '6px 0 0 12px' }}>
          {motorDurumu === 'hazir'
            ? 'Anlamsal arama hazır (sorgu tarayıcından dışarı çıkmaz).'
            : motorDurumu === 'yukleniyor'
              ? 'Anlamsal arama arka planda hazırlanıyor; şimdilik kelime araması aktif.'
              : 'Türkçe kelime araması aktif.'}
        </p>
      </section>

      {aktifSorgu && (
        <section
          className={`serit ust-bosluk-2 ${!aramaBulundu ? 'serit-uyari' : ''}`}
          aria-live="polite"
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div className="ust-etiket">
                {anlamsalAktif ? 'Anlamsal Arama' : 'Kelime Araması'} · &ldquo;
                {aktifSorgu}&rdquo;
              </div>
              <h2 className="alt-baslik">
                {aramaBulundu
                  ? `${gosterilenSonuclar.length} eğitim bulundu`
                  : 'Aradığını bulamadık'}
              </h2>
            </div>
            <button
              type="button"
              className="dugme dugme-ikincil dugme-kucuk"
              onClick={() => {
                setAktifSorgu('');
                setSorguGirdisi('');
                setAnlamsalSonuc(null);
              }}
            >
              Temizle
            </button>
          </div>

          {!aramaBulundu ? (
            <p className="kucuk ust-bosluk-1" style={{ margin: '8px 0 0' }}>
              Katalogda bu aramaya karşılık gelen bir eğitim yok; bu arayış anonim
              ihtiyaç sinyali olarak kaydedildi.{' '}
              <a href="#/koleksiyon" style={{ textDecoration: 'underline' }}>
                Tüm koleksiyona
              </a>{' '}
              göz atabilirsin.
            </p>
          ) : (
            <div className="izgara-3 ust-bosluk-2">
              {gosterilenSonuclar.slice(0, 6).map(({ egitim }) => {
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
                    neden={nedenCumlesi(deg.enBuyukKatki)}
                    kilitMesaji={deg.kilit?.mesaj}
                    onSepetToggle={onSepetToggle}
                    onKiyaslaToggle={onKiyaslaToggle}
                  />
                );
              })}
            </div>
          )}
        </section>
      )}

      <section>
        <div className="bolum-baslik">
          <div>
            <div className="ust-etiket">Kişiye Özel Kapsül Koleksiyonu</div>
            <h2 className="alt-baslik">Sana En Uygun Üç Kapsül</h2>
          </div>
          <a href="#/koleksiyon" className="dugme dugme-ikincil dugme-kucuk">
            Tüm koleksiyon →
          </a>
        </div>

        {kapsuller.length === 0 ? (
          <div className="panel soluk">
            Mevcut rolün için açık yetkinlik görünmüyor.{' '}
            <a href="#/" style={{ textDecoration: 'underline' }}>
              Hedef rol seçerek
            </a>{' '}
            kariyer kapsüllerini açabilir veya{' '}
            <a href="#/koleksiyon" style={{ textDecoration: 'underline' }}>
              tüm koleksiyona
            </a>{' '}
            göz atabilirsin.
          </div>
        ) : (
          <div className="izgara-3">
            {kapsuller.map((sonuc) => {
              const vurgulu = sonuc.kapsul.tip === 'kariyer_sicramasi';
              return (
                <article
                  key={sonuc.kapsul.kapsul_id}
                  className={`kart ${vurgulu ? 'kart-vurgulu' : ''}`}
                >
                  <a
                    href={`#/kapsul/${sonuc.kapsul.kapsul_id}`}
                    className={`kart-kapak kapsul-kapak-${sonuc.kapsul.tip}`}
                  >
                    <div className="kart-ust-satir">
                      <span>{KAPSUL_TIP_ETIKET[sonuc.kapsul.tip]}</span>
                      <span>
                        {sonuc.adimlar.length} eğitim · {sureBicimle(sonuc.toplamSure)}
                      </span>
                    </div>
                    <h3 className="kart-baslik">{sonuc.kapsul.ad}</h3>
                  </a>

                  <div className="kart-govde">
                    <p className="kucuk soluk" style={{ margin: 0 }}>
                      {sonuc.kapsul.aciklama}
                    </p>
                    <div className="neden-kutu">{sonuc.neden}</div>
                    <div className="kart-aksiyon">
                      <a
                        href={`#/kapsul/${sonuc.kapsul.kapsul_id}`}
                        className={`dugme dugme-kucuk ${vurgulu ? 'dugme-vurgu' : ''}`}
                      >
                        Kapsülü incele →
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="bolum-baslik">
          <div>
            <div className="ust-etiket">{SEZON_ADI}</div>
            <h2 className="alt-baslik">Yeni Gelenler</h2>
          </div>
          <a href="#/koleksiyon" className="kucuk" style={{ textDecoration: 'underline' }}>
            Tüm koleksiyonu gör ({katalog.egitimler.filter((e) => e.durum === 'yayinda').length}{' '}
            eğitim)
          </a>
        </div>

        <div className="izgara-3">
          {yeniGelenler.map((egitim) => {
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
                neden={nedenCumlesi(deg.enBuyukKatki)}
                kilitMesaji={deg.kilit?.mesaj}
                onSepetToggle={onSepetToggle}
                onKiyaslaToggle={onKiyaslaToggle}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
