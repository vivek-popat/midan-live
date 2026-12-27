import type {
  CommentaryLanguage,
  CountryCode,
  CurrencyCode,
  NationCode,
  TimeZoneId,
  UILanguage,
} from '../types';

export interface CountryMeta {
  code: CountryCode;
  name: string;
  shortName: string;
  flag: string;
  editionTitle: string;
  tagline: string;
  defaultTz: TimeZoneId;
  defaultCurrency: CurrencyCode;
  leadSportGroups: string[];
  accentHex: string;
  heroGradient: string;
}

export const COUNTRIES: CountryMeta[] = [
  {
    code: 'ALL',
    name: 'All Nations',
    shortName: 'All',
    flag: '🌏',
    editionTitle: 'Four-Nation Edition',
    tagline: 'Every ground. Every game. Live.',
    defaultTz: 'IST',
    defaultCurrency: 'USD',
    leadSportGroups: ['cricket', 'hockey', 'american_football', 'rugby', 'kabaddi', 'curling', 'rodeo', 'netball'],
    accentHex: '#F5A623',
    heroGradient: 'from-[#182620] via-[#101815] to-[#0C1210]',
  },
  {
    code: 'IN',
    name: 'India',
    shortName: 'India',
    flag: '🇮🇳',
    editionTitle: 'India Edition',
    tagline: 'Cricket, kabaddi, akhada dangal & backwaters.',
    defaultTz: 'IST',
    defaultCurrency: 'INR',
    leadSportGroups: ['cricket', 'kabaddi', 'kushti', 'traditional'],
    accentHex: '#F97316',
    heroGradient: 'from-[#2A1A10] via-[#141E18] to-[#0C1210]',
  },
  {
    code: 'CA',
    name: 'Canada',
    shortName: 'Canada',
    flag: '🇨🇦',
    editionTitle: 'Canada Edition',
    tagline: 'Ice hockey, curling, box lacrosse & pond shinny.',
    defaultTz: 'ET',
    defaultCurrency: 'CAD',
    leadSportGroups: ['hockey', 'curling', 'traditional'],
    accentHex: '#DC2626',
    heroGradient: 'from-[#281316] via-[#131B1C] to-[#0C1210]',
  },
  {
    code: 'US',
    name: 'USA',
    shortName: 'USA',
    flag: '🇺🇸',
    editionTitle: 'USA Edition',
    tagline: 'Football, baseball, rodeo & Friday-night lights.',
    defaultTz: 'PT',
    defaultCurrency: 'USD',
    leadSportGroups: ['american_football', 'baseball', 'rodeo', 'basketball'],
    accentHex: '#3B82F6',
    heroGradient: 'from-[#131C2B] via-[#131A1D] to-[#0C1210]',
  },
  {
    code: 'NZ',
    name: 'New Zealand',
    shortName: 'NZ',
    flag: '🇳🇿',
    editionTitle: 'Aotearoa NZ Edition',
    tagline: 'Rugby, netball, ki-o-rahi & waka ama.',
    defaultTz: 'NZST',
    defaultCurrency: 'NZD',
    leadSportGroups: ['rugby', 'netball', 'traditional'],
    accentHex: '#2DD4BF',
    heroGradient: 'from-[#112220] via-[#121917] to-[#0C1210]',
  },
];

export const NATION_CODES: NationCode[] = ['IN', 'CA', 'US', 'NZ'];

export function getCountryMeta(code: CountryCode): CountryMeta {
  return COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];
}

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; label: string; monthly: number; yearly: number }> = {
  USD: { symbol: '$', label: 'USD', monthly: 9.99, yearly: 89.99 },
  CAD: { symbol: 'CA$', label: 'CAD', monthly: 12.99, yearly: 119.0 },
  INR: { symbol: '₹', label: 'INR', monthly: 249, yearly: 1999 },
  NZD: { symbol: 'NZ$', label: 'NZD', monthly: 15.99, yearly: 149.0 },
};

export const UI_LANGUAGES: { code: UILanguage; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'mi', label: 'te reo Māori', native: 'te reo Māori' },
];

export const COMMENTARY_LANGUAGES: { code: CommentaryLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'mi', label: 'te reo Māori' },
  { code: 'es', label: 'Español (Spanish)' },
];

