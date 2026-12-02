#!/bin/zsh
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
cd "/Users/ilkererdogan/.gemini/antigravity/scratch/akademi-lookbook" || exit 1
echo "=== Katalog doğrulanıyor ve Lookbook güncelleniyor... ==="
npm run build
echo ""
if [ $? -eq 0 ]; then
  echo "Tamamlandı! Tarayıcıyı yenileyebilir veya masaüstündeki Akademi Lookbook uygulamasını açabilirsiniz."
else
  echo "Hata bulundu! Yukarıdaki satır numarasını kontrol edip tekrar çalıştırın."
fi
echo ""
read "?Kapatmak için Enter tuşuna basın..."
