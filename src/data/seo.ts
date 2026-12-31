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
    title: 'Jubiler Warszawa Mokotów | Jubiler Wołoska — Złotnik',
    description:
      'Polecany jubiler i złotnik w Warszawie na Mokotowie (ul. Wołoska / Odyńca, pawilon 7). Naprawa biżuterii, pierścionki, obrączki, przeróbka złota i druk 3D.',
    ogTitle: 'Jubiler Warszawa Mokotów | Jubiler Wołoska — Złotnik',
    ogDescription:
      'Polecany jubiler i złotnik w Warszawie na Mokotowie (ul. Wołoska / Odyńca, pawilon 7). Naprawa biżuterii na miejscu, wyroby ze złota i srebra, przeróbka złota i druk 3D.',
    keywords:
      'jubiler warszawa, najlepszy jubiler warszawa, dobry jubiler warszawa, jubiler mokotów, jubiler warszawa mokotów, złotnik warszawa, złotnik mokotów, pracownia jubilerska mokotów, naprawa biżuterii warszawa, naprawa biżuterii mokotów, lutowanie złota i srebra, przeróbka złota warszawa, pierścionki zaręczynowe warszawa, obrączki ślubne mokotów',
  },
  'o-pracowni': {
    tab: 'o-pracowni',
    path: '/o-pracowni',
    title: 'Złotnik Warszawa Mokotów — Jubiler Wołoska | Złoto, srebro, 3D',
    description:
      'Pracownia złotnicza Jubiler Wołoska przy ul. Wołoskiej i Odyńca w Warszawie. Ręczne złotnictwo, naprawy jubilerskie, przeróbka złota, sprzedaż biżuterii ze złota i srebra oraz druk 3D.',
    ogTitle: 'Jubiler Wołoska — Złotnik Warszawa Mokotów, złoto, srebro i druk 3D',
    ogDescription:
      'Kameralny warsztat złotniczy na Mokotowie. Naprawy biżuterii, wyroby ze złota i srebra, pierścionki zaręczynowe, obrączki ślubne, modelowanie 3D i druk 3D.',
    keywords:
      'złotnik warszawa, złotnik mokotów, jubiler warszawa mokotów, przeróbka złota warszawa, pierścionek zaręczynowy, obrączki ślubne, druk 3d biżuterii warszawa',
  },
  cennik: {
    tab: 'cennik',
    path: '/cennik',
    title: 'Naprawa biżuterii Warszawa Mokotów — Cennik | Jubiler Wołoska',
    description:
      'Cennik napraw jubilerskich w Warszawie na Mokotowie: lutowanie złotego i srebrnego łańcuszka, naprawa bransoletki i kolczyków, zmiana rozmiaru pierścionka, rodowanie.',
    ogTitle: 'Naprawa biżuterii i naprawy jubilerskie Warszawa Mokotów — Cennik',
    ogDescription:
      'Orientacyjny cennik napraw biżuterii ze złota i srebra: lutowanie łańcuszków, zmiana rozmiaru pierścionków, naprawa zapięć, rodowanie i grawerowanie.',
    keywords:
      'naprawa biżuterii warszawa, naprawa biżuterii warszawa mokotów, jubiler naprawa biżuterii warszawa, naprawy jubilerskie warszawa, lutowanie łańcuszka warszawa, zmiana rozmiaru pierścionka',
  },
  opinie: {
    tab: 'opinie',
    path: '/opinie',
    title: 'Jubiler Wołoska — Opinie klientów (Warszawa Mokotów)',
    description:
      'Przeczytaj opinie klientów o pracowni Jubiler Wołoska na Mokotowie (ul. Wołoska / Odyńca) — naprawy jubilerskie, sprzedaż biżuterii ze złota i srebra oraz usługi złotnicze.',
    ogTitle: 'Jubiler Wołoska — Opinie klientów (Warszawa Mokotów)',
    ogDescription:
      'Sprawdź opinie klientów o naprawach biżuterii, lutowaniu, zmianie rozmiaru pierścionków i biżuterii ze złota oraz srebra w pracowni Jubiler Wołoska.',
    keywords:
      'jubiler wołoska opinie, dobry jubiler mokotów opinie, polecany złotnik warszawa, naprawa biżuterii warszawa opinie',
  },
  dojazd: {
    tab: 'dojazd',
    path: '/dojazd',
    title: 'Dojazd — Jubiler Wołoska (Warszawa, ul. A. E. Odyńca, pawilon 7)',
    description:
      'Wyznacz trasę w Google Maps do pracowni Jubiler Wołoska (Warszawa Mokotów, róg ul. Wołoskiej i Antoniego Edwarda Odyńca, pawilon 7, blisko metra Racławicka i Wierzbno).',
    ogTitle: 'Dojazd do Jubiler Wołoska — Warszawa Mokotów, pawilon 7',
    ogDescription:
      'Wskazówki dojazdu tramwajem, metrem M1 (Racławicka / Wierzbno) lub samochodem do pawilonu nr 7 na rogu Wołoskiej i Odyńca.',
    keywords:
      'jubiler wołoska warszawa antoniego edwarda odyńca, jubiler odyńca pawilon 7, jubiler bazarek wołoska, złotnik mokotów dojazd',
  },
  kontakt: {
    tab: 'kontakt',
    path: '/kontakt',
    title: 'Kontakt — Jubiler Wołoska Warszawa Mokotów (+48 502 579 001)',
    description:
      'Skontaktuj się z pracownią Jubiler Wołoska (+48 502 579 001) w sprawie naprawy biżuterii, sprzedaży wyrobów ze złota i srebra lub projektu na zamówienie. Mokotów, pawilon 7.',
    ogTitle: 'Kontakt z pracownią Jubiler Wołoska — Warszawa Mokotów',
    ogDescription:
      'Bezpośredni telefon do złotnika (+48 502 579 001), adres pawilonu nr 7 przy ul. Wołoskiej / Odyńca oraz godziny otwarcia na Mokotowie.',
    keywords:
      'jubiler wołoska telefon, kontakt złotnik warszawa, naprawa biżuterii mokotów kontakt, jubiler warszawa godziny otwarcia',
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
