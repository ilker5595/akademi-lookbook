# Akademi Lookbook

Yetkinlik bazlı, rol profiline göre kişiselleşen statik eğitim kataloğu prototipi.

## Kurulum ve Komutlar

```bash
npm install
npm test
npm run dogrula
npm run dev
```

- `npm run veri`: `data/sample/*.json` dosyalarını doğrular ve `public/data/catalog.json` çıktısını üretir.
- `npm run dogrula`: Yalnızca şema ve çapraz referans doğrulaması çalıştırır.
- `npm run csv-aktar -- --kaynak <csv-klasoru>`: Excel/Grist'ten dışa aktarılan 8 CSV tablosunu toplu olarak doğrular, JSON dosyalarını ve `public/data/catalog.json` çıktısını tek komutla günceller.
- `npm test`: Vitest birim testlerini çalıştırır.
- `npm run build`: Veriyi hazırlar, TypeScript derler ve `dist/` çıktısını üretir.
