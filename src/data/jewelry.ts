export type ProductCategory = string;

export type PreciousMetal =
  | 'Złoto żółte 585'
  | 'Złoto białe 585'
  | 'Złoto różowe 585'
  | 'Platyna 950'
  | 'Srebro 925';

export type GemstoneType = string;

export interface JewelryPiece {
  id: string;
  catalogNumber?: string;
  name: string;
  category: ProductCategory;
  metal: PreciousMetal;
  gemstone: GemstoneType;
  gemstoneSpecs: string;
  weightGrams: string;
  pricePLN?: number;
  leadTime: string;
  availability: 'Dostępny w pracowni' | 'Na zamówienie' | 'Pojedynczy egzemplarz';
  image: string;
  images?: string[];
  model3dUrl?: string;
  shortNote: string;
  craftDetails: string;
  isNew?: boolean;
}

export const MAX_PRODUCT_IMAGES = 3;

export function getPieceImages(piece: Pick<JewelryPiece, 'image' | 'images'>): string[] {
  const raw = Array.isArray(piece.images) && piece.images.length > 0
    ? piece.images
    : [piece.image];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const entry of raw) {
    const clean = String(entry || '').trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    result.push(clean);
    if (result.length >= MAX_PRODUCT_IMAGES) break;
  }
  if (result.length === 0 && piece.image?.trim()) {
    result.push(piece.image.trim());
  }
  return result;
}

export function getCatalogNumber(piece: JewelryPiece, fallbackIndex?: number): string {
  const clean = (piece.catalogNumber || '').trim();
  if (clean) return clean;
  const num = (fallbackIndex ?? 0) + 1;
  return `JW-${String(num).padStart(3, '0')}`;
}

