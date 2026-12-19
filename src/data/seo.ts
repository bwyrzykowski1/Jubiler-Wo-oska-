export type SeoTabId = 'galeria' | 'o-pracowni' | 'cennik' | 'opinie' | 'dojazd' | 'kontakt';

export interface TabSeoMetadata {
  tab: SeoTabId;
  path: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  keywords: string;
}

export const TAB_SEO_METADATA: Record<SeoTabId, TabSeoMetadata> = {
  galeria: {
    tab: 'galeria',
    path: '/',
    title: 'Jubiler Wołoska — Galeria pierścionków i naszyjników',
    description:
      'Odkryj ręcznie kute pierścionki i naszyjniki ze złota 585, platyny i kamieni szlachetnych w pracowni Jubiler Wołoska na Mokotowie.',
    ogTitle: 'Jubiler Wołoska — Galeria pierścionków i naszyjników',
    ogDescription:
      'Przeglądaj najnowsze wzory pierścionków zaręczynowych i naszyjników z brylantami, szafirami i szmaragdami według kruszcu i kamienia.',
    keywords:
      'jubiler warszawa, pracownia jubilerska mokotów, pierścionki zaręczynowe, naszyjniki złoto 585, jubiler wołoska',
  },
  'o-pracowni': {
    tab: 'o-pracowni',
    path: '/o-pracowni',
    title: 'Jubiler Wołoska — O pracowni, modelowaniu 3D i druku 3D',
    description:
      'Poznaj historię pracowni Jubiler Wołoska przy ul. Odyńca, techniki ręcznego złotnictwa, oprawę mikroskopową oraz modelowanie 3D i druk 3D biżuterii.',
    ogTitle: 'Jubiler Wołoska — O pracowni, złotnictwie i druku 3D biżuterii',
    ogDescription:
      'Kameralny warsztat złotniczy na Mokotowie. Ręczne kucie, modelowanie 3D (CAD), druk 3D w wosku i żywicy oraz oprawa kamieni szlachetnych.',
    keywords:
      'złotnik mokotów, modelowanie 3d biżuterii, druk 3d biżuterii warszawa, techniki jubilerskie, ręczne kucie złota',
  },
  cennik: {
    tab: 'cennik',
    path: '/cennik',
    title: 'Jubiler Wołoska — Cennik usług złotniczych',
    description:
      'Sprawdź orientacyjny cennik napraw złotniczych, lutowania, zmiany rozmiaru pierścionków oraz realizacji indywidualnych w pracowni Jubiler Wołoska.',
    ogTitle: 'Jubiler Wołoska — Cennik usług złotniczych i napraw',
    ogDescription:
      'Orientacyjny cennik lutowania, rodowania, powiększania pierścionków oraz prac autorskich na Mokotowie.',
    keywords:
      'cennik jubilera warszawa, naprawa biżuterii cena, zmiana rozmiaru pierścionka, lutowanie łańcuszka cena',
  },
  opinie: {
    tab: 'opinie',
    path: '/opinie',
    title: 'Jubiler Wołoska — Opinie klientów z Google Maps',
    description:
      'Przeczytaj zweryfikowane opinie klientów o pracowni Jubiler Wołoska na Mokotowie pobierane bezpośrednio z wizytówki Google Maps.',
    ogTitle: 'Jubiler Wołoska — Opinie klientów z Google Maps',
    ogDescription:
      'Sprawdź oceny i opinie klientów o naprawach złotniczych, biżuterii na zamówienie i modelowaniu 3D w pracowni Jubiler Wołoska.',
    keywords:
      'jubiler wołoska opinie, dobry jubiler mokotów opinie, pracownia jubilerska warszawa opinie google',
  },
  dojazd: {
    tab: 'dojazd',
    path: '/dojazd',
    title: 'Jubiler Wołoska — Dojazd i mapa pracowni Mokotów',
    description:
      'Wyznacz trasę w Google Maps do pracowni Jubiler Wołoska przy ul. Wołoskiej i Odyńca, pawilon 7 na Mokotowie w Warszawie.',
    ogTitle: 'Jubiler Wołoska — Dojazd Google Maps na Mokotów',
    ogDescription:
      'Sprawdź wskazówki dojazdu komunikacją miejską lub samochodem do pawilonu nr 7 na rogu Wołoskiej i Odyńca w Warszawie.',
    keywords:
      'jubiler wołoska dojazd, jubiler odyńca pawilon 7, mapa pracowni jubilerskiej mokotów',
  },
  kontakt: {
    tab: 'kontakt',
    path: '/kontakt',
    title: 'Jubiler Wołoska — Kontakt i telefon do jubilera',
    description:
      'Skontaktuj się bezpośrednio z mistrzem złotnikiem pod numerem +48 502 579 001, potwierdź wizytę i omów naprawę lub projekt biżuterii.',
    ogTitle: 'Jubiler Wołoska — Bezpośredni kontakt z pracownią',
    ogDescription:
      'Szybkie połączenie telefoniczne z pracownią (+48 502 579 001), adres punktu rzemieślniczego i godziny przyjęć na Mokotowie.',
    keywords:
      'jubiler wołoska telefon, kontakt złotnik warszawa, naprawa biżuterii mokotów kontakt',
  },
};

export function resolveTabFromPathname(pathname: string, hash = ''): SeoTabId {
  const cleanHash = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (cleanHash === 'o-pracowni') return 'o-pracowni';
  if (cleanHash === 'cennik') return 'cennik';
  if (cleanHash === 'opinie') return 'opinie';
  if (cleanHash === 'dojazd') return 'dojazd';
  if (cleanHash === 'kontakt') return 'kontakt';
  if (cleanHash === 'galeria') return 'galeria';

  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.endsWith('/o-pracowni')) return 'o-pracowni';
  if (clean.endsWith('/cennik')) return 'cennik';
  if (clean.endsWith('/opinie')) return 'opinie';
  if (clean.endsWith('/dojazd')) return 'dojazd';
  if (clean.endsWith('/kontakt')) return 'kontakt';
  return 'galeria';
}
