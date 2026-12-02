import { execSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  watch,
  writeFileSync,
} from 'node:fs';
import { extname, join, resolve } from 'node:path';
import * as XLSX from 'xlsx';
import { excelTamponundanOku } from '../src/data/excelOku.ts';
import type { Egitim, EgitimYetkinlik, Oturum, Yetkinlik } from '../src/types.ts';

const EXCEL_KLASORU = resolve('excel-katalog');
const CIKTI_DOSYASI = resolve('public/data/excel-katalog.json');
const IZINLI_UZANTILAR = new Set(['.xlsx', '.xls', '.csv']);

/** Klasörde hiç Excel yoksa mevcut örnek katalogdan başlangıç Excel'i üretir */
function ornekExcelOlustur() {
  mkdirSync(EXCEL_KLASORU, { recursive: true });
  const hedef = join(EXCEL_KLASORU, 'egitim_katalogu.xlsx');
  if (existsSync(hedef)) return;

  const sampleDir = resolve('data/sample');
  const egitimler = (
    JSON.parse(readFileSync(join(sampleDir, 'egitimler.json'), 'utf8')) as {
      kayitlar: Egitim[];
    }
  ).kayitlar.filter((e) => e.durum === 'yayinda');
  const yetkinlikler = (
    JSON.parse(readFileSync(join(sampleDir, 'yetkinlikler.json'), 'utf8')) as {
      kayitlar: Yetkinlik[];
    }
  ).kayitlar;
  const eslesmeler = (
    JSON.parse(readFileSync(join(sampleDir, 'egitim_yetkinlik.json'), 'utf8')) as {
      kayitlar: EgitimYetkinlik[];
    }
  ).kayitlar;
  const oturumlar = (
    JSON.parse(readFileSync(join(sampleDir, 'oturumlar.json'), 'utf8')) as {
      kayitlar: Oturum[];
    }
  ).kayitlar;

  const yetByKod = new Map(yetkinlikler.map((y) => [y.kod, y]));
  const turEtiket: Record<string, string> = {
    sinif: 'Sınıf İçi',
    online: 'Online',
    mikro: 'Mikro Öğrenme',
    is_basinda: 'İş Başında',
  };

  const satirlar = egitimler.map((e) => {
    const birincil = eslesmeler.find(
      (m) => m.egitim_id === e.egitim_id && m.agirlik === 'birincil'
    );
    const yet = birincil ? yetByKod.get(birincil.yetkinlik_kodu) : undefined;
    const oturum = oturumlar.find((o) => o.egitim_id === e.egitim_id);

    return {
      'Eğitim Kodu': e.egitim_id,
      'Eğitim Adı': e.ad,
      Kategori: yet?.aile ?? 'Genel',
      Yetkinlik: yet?.ad ?? '',
      Seviye: birincil ? `Seviye ${birincil.kazandirdigi_seviye}` : 'Tüm Seviyeler',
      Özet: e.ozet,
      Kazanımlar: e.kazanimlar.join('; '),
      Süre: e.sure_saat < 1 ? `${Math.round(e.sure_saat * 60)} dk` : `${e.sure_saat} Saat`,
      Tür: turEtiket[e.tur] ?? e.tur,
      Format: e.format,
      'Hedef Kitle': e.hedef_kitle,
      Sağlayıcı: `${e.saglayici} (${e.kaynak === 'ic' ? 'İç Kaynak' : 'Dış Kaynak'})`,
      Sezon: e.sezon,
      'Enocta ID': e.enocta_id,
      'Planlanan Tarih': oturum?.tarih ?? 'İsteğe Bağlı',
      Lokasyon: oturum?.lokasyon ?? 'Online / Enocta',
      Kontenjan: oturum ? `${oturum.kalan}/${oturum.kontenjan}` : 'Sınırsız',
    };
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(satirlar);
  XLSX.utils.book_append_sheet(wb, ws, 'Eğitim Kataloğu');
  XLSX.writeFile(wb, hedef);
  console.log(`Başlangıç Excel kataloğu oluşturuldu: ${hedef}`);
}

function enGuncelExcelBul(): string | null {
  if (!existsSync(EXCEL_KLASORU)) return null;
  const adaylar = readdirSync(EXCEL_KLASORU)
    .filter((ad) => !ad.startsWith('~$') && !ad.startsWith('.'))
    .filter((ad) => IZINLI_UZANTILAR.has(extname(ad).toLowerCase()))
    .map((ad) => {
      const tamYol = join(EXCEL_KLASORU, ad);
      return { ad, tamYol, mtime: statSync(tamYol).mtimeMs };
    })
    .sort((a, b) => b.mtime - a.mtime);

  return adaylar[0]?.tamYol ?? null;
}

function senkronizeEt(): boolean {
  ornekExcelOlustur();
  const dosyaYolu = enGuncelExcelBul();
  if (!dosyaYolu) {
    console.error(`Hata: ${EXCEL_KLASORU} klasöründe .xlsx/.xls/.csv dosyası bulunamadı.`);
    return false;
  }

  const tampon = readFileSync(dosyaYolu);
  const dosyaAdi = dosyaYolu.split(/[\\/]/).pop() ?? 'egitim_katalogu.xlsx';
  const sonuc = excelTamponundanOku(new Uint8Array(tampon), dosyaAdi, false);

  mkdirSync(resolve('public/data'), { recursive: true });
  writeFileSync(CIKTI_DOSYASI, JSON.stringify(sonuc, null, 2), 'utf8');

  console.log(
    `[Excel RPA] "${dosyaAdi}" (${sonuc.sutunRaporu.sayfaAdi}) okundu → ${sonuc.egitimler.length} eğitim yazıldı.`
  );
  if (sonuc.sutunRaporu.ekstraSutunlar.length > 0) {
    console.log(
      `[Excel RPA] Ekstra sütunlar otomatik korundu: ${sonuc.sutunRaporu.ekstraSutunlar.join(', ')}`
    );
  }
  return true;
}

const izleModu = process.argv.includes('--izle');
const gitGonder = process.argv.includes('--yayinla');

senkronizeEt();

if (izleModu) {
  console.log(`\n[Excel RPA] Klasör izleniyor: ${EXCEL_KLASORU}`);
  console.log('Bu klasöre yeni bir Excel koyduğunuzda veya mevcut Exceli kaydettiğinizde sistem otomatik güncellenecek.\n');

  let zamanlayici: ReturnType<typeof setTimeout> | null = null;
  watch(EXCEL_KLASORU, (_event, filename) => {
    if (!filename || filename.startsWith('~$') || filename.startsWith('.')) return;
    if (!IZINLI_UZANTILAR.has(extname(filename).toLowerCase())) return;
    if (zamanlayici) clearTimeout(zamanlayici);
    zamanlayici = setTimeout(() => {
      console.log(`[Excel RPA] Değişiklik algılandı: ${filename}`);
      if (senkronizeEt() && gitGonder) {
        try {
          execSync('npm run build', { stdio: 'inherit' });
          execSync('git add excel-katalog public/data/excel-katalog.json', { stdio: 'inherit' });
          execSync(`git commit -m "Excel katalog otomatik güncelleme (${filename})"`, { stdio: 'inherit' });
          execSync('git push origin main', { stdio: 'inherit' });
          console.log('[Excel RPA] GitHub ve canlı site güncellendi.');
        } catch {
          console.warn('[Excel RPA] Yerel güncellendi; GitHub gönderimi atlandı.');
        }
      }
    }, 1500);
  });
}
