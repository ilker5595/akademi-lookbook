# Grist Kurulum Rehberi

Bu rehber, yazılıma hiç dokunmamış bir akademi uzmanının yaklaşık 15 dakikada **Grist** üzerinde merkezi katalog panelini kurabilmesi için hazırlanmıştır.

---

## 1. İki Ayrı Belge İlkesi (KVKK Tasarımı)

Grist'te **iki ayrı belge** açın:
1. **`Akademi - Katalog`**: Yalnızca eğitim, yetkinlik, unvan, rol profili, kapsül ve oturum bilgilerini tutar. **Kişisel veri içermez.** Lookbook yalnızca bu belgeyi okur.
2. **`Akademi - Kişi ve Talepler`**: Çalışan listesi, gelişim alanları, sepetten gelen talepler ve Enocta tamamlama kayıtları burada durur. Yalnızca İK ve Akademi erişir; Lookbook bu belgeye hiç bağlanmaz.

> Ücretsiz pilot için [getgrist.com](https://www.getgrist.com/) üzerinden ücretsiz hesap açabilir veya IT'nin vereceği şirket içi sunucuda açık kaynak Grist'i kullanabilirsiniz.

---

## 2. Katalog Belgesine CSV Şablonlarını İçe Aktarma

`data/templates/` klasöründe 8 adet hazır CSV şablonu (her biri birer örnek satırla) vardır. `Akademi - Katalog` belgesinde **Add New → Import from file** yolunu izleyerek şu sırayla içe aktarın:

1. `yetkinlikler.csv` → Tablo adı: `yetkinlikler`
2. `unvanlar.csv` → Tablo adı: `unvanlar`
3. `rol_profilleri.csv` → Tablo adı: `rol_profilleri`
4. `egitimler.csv` → Tablo adı: `egitimler`
5. `egitim_yetkinlik.csv` → Tablo adı: `egitim_yetkinlik`
6. `kapsuller.csv` → Tablo adı: `kapsuller`
7. `kapsul_adimlari.csv` → Tablo adı: `kapsul_adimlari`
8. `oturumlar.csv` → Tablo adı: `oturumlar`

> **Önemli:** Tablo adlarını ve sütun başlıklarını küçük harfli ve ASCII (Türkçe karaktersiz) haliyle koruyun; `fetch-grist.ts` betiği bu adlarla eşleştirme yapar.

---

## 3. Referans (Bağlantı) ve Seçenek Sütunlarını Kurma

Yanlış yazımı önlemek için sağ paneldeki **Column → Column Type** menüsünden aşağıdaki ayarları yapın:

| Tablo | Sütun | Grist Sütun Tipi | Bağlanacak Hedef / Seçenekler |
|---|---|---|---|
| `yetkinlikler` | `aile` | Choice | `Müşteri`, `Ürün`, `Operasyon`, `Liderlik` |
| `yetkinlikler` | `durum` | Choice | `aktif`, `arsiv` |
| `unvanlar` | `tip` | Choice | `saha`, `merkez` |
| `unvanlar` | `sonraki_unvan` | Reference (`unvanlar`) | Show column: `unvan_kodu` |
| `rol_profilleri` | `unvan_kodu` | Reference (`unvanlar`) | Show column: `unvan_kodu` |
| `rol_profilleri` | `yetkinlik_kodu` | Reference (`yetkinlikler`) | Show column: `kod` |
| `rol_profilleri` | `kritiklik` | Choice | `zorunlu`, `onerilen` |
| `egitimler` | `tur` | Choice | `sinif`, `online`, `mikro`, `is_basinda` |
| `egitimler` | `kaynak` | Choice | `ic`, `dis` |
| `egitimler` | `durum` | Choice | `taslak`, `yayinda`, `arsiv` |
| `egitim_yetkinlik` | `egitim_id` | Reference (`egitimler`) | Show column: `egitim_id` |
| `egitim_yetkinlik` | `yetkinlik_kodu` | Reference (`yetkinlikler`) | Show column: `kod` |
| `egitim_yetkinlik` | `agirlik` | Choice | `birincil`, `ikincil` |
| `egitim_yetkinlik` | `on_kosul_egitim` | Reference (`egitimler`) | Show column: `egitim_id` |
| `kapsuller` | `tip` | Choice | `hizli_kazanim`, `derin_uzmanlik`, `kariyer_sicramasi` |
| `kapsuller` | `hedef_unvan` | Reference (`unvanlar`) | Show column: `unvan_kodu` |
| `kapsul_adimlari` | `kapsul_id` | Reference (`kapsuller`) | Show column: `kapsul_id` |
| `kapsul_adimlari` | `egitim_id` | Reference (`egitimler`) | Show column: `egitim_id` |
| `oturumlar` | `egitim_id` | Reference (`egitimler`) | Show column: `egitim_id` |

### Yayın Kontrolü İçin Yardımcı Formül Sütunu (Önerilen)
`egitimler` tablosuna `yayin_hazir` adında bir formül sütunu ekleyip şu Python formülünü yazabilirsiniz:

```python
len(egitim_yetkinlik.lookupRecords(egitim_id=$egitim_id, agirlik="birincil")) > 0
```

Bu sütun `False` dönen bir eğitimi `yayinda` durumuna almayın (alsanız bile Lookbook derlemesi Türkçe hata verip yayını durdurur).

---

## 4. Erişim Kuralları (İK ve Akademi Ayrımı)

Grist'te **Access Rules** menüsünden:
- İK kullanıcı grubuna `unvanlar` ve `rol_profilleri` tablolarında yazma, diğerlerinde okuma yetkisi verin.
- Akademi ekibine `egitimler`, `egitim_yetkinlik`, `kapsuller`, `kapsul_adimlari` ve `oturumlar` tablolarında yazma yetkisi verin.

---

## 5. API Anahtarı Alma ve Lookbook'a Bağlama

1. Grist sağ üst profil simgesi → **Profile Settings → API → Create API Key** ile anahtarı kopyalayın.
2. `Akademi - Katalog` belgesini açın; adres çubuğundaki `/doc/<DOC_ID>/...` kısmındaki belge kimliğini (`GRIST_DOC_ID`) kopyalayın.
3. **Yerelde test için:** Proje kökünde `.env.example` dosyasını `.env` olarak kopyalayıp değerleri doldurun, sonra `npm run veri` çalıştırın.
4. **GitHub Actions gece yayını için:** GitHub deposunda **Settings → Secrets and variables → Actions** altına `GRIST_URL`, `GRIST_DOC_ID` ve `GRIST_API_KEY` olarak ekleyin.

---

## 6. Grist Kurmadan Toplu Excel / CSV Güncellemesi

Grist henüz hazır değilse, `data/templates/*.csv` dosyalarını Excel'de doldurup bir klasöre kaydedin ve tek komutla Lookbook'u güncelleyin:

```bash
npm run csv-aktar -- --kaynak ./benim-csv-klasorum
```

Komut tüm kuralları denetler, hata varsa satır numarasıyla bildirir; hata yoksa Lookbook verisini günceller.
