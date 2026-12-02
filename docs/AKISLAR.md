# Otomasyon Akışları Rehberi (Activepieces & Teams Workflows)

Lookbook yalnızca statik bir vitrindir; talep onayları, hatırlatmalar ve haftalık özetler **Activepieces** (Yol A — şirket sunucusu / bulut) veya **Teams Workflows** (Yol B — ek sunucu olmadan Microsoft 365 içi) tarafından yürütülür.

---

## Lookbook'tan Gelen Webhook Paketleri

`src/config.ts` içinde `DEMO_MODU = false` yapılıp webhook adresleri girildiğinde Lookbook yalnızca iki tür JSON gönderir:

### 1. Sepet (Talep) Paketi (`SEPET_WEBHOOK_URL`)
```json
{
  "tur": "talep",
  "zaman": "2026-12-02T09:15:00.000Z",
  "egitim_idler": ["EGT-003", "EGT-005"],
  "kapsul_id": null,
  "unvan_kodu": "SD-01",
  "hedef_unvan": "MMY-01",
  "not": "Vardiyaya uygun oturuma katılmak istiyorum.",
  "stil_testi": { "MUS-01": 1, "MUS-02": 1, "URN-01": 1 }
}
```

### 2. Toplu Anonim Sinyal Paketi (`SINYAL_WEBHOOK_URL`)
En sık 30 saniyede bir gönderilir; sicil, e-posta veya IP içermez:
```json
{
  "tur": "sinyal",
  "olaylar": [
    { "olay": "arama", "zaman": "2026-12-02T09:14:10.000Z", "unvan_kodu": "SD-01", "deger": "stok sayımı" },
    { "olay": "bulunamadi", "zaman": "2026-12-02T09:14:11.000Z", "unvan_kodu": "SD-01", "deger": "stok sayımı" }
  ]
}
```

---

## Beş Temel Akışın Adım Adım Kurulumu

### Akış 1: Sepet → Yönetici Onay Kartı → Talep Tablosu
- **Tetikleyici:**
  - *Activepieces:* `Catch Webhook` (URL'yi `SEPET_WEBHOOK_URL` içine yapıştırın).
  - *Teams Workflows:* `When a Teams webhook request is received`.
- **Adımlar:**
  1. Gelen `egitim_idler` listesini döngüye alın.
  2. Yöneticiye Teams üzerinden **Adaptive Card** (Onayla / Sonraya Bırak) gönderin.
  3. Onaylanırsa Grist'teki `Akademi - Kişi ve Talepler` belgesinin `talep` tablosuna (Yol B'de Microsoft Lists `Talepler` listesine) yeni satır ekleyin: `egitim`, `unvan_kodu`, `not`, `durum = "Onaylandı"`, `kaynak = "sepet"`.
  4. Çalışana Teams'ten *"Talebin onaylandı, grup planlandığında bilgilendirileceksin"* mesajı atın.

### Akış 2: Grup Açılabilir Uyarısı (Eşik: 10 Talep)
- **Tetikleyici:** Her gün saat 09:00'da (`Schedule`) veya `talep` tablosuna yeni satır eklendiğinde.
- **Adımlar:**
  1. `talep` tablosunda `durum = "Onaylandı"` kayıtlarını `egitim + bölge` bazında gruplayıp sayın.
  2. Sayı **10 veya üzerine** çıkan (ve henüz bildirilmemiş) grupları filtreleyin.
  3. Akademi Teams kanalına kart atın: *"Marmara bölgesinde EGT-003 için 14 onaylı talep birikti; yeni oturum açılabilir."*

### Akış 3: Oturum Hatırlatması (3 Gün ve 1 Gün Önce)
- **Tetikleyici:** Her sabah 08:30 (`Schedule`).
- **Adımlar:**
  1. `oturumlar` tablosunda tarihi `bugün + 3 gün` veya `bugün + 1 gün` olan oturumları çekin.
  2. Bu oturuma bağlı `talep` kayıtlarındaki katılımcılara Teams mesajı / e-posta gönderin: tarih, lokasyon (veya Enocta linki) ve kısa hazırlık notu.

### Akış 4: Eğitim Sonrası 3 Soruluk Anket + 30 Gün Sonra Yönetici Davranış Anketi
- **Tetikleyici:** `tamamlama` tablosuna Enocta tamamlama kaydı eklendiğinde.
- **Adımlar:**
  1. **Hemen:** Katılımcıya 3 soruluk kısa Grist Form / Microsoft Forms linki gönderin (Uygulanabilirlik, Eğitmen/İçerik, Tavsiye).
  2. **30 gün bekle (`Delay 30 days`):** Katılımcının yöneticisine tek soruluk davranış gözlemi kartı gönderin (*"Bu eğitimden sonra ilgili yetkinlik davranışını sahada gözlemlediniz mi?"*). Cevap `tamamlama.davranis_anketi_30g` alanına yazılır.

### Akış 5: Her Pazartesi Akademi Haftalık İhtiyaç Özeti
- **Tetikleyici:** Her Pazartesi 08:45 (`Schedule`).
- **Adımlar:**
  1. Son 7 günün `sinyal` kayıtlarından en çok `bulunamadi` üreten ilk 5 arama terimini alın.
  2. `talep` tablosundan en çok talep gören ilk 5 eğitimi ve eşiği aşan bölgeleri toplayın.
  3. Akademi Teams kanalına tek bir özet mesajı gönderin.

---

## Tarayıcıdan Webhook Gönderiminde CORS Notu ve Test Adımları

> **Durum Notu:** Bu prototip hazırlanırken canlı bir Activepieces veya Teams Workflows webhook adresi verilmediği için gerçek tenant üzerinde canlı CORS denemesi yapılmadı; tahmin yürütülmüyor. İlk canlı webhook adresiniz oluştuğunda aşağıdaki 2 dakikalık kontrolü yapın:

1. `src/config.ts` içinde `DEMO_MODU = false` yapıp test webhook adresini girin.
2. Tarayıcı Geliştirici Araçları → **Network** sekmesinde `POST` isteğinin durumunu izleyin:
   - **Activepieces:** `Catch Webhook` uç noktaları genelde `OPTIONS` ön isteğine izin verir; şirket sunucusunda ters vekil (Nginx/Ingress) varsa `Access-Control-Allow-Origin` ve `Access-Control-Allow-Headers: Content-Type` başlıklarının açık olduğundan emin olun.
   - **Teams Workflows:** Power Automate / Teams webhook uç noktaları tarayıcıdan doğrudan `application/json` gönderiminde CORS ön isteğini (`OPTIONS`) reddedebilir.
3. **CORS engeli görülürse çalışan 2 alternatif:**
   - **Alternatif 1 (kod tarafında basit istek):** `fetch` çağrısında `Content-Type: text/plain;charset=UTF-8` kullanmak (preflight tetiklemez; akış tarafında gelen metin `JSON.parse` / `json()` ile ayrıştırılır).
   - **Alternatif 2 (kurumsal canlıda en temiz yol):** İntranet web sunucusunda `/api/webhook/*` yolunu Activepieces/Teams adresine tek satırlık reverse-proxy ile yönlendirmek (aynı origin olduğu için CORS hiç oluşmaz).
