import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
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
  yetkinlik: string;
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
  const [gecenSn, setGecenSn] = useState<number>(0);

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

  const cumleler = useMemo(
    () => (aktif ? cumlelereBol(aktif.metin) : []),
    [aktif]
  );
  const toplamSure = aktif ? Math.max(40, aktif.tahminiSureSn || 55) : 55;
  const aktifCumleIndex =
    cumleler.length > 0
      ? Math.min(
          cumleler.length - 1,
          Math.floor((gecenSn / toplamSure) * cumleler.length)
        )
      : 0;

  // Sahne değişince sıfırla ve varsa gerçek Elif mp3'ünü dene
  useEffect(() => {
    setGecenSn(0);
    sonCumleRef.current = -1;
    setTalepAcik(false);
    setGonderimSonucu(null);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (aktif && sesAcik) {
      const audio = new Audio(`./sesler/${aktif.kod}.mp3`);
      audioRef.current = audio;
      audio.play().catch(() => {
        // Gerçek Elif MP3 henüz yüklenmediyse Türkçe tarayıcı sesine düş
        audioRef.current = null;
      });
    }
  }, [aktif?.kod, sesAcik]);

  // Zamanlayıcı & canlı altyazı
  useEffect(() => {
    if (!oynuyor || !aktif) return;
    const t = window.setInterval(() => {
      setGecenSn((prev) => (prev + 0.2 >= toplamSure ? 0 : prev + 0.2));
    }, 200);
    return () => window.clearInterval(t);
  }, [oynuyor, aktif, toplamSure]);

  // Cümle değişince Elif MP3 yoksa Türkçe seslendirme
  useEffect(() => {
    if (!sesAcik || !oynuyor || audioRef.current) return;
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
  }, [aktifCumleIndex, cumleler, sesAcik, oynuyor]);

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
        background: 'linear-gradient(180deg, #16233b 0%, #1f3354 100%)',
        minHeight: '86vh',
        paddingTop: 28,
        paddingBottom: 44,
        color: '#ffffff',
      }}
    >
      <div className="arsha-container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 20,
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
            <h1 style={{ margin: '4px 0 0', fontSize: 24, color: '#ffffff' }}>
              İnteraktif Video Katalog ({senaryolar.length} Eğitim)
            </h1>
          </div>
          <div style={{ fontSize: 12, color: '#cbd5e1' }}>
            Herhangi bir eğitimi seç → 1 dakikalık özetini izle/dinle → Video içinden talep et
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.45fr) minmax(300px, 1fr)',
            gap: 20,
            alignItems: 'start',
          }}
        >
          {/* SOL: TEK MERKEZİ İNTERAKTİF VİDEO SAHNESİ */}
          <div
            style={{
              background:
                'radial-gradient(circle at 20% 20%, #2d4c7c 0%, #1b2c4a 55%, #0f172a 100%)',
              borderRadius: 16,
              border: '1px solid rgba(255,255,255,0.16)',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
            }}
          >
            {/* İlerleme Çubuğu */}
            <div style={{ height: 5, background: 'rgba(255,255,255,0.15)' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, (gecenSn / toplamSure) * 100)}%`,
                  background: '#47b2e4',
                  transition: 'width 0.2s linear',
                }}
              />
            </div>

            {/* Üst Kontroller */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 20px',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span
                  style={{
                    background: 'rgba(71,178,228,0.22)',
                    border: '1px solid rgba(71,178,228,0.5)',
                    color: '#93daf8',
                    padding: '3px 10px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {aktif?.kod ?? 'Yükleniyor'}
                </span>
                <span style={{ fontSize: 12, color: '#cbd5e1', fontFamily: 'monospace' }}>
                  00:{String(Math.floor(gecenSn)).padStart(2, '0')} / 00:
                  {String(toplamSure).padStart(2, '0')}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}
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
                  onClick={() => {
                    const yeni = !sesAcik;
                    setSesAcik(yeni);
                    if (!yeni && 'speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                    }
                  }}
                >
                  {sesAcik ? '🔊 Ses Açık' : '🔇 Sesi Aç'}
                </button>
              </div>
            </div>

            {/* Orta Sahne: Başlık + Canlı Altyazı */}
            <div style={{ padding: '32px 28px', minHeight: 280, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 22 }}>
              <div>
                <div style={{ fontSize: 12, color: '#93daf8', fontWeight: 600, marginBottom: 6 }}>
                  {aktif?.kategori} • {aktif?.sure} • {aktif?.hedef}
                </div>
                <h2 style={{ margin: 0, fontSize: 24, lineHeight: 1.25, color: '#ffffff' }}>
                  {aktif?.ad ?? 'Eğitim seçiniz…'}
                </h2>
                {aktif?.yetkinlik && (
                  <div style={{ marginTop: 10 }}>
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: 12,
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: 'rgba(255,255,255,0.12)',
                        color: '#e2e8f0',
                      }}
                    >
                      🎯 {aktif.yetkinlik}
                    </span>
                  </div>
                )}
              </div>

              {/* Canlı Altyazı Kutusu */}
              <div
                style={{
                  background: 'rgba(0,0,0,0.48)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  borderRadius: 12,
                  padding: '18px 20px',
                  fontSize: 16,
                  lineHeight: 1.55,
                  color: '#f8fafc',
                  minHeight: 96,
                }}
              >
                “{cumleler[aktifCumleIndex] ?? aktif?.metin ?? ''}”
              </div>

              {/* Alt Aksiyon Butonları */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setTalepAcik((v) => !v)}
                >
                  ⚡ Bu Eğitimi Talep Et
                </button>
                <a
                  href={enoctaEgitimLinki()}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline"
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    borderColor: 'rgba(255,255,255,0.4)',
                  }}
                >
                  📚 Aydınlı Akademi (Enocta) ↗
                </a>
                <button
                  type="button"
                  className="btn btn-outline"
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
                  Sonraki Eğitim ⏭
                </button>
              </div>
            </div>

            {/* Video İçi Hızlı Talep Formu */}
            {talepAcik && aktif && (
              <div
                style={{
                  padding: '18px 24px',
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
                      Yönetici onay bağlantısı hazırlandı. Onay ekranını test etmek için:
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
              maxHeight: 560,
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
                        ? 'rgba(71,178,228,0.2)'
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
