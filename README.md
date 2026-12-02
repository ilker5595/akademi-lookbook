# Akademi Lookbook

Hazır giyim perakendesi için geliştirilmiş, **yetkinlik bazlı ve rol profiline göre kişiselleşen** statik eğitim kataloğu.

Klasik PDF katalogları yerine çalışanı 2 dakikalık bir stil testiyle karşılar, ona uyan **3 odaklı kapsül** sunar, tarayıcı içinde çalışan Türkçe **anlamsal arama** ile aradığı eğitimi buldurur ve talepleri yöneticisinin onay akışına gönderir. Eğitimlerin kendisi mevcut LMS'inizde (Enocta) alınmaya devam eder.

---

## Temel İlkeler
- **Sunucu ve lisans maliyeti yok:** Derleme çıktısı (`dist/`) tamamen statik HTML + JS + JSON dosyalarıdır.
- **Kişisel veri barındırmaz:** Sitede sicil numarası, ad-soyad, e-posta veya performans notu tutulmaz. Yalnızca katalog verisi (yetkinlik, unvan, eğitim, kapsül, oturum) yer alır.
- **Koda dokunmadan bakım:** Tüm marka renkleri, sezon adı ve webhook adresleri tek dosyada (`src/config.ts`); eğitim içerikleri ise **Grist** veya **CSV** tablolarındadır.

---

## Bilgisayarınızda Çalıştırma

Ön koşul: Bilgisayarınızda [Node.js](https://nodejs.org/) (v20 veya üzeri) kurulu olması yeterlidir.

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173/` adresini açın. Grist bağlantısı (`.env`) girilmediği sürece sistem otomatik olarak `data/sample/` altındaki özgün örnek verilerle açılır ve üstte **ÖRNEK VERİ** etiketi görünür.

### Sık Kullanılan Komutlar
- `npm test`: Öneri motoru, veri doğrulama, arama ve sinyal testlerini çalıştırır.
- `npm run dogrula`: Katalog verisini Türkçe ve satır numaralı kurallarla denetler.
- `npm run csv-aktar -- --kaynak <csv-klasoru>`: Excel veya Grist'ten dışa aktarılan 8 CSV tablosunu toplu olarak doğrular ve kataloğu tek komutla günceller.
- `npm run model-indir`: Kurumsal ağda Hugging Face kapalıysa anlamsal arama modelini yerel `public/models/` klasörüne indirir (`src/config.ts` içinde `MODEL_YEREL = true` yapılmalıdır).
- `npm run build`: Kataloğu çeker, anlamsal arama vektörlerini üretir ve yayına hazır `dist/` klasörünü oluşturur.

---

## Yayınlama (GitHub Pages veya Şirket İntraneti)

### Seçenek A — Hızlı Pilot (GitHub Pages + Teams Sekmesi)
1. Bu klasörü yeni bir GitHub deposuna yükleyin (`git push`).
2. GitHub deposunda **Settings → Pages → Source: GitHub Actions** seçin.
3. Grist bağlamak isterseniz **Settings → Secrets and variables → Actions** altına `GRIST_URL`, `GRIST_DOC_ID` ve `GRIST_API_KEY` değerlerini ekleyin (eklemezseniz örnek veriyle yayınlanır).
4. **Actions → Gece Katalog Güncelleme ve GitHub Pages Yayını → Run workflow** düğmesine basın; bundan sonra her gece 03:00'te otomatik güncellenir.
5. Oluşan site adresini Microsoft Teams kanalınıza **+ → Web sitesi** sekmesi olarak ekleyin.

### Seçenek B — Kurumsal Canlı (Şirket İntraneti)
`npm run build` çıktısı olan `dist/` klasörünü IT ekibine iletin. Herhangi bir iç web sunucusuna (IIS, Nginx, Azure Static Web Apps) kopyalanması yeterlidir; veritabanı veya arka uç sunucusu gerekmez.

---

## Masaüstü ve Mobil Uygulama Olarak Yükleme (PWA)

Lookbook, kurulum dosyası (`.exe` / `.dmg`) gerektirmeden **masaüstü ve mobil uygulama** gibi yüklenebilir:
- **Windows (Edge / Chrome):** Siteyi açın → üst şeritteki **Masaüstüne yükle** düğmesine (veya adres çubuğundaki yükle simgesine) tıklayın. Başlat menüsüne ve görev çubuğuna kendi ikonuyla yerleşir, ayrı pencerede açılır.
- **macOS (Chrome / Edge / Safari):** Chrome/Edge'de **Masaüstüne yükle** veya Safari'de **Dosya → Dock'a Ekle**.
- **Telefon (iOS / Android):** Paylaş / Menü → **Ana Ekrana Ekle**.

---

## İlgili Rehberler
- [docs/KURULUM.md](docs/KURULUM.md) — Grist'te tabloları kurma, CSV şablonlarını yükleme ve API anahtarı alma.
- [docs/AKISLAR.md](docs/AKISLAR.md) — Activepieces veya Teams Workflows ile talep onayı, grup uyarısı, hatırlatma ve haftalık özet akışları (+ CORS notları).
- [docs/VERI_SOZLUGU.md](docs/VERI_SOZLUGU.md) — Tüm tablolar, sütunlar, kodlama kuralları ve öneri puanlama formülü.