export function suggestNextCatalogNumber(items: JewelryPiece[]): string {
  let maxNum = items.length;
  for (const item of items) {
    const match = (item.catalogNumber || '').match(/(\d+)/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `JW-${String(maxNum + 1).padStart(3, '0')}`;
}

export const DEFAULT_PRODUCT_CATEGORIES: ProductCategory[] = [
  'Pierścionki',
  'Naszyjniki',
  'Zaręczynowe',
  'Sygnety',
  'Zawieszki / Wisiorki',
  'Kolczyki',
];

export const PRODUCT_CATEGORIES: ('Wszystkie' | ProductCategory)[] = [
  'Wszystkie',
  ...DEFAULT_PRODUCT_CATEGORIES,
];

export function mergeProductCategories(
  configured?: string[],
  products?: Array<{ category: string }>
): string[] {
  const source =
    Array.isArray(configured) && configured.length > 0
      ? configured
      : DEFAULT_PRODUCT_CATEGORIES;
  const seen = new Set<string>();
  const result: string[] = [];

  const pushUnique = (raw: string) => {
    const clean = String(raw || '').trim();
    if (!clean) return;
    const key = clean.toLocaleLowerCase('pl-PL');
    if (key === 'wszystkie' || seen.has(key)) return;
    seen.add(key);
    result.push(clean);
  };

  for (const cat of source) {
    pushUnique(cat);
  }
  if (Array.isArray(products)) {
    for (const item of products) {
      pushUnique(item.category);
    }
  }

  return result.length > 0 ? result : [...DEFAULT_PRODUCT_CATEGORIES];
}

export const PRECIOUS_METALS: ('Wszystkie kruszce' | PreciousMetal)[] = [
  'Wszystkie kruszce',
  'Złoto żółte 585',
  'Złoto białe 585',
  'Złoto różowe 585',
  'Platyna 950',
  'Srebro 925',
];

export const DEFAULT_GEMSTONE_TYPES: GemstoneType[] = [
  'Diament / Brylant',
  'Szafir',
  'Szmaragd',
  'Rubin',
  'Tanzanit',
  'Opal',
  'Topaz',
  'Koral',
  'Kocie oko',
  'Perła naturalna',
  'Bez kamienia',
];

export const GEMSTONE_TYPES: ('Wszystkie kamienie' | GemstoneType)[] = [
  'Wszystkie kamienie',
  ...DEFAULT_GEMSTONE_TYPES,
];

export function mergeGemstoneTypes(
  configured?: string[],
  products?: Array<{ gemstone: string }>
): string[] {
  const source =
    Array.isArray(configured) && configured.length > 0
      ? configured
      : DEFAULT_GEMSTONE_TYPES;
  const seen = new Set<string>();
  const result: string[] = [];

  const pushUnique = (raw: string) => {
    const clean = String(raw || '').trim();
    if (!clean) return;
    const key = clean.toLocaleLowerCase('pl-PL');
    if (key === 'wszystkie kamienie' || seen.has(key)) return;
    seen.add(key);
    result.push(clean);
  };

  for (const gem of source) {
    pushUnique(gem);
  }
  if (Array.isArray(products)) {
    for (const item of products) {
      pushUnique(item.gemstone);
    }
  }

  return result.length > 0 ? result : [...DEFAULT_GEMSTONE_TYPES];
}

export const HERO_IMAGE = '/src/assets/images/hero_atelier_showcase_1794550928029.jpg';
export const WORKSHOP_BENCH_IMAGE = '/src/assets/images/atelier_craft_bench_1794550928298.jpg';

export const JEWELRY_COLLECTION: JewelryPiece[] = [
  {
    id: 'local-1798636002385',
    catalogNumber: 'JW-010',
    name: 'Sygnet z kocim okiem i żłobioną szyną',
    category: 'Sygnety',
    metal: 'Złoto żółte 585',
    gemstone: 'Kocie oko',
    gemstoneSpecs: 'Kocie oko',
    weightGrams: '—',
    leadTime: '10–14 dni roboczych',
    availability: 'Dostępny w pracowni',
    image: '/assets/catalog/jw-010-1.jpg',
    images: [
      '/assets/catalog/jw-010-1.jpg',
      '/assets/catalog/jw-010-2.jpg',
      '/assets/catalog/jw-010-3.jpg',
    ],
    shortNote:
      'Czysta smuga światła przecina głęboką czerń owalnego kaboszonu jak nocny horyzont, a równoległe żłobienia ramion prowadzą ciepłe refleksy złota wprost ku czarnemu lustru.',
    craftDetails:
      'Czysta smuga światła przecina głęboką czerń owalnego kaboszonu jak nocny horyzont, a równoległe żłobienia ramion prowadzą ciepłe refleksy złota wprost ku czarnemu lustru.',
    isNew: true,
  },
  {
    id: 'local-1798635765036',
    catalogNumber: 'JW-009',
    name: 'Pierścionek art déco z ażurową ramą i perełkowaniem',
    category: 'Pierścionki',
    metal: 'Srebro 925',
    gemstone: 'Diament / Brylant',
    gemstoneSpecs: 'Diament / Brylant',
    weightGrams: '—',
    leadTime: '10–14 dni roboczych',
    availability: 'Pojedynczy egzemplarz',
    image: '/assets/catalog/jw-009-1.jpg',
    images: [
      '/assets/catalog/jw-009-1.jpg',
      '/assets/catalog/jw-009-2.jpg',
      '/assets/catalog/jw-009-3.jpg',
    ],
    shortNote:
      'Geometryczna rama z delikatnym żebrowaniem i perełkowaniem otula centralny brylant jak architektoniczny portal światła, a dzielone ramiona z mikrokamieniami prowadzą wzrok w stronę ażurowej galerii nad czarnym lustrem.',
    craftDetails:
      'Geometryczna rama z delikatnym żebrowaniem i perełkowaniem otula centralny brylant jak architektoniczny portal światła, a dzielone ramiona z mikrokamieniami prowadzą wzrok w stronę ażurowej galerii nad czarnym lustrem.',
    isNew: true,
  },
  {
    id: 'local-1798635612893',
    catalogNumber: 'JW-008',
    name: 'Wiszące opale w skręcanej ramie z filigranem',
    category: 'Kolczyki',
    metal: 'Złoto żółte 585',
    gemstone: 'Opal',
    gemstoneSpecs: 'Opal',
    weightGrams: '—',
    leadTime: '10–14 dni roboczych',
    availability: 'Na zamówienie',
    image: '/assets/catalog/jw-008-1.jpg',
    images: ['/assets/catalog/jw-008-1.jpg'],
    shortNote:
      'Opalizujące tafle kamieni migoczą jak zorza zamknięta w skręconym warkoczu złota, a perełkowane zawieszki opadają niczym krople światła nad czarnym lustrem.',
    craftDetails:
      'Opalizujące tafle kamieni migoczą jak zorza zamknięta w skręconym warkoczu złota, a perełkowane zawieszki opadają niczym krople światła nad czarnym lustrem.',
    isNew: true,
  },
  {
    id: 'local-1798635474473',
    catalogNumber: 'JW-007',
    name: 'Filigranowa zawieszka z rubinem i perełkowaniem',
    category: 'Zawieszki / Wisiorki',
    metal: 'Złoto żółte 585',
    gemstone: 'Rubin',
    gemstoneSpecs: 'Rubin',
    weightGrams: '—',
    leadTime: '10–14 dni roboczych',
    availability: 'Na zamówienie',
    image: '/assets/catalog/jw-007-1.jpg',
    images: ['/assets/catalog/jw-007-1.jpg'],
    shortNote:
      'Głęboka czerwień owalnego rubinu płonie w sercu koronkowego filigranu, a drobne, chłodne kamienie rozświetlają perełkowane łuki niczym szron na ciepłym złocie.',
    craftDetails:
      'Głęboka czerwień owalnego rubinu płonie w sercu koronkowego filigranu, a drobne, chłodne kamienie rozświetlają perełkowane łuki niczym szron na ciepłym złocie.',
    isNew: true,
  },
  {
    id: 'local-1798635273494',
    catalogNumber: 'JW-006',
    name: 'Gałązka z perełkowaniem i brylantami',
    category: 'Pierścionki',
    metal: 'Złoto żółte 585',
    gemstone: 'Diament / Brylant',
    gemstoneSpecs: 'Diament / Brylant',
    weightGrams: '—',
    leadTime: '10–14 dni roboczych',
    availability: 'Na zamówienie',
    image: '/assets/catalog/jw-006-1.jpg',
    images: ['/assets/catalog/jw-006-1.jpg', '/assets/catalog/jw-006-2.jpg'],
    shortNote:
      'Delikatne gałązki ze złota rozplatają się jak żywy pęd światła, a każdy listek z perełkowaniem trzyma drobny brylant niczym kroplę rosy zawieszoną nad czarnym lustrem.',
    craftDetails:
      'Delikatne gałązki ze złota rozplatają się jak żywy pęd światła, a każdy listek z perełkowaniem trzyma drobny brylant niczym kroplę rosy zawieszoną nad czarnym lustrem.',
    isNew: true,
  },
  {
    id: 'local-1798635172703',
    catalogNumber: 'JW-005',
    name: 'Trylogia heksagonalna z filigranem',
    category: 'Pierścionki',
    metal: 'Złoto żółte 585',
    gemstone: 'Diament / Brylant',
    gemstoneSpecs: 'Diament / Brylant',
    weightGrams: '—',
    leadTime: '10–14 dni roboczych',
    availability: 'Na zamówienie',
    image: '/assets/catalog/jw-005-1.jpg',
    images: [
      '/assets/catalog/jw-005-1.jpg',
      '/assets/catalog/jw-005-2.jpg',
      '/assets/catalog/jw-005-3.jpg',
    ],
    shortNote:
      'Sześciokątne ramki z delikatnym perełkowaniem domykają brylanty jak architektoniczne klatki na światło, a ażurowy filigran szyny prowadzi refleksy niczym misterny ornament na tafli czarnego lustra.',
    craftDetails:
      'Sześciokątne ramki z delikatnym perełkowaniem domykają brylanty jak architektoniczne klatki na światło, a ażurowy filigran szyny prowadzi refleksy niczym misterny ornament na tafli czarnego lustra.',
    isNew: true,
  },
  {
    id: 'local-1798634934476',
    catalogNumber: 'JW-004',
    name: 'Owalny koral w falującej ramie',
    category: 'Pierścionki',
    metal: 'Srebro 925',
    gemstone: 'Koral',
    gemstoneSpecs: 'Koral',
    weightGrams: '—',
    leadTime: '10–14 dni roboczych',
    availability: 'Pojedynczy egzemplarz',
    image: '/assets/catalog/jw-004-1.jpg',
    images: [
      '/assets/catalog/jw-004-1.jpg',
      '/assets/catalog/jw-004-2.jpg',
      '/assets/catalog/jw-004-3.jpg',
    ],
    shortNote:
      'Ciepła, łososiowa kopuła koralu osadzona w gładkiej ramie spotyka tu dynamiczną, asymetryczną szynę — rzeźbiarskie wygięcia prowadzą światło jak fala po tafli czarnego lustra.',
    craftDetails:
      'Ciepła, łososiowa kopuła koralu osadzona w gładkiej ramie spotyka tu dynamiczną, asymetryczną szynę — rzeźbiarskie wygięcia prowadzą światło jak fala po tafli czarnego lustra.',
    isNew: true,
  },
  {
    id: 'local-1798634651051',
    catalogNumber: 'JW-003',
    name: 'Owalny opal w lustrzanej ramie',
    category: 'Pierścionki',
    metal: 'Złoto żółte 585',
    gemstone: 'Opal',
    gemstoneSpecs: 'Opal',
    weightGrams: 'Do potwierdzenia',
    leadTime: '10–14 dni roboczych',
    availability: 'Na zamówienie',
    image: '/assets/catalog/jw-003-1.jpg',
    images: [
      '/assets/catalog/jw-003-1.jpg',
      '/assets/catalog/jw-003-2.jpg',
      '/assets/catalog/jw-003-3.jpg',
    ],
    shortNote:
      'Głęboka toń opalu, w której turkus i zieleń migoczą jak podwodny pejzaż, została zamknięta w gładkiej, pełnej ramie ze złota — czysta, rzeźbiarska szyna podkreśla organiczny blask kamienia bez zbędnych detali.',
    craftDetails:
      'Głęboka toń opalu, w której turkus i zieleń migoczą jak podwodny pejzaż, została zamknięta w gładkiej, pełnej ramie ze złota — czysta, rzeźbiarska szyna podkreśla organiczny blask kamienia bez zbędnych detali.',
    isNew: true,
  },
  {
    id: 'local-1798634492868',
    catalogNumber: 'JW-002',
    name: 'Sygnet heraldyczny',
    category: 'Sygnety',
    metal: 'Złoto żółte 585',
    gemstone: 'Bez kamienia',
    gemstoneSpecs: 'Bez kamienia',
    weightGrams: 'Do potwierdzenia',
    leadTime: '10–14 dni roboczych',
    availability: 'Na zamówienie',
    image: '/assets/catalog/jw-002-1.jpg',
    images: [
      '/assets/catalog/jw-002-1.jpg',
      '/assets/catalog/jw-002-2.jpg',
      '/assets/catalog/jw-002-3.jpg',
    ],
    shortNote:
      'Płaskorzeźba o szlachetnym, lekko satynowanym dnie kontrastuje z lustrzaną ramą i płynną szyna — światło rzeźbi każdy detal herbu jak na historycznej pieczęci.',
    craftDetails:
      'Płaskorzeźba o szlachetnym, lekko satynowanym dnie kontrastuje z lustrzaną ramą i płynną szyna — światło rzeźbi każdy detal herbu jak na historycznej pieczęci.',
    isNew: true,
  },
  {
    id: 'local-1798633534805',
    catalogNumber: 'JW-001',
    name: 'Pierścionek z podwójną aureolą pavé',
    category: 'Pierścionki',
    metal: 'Złoto żółte 585',
    gemstone: 'Diament / Brylant',
    gemstoneSpecs: 'Do potwierdzenia',
    weightGrams: 'Do potwierdzenia',
    leadTime: '10–14 dni roboczych',
    availability: 'Na zamówienie',
    image: '/assets/catalog/jw-001-1.jpg',
    images: [
      '/assets/catalog/jw-001-1.jpg',
      '/assets/catalog/jw-001-2.jpg',
      '/assets/catalog/jw-001-3.jpg',
    ],
    shortNote:
      'Rzeźbiarska kompozycja, w której świetlista, podwójna aureola mikrobrylantów otula centralny kamień jak koronkowy krąg światła. Pod nią kryje się architektoniczna, ażurowa galeria, wpuszczająca promienie pod każdym kątem, a smukła szyna z subtelnym pavé prowadzi wzrok ku lustrzanemu wykończeniu złota',
    craftDetails:
      'Rzeźbiarska kompozycja, w której świetlista, podwójna aureola mikrobrylantów otula centralny kamień jak koronkowy krąg światła. Pod nią kryje się architektoniczna, ażurowa galeria, wpuszczająca promienie pod każdym kątem, a smukła szyna z subtelnym pavé prowadzi wzrok ku lustrzanemu wykończeniu złota',
    isNew: true,
  },
];
