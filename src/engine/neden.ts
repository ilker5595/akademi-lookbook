import type { KatkiDetayi } from './puan.ts';

export function nedenCumlesi(
  katki?: KatkiDetayi,
  secenek?: { kariyer?: boolean }
): string {
  if (!katki) {
    return 'Bu eğitim rolündeki temel yetkinlikleri destekler.';
  }
  const baslik = secenek?.kariyer ? 'Hedef rolün' : 'Rolün';
  const mevcutIfade =
    katki.mevcut === 0
      ? 'sen henüz başlangıçtasın'
      : `sen ${katki.mevcut} seviyesindesin`;

  return `${baslik} ${katki.yetkinlikAd} için seviye ${katki.hedef} bekliyor, ${mevcutIfade}. Bu eğitim seni ${katki.kazandirdigi} seviyesine taşır.`;
}