export const TRANSLATIONS: Record<
  UILanguage,
  {
    home: string;
    live: string;
    schedule: string;
    news: string;
    stats: string;
    transfers: string;
    competitions: string;
    heritage: string;
    community: string;
    goLive: string;
    search: string;
    profile: string;
    settings: string;
    plans: string;
    watchNow: string;
    liveNow: string;
    upcoming: string;
    finished: string;
    all: string;
    liveAcross: string;
    mostWatched: string;
    traditionalSpotlight: string;
    hotNews: string;
    trendingMoves: string;
    notifyMe: string;
    reminderSet: string;
    follow: string;
    following: string;
    share: string;
    multiView: string;
    myTime: string;
    watchWithFamily: string;
    rightsNote: string;
  }
> = {
  en: {
    home: 'Home',
    live: 'Live',
    schedule: 'Schedule',
    news: 'News',
    stats: 'Stats',
    transfers: 'Transfers',
    competitions: 'Competitions',
    heritage: 'Heritage',
    community: 'Community',
    goLive: 'Go Live',
    search: 'Search',
    profile: 'Profile',
    settings: 'Settings',
    plans: 'Plans',
    watchNow: 'Watch Now',
    liveNow: 'Live',
    upcoming: 'Upcoming',
    finished: 'Finished',
    all: 'All',
    liveAcross: 'Live across four nations',
    mostWatched: 'Most watched',
    traditionalSpotlight: 'Traditional & heritage spotlight',
    hotNews: 'Hot news',
    trendingMoves: 'Trending athlete moves',
    notifyMe: 'Notify me',
    reminderSet: 'Reminder set',
    follow: 'Follow',
    following: 'Following',
    share: 'Share',
    multiView: 'Multi-View',
    myTime: 'My Time',
    watchWithFamily: 'Watch with family',
    rightsNote: 'Demo experience with fictional teams. Live rights vary by region.',
  },
  hi: {
    home: 'होम',
    live: 'लाइव',
    schedule: 'शेड्यूल',
    news: 'खबरें',
    stats: 'आँकड़े',
    transfers: 'ट्रांसफर',
    competitions: 'प्रतियोगिताएँ',
    heritage: 'विरासत',
    community: 'समुदाय',
    goLive: 'गो लाइव',
    search: 'खोजें',
    profile: 'प्रोफ़ाइल',
    settings: 'सेटिंग्स',
    plans: 'प्लान्स',
    watchNow: 'अभी देखें',
    liveNow: 'लाइव',
    upcoming: 'आगामी',
    finished: 'समाप्त',
    all: 'सभी',
    liveAcross: 'चार देशों में लाइव',
    mostWatched: 'सबसे ज़्यादा देखा गया',
    traditionalSpotlight: 'पारंपरिक और विरासत खेल',
    hotNews: 'मुख्य समाचार',
    trendingMoves: 'चर्चित खिलाड़ी ट्रांसफर',
    notifyMe: 'याद दिलाएँ',
    reminderSet: 'रिमाइंडर सेट',
    follow: 'फ़ॉलो करें',
    following: 'फ़ॉलो किया',
    share: 'शेयर',
    multiView: 'मल्टी-व्यू',
    myTime: 'मेरा समय',
    watchWithFamily: 'परिवार संग देखें',
    rightsNote: 'काल्पनिक टीमों वाला डेमो अनुभव। लाइव अधिकार क्षेत्र के अनुसार भिन्न होते हैं।',
  },
  pa: {
    home: 'ਹੋਮ',
    live: 'ਲਾਈਵ',
    schedule: 'ਸ਼ੈਡਿਊਲ',
    news: 'ਖ਼ਬਰਾਂ',
    stats: 'ਅੰਕੜੇ',
    transfers: 'ਟ੍ਰਾਂਸਫ਼ਰ',
    competitions: 'ਮੁਕਾਬਲੇ',
    heritage: 'ਵਿਰਾਸਤ',
    community: 'ਭਾਈਚਾਰਾ',
    goLive: 'ਗੋ ਲਾਈਵ',
    search: 'ਖੋਜੋ',
    profile: 'ਪ੍ਰੋਫ਼ਾਈਲ',
    settings: 'ਸੈਟਿੰਗਜ਼',
    plans: 'ਪਲੈਨ',
    watchNow: 'ਹੁਣੇ ਵੇਖੋ',
    liveNow: 'ਲਾਈਵ',
    upcoming: 'ਆਉਣ ਵਾਲੇ',
    finished: 'ਸਮਾਪਤ',
    all: 'ਸਭ',
    liveAcross: 'ਚਾਰ ਦੇਸ਼ਾਂ ਵਿੱਚ ਲਾਈਵ',
    mostWatched: 'ਸਭ ਤੋਂ ਵੱਧ ਵੇਖੇ',
    traditionalSpotlight: 'ਰਵਾਇਤੀ ਅਤੇ ਵਿਰਾਸਤੀ ਖੇਡਾਂ',
    hotNews: 'ਤਾਜ਼ਾ ਖ਼ਬਰਾਂ',
    trendingMoves: 'ਚਰਚਿਤ ਖਿਡਾਰੀ ਬਦਲੀਆਂ',
    notifyMe: 'ਯਾਦ ਦਿਵਾਓ',
    reminderSet: 'ਰਿਮਾਈਂਡਰ ਸੈੱਟ',
    follow: 'ਫ਼ਾਲੋ ਕਰੋ',
    following: 'ਫ਼ਾਲੋ ਕੀਤਾ',
    share: 'ਸ਼ੇਅਰ',
    multiView: 'ਮਲਟੀ-ਵਿਊ',
    myTime: 'ਮੇਰਾ ਸਮਾਂ',
    watchWithFamily: 'ਪਰਿਵਾਰ ਨਾਲ ਵੇਖੋ',
    rightsNote: 'ਕਾਲਪਨਿਕ ਟੀਮਾਂ ਨਾਲ ਡੈਮੋ ਅਨੁਭਵ। ਲਾਈਵ ਅਧਿਕਾਰ ਖੇਤਰ ਅਨੁਸਾਰ ਵੱਖਰੇ ਹੁੰਦੇ ਹਨ।',
  },
  fr: {
    home: 'Accueil',
    live: 'En direct',
    schedule: 'Calendrier',
    news: 'Actualités',
    stats: 'Stats',
    transfers: 'Transferts',
    competitions: 'Compétitions',
    heritage: 'Patrimoine',
    community: 'Communauté',
    goLive: 'Diffuser',
    search: 'Rechercher',
    profile: 'Profil',
    settings: 'Réglages',
    plans: 'Forfaits',
    watchNow: 'Regarder',
    liveNow: 'En direct',
    upcoming: 'À venir',
    finished: 'Terminé',
    all: 'Tout',
    liveAcross: 'En direct dans quatre nations',
    mostWatched: 'Les plus regardés',
    traditionalSpotlight: 'Sports traditionnels et patrimoine',
    hotNews: 'À la une',
    trendingMoves: 'Transferts tendance',
    notifyMe: 'Me rappeler',
    reminderSet: 'Rappel actif',
    follow: 'Suivre',
    following: 'Suivi',
    share: 'Partager',
    multiView: 'Multi-vues',
    myTime: 'Mon heure',
    watchWithFamily: 'Regarder en famille',
    rightsNote: 'Expérience démo avec équipes fictives. Les droits varient selon la région.',
  },
  mi: {
    home: 'Kāinga',
    live: 'Mataora',
    schedule: 'Hōtaka',
    news: 'Pūrongo',
    stats: 'Tatauranga',
    transfers: 'Nukuhanga',
    competitions: 'Whakataetae',
    heritage: 'Tukunga Iho',
    community: 'Hapori',
    goLive: 'Pāoho',
    search: 'Rapu',
    profile: 'Kōtaha',
    settings: 'Tautuhinga',
    plans: 'Mahere',
    watchNow: 'Mātakitaki',
    liveNow: 'Mataora',
    upcoming: 'E tū mai nei',
    finished: 'Kua oti',
    all: 'Katoa',
    liveAcross: 'Mataora i ngā whenua e whā',
    mostWatched: 'Tino mātakitaki',
    traditionalSpotlight: 'Ngā tākaro taketake me te tukunga iho',
    hotNews: 'Rongo kōrero',
    trendingMoves: 'Nukuhanga kaitākaro',
    notifyMe: 'Whakamōhio',
    reminderSet: 'Kua tautuhia',
    follow: 'Whai',
    following: 'E whai ana',
    share: 'Tuari',
    multiView: 'Tiro-Maha',
    myTime: 'Tōku Wā',
    watchWithFamily: 'Mātakitaki tahi me te whānau',
    rightsNote: 'He tauira whakaaturanga me ngā kapa tito. He rerekē ngā mana pāoho.',
  },
};
