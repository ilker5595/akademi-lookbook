/** Türkçe yerel ayarına uygun küçük harf dönüşümü (İ/i, I/ı uyumlu) */
export function kucukHarf(metin: string): string {
  return metin.toLocaleLowerCase('tr-TR');
}

/** Türkçe yerel ayarına uygun büyük harf dönüşümü */
export function buyukHarf(metin: string): string {
  return metin.toLocaleUpperCase('tr-TR');
}
