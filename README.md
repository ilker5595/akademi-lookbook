# Akademi Lookbook (Faz 1)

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
- `npm test`: Vitest birim testlerini çalıştırır.
- `npm run build`: Veriyi hazırlar, TypeScript derler ve `dist/` çıktısını üretir.
