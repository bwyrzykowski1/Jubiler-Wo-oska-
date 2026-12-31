import { DEFAULT_GEMSTONE_TYPES, DEFAULT_PRODUCT_CATEGORIES } from './jewelry';

export interface WorkshopHoursRow {
  days: string;
  hours: string;
}

export interface WorkshopInfo {
  brandName: string;
  fullTitle: string;
  logoUrl?: string;
  streetAddress: string;
  postalCity: string;
  landmark: string;
  directionsTransitNote?: string;
  footerTagline?: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  mapsShortUrl: string;
  mapsDestinationQuery: string;
  facebookUrl?: string;
  instagramUrl?: string;
  hoursNote: string;
  typicalHours: WorkshopHoursRow[];
}

export function normalizeExternalUrl(raw?: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export interface ServicePriceItem {
  service: string;
  details: string;
  price: string;
  turnaround: string;
}

export interface AboutPillar {
  title: string;
  description: string;
}

export interface CraftTechnique {
  index: string;
  title: string;
  description: string;
}

export interface HeroContent {
  kicker: string;
  headline: string;
  subheadline: string;
  image: string;
  captionLeft?: string;
  captionRight?: string;
}

export interface HomeServiceItem {
  index: string;
  title: string;
  description: string;
}

export interface GallerySectionContent {
  kicker: string;
  headline: string;
  description: string;
}

export interface CraftProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface ProcessSectionContent {
  kicker: string;
  headline: string;
  description: string;
  steps: CraftProcessStep[];
}

export interface PushSectionContent {
  kicker: string;
  headline: string;
  description: string;
}

export interface PricingSectionContent {
  kicker: string;
  headline: string;
  description: string;
  consultKicker: string;
  consultHeadline: string;
  consultDescription: string;
}

export interface AboutContent {
  kicker: string;
  headline: string;
  leadParagraph: string;
  secondaryParagraph: string;
  image: string;
  pillars: AboutPillar[];
  techniques: CraftTechnique[];
  historyKicker: string;
  historyTitle: string;
  historyParagraphs: string[];
}

export interface ClientReviewItem {
  id: string;
  author: string;
  rating: number;
  dateLabel: string;
  text: string;
  source?: string;
}

export interface ReviewsSectionContent {
  kicker: string;
  headline: string;
  description: string;
  ratingValue?: string;
  reviewsCountLabel?: string;
  viewReviewsUrl?: string;
  writeReviewUrl?: string;
  reviews: ClientReviewItem[];
}

export interface SiteContent {
  workshopInfo: WorkshopInfo;
  heroContent: HeroContent;
  homeServices: HomeServiceItem[];
  gallerySection: GallerySectionContent;
  processSection: ProcessSectionContent;
  pushSection: PushSectionContent;
  pricingSection: PricingSectionContent;
  reviewsSection: ReviewsSectionContent;
  aboutContent: AboutContent;
  servicePrices: ServicePriceItem[];
  bespokePrices: ServicePriceItem[];
  productCategories?: string[];
  gemstoneTypes?: string[];
}

export const WORKSHOP_INFO: WorkshopInfo = {
  brandName: 'Jubiler Wołoska',
  fullTitle: 'Pracownia Jubilerska Jubiler Wołoska',
  logoUrl: '/assets/logo.jpg',
  streetAddress: 'ul. Wołoska / Antoniego Edwarda Odyńca, pawilon 7',
  postalCity: '02-507 Warszawa (Mokotów)',
  landmark: 'Bazarek Wołoska — róg ul. Wołoskiej i A. E. Odyńca',
  directionsTransitNote:
    'Komunikacja miejska: przystanki tramwajowe przy ul. Wołoskiej (Wołoska / Odyńca) oraz stacje metra M1 Racławicka i M1 Wierzbno w odległości krótkiego spaceru.',
  footerTagline: 'Mokotów · Złotnictwo, modelowanie 3D i druk 3D biżuterii',
  phoneDisplay: '+48 502 579 001',
  phoneHref: 'tel:+48502579001',
  email: '',
  mapsShortUrl: 'https://maps.app.goo.gl/zGVzuUZWmBH7AUN26',
  mapsDestinationQuery: 'Jubiler Wołoska, Antoniego Edwarda Odyńca pawilon 7, 02-507 Warszawa',
  facebookUrl: 'https://www.facebook.com/JubilerWoloska',
  instagramUrl: 'https://www.instagram.com/jubiler.woloska/',
  hoursNote:
    'Pracownia ma charakter kameralnego punktu rzemieślniczego — przed wizytą prosimy o krótki telefon w celu potwierdzenia obecności mistrza złotnika.',
  typicalHours: [
    { days: 'Poniedziałek – Piątek', hours: '11:00 – 18:00' },
    { days: 'Sobota', hours: '10:00 – 13:00' },
    { days: 'Niedziela', hours: 'Nieczynne' },
  ],
};

export const DEFAULT_HOME_SERVICES: HomeServiceItem[] = [
  {
    index: '01',
    title: 'Biżuteria na zamówienie',
    description:
      'Autorskie pierścionki zaręczynowe, obrączki ślubne i naszyjniki projektowane od podstaw.',
  },
  {
    index: '02',
    title: 'Modelowanie 3D i druk 3D',
    description:
      'Cyfrowe modele CAD, interaktywne wizualizacje 3D oraz precyzyjne wydruki w wosku i żywicy.',
  },
  {
    index: '03',
    title: 'Naprawy i korekty jubilerskie',
    description:
      'Lutowanie łańcuszków, zmiana rozmiarów pierścionków, oprawa kamieni, grawerowanie i rodowanie.',
  },
  {
    index: '04',
    title: 'Renowacja i przeróbki ze złota',
    description:
      'Odświeżanie biżuterii rodzinnej oraz wykonywanie nowych wzorów z powierzonego kruszcu.',
  },
];

export const DEFAULT_GALLERY_SECTION: GallerySectionContent = {
  kicker: 'Kolekcja pracowni',
  headline: 'Galeria najnowszych wzorów',
  description:
    'Filtruj biżuterię według kategorii, kruszcu i kamienia szlachetnego. Wyroby oznaczone symbolem 3D możesz obracać i oglądać w interaktywnym podglądzie przestrzennym.',
};

export const DEFAULT_PROCESS_SECTION: ProcessSectionContent = {
  kicker: 'Technologia 3D i tradycyjne rzemiosło',
  headline: 'Od cyfrowego projektu 3D do ręcznie kutego wyrobu',
  description:
    'Łączymy precyzję modelowania 3D (CAD) i druku w wosku odlewniczym z klasycznym warsztatem złotniczym. Zanim odlejemy kruszec, możesz obejrzeć bryłę i sprawdzić proporcje wyrobu.',
  steps: [
    {
      step: '01.',
      title: 'Konsultacja i dobór kamienia',
      description:
        'Rozmawiasz bezpośrednio ze złotnikiem o proporcjach, próbie złota lub platyny oraz selekcji certyfikowanego kamienia.',
    },
    {
      step: '02.',
      title: 'Modelowanie 3D (CAD) i podgląd',
      description:
        'Przygotowujemy precyzyjny projekt cyfrowy z możliwością obracania i oceny detali oprawy przed rozpoczęciem prac w metalu.',
    },
    {
      step: '03.',
      title: 'Druk 3D w wosku odlewniczym',
      description:
        'Wykonujemy wydruk 3D prototypu w wosku jubilerskim lub żywicy, aby sprawdzić ergonomię i skalę wyrobu na dłoni.',
    },
    {
      step: '04.',
      title: 'Odlew, oprawa i wykończenie',
      description:
        'Ręcznie odlewamy, cyzelujemy, osadzamy kamienie pod mikroskopem stereoskopowym i nadajemy finalny szlif lub satynę.',
    },
  ],
};

export const DEFAULT_PUSH_SECTION: PushSectionContent = {
  kicker: 'Powiadomienia o nowościach',
  headline: 'Pierwsze spojrzenie na nowe wzory z pracowni',
  description:
    'Wiele projektów z naturalnymi szafirami, szmaragdami i tanzanitami powstaje jako pojedyncze egzemplarze. Włącz powiadomienia push, aby otrzymywać alert w momencie pojawienia się nowej serii.',
};

export const DEFAULT_PRICING_SECTION: PricingSectionContent = {
  kicker: 'Cennik pracowni',
  headline: 'Cennik napraw i usług jubilerskich',
  description:
    'Podane kwoty dotyczą podstawowych napraw i serwisu wykonywanego na miejscu. Realizacje indywidualne wyceniamy zawsze na bieżąco — z uwagi na zmienne kursy złota oraz dobór kamieni.',
  consultKicker: 'Realizacje indywidualne',
  consultHeadline: 'Biżuteria na zamówienie — wycena na bieżąco',
  consultDescription:
    'Ze względu na ciągle zmieniające się ceny złota i platyny oraz indywidualny dobór kamieni, każdy projekt autorski, obrączki czy modelowanie 3D wyceniamy osobno po rozmowie lub wizycie w pracowni.',
};

export const DEFAULT_REVIEWS_SECTION: ReviewsSectionContent = {
  kicker: 'Opinie z Google Maps',
  headline: 'Co klienci mówią o naszej pracowni',
  description:
    'Sprawdź oceny i recenzje naszych klientów na oficjalnej wizytówce w Google Maps lub dodaj własną opinię po wizycie w pracowni.',
  ratingValue: '',
  reviewsCountLabel: '',
  viewReviewsUrl:
    'https://www.google.com/maps/place/Jubiler+Wo%C5%82oska/@52.19445,21.002231,17z/data=!4m8!3m7!1s0x471933132d067c3b:0xd3b0994e9e87a248!8m2!3d52.19445!4d21.002231!9m1!1b1!16s%2Fg%2F11fnqp276d?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D',
  writeReviewUrl: 'https://g.page/r/CUiih55OmbDTEBM/review',
  reviews: [
    {
      id: 'gmap-arek-kowalski',
      author: 'Arek Kowalski',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Polecamy, skrócenie łańcuszka po babci od ręki. Miło i przyjemnie, na pewno wrócę.',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-krzysztof-szwed',
      author: 'Krzysztof Szwed',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Wspaniały fachowiec zrobił mi pomniejszenie pierścionka od ręki. Cena adekwatna do jakości.',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-anna-jakubczyk',
      author: 'Anna Jakubczyk',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Profesjonalna obsługa, wysoka kultura osobista, przede wszystkim szybka i sprawna naprawa biżuterii („od ręki”), polecam serdecznie. Rewelacja!',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-paulina-k',
      author: 'Paulina K',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Polecam z całego serduszka to miejsce. Usługa wykonana na miejscu, trwało to chwilę. Pan przemiły. Ja zadowolona.',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-yaroslav-didenko',
      author: 'Yaroslav Didenko',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Super szybka obsługa i naprawa łańcuszka. Każdemu polecam, bardzo dobry fachowiec.',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-aleksandra-glinka',
      author: 'Aleksandra Glinka',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Bardzo, ale to bardzo polecamy Pana Jubilera! Szybkie wykonanie, zaopiekowanie Klientem, dobre i trafne rady — daliśmy naszą inspirację, a obrączki są identyczne jak na zdjęciu, które wysłaliśmy — polecamy!',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-robert-dacko',
      author: 'Robert Dacko',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Polecam, jubiler wykonał pięknie zadanie odtworzenia korony pierścionka. Konkurenci proponowali rozwiązania droższe, niektórzy nawet 3x.',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-ewa',
      author: 'Ewa',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Bardzo solidny Jubiler, szybko, sprawnie, fachowo i sympatycznie. Polecam serdecznie!',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-zban-b',
      author: 'Zban B.',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Super fachowiec, extra ceny.',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-paulina-cieslak',
      author: 'Paulina Cieślak',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Serdecznie polecam! Lutowanie złotej bransoletki i dołożenie zgubionej cyrkonii od ręki w super atmosferze!',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-agnieszka-opalka',
      author: 'Agnieszka Opałka',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Poszerzenie obrączki — szybko, sprawnie, profesjonalnie. Zdecydowanie polecam i cieszę się, że są jeszcze takie miejsca na mapie Warszawy.',
      source: 'Opinia z Google Maps',
    },
    {
      id: 'gmap-aleksander-dubrawski',
      author: 'Aleksander Dubrawski',
      rating: 5,
      dateLabel: 'Google Maps',
      text: 'Trafiłem z polecenia koleżanki. Pan podjął się dość skomplikowanej przeróbki, za którą nie chciało się zabrać chyba czterech kolejnych jubilerów.\nPolegało to na przerobieniu dwóch naszyjników na jeden większy, a z pozostałości miały powstać bransoletka i kolczyki.\nPrecyzyjna robota, wymagająca specjalistycznych narzędzi i umiejętności, które jak widać nie każdy w Warszawie posiada.\nEfekt niesamowity. Żonie odebrało mowę :)\nPolecam gorąco.',
      source: 'Opinia z Google Maps',
    },
  ],
};

export const SERVICE_PRICES: ServicePriceItem[] = [
  {
    service: 'Lutowanie łańcuszka / bransoletki',
    details: 'Srebro',
    price: 'od 40 zł',
    turnaround: 'na miejscu',
  },
  {
    service: 'Lutowanie łańcuszka / bransoletki',
    details: 'Złoto',
    price: 'od 80 zł',
    turnaround: 'na miejscu',
  },
  {
    service: 'Czyszczenie ultradźwiękowe i polerowanie',
    details: 'Usunięcie mikrorys, odświeżenie połysku oraz kontrola łapek',
    price: 'od 20 zł',
    turnaround: 'na miejscu',
  },
  {
    service: 'Rodowanie białego złota lub srebra',
    details: 'Kąpiel galwaniczna przywracająca chłodny, lustrzany odcień',
    price: 'od 150 zł',
    turnaround: 'na miejscu',
  },
  {
    service: 'Oprawa lub wymiana kamienia szlachetnego',
    details: 'Precyzyjne osadzenie brylantów, szafirów, szmaragdów i cyrkonii',
    price: 'od 100 zł + KAMIEŃ',
    turnaround: 'na miejscu',
  },
  {
    service: 'Zmiana rozmiaru pierścionka / obrączki',
    details: 'Srebro',
    price: 'od 60 zł',
    turnaround: 'na miejscu',
  },
  {
    service: 'Zmiana rozmiaru pierścionka / obrączki',
    details: 'Złoto',
    price: 'od 120 zł',
    turnaround: 'na miejscu',
  },
];

export const BESPOKE_PRICES: ServicePriceItem[] = [];

export const CRAFT_TECHNIQUES: CraftTechnique[] = [
  {
    index: '01.',
    title: 'Ręczne kucie i walcowanie stopów',
    description:
      'Każdą szynę pierścionka i obrączki kształtujemy poprzez walcowanie i kucie na kowadełkach złotniczych. Zagęszcza to strukturę krystaliczną złota, dzięki czemu biżuteria jest znacznie odporniejsza na odkształcenia niż wyroby masowo odlewane.',
  },
  {
    index: '02.',
    title: 'Oprawa kamieni pod mikroskopem',
    description:
      'Brylanty, szafiry i szmaragdy osadzamy ręcznie pod powiększeniem stereoskopowym. Pozwala to wyciąć idealnie przylegające gniazda oraz zamknąć łapki tak, aby biżuteria nie zahaczała o odzież i bezpiecznie trzymała kamień przez dekady.',
  },
  {
    index: '03.',
    title: 'Modelowanie 3D, druk 3D i metoda traconego wosku',
    description:
      'Tworzymy precyzyjne modele biżuterii w technologii 3D (CAD) oraz wykonujemy wydruki 3D w wosku odlewniczym i żywicy — dzięki temu możesz zobaczyć i przymierzyć prototyp przed odlaniem w złocie próby 585 lub platynie 950.',
  },
  {
    index: '04.',
    title: 'Renowacja i re-design pamiątek rodzinnych',
    description:
      'Przywracamy blask przedwojennej i pamiątkowej biżuterii, wzmacniamy przetarte łapki oraz przetwarzamy powierzone złoto w nowoczesne, lekkie formy dopasowane do współczesnego stylu.',
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  workshopInfo: WORKSHOP_INFO,
  heroContent: {
    kicker: 'Mokotów · ul. Wołoska / Odyńca',
    headline: 'Autorska biżuteria z serca Mokotowa',
    subheadline:
      'Ręcznie tworzone pierścionki, obrączki, naszyjniki i precyzyjna oprawa kamieni szlachetnych — od pierwszego szkicu i projektu 3D po gotowy wyrób z naszego warsztatu.',
    image: '/assets/logo.jpg',
    captionLeft: '',
    captionRight: 'ul. Wołoska / Antoniego Edwarda Odyńca, pawilon 7, 02-507 Warszawa (Mokotów)',
  },
  homeServices: DEFAULT_HOME_SERVICES,
  gallerySection: DEFAULT_GALLERY_SECTION,
  processSection: DEFAULT_PROCESS_SECTION,
  pushSection: DEFAULT_PUSH_SECTION,
  pricingSection: DEFAULT_PRICING_SECTION,
  reviewsSection: DEFAULT_REVIEWS_SECTION,
  aboutContent: {
    kicker: 'O pracowni jubilerskiej',
    headline: 'Rzemiosło złotnicze bez pośredników',
    leadParagraph:
      'Pracownia Jubilerska Jubiler Wołoska przy ul. Wołoskiej / Antoniego Edwarda Odyńca, pawilon 7 to kameralny warsztat na warszawskim Mokotowie. Łączymy klasyczne techniki ręcznego złotnictwa z indywidualnym podejściem do każdego kamienia i projektu.',
    secondaryParagraph:
      'W naszej pracowni rozmawiasz bezpośrednio z wykonawcą Twojej biżuterii — łączymy klasyczne złotnictwo z nowoczesnym modelowaniem 3D i drukiem 3D prototypów, dzięki czemu każdy projekt możesz zobaczyć i dopracować przed finalnym odlewem.',
    image: '/src/assets/images/atelier_craft_bench_1794550928298.jpg',
    pillars: [
      {
        title: 'Biżuteria na zamówienie',
        description:
          'Projektujemy i wykonujemy od podstaw pierścionki zaręczynowe, autorskie naszyjniki oraz obrączki dopasowane do proporcji dłoni i indywidualnego budżetu.',
      },
      {
        title: 'Modelowanie 3D i druk 3D biżuterii',
        description:
          'Tworzymy cyfrowe modele biżuterii (CAD) oraz precyzyjne wydruki 3D w wosku jubilerskim i żywicy — zarówno do własnych realizacji odlewniczych, jak i jako samodzielną usługę projektową.',
      },
      {
        title: 'Naprawy i korekty',
        description:
          'Precyzyjne lutowanie zerwanych łańcuszków, zmiana rozmiarów pierścionków, wymiana zapięć, wzmacnianie przetartych łapek oraz uzupełnianie brakujących kamieni.',
      },
      {
        title: 'Renowacja i przeróbki',
        description:
          'Odświeżamy biżuterię rodzinną lub przetwarzamy powierzone złoto w nowe, ponadczasowe wzory z zachowaniem sentymentalnej wartości kruszcu.',
      },
    ],
    techniques: CRAFT_TECHNIQUES,
    historyKicker: 'Nasza historia',
    historyTitle: 'Mokotowska tradycja rzemieślnicza',
    historyParagraphs: [
      'Pracownia Jubiler Wołoska wyrosła z przekonania, że prawdziwe złotnictwo potrzebuje spokoju, skupienia i bezpośredniego dialogu z klientem. Od lat jesteśmy związani z warszawskim Mokotowem — nasz punkt w pawilonie nr 7 przy zbiegu ulic Wołoskiej i Antoniego Edwarda Odyńca stał się miejscem, do którego wracają kolejne pokolenia mieszkańców dzielnicy.',
      'Zamiast masowej produkcji i anonimowych lad w galeriach handlowych wybraliśmy warsztat otwarty na sąsiedzki kontakt. Tutaj każdy pierścionek po wyjściu z kąpieli ultradźwiękowej trafia pod lupę jubilera, a każda realizacja autorska przechodzi przez nasze ręce od pierwszego nacięcia wosku lub wywalcowania sztabki złota aż po cechowanie probiercze.',
    ],
  },
  servicePrices: SERVICE_PRICES,
  bespokePrices: BESPOKE_PRICES,
  productCategories: DEFAULT_PRODUCT_CATEGORIES,
  gemstoneTypes: DEFAULT_GEMSTONE_TYPES,
};

function resolveSocialProfileUrl(raw: string | undefined, fallback?: string): string | undefined {
  if (raw === undefined) return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const normalized = normalizeExternalUrl(trimmed);
  if (!normalized) return fallback ?? '';
  try {
    const parsed = new URL(normalized);
    const hasPath = parsed.pathname.replace(/\/+$/, '').length > 0;
    const hasQuery = parsed.search.length > 0;
    if (!hasPath && !hasQuery) {
      return fallback ?? normalized;
    }
  } catch {
    return fallback ?? normalized;
  }
  return normalized;
}

export function mergeSiteContentWithDefaults(partial?: Partial<SiteContent> | null): SiteContent {
  if (!partial) return DEFAULT_SITE_CONTENT;
  return {
    workshopInfo: {
      ...DEFAULT_SITE_CONTENT.workshopInfo,
      ...(partial.workshopInfo || {}),
      facebookUrl: resolveSocialProfileUrl(
        partial.workshopInfo?.facebookUrl,
        DEFAULT_SITE_CONTENT.workshopInfo.facebookUrl
      ),
      instagramUrl: resolveSocialProfileUrl(
        partial.workshopInfo?.instagramUrl,
        DEFAULT_SITE_CONTENT.workshopInfo.instagramUrl
      ),
      typicalHours:
        Array.isArray(partial.workshopInfo?.typicalHours) &&
        partial.workshopInfo.typicalHours.length > 0
          ? partial.workshopInfo.typicalHours
          : DEFAULT_SITE_CONTENT.workshopInfo.typicalHours,
    },
    heroContent: {
      ...DEFAULT_SITE_CONTENT.heroContent,
      ...(partial.heroContent || {}),
    },
    homeServices:
      Array.isArray(partial.homeServices) && partial.homeServices.length > 0
        ? partial.homeServices
        : DEFAULT_SITE_CONTENT.homeServices,
    gallerySection: {
      ...DEFAULT_SITE_CONTENT.gallerySection,
      ...(partial.gallerySection || {}),
    },
    processSection: {
      ...DEFAULT_SITE_CONTENT.processSection,
      ...(partial.processSection || {}),
      steps:
        Array.isArray(partial.processSection?.steps) && partial.processSection.steps.length > 0
          ? partial.processSection.steps
          : DEFAULT_SITE_CONTENT.processSection.steps,
    },
    pushSection: {
      ...DEFAULT_SITE_CONTENT.pushSection,
      ...(partial.pushSection || {}),
    },
    pricingSection: {
      ...DEFAULT_SITE_CONTENT.pricingSection,
      ...(partial.pricingSection || {}),
    },
    reviewsSection: {
      ...DEFAULT_SITE_CONTENT.reviewsSection,
      ...(partial.reviewsSection || {}),
      headline:
        !partial.reviewsSection?.headline ||
        partial.reviewsSection.headline === 'Co mówią klienci o pracowni Jubiler Wołoska'
          ? DEFAULT_SITE_CONTENT.reviewsSection.headline
          : partial.reviewsSection.headline,
      viewReviewsUrl: partial.reviewsSection?.viewReviewsUrl?.trim()
        ? partial.reviewsSection.viewReviewsUrl.trim()
        : DEFAULT_SITE_CONTENT.reviewsSection.viewReviewsUrl,
      writeReviewUrl: partial.reviewsSection?.writeReviewUrl?.trim()
        ? partial.reviewsSection.writeReviewUrl.trim()
        : DEFAULT_SITE_CONTENT.reviewsSection.writeReviewUrl,
      reviews:
        Array.isArray(partial.reviewsSection?.reviews) &&
        partial.reviewsSection.reviews.length > 0
          ? partial.reviewsSection.reviews
          : DEFAULT_SITE_CONTENT.reviewsSection.reviews,
    },
    aboutContent: {
      ...DEFAULT_SITE_CONTENT.aboutContent,
      ...(partial.aboutContent || {}),
      pillars:
        Array.isArray(partial.aboutContent?.pillars) && partial.aboutContent.pillars.length > 0
          ? partial.aboutContent.pillars
          : DEFAULT_SITE_CONTENT.aboutContent.pillars,
      techniques:
        Array.isArray(partial.aboutContent?.techniques) &&
        partial.aboutContent.techniques.length > 0
          ? partial.aboutContent.techniques
          : DEFAULT_SITE_CONTENT.aboutContent.techniques,
      historyParagraphs:
        Array.isArray(partial.aboutContent?.historyParagraphs) &&
        partial.aboutContent.historyParagraphs.length > 0
          ? partial.aboutContent.historyParagraphs
          : DEFAULT_SITE_CONTENT.aboutContent.historyParagraphs,
    },
    servicePrices: Array.isArray(partial.servicePrices)
      ? partial.servicePrices
      : DEFAULT_SITE_CONTENT.servicePrices,
    bespokePrices: Array.isArray(partial.bespokePrices)
      ? partial.bespokePrices
      : DEFAULT_SITE_CONTENT.bespokePrices,
    productCategories:
      Array.isArray(partial.productCategories) && partial.productCategories.length > 0
        ? partial.productCategories
        : DEFAULT_SITE_CONTENT.productCategories,
    gemstoneTypes:
      Array.isArray(partial.gemstoneTypes) && partial.gemstoneTypes.length > 0
        ? partial.gemstoneTypes
        : DEFAULT_SITE_CONTENT.gemstoneTypes,
  };
}
