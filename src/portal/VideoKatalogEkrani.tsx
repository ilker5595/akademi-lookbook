import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { KURUMSAL_TALEP_FORM_URL } from '../config.ts';
import { enoctaEgitimLinki } from '../integrations/enocta.ts';
import {
  yoneticiOnayMailiTetikle,
  type EgitimTalebi,
} from '../portalState.ts';

interface VideoSenaryo {
  kod: string;
  tur: string;
  ad: string;
  kategori: string;
  hedef: string;
  sure: string;
  sureDetay?: string;
  yetkinlik: string;
  icerikMaddeleri?: string[];
  gereklilikler?: string;
  kazanimlar?: string;
  egitimSonrasiBeslenme?: string;
  onerilenKaynaklar?: string;
  kelimeSayisi: number;
  tahminiSureSn: number;
  metin: string;
}

interface Props {
  onTalepOlustur: (
    yeni: Omit<
      EgitimTalebi,
      'id' | 'tarih' | 'sinifId' | 'yoneticiAciklamasi' | 'kararTarihi'
    >
  ) => EgitimTalebi;
  onOnayEkraninaGit: (talepId: string) => void;
}

const TUM_GORSELLER = [
  './video-gorseller/satis.jpg',
  './video-gorseller/omnichannel.jpg',
  './video-gorseller/yapay-zeka.jpg',
  './video-gorseller/liderlik.jpg',
];

function kategoriGorselSirasi(kategori: string, ad: string): string[] {
  const m = `${kategori} ${ad}`.toLocaleLowerCase('tr-TR');
  if (m.includes('yapay zek') || m.includes('veri') || m.includes('analitik') || m.includes('excel')) {
    return [
      './video-gorseller/yapay-zeka.jpg',
      './video-gorseller/omnichannel.jpg',
      './video-gorseller/liderlik.jpg',
      './video-gorseller/satis.jpg',
    ];
  }
  if (m.includes('lider') || m.includes('iletişim') || m.includes('koçluk') || m.includes('duygusal') || m.includes('psikolojik') || m.includes('kuşağ')) {
    return [
      './video-gorseller/liderlik.jpg',
      './video-gorseller/satis.jpg',
      './video-gorseller/omnichannel.jpg',
      './video-gorseller/yapay-zeka.jpg',
    ];
  }
  if (m.includes('omni') || m.includes('dijital') || m.includes('sosyal')) {
    return [
      './video-gorseller/omnichannel.jpg',
      './video-gorseller/satis.jpg',
      './video-gorseller/yapay-zeka.jpg',
      './video-gorseller/liderlik.jpg',
    ];
  }
  return TUM_GORSELLER;
}

