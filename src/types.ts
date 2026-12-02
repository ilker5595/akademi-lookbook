import type { z } from 'zod';
import type {
  yetkinlikSemasi,
  unvanSemasi,
  rolProfiliSemasi,
  egitimSemasi,
  egitimYetkinlikSemasi,
  kapsulSemasi,
  kapsulAdimiSemasi,
  oturumSemasi,
} from './data/schema.ts';

export type Yetkinlik = z.infer<typeof yetkinlikSemasi>;
export type Unvan = z.infer<typeof unvanSemasi>;
export type RolProfili = z.infer<typeof rolProfiliSemasi>;
export type Egitim = z.infer<typeof egitimSemasi>;
export type EgitimYetkinlik = z.infer<typeof egitimYetkinlikSemasi>;
export type Kapsul = z.infer<typeof kapsulSemasi>;
export type KapsulAdimi = z.infer<typeof kapsulAdimiSemasi>;
export type Oturum = z.infer<typeof oturumSemasi>;

export interface Bulgu {
  dosya: string;
  satir: number;
  kimlik?: string;
  mesaj: string;
}

export interface Katalog {
  ornek: boolean;
  olusturma?: string;
  yetkinlikler: Yetkinlik[];
  unvanlar: Unvan[];
  rol_profilleri: RolProfili[];
  egitimler: Egitim[];
  egitim_yetkinlik: EgitimYetkinlik[];
  kapsuller: Kapsul[];
  kapsul_adimlari: KapsulAdimi[];
  oturumlar: Oturum[];
  yetkinlikByKod: Map<string, Yetkinlik>;
  unvanByKod: Map<string, Unvan>;
  egitimById: Map<string, Egitim>;
  eslesmeByEgitim: Map<string, EgitimYetkinlik[]>;
  adimlarByKapsul: Map<string, KapsulAdimi[]>;
  oturumByEgitim: Map<string, Oturum[]>;
}
