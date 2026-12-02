export type Rota =
  | { sayfa: 'giris' }
  | { sayfa: 'vitrin'; hamHash: string }
  | { sayfa: 'kapsul'; id: string }
  | { sayfa: 'egitim'; id: string }
  | { sayfa: 'kiyasla'; hamHash: string }
  | { sayfa: 'koleksiyon' }
  | { sayfa: 'sepet' }
  | { sayfa: 'gardirop' }
  | { sayfa: 'yonetici' }
  | { sayfa: 'akademi' }
  | { sayfa: 'basili' };

export function rotaAyristir(hash: string): Rota {
  const temiz = (hash || '').replace(/^#/, '');
  const [yol] = temiz.split('?');
  const parcalar = yol.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);

  if (parcalar.length === 0) return { sayfa: 'giris' };
  const ilk = parcalar[0];

  if (ilk === 'vitrin') return { sayfa: 'vitrin', hamHash: hash };
  if (ilk === 'kapsul' && parcalar[1]) {
    return { sayfa: 'kapsul', id: decodeURIComponent(parcalar[1]) };
  }
  if (ilk === 'egitim' && parcalar[1]) {
    return { sayfa: 'egitim', id: decodeURIComponent(parcalar[1]) };
  }
  if (ilk === 'kiyasla') return { sayfa: 'kiyasla', hamHash: hash };
  if (ilk === 'koleksiyon') return { sayfa: 'koleksiyon' };
  if (ilk === 'sepet') return { sayfa: 'sepet' };
  if (ilk === 'gardirop') return { sayfa: 'gardirop' };
  if (ilk === 'yonetici') return { sayfa: 'yonetici' };
  if (ilk === 'akademi') return { sayfa: 'akademi' };
  if (ilk === 'basili') return { sayfa: 'basili' };

  return { sayfa: 'vitrin', hamHash: hash };
}

export function git(hedefHash: string): void {
  window.location.hash = hedefHash;
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}
