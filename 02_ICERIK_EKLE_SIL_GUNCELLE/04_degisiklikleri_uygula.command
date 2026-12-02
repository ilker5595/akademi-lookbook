#!/bin/zsh
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
cd "/Users/ilkererdogan/.gemini/antigravity/scratch/akademi-lookbook" || exit 1

echo "1/3 — Katalog doğrulanıyor ve yerel uygulama güncelleniyor..."
npm run build
if [ $? -ne 0 ]; then
  echo ""
  echo "Hata bulundu! Yukarıdaki satır numarasını düzeltip tekrar deneyin."
  read "?Kapatmak için Enter tuşuna basın..."
  exit 1
fi

echo ""
echo "2/3 — Değişiklikler GitHub'a gönderiliyor..."
if [ -n "$(git status --porcelain)" ]; then
  git add -A
  git commit -m "Katalog/tema güncellemesi ($(date '+%Y-%m-%d %H:%M'))"
fi

if git push origin main; then
  echo ""
  echo "3/3 — Tamamlandı!"
  echo "- Masaüstündeki Akademi Lookbook.app hemen güncellendi (internetsiz de çalışır)."
  echo "- GitHub'a gönderildi; canlı site ve Teams sekmesi ~1 dakika içinde otomatik yenilenecek."
else
  echo ""
  echo "Yerel uygulama güncellendi (internetsiz çalışır). İnternet geldiğinde tekrar çalıştırırsanız GitHub ve canlı site de eşitlenir."
fi
echo ""
read "?Kapatmak için Enter tuşuna basın..."
