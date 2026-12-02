# Veri Sözlüğü ve Öneri Motoru Kuralları

Bu belge, Akademi Lookbook'un veri modelini, kodlama ilkelerini ve öneri hesaplama formüllerini tanımlar.

---

## 1. Üç Bölge Ayrımı (KVKK Tasarımı)

1. **Katalog Bölgesi (Lookbook okur — kişisel veri YOK):** Aşağıdaki 8 tablo. Statik siteye yalnızca bunlar girer.
2. **Kişi Bölgesi (yalnızca İK ve Akademi — Lookbook OKUMAZ):** `calisan`, `gelisim_alani`, `talep`, `tamamlama`. Performans notu, ücret ve disiplin kaydı sisteme hiç girmez.
3. **Sinyal Bölgesi (anonim):** `arama`, `bulunamadi`, `favori`, `tanitim_izlendi`, `kapsul_acildi`. Sicil numarası, e-posta ve IP tutulmaz.

---

## 2. Katalog Tabloları ve Alanlar

Tüm alan adları ASCII ve küçük harftir.

### `yetkinlikler`
| Alan | Tip / Kurallar | Açıklama |
|---|---|---|
| `kod` | `MUS-01` biçimi, benzersiz | Kalıcı yetkinlik kimliği; değiştirilmez ve yeniden kullanılmaz. |
| `ad` | Metin | Yetkinlik adı. |
| `aile` | `Müşteri`, `Ürün`, `Operasyon`, `Liderlik` | Yetkinlik ailesi (kart renk grubunu belirler). |
| `tanim` | Metin | Kısa tanım. |
| `seviye_1`, `seviye_2`, `seviye_3` | Metin | Her seviye için tek cümlelik gözlemlenebilir davranış (`1 Tanır · 2 Uygular · 3 Aktarır`). |
| `esco_uri` | Metin (boş olabilir) | Uluslararası ESCO eşleştirme bağlantısı. |
| `surum` | Tam sayı (≥ 1) | Tanım değiştiğinde artırılır; geçmiş dönem kıyasını korur. |
| `durum` | `aktif` / `arsiv` | Kayıt silinmez, arşivlenir. |

### `unvanlar`
| Alan | Tip / Kurallar | Açıklama |
|---|---|---|
| `unvan_kodu` | Metin (ör. `SD-01`), benzersiz | Kalıcı unvan kodu. |
| `ad` | Metin | Unvan adı. |
| `tip` | `saha` / `merkez` | Çalışma ortamı. |
| `basamak` | Tam sayı (`1–5`) | Kariyer basamağı. |
| `sonraki_unvan` | `unvan_kodu` veya boş | Kariyer sıçraması kapsüllerinde varsayılan hedef rol. |

### `rol_profilleri`
| Alan | Tip / Kurallar | Açıklama |
|---|---|---|
| `unvan_kodu` | `unvanlar` referansı | İlgili unvan. |
| `yetkinlik_kodu` | `yetkinlikler` referansı | Beklenen yetkinlik. |
| `hedef_seviye` | Tam sayı (`1–3`) | Rolün beklediği yetkinlik seviyesi. |
| `kritiklik` | `zorunlu` / `onerilen` | Puanlamada `zorunlu = 2`, `onerilen = 1` ağırlık alır. |

> **Öneri kuralı:** Her unvanda 5–8 yetkinlik olması önerilir; dışına çıkılırsa doğrulama uyarı verir.

### `egitimler`
| Alan | Tip / Kurallar | Açıklama |
|---|---|---|
| `egitim_id` | `EGT-001` biçimi, benzersiz | Kalıcı eğitim kimliği. |
| `ad`, `ozet` | Metin | Eğitim başlığı ve kısa özeti. |
| `kazanimlar` | Metin listesi (CSV'de `;` ile ayrılır) | En az 1 kazanım maddesi. |
| `tur` | `sinif`, `online`, `mikro`, `is_basinda` | Eğitim türü. |
| `sure_saat` | Sayı (`> 0`) | Saat cinsinden süre (ör. `0.5` = 30 dk). |
| `format` | Metin | Ekranda görünen format açıklaması. |
| `kaynak` | `ic` / `dis` | İç veya dış eğitim kaynağı. |
| `saglayici` | Metin | İç akademi birimi veya dış kurum. |
| `hedef_kitle` | Metin | Hedeflenen çalışan grubu. |
| `tanitim_linki` | Metin (boş olabilir) | Prova kabini video linki; boşsa uyarı üretir. |
| `enocta_id` | Metin | Mevcut LMS'teki karşılık kodu. |
| `sezon` | Metin | Ör. `2027 İlkbahar`. |
| `durum` | `taslak`, `yayinda`, `arsiv` | Sitede yalnızca `yayinda` eğitimler görünür. |

### `egitim_yetkinlik`
| Alan | Tip / Kurallar | Açıklama |
|---|---|---|
| `egitim_id` | `egitimler` referansı | İlgili eğitim. |
| `yetkinlik_kodu` | `yetkinlikler` referansı | Kazandırılan yetkinlik. |
| `kazandirdigi_seviye` | Tam sayı (`1–3`) | Eğitimin taşıdığı hedef seviye. |
| `agirlik` | `birincil` / `ikincil` | Yayındaki her eğitimin en az 1 `birincil` satırı olmalıdır (yoksa derleme hata verir). |
| `on_kosul_egitim` | `egitim_id` veya boş | Tamamlanmadıysa eğitim listede *"Önce şunu al: ..."* kilidiyle görünür. |

### `kapsuller` ve `kapsul_adimlari`
- **`kapsuller`:** `kapsul_id` (`KPS-01`), `ad`, `tip` (`hizli_kazanim` / `derin_uzmanlik` / `kariyer_sicramasi`), `hedef_unvan`, `aciklama`.
- **`kapsul_adimlari`:** `kapsul_id`, `sira` (≥ 1), `egitim_id`. Her kapsülde 2–5 adım önerilir.

### `oturumlar`
- `oturum_id`, `egitim_id`, `tarih` (`YYYY-AA-GG`), `lokasyon`, `kontenjan` (≥ 1), `kalan` (`0 ≤ kalan ≤ kontenjan`). Sahte kıtlık üretilmez; ekranda yalnızca buradaki gerçek kontenjan gösterilir.

---

## 3. Öneri Motoru Formülü (`src/engine/`)

1. **Yetkinlik açığı:** `acik(y) = max(0, hedef_seviye(y) − mevcut(y))`; `agirlik = zorunlu ? 2 : 1`.
2. **Eğitim puanı:** `acik(y) > 0` ve `kazandirdigi_seviye > mevcut(y)` olan her eşleme için:
   $$\text{katkı} = \text{açık}(y) \times \text{ağırlık} \times (\text{birincil} ? 1 : 0.5)$$
3. **Eleme ve kilit:** Tamamlanmış, taslak/arşiv veya mevcut seviyenin altında/eşitindeki eğitimler elenir. Ön koşulu eksik eğitim elenmez; puanı hesaplanır ama arayüzde *"Önce şunu al: ..."* kilidiyle gösterilir.
4. **Kapsül puanı:** Adımlardaki eğitim puanlarının toplamıdır. `kariyer_sicramasi` kapsüllerinde açıklar kullanıcının **hedef unvan** profilinden hesaplanır.
5. **Derin link:** `#/vitrin?oneri=EGT-014,EGT-022` yalnızca eğitim kodları taşır; kişisel veri içermez.
