# Akademi Lookbook — Neyi Nereden Güncellersiniz?

Proje klasöründeki numaralı Türkçe klasörlerin haritası (içindeki dosyalar gerçek sistem dosyalarına doğrudan bağlıdır):

| Klasör | Ne İşe Yarar? |
|---|---|
| **`01_TEMA_RENK_VE_AYARLAR`** | Marka adı, sezon adı (`2027 İlkbahar`), kurumsal renkler, arama eşiği, webhook adresleri ve tüm buton/kart görünümleri. |
| **`02_ICERIK_EKLE_SIL_GUNCELLE`** | Eğitim, yetkinlik, unvan, kapsül ve oturum ekleme / silme / düzenleme (`01_katalog_json_ekle_sil_duzenle`), Excel/CSV şablonları (`02_excel_csv_sablonlari`) ve değişiklik sonrası çift tıklanacak `04_degisiklikleri_uygula.command`. |
| **`03_EKRANLAR_VE_BUTONLAR`** | Her ekranın metinleri ve butonları (`01_stil_testi` … `11_basili_a4_qr`, üst menü ve eğitim kartı butonları). |
| **`04_YUKLEME_YAYIN_VE_REHBERLER`** | Grist kurulum rehberi, Activepieces/Teams akışları, veri sözlüğü ve gece otomatik yayın ayarları. |

> **İpucu:** İçerik dosyalarında bir değişiklik yaptığınızda `02_ICERIK_EKLE_SIL_GUNCELLE/04_degisiklikleri_uygula.command` dosyasına çift tıklamanız yeterlidir; sistem veriyi doğrular, arama vektörlerini yeniler ve uygulamayı günceller.
