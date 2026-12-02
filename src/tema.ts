import { MARKA } from './config.ts';

/** MARKA.renkler değerlerini belge köküne CSS değişkeni olarak basar */
export function temaUygula(): void {
  if (typeof document === 'undefined') return;
  const kok = document.documentElement;
  const r = MARKA.renkler;

  kok.style.setProperty('--renk-zemin', r.zemin);
  kok.style.setProperty('--renk-metin', r.metin);
  kok.style.setProperty('--renk-ikincil-metin', r.ikincilMetin);
  kok.style.setProperty('--renk-vurgu', r.vurgu);
  kok.style.setProperty('--renk-vurgu-zemin', r.vurguZemin);
  kok.style.setProperty('--renk-cizgi', r.cizgi);
  kok.style.setProperty('--renk-aile-musteri', r.aileMusteri);
  kok.style.setProperty('--renk-aile-urun', r.aileUrun);
  kok.style.setProperty('--renk-aile-operasyon', r.aileOperasyon);
  kok.style.setProperty('--renk-aile-liderlik', r.aileLiderlik);
}