function cumlelereBol(metin: string): string[] {
  return metin
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function VideoKatalogEkrani({
  onTalepOlustur,
  onOnayEkraninaGit,
}: Props) {
  const [senaryolar, setSenaryolar] = useState<VideoSenaryo[]>([]);
  const [seciliKod, setSeciliKod] = useState<string>('');
  const [kategori, setKategori] = useState<string>('Tümü');
  const [arama, setArama] = useState<string>('');
  const [oynuyor, setOynuyor] = useState<boolean>(true);
  const [sesAcik, setSesAcik] = useState<boolean>(false);
  const [studyoSesiVar, setStudyoSesiVar] = useState<boolean>(false);
  const [gecenSn, setGecenSn] = useState<number>(0);
  const [gercekSure, setGercekSure] = useState<number | null>(null);

  // Talep formu
  const [talepAcik, setTalepAcik] = useState(false);
  const [calisanAd, setCalisanAd] = useState('');
  const [yoneticiEposta, setYoneticiEposta] = useState('');
  const [departman, setDepartman] = useState('');
  const [gonderimSonucu, setGonderimSonucu] = useState<{
    talep: EgitimTalebi;
    onayLinki: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sonCumleRef = useRef<number>(-1);

  useEffect(() => {
    fetch('./data/video-senaryolari.json')
      .then((r) => r.json() as Promise<VideoSenaryo[]>)
      .then((data) => {
        setSenaryolar(data);
        if (data.length > 0) setSeciliKod(data[0].kod);
      })
      .catch(() => {});
  }, []);

  const kategoriler = useMemo(() => {
    const s = new Set(senaryolar.map((x) => x.kategori).filter(Boolean));
    return ['Tümü', ...Array.from(s)];
  }, [senaryolar]);

  const filtrelenen = useMemo(() => {
    const q = arama.toLocaleLowerCase('tr-TR').trim();
    return senaryolar.filter((x) => {
      if (kategori !== 'Tümü' && x.kategori !== kategori) return false;
      if (!q) return true;
      return `${x.kod} ${x.ad} ${x.kategori} ${x.hedef}`
        .toLocaleLowerCase('tr-TR')
        .includes(q);
    });
  }, [senaryolar, kategori, arama]);

  const aktif = useMemo(
    () => senaryolar.find((x) => x.kod === seciliKod) ?? filtrelenen[0] ?? null,
    [senaryolar, seciliKod, filtrelenen]
  );

  const gorselSirasi = useMemo(
    () => (aktif ? kategoriGorselSirasi(aktif.kategori, aktif.ad) : TUM_GORSELLER),
    [aktif]
  );

  const cumleler = useMemo(
    () => (aktif ? cumlelereBol(aktif.metin) : []),
    [aktif]
  );
  const toplamSure = gercekSure ?? (aktif ? Math.max(40, aktif.tahminiSureSn || 55) : 55);
  const ilerlemeYuzde = Math.min(100, (gecenSn / Math.max(1, toplamSure)) * 100);
  const aktifCumleIndex =
    cumleler.length > 0
      ? Math.min(
          cumleler.length - 1,
          Math.floor((gecenSn / Math.max(1, toplamSure)) * cumleler.length)
        )
      : 0;
  const aktifGorselIndex = Math.min(
    gorselSirasi.length - 1,
    Math.floor((gecenSn / Math.max(1, toplamSure)) * gorselSirasi.length)
  );

  // Sahne değişince ses dosyasını (./sesler/<KOD>.wav) kontrol et ve bağla
  useEffect(() => {
    setGecenSn(0);
    setGercekSure(null);
    setStudyoSesiVar(false);
    sonCumleRef.current = -1;
    setTalepAcik(false);
    setGonderimSonucu(null);

    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    if (!aktif) return;
    let iptal = false;
    const audio = new Audio(`./sesler/${aktif.kod}.m4a`);
    audio.preload = 'metadata';

    audio.addEventListener('loadedmetadata', () => {
      if (iptal) return;
      if (Number.isFinite(audio.duration) && audio.duration > 1) {
        setGercekSure(Math.round(audio.duration));
      }
      setStudyoSesiVar(true);
      audioRef.current = audio;
      if (sesAcik && oynuyor) {
        audio.play().catch(() => {});
      }
    });

    audio.addEventListener('timeupdate', () => {
      if (iptal) return;
      setGecenSn(audio.currentTime);
    });

    audio.addEventListener('ended', () => {
      if (iptal) return;
      setOynuyor(false);
    });

    audio.addEventListener('error', () => {
      if (iptal) return;
      setStudyoSesiVar(false);
      audioRef.current = null;
    });

    return () => {
      iptal = true;
      audio.pause();
    };
  }, [aktif?.kod]);

  // Oynat/Duraklat ve Ses Aç/Kapat durumunu gerçek audio ile senkronla
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && studyoSesiVar) {
      audio.muted = !sesAcik;
      if (oynuyor && sesAcik) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
      return;
    }
    if (!sesAcik && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [oynuyor, sesAcik, studyoSesiVar]);

  // Gerçek WAV oynarken zamanlayıcıyı audio yönetir; yoksa akıcı zamanlayıcı çalışır
  useEffect(() => {
    if (!oynuyor || !aktif) return;
    if (studyoSesiVar && sesAcik && audioRef.current && !audioRef.current.paused) {
      return;
    }
    const t = window.setInterval(() => {
      setGecenSn((prev) => (prev + 0.25 >= toplamSure ? 0 : prev + 0.25));
    }, 250);
    return () => window.clearInterval(t);
  }, [oynuyor, aktif, toplamSure, studyoSesiVar, sesAcik]);

  // Stüdyo WAV henüz yoksa ve kullanıcı sesi açtıysa yedek Türkçe okuma
  useEffect(() => {
    if (!sesAcik || !oynuyor || studyoSesiVar) return;
    if (aktifCumleIndex !== sonCumleRef.current && cumleler[aktifCumleIndex]) {
      sonCumleRef.current = aktifCumleIndex;
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(cumleler[aktifCumleIndex]);
          u.lang = 'tr-TR';
          u.rate = 1.02;
          window.speechSynthesis.speak(u);
        } catch {
          // yoksay
        }
      }
    }
  }, [aktifCumleIndex, cumleler, sesAcik, oynuyor, studyoSesiVar]);

  function zamanaAtla(yeniSn: number) {
    setGecenSn(yeniSn);
    if (audioRef.current && studyoSesiVar) {
      audioRef.current.currentTime = yeniSn;
    }
  }

  async function talepGonder(ev: FormEvent) {
    ev.preventDefault();
    if (!aktif || !calisanAd.trim() || !yoneticiEposta.trim()) return;
    const kayit = onTalepOlustur({
      egitimKod: aktif.kod,
      egitimAd: aktif.ad,
      calisanAd: calisanAd.trim(),
      calisanEposta: '',
      sicilNo: '',
      departman: departman.trim() || 'Belirtilmedi',
      talepEden: 'Çalışan',
      yoneticiAd: '',
      yoneticiEposta: yoneticiEposta.trim(),
      not: 'Video Katalog 1 Dakikalık Özet ekranından talep edildi.',
      durum: 'Yönetici Onayı Bekliyor',
    });
    const res = await yoneticiOnayMailiTetikle(kayit);
    setGonderimSonucu({ talep: kayit, onayLinki: res.onayLinki });
  }

  return (
    <section
      className="arsha-section"
      style={{
        background: 'linear-gradient(180deg, #132036 0%, #1c2f4f 100%)',
        minHeight: '88vh',
        paddingTop: 24,
        paddingBottom: 44,
        color: '#ffffff',
      }}
    >
      <style>{`
        @keyframes kenBurns {
          0% { transform: scale(1.0) translate(0, 0); }
          50% { transform: scale(1.08) translate(-1.5%, -1%); }
          100% { transform: scale(1.0) translate(0, 0); }
        }
        @keyframes eqBar {
          0%, 100% { height: 5px; }
          50% { height: 16px; }
        }
      `}</style>

      <div className="arsha-container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.2,
                color: '#47b2e4',
                textTransform: 'uppercase',
              }}
            >
              AYDINLI AKADEMİ • 1 DAKİKALIK İNTERAKTİF VİDEO ÖZETLERİ
            </div>
            <h1 style={{ margin: '4px 0 0', fontSize: 23, color: '#ffffff' }}>
              İnteraktif Video Katalog ({senaryolar.length} Eğitim)
            </h1>
          </div>
          <div style={{ fontSize: 12, color: '#cbd5e1' }}>
            {studyoSesiVar
              ? '🎙️ Bu eğitimde gerçek Gemini Stüdyo Sesi aktif'
              : 'Eğitimi seç → 1 dakikalık görselli özeti izle → Video içinden talep et'}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.55fr) minmax(290px, 1fr)',
            gap: 20,
            alignItems: 'start',
          }}
        >
          {/* SOL: SİNEMATİK GÖRSELLİ VİDEO OYNATICI */}
          <div
            style={{
              background: '#0b1324',
              borderRadius: 16,
              border: '1px solid rgba(255,255,255,0.16)',
              overflow: 'hidden',
              boxShadow: '0 22px 55px rgba(0,0,0,0.45)',
            }}
          >
            {/* 16:9 Sinematik Video Ekranı */}
            <div
              style={{
                position: 'relative',
                aspectRatio: '16 / 9',
                minHeight: 330,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {/* Hareketli Görsel Arka Plan (Ken Burns) */}
              <img
                key={gorselSirasi[aktifGorselIndex]}
                src={gorselSirasi[aktifGorselIndex]}
                alt={aktif?.ad ?? 'Eğitim görseli'}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  animation: oynuyor ? 'kenBurns 14s ease-in-out infinite' : 'none',
                  filter: 'brightness(0.58)',
                  transition: 'opacity 0.6s ease',
                }}
              />

              {/* Sinematik Karartma Katmanı */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(180deg, rgba(11,19,36,0.72) 0%, rgba(11,19,36,0.22) 40%, rgba(11,19,36,0.88) 100%)',
                }}
              />

              {/* Üst Şerit: Kod + Stüdyo Sesi Rozeti + Sahne Noktaları */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px 18px',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      background: 'rgba(71,178,228,0.9)',
                      color: '#0b1324',
                      padding: '3px 10px',
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    {aktif?.kod ?? '...'}
                  </span>
                  <span
                    style={{
                      background: studyoSesiVar
                        ? 'rgba(16,185,129,0.88)'
                        : 'rgba(15,23,42,0.7)',
                      border: '1px solid rgba(255,255,255,0.25)',
                      color: '#fff',
                      padding: '3px 10px',
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  >
                    {studyoSesiVar ? '🎙️ Stüdyo Sesi Hazır' : '🎬 1 Dk Eğitim Özeti'}
                  </span>
                </div>

                {/* Sahne Göstergesi (4 Görsel Sahne) */}
                <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                  {gorselSirasi.map((_, i) => (
                    <span
                      key={i}
                      style={{
                        width: i === aktifGorselIndex ? 22 : 8,
                        height: 5,
                        borderRadius: 999,
                        background:
                          i === aktifGorselIndex ? '#47b2e4' : 'rgba(255,255,255,0.35)',
                        transition: 'all 0.3s ease',
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Alt Şerit: Başlık + Canlı Altyazı */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  padding: '0 22px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      color: '#93daf8',
                      fontWeight: 700,
                      textShadow: '0 1px 4px rgba(0,0,0,0.6)',
                    }}
                  >
                    {aktif?.kategori} • {aktif?.sure} • {aktif?.yetkinlik}
                  </div>
                  <h2
                    style={{
                      margin: '3px 0 0',
                      fontSize: 22,
                      lineHeight: 1.25,
                      color: '#ffffff',
                      textShadow: '0 2px 10px rgba(0,0,0,0.75)',
                    }}
                  >
                    {aktif?.ad ?? 'Eğitim seçiniz…'}
                  </h2>
                </div>

                <div
                  style={{
                    background: 'rgba(8, 15, 30, 0.78)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    borderRadius: 10,
                    padding: '12px 16px',
                    fontSize: 15,
                    lineHeight: 1.5,
                    color: '#f8fafc',
                    minHeight: 68,
                  }}
                >
                  “{cumleler[aktifCumleIndex] ?? aktif?.metin ?? ''}”
                </div>
              </div>
            </div>

            {/* GERÇEK VİDEO KONTROL ÇUBUĞU (Tıklanabilir Scrubber + Ses Dalgası + Butonlar) */}
            <div
              style={{
                padding: '12px 18px 16px',
                background: '#111d33',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              {/* Tıklanıp İleri-Geri Sarılabilen Zaman Çubuğu */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#93daf8', minWidth: 42 }}>
                  00:{String(Math.floor(gecenSn)).padStart(2, '0')}
                </span>
                <input
                  type="range"
                  min={0}
                  max={toplamSure}
                  step={0.5}
                  value={Math.min(toplamSure, gecenSn)}
                  onChange={(e) => zamanaAtla(Number(e.target.value))}
                  aria-label="Video ilerleme çubuğu"
                  style={{
                    flex: 1,
                    accentColor: '#47b2e4',
                    cursor: 'pointer',
                    height: 6,
                  }}
                />
                <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#cbd5e1', minWidth: 42 }}>
                  00:{String(toplamSure).padStart(2, '0')}
                </span>
              </div>

              {/* Oynat / Ses / Talep / Enocta Butonları */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ background: '#47b2e4', color: '#0b1324', fontWeight: 700 }}
                    onClick={() => setOynuyor((p) => !p)}
                  >
                    {oynuyor ? '⏸ Duraklat' : '▶ Oynat'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{
                      background: sesAcik ? '#10b981' : 'rgba(255,255,255,0.14)',
                      color: '#fff',
                    }}
                    onClick={() => setSesAcik((v) => !v)}
                  >
                    {sesAcik ? '🔊 Ses Açık' : '🔇 Sesi Aç'}
                  </button>

                  {/* Canlı Ses Dalgası */}
                  {oynuyor && (
                    <div
                      aria-hidden="true"
                      style={{ display: 'flex', alignItems: 'end', gap: 3, height: 18, paddingLeft: 4 }}
                    >
                      {[0, 0.2, 0.4, 0.15].map((delay, idx) => (
                        <span
                          key={idx}
                          style={{
                            width: 3,
                            borderRadius: 2,
                            background: sesAcik ? '#10b981' : '#47b2e4',
                            animation: `eqBar 0.8s ease-in-out ${delay}s infinite`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <a
                    href={KURUMSAL_TALEP_FORM_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm"
                    onClick={() => {
                      if (aktif) {
                        navigator.clipboard?.writeText(`${aktif.kod} — ${aktif.ad}`);
                      }
                    }}
                    title="Eğitim adı panoya kopyalanır ve gerçek Outlook maili gönderen kurumsal form açılır"
                  >
                    📧 Bu Eğitimi Talep Et (Gerçek Mail) ↗
                  </a>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      color: '#fff',
                      borderColor: 'rgba(255,255,255,0.35)',
                    }}
                    onClick={() => setTalepAcik((v) => !v)}
                  >
                    Hızlı Kayıt
                  </button>
                  <a
                    href={enoctaEgitimLinki()}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline"
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      color: '#fff',
                      borderColor: 'rgba(255,255,255,0.35)',
                    }}
                  >
                    📚 Enocta ↗
                  </a>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    style={{
                      background: 'transparent',
                      color: '#cbd5e1',
                      borderColor: 'rgba(255,255,255,0.25)',
                    }}
                    onClick={() => {
                      const idx = filtrelenen.findIndex((x) => x.kod === aktif?.kod);
                      const sonraki = filtrelenen[(idx + 1) % Math.max(1, filtrelenen.length)];
                      if (sonraki) setSeciliKod(sonraki.kod);
                    }}
                  >
                    Sonraki ⏭
                  </button>
                </div>
              </div>

              {/* İnce yüzde bilgi çizgisi */}
              <div style={{ fontSize: 11, color: '#94a3b8' }}>
                İlerleme: %{Math.round(ilerlemeYuzde)} • Sahne {aktifGorselIndex + 1}/{gorselSirasi.length}
              </div>

              {/* 4'lü Kapsamlı Bilgi Kartları: Süre, Gereklilik, Kazanım, Eğitim Sonrası Beslenme */}
              {aktif && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 10,
                    marginTop: 4,
                  }}
                >
                  <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#47b2e4', marginBottom: 4 }}>⏱️ SÜRE & KATILIM GEREKLİLİKLERİ</div>
                    <div style={{ fontSize: 12, color: '#e2e8f0', lineHeight: 1.45 }}>
                      <strong>{aktif.sureDetay || aktif.sure}</strong><br />
                      {aktif.gereklilikler}
                    </div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#34d399', marginBottom: 4 }}>🎯 NE KAZANDIRACAK?</div>
                    <div style={{ fontSize: 12, color: '#e2e8f0', lineHeight: 1.45 }}>
                      {aktif.kazanimlar}
                    </div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24', marginBottom: 4 }}>🚀 EĞİTİM SONRASI NASIL BESLENİRSİN?</div>
                    <div style={{ fontSize: 12, color: '#e2e8f0', lineHeight: 1.45 }}>
                      {aktif.egitimSonrasiBeslenme}
                    </div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#a78bfa', marginBottom: 4 }}>📚 NERELERE BAKMALISIN? (DEVAM KAYNAKLARI)</div>
                    <div style={{ fontSize: 12, color: '#e2e8f0', lineHeight: 1.45 }}>
                      {aktif.onerilenKaynaklar}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Video İçi Hızlı Talep Formu */}
            {talepAcik && aktif && (
              <div
                style={{
                  padding: '18px 22px',
                  background: '#ffffff',
                  color: '#1e293b',
                  borderTop: '3px solid #47b2e4',
                }}
              >
                {gonderimSonucu ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <strong style={{ color: '#047857' }}>
                      ✓ Talep kaydı oluşturuldu ({gonderimSonucu.talep.id})
                    </strong>
                    <div style={{ fontSize: 13 }}>
                      Yönetici onay ekranını hemen görüntülemek için tıklayın:
                    </div>
                    <div>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onOnayEkraninaGit(gonderimSonucu.talep.id)}
                      >
                        Yönetici Onay Ekranını Aç →
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={talepGonder}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                      gap: 10,
                      alignItems: 'end',
                    }}
                  >
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                        Adınız Soyadınız
                      </label>
                      <input
                        required
                        value={calisanAd}
                        onChange={(e) => setCalisanAd(e.target.value)}
                        placeholder="Örn: İlker Erdoğan"
                        style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                        Departman
                      </label>
                      <input
                        value={departman}
                        onChange={(e) => setDepartman(e.target.value)}
                        placeholder="Örn: Mağazacılık"
                        style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                        Yönetici E-Postası
                      </label>
                      <input
                        type="email"
                        required
                        value={yoneticiEposta}
                        onChange={(e) => setYoneticiEposta(e.target.value)}
                        placeholder="yonetici@aydinli.com.tr"
                        style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                      />
                    </div>
                    <button type="submit" className="btn">
                      Onaya Gönder
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* SAĞ: 82 EĞİTİM OYNATMA LİSTESİ */}
          <div
            style={{
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 16,
              border: '1px solid rgba(255,255,255,0.14)',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              maxHeight: 590,
            }}
          >
            <input
              type="search"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="Eğitim ara (satış, liderlik, YZ...)"
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(0,0,0,0.25)',
                color: '#fff',
                fontSize: 13,
              }}
            />

            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.2)',
                background: '#1e3252',
                color: '#fff',
                fontSize: 13,
              }}
            >
              {kategoriler.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>

            <div
              style={{
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                paddingRight: 4,
              }}
            >
              {filtrelenen.map((item) => {
                const isSelected = aktif?.kod === item.kod;
                return (
                  <button
                    key={item.kod}
                    type="button"
                    onClick={() => setSeciliKod(item.kod)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: isSelected
                        ? '1.5px solid #47b2e4'
                        : '1px solid rgba(255,255,255,0.1)',
                      background: isSelected
                        ? 'rgba(71,178,228,0.22)'
                        : 'rgba(255,255,255,0.04)',
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 11,
                        color: '#93daf8',
                        marginBottom: 2,
                      }}
                    >
                      <span>{item.kod}</span>
                      <span>~{item.tahminiSureSn} sn</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>
                      {item.ad}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
