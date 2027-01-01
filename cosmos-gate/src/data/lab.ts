/** Surface gravity relative to Earth: NASA NSSDCA "Planetary Fact Sheet, Ratio to Earth". */
export interface World {
  id: string;
  name: string;
  gravity: number;
  /** Sidereal orbital period in Earth days (NASA NSSDCA fact sheets). */
  yearDays: number;
}

export const WORLDS: World[] = [
  { id: 'moon', name: 'القمر', gravity: 0.166, yearDays: 365.256 },
  { id: 'mercury', name: 'عطارد', gravity: 0.378, yearDays: 87.969 },
  { id: 'venus', name: 'الزهرة', gravity: 0.907, yearDays: 224.701 },
  { id: 'mars', name: 'المريخ', gravity: 0.377, yearDays: 686.98 },
  { id: 'jupiter', name: 'المشتري', gravity: 2.36, yearDays: 4332.589 },
  { id: 'saturn', name: 'زحل', gravity: 0.916, yearDays: 10759.22 },
  { id: 'uranus', name: 'أورانوس', gravity: 0.889, yearDays: 30685.4 },
  { id: 'neptune', name: 'نبتون', gravity: 1.12, yearDays: 60189 },
];

/** Mean length of a lunar day, sunrise to sunrise, in Earth days. */
export const LUNAR_DAY = 29.53;
export const EARTH_YEAR = 365.256;

export const LIGHT_KMH = 1_079_252_848.8;
export const LIGHT_YEAR_KM = 9.4607e12;

export interface Destination {
  id: string;
  name: string;
  km: number;
  distanceText: string;
  note: string;
}

export const DESTINATIONS: Destination[] = [
  { id: 'moon', name: 'القمر', km: 384_400, distanceText: '384,400 كم', note: 'متوسط المسافة بين الأرض والقمر.' },
  { id: 'mars', name: 'المريخ', km: 54_600_000, distanceText: '54.6 مليون كم', note: 'أقرب مسافة نظرية ممكنة بين الكوكبين.' },
  { id: 'sun', name: 'الشمس', km: 149_597_871, distanceText: '149.6 مليون كم', note: 'وحدة فلكية واحدة.' },
  { id: 'neptune', name: 'نبتون', km: 4_350_000_000, distanceText: '4.35 مليار كم', note: 'عند أقرب نقطة تقريبًا من الأرض.' },
  { id: 'proxima', name: 'قنطور الأقرب', km: 4.2465 * LIGHT_YEAR_KM, distanceText: '4.25 سنوات ضوئية', note: 'أقرب نجم إلى الشمس.' },
  { id: 'galactic', name: 'مركز درب التبانة', km: 26_700 * LIGHT_YEAR_KM, distanceText: '26,700 سنة ضوئية', note: 'حيث يقبع الثقب الأسود «الرامي أ*».' },
  { id: 'andromeda', name: 'مجرة المرأة المسلسلة', km: 2_500_000 * LIGHT_YEAR_KM, distanceText: '2.5 مليون سنة ضوئية', note: 'أقرب مجرة كبرى إلينا.' },
];

export interface Craft {
  id: string;
  name: string;
  kmh: number;
  note: string;
}

export const CRAFTS: Craft[] = [
  { id: 'jet', name: 'طائرة ركاب', kmh: 900, note: 'سرعة طيران نموذجية' },
  { id: 'apollo', name: 'أبولو 10', kmh: 39_897, note: 'أسرع مركبة مأهولة عند عودتها، 1969' },
  { id: 'voyager', name: 'فوياجر 1', kmh: 61_200, note: 'سرعتها الحالية مبتعدة عن الشمس' },
  { id: 'parker', name: 'مسبار باركر', kmh: 692_000, note: 'أسرع جسم صنعه البشر، عند الحضيض الشمسي' },
];
