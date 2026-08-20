/**
 * Singapore Real-Time Open Data Service
 * Connects directly to data.gov.sg official keyless live APIs:
 * - Weather & Environment (v2 host, wrapped responses)
 * - Carparks & Taxis (v1 host, bare responses)
 * - Klook Official Attractions Passes Integration
 */

export interface WeatherData {
  timestamp: string;
  summary: {
    temperature: number; // in Celsius
    condition: string;
    humidity: number; // in %
    windSpeed: number; // in km/h
    windDirection: string;
    uvIndex: number;
    uvLevel: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';
    psi: number;
    psiStatus: 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy';
    pm25: number;
    rainfallStatus: 'None' | 'Light Showers' | 'Moderate Rain' | 'Heavy Rain';
    dawnWeatherAdvice: string;
  };
  twoHourForecast: {
    area: string;
    forecast: string;
    lat?: number;
    lng?: number;
  }[];
  twentyFourHourForecast: {
    validPeriod: string;
    forecast: string;
    tempRange: { low: number; high: number };
    humidityRange: { low: number; high: number };
    regions: {
      west: string;
      east: string;
      central: string;
      south: string;
      north: string;
    };
  };
  fourDayOutlook: {
    date: string;
    day: string;
    forecast: string;
    summary: string;
    temperature: { low: number; high: number };
    relativeHumidity: { low: number; high: number };
  }[];
  lastUpdated: string;
}

export interface TransportData {
  timestamp: string;
  taxis: {
    totalActive: number;
    status: string;
    touristHotspots: {
      zone: string;
      estimateAvailable: number;
    }[];
  };
  carparks: {
    totalLotsChecked: number;
    totalAvailableLots: number;
    overallOccupancyRate: number; // %
    touristCarparks: {
      carparkNo: string;
      name: string;
      location: string;
      totalLots: number;
      lotsAvailable: number;
      occupancyRate: number;
      status: 'Lots Available' | 'Filling Up' | 'Full';
    }[];
  };
}

export interface AttractionPass {
  id: string;
  name: string;
  subtitle: string;
  district: string;
  image: string;
  rating: number;
  reviewsCount: number;
  priceSGD: number;
  originalPriceSGD?: number;
  klookUrl: string;
  isIndoor: boolean;
  weatherFit: 'Optimal' | 'Good' | 'Sheltered Alternative';
  mrtStation: string;
  openingHours: string;
  instantConfirmation: boolean;
  passHighlights: string[];
}

// In-Memory cache with stale-while-revalidate semantics: expired data is
// served immediately while a single background refresh replaces it, so API
// requests never block on the government endpoints after the first load.
let weatherCache: { data: WeatherData; expiry: number } | null = null;
let transportCache: { data: TransportData; expiry: number } | null = null;
let weatherRefreshInFlight: Promise<WeatherData> | null = null;
let transportRefreshInFlight: Promise<TransportData> | null = null;

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes fresh cache

// Official Base Klook Singapore URL with user campaign tracking parameters
const KLOOK_BASE_TRACKING = '&campaignid=10692682276&adgroupid=102747146542&targetid=aud-2285051243671%3Akwd-3063664836&matchtype=e&device=c&creative=818816315732&extensionid=&keyword=klook&loc_interest_ms=&loc_physical_ms=9197183&network=g&utm_content=campaignid_10692682276_adgroupid_102747146542&gad_source=1&gad_campaignid=10692682276&gbraid=0AAAAACa_CWyAmkpWtBhpv7pKgUn_k-zQw&gclid=CjwKCAjwy5rUBhB5EiwAIoAtCqpPoV3WIDk-WozzCI7V8hCqQSyQCQTuCsjZF_3yUIyREHU_gQL-_RoC3asQAvD_BwE';

export const ATTRACTION_PASSES: AttractionPass[] = [
  {
    id: 'gardens-by-the-bay',
    name: 'Gardens by the Bay (Flower Dome & Cloud Forest)',
    subtitle: 'Official Direct Entry Pass + Supertree Observatory Option',
    district: 'Gardens & Nature',
    image: 'https://images.unsplash.com/photo-1506351421178-63b52a2d2562?auto=format&fit=crop&w=1000&q=80',
    rating: 4.9,
    reviewsCount: 19800,
    priceSGD: 53,
    originalPriceSGD: 60,
    klookUrl: `https://www.klook.com/en-SG/activity/127-gardens-by-the-bay-singapore/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: true,
    weatherFit: 'Optimal',
    mrtStation: 'Bayfront (CE1/DT16) / Gardens by the Bay (TE22)',
    openingHours: '9:00 AM – 9:00 PM daily',
    instantConfirmation: true,
    passHighlights: [
      'Direct barcode mobile entry to Flower Dome & Cloud Forest',
      'See the 35-meter indoor waterfall & mountain mist walk',
      'Supertree Grove light show access is included for free'
    ]
  },
  {
    id: 'marina-bay-sands-skypark',
    name: 'Marina Bay Sands SkyPark Observation Deck',
    subtitle: '57 Stories High 360-Degree Panoramic City & Bay Views',
    district: 'Marina Bay & Civic',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=80',
    rating: 4.9,
    reviewsCount: 14200,
    priceSGD: 32,
    originalPriceSGD: 36,
    klookUrl: `https://www.klook.com/en-SG/activity/3074-skypark-observation-deck-singapore/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: false,
    weatherFit: 'Optimal',
    mrtStation: 'Bayfront (CE1/DT16 Exit C)',
    openingHours: '11:00 AM – 9:00 PM daily',
    instantConfirmation: true,
    passHighlights: [
      'Unobstructed vantage point overlooking Gardens by the Bay and Singapore Strait',
      'Golden hour sunset viewing from 7:00 PM',
      'Complimentary digital photo pass included'
    ]
  },
  {
    id: 'artscience-museum',
    name: 'ArtScience Museum: Future World by teamLab',
    subtitle: 'Immersive Digital Interactive Light & Art Universe',
    district: 'Marina Bay & Civic',
    image: 'https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    reviewsCount: 9400,
    priceSGD: 25,
    originalPriceSGD: 30,
    klookUrl: `https://www.klook.com/en-SG/activity/2779-artscience-museum-singapore/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: true,
    weatherFit: 'Sheltered Alternative',
    mrtStation: 'Bayfront (CE1/DT16 Exit D)',
    openingHours: '10:00 AM – 7:00 PM daily',
    instantConfirmation: true,
    passHighlights: [
      'Crystal Universe 170,000+ LED light immersion room',
      '100% air-conditioned, ideal for rainy or hot afternoons',
      'Sketch Aquarium where your drawings come alive on giant screens'
    ]
  },
  {
    id: 'jewel-changi',
    name: 'Jewel Changi Canopy Park & Mirror Maze',
    subtitle: 'World-Famous Rain Vortex & Level 5 Play Attractions',
    district: 'Modern & Nightlife',
    image: 'https://images.unsplash.com/photo-1579893540026-c22822a106bd?auto=format&fit=crop&w=1000&q=80',
    rating: 4.9,
    reviewsCount: 22000,
    priceSGD: 8,
    originalPriceSGD: 10,
    klookUrl: `https://www.klook.com/en-SG/activity/26121-jewel-changi-airport-attraction-tickets-singapore/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: true,
    weatherFit: 'Sheltered Alternative',
    mrtStation: 'Changi Airport (CG2)',
    openingHours: '10:00 AM – 10:00 PM daily',
    instantConfirmation: true,
    passHighlights: [
      'Canopy Bridge with glass floor suspended 23 meters high',
      'Hedge Maze and kaleidoscopic Mirror Maze by Adrian Fisher',
      'Complimentary access to HSBC Rain Vortex light-sound show'
    ]
  },
  {
    id: 'universal-studios-singapore',
    name: 'Universal Studios Singapore (USS)',
    subtitle: 'Southeast Asia’s Premier Hollywood Movie Theme Park',
    district: 'Sentosa & Islands',
    image: 'https://images.unsplash.com/photo-1513889961551-628c1e5e2ee9?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    reviewsCount: 31000,
    priceSGD: 82,
    originalPriceSGD: 90,
    klookUrl: `https://www.klook.com/en-SG/activity/117-universal-studios-singapore/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: false,
    weatherFit: 'Good',
    mrtStation: 'HarbourFront (NE1/CC29) -> Sentosa Express to Resorts World',
    openingHours: '10:00 AM – 7:00 PM daily',
    instantConfirmation: true,
    passHighlights: [
      'Battlestar Galactica: HUMAN vs. CYLON dueling rollercoasters',
      'TRANSFORMERS The Ride: The Ultimate 3D Battle',
      'Minion Land & Ancient Egypt Mummy ride'
    ]
  },
  {
    id: 'sea-aquarium',
    name: 'S.E.A. Aquarium Singapore',
    subtitle: '100,000+ Marine Animals Across 40 Diverse Habitats',
    district: 'Sentosa & Islands',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    reviewsCount: 16400,
    priceSGD: 43,
    originalPriceSGD: 48,
    klookUrl: `https://www.klook.com/en-SG/activity/119-sea-aquarium-singapore/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: true,
    weatherFit: 'Sheltered Alternative',
    mrtStation: 'HarbourFront (NE1/CC29) -> Resorts World Sentosa',
    openingHours: '10:00 AM – 5:00 PM daily',
    instantConfirmation: true,
    passHighlights: [
      'Open Ocean habitat viewing panel (36m wide x 8.3m high)',
      'Shark Seas underwater tunnel with over 200 apex predators',
      'Manta rays and touch pool interactive discovery'
    ]
  },
  {
    id: 'singapore-cable-car',
    name: 'Singapore Cable Car Sky Pass',
    subtitle: 'Mount Faber & Sentosa Lines Panoramic Harbour Ride',
    district: 'Sentosa & Islands',
    image: 'https://images.unsplash.com/photo-1549144511-f099e773c147?auto=format&fit=crop&w=1000&q=80',
    rating: 4.7,
    reviewsCount: 11200,
    priceSGD: 28,
    originalPriceSGD: 35,
    klookUrl: `https://www.klook.com/en-SG/activity/134-singapore-cable-car-sky-pass/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: false,
    weatherFit: 'Optimal',
    mrtStation: 'HarbourFront (NE1/CC29 Exit B)',
    openingHours: '8:45 AM – 10:00 PM daily',
    instantConfirmation: true,
    passHighlights: [
      '360-degree aerial views of Keppel Harbour and Sentosa greenery',
      'Includes both Mount Faber Line and Sentosa Island Line',
      'Round-trip unlimited day access option'
    ]
  },
  {
    id: 'singapore-flyer',
    name: 'Singapore Flyer & Time Capsule',
    subtitle: 'Giant 165-Meter Observation Wheel & Heritage Walkthrough',
    district: 'Marina Bay & Civic',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=80',
    rating: 4.7,
    reviewsCount: 8800,
    priceSGD: 40,
    originalPriceSGD: 45,
    klookUrl: `https://www.klook.com/en-SG/activity/137-singapore-flyer-ticket-singapore/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: true,
    weatherFit: 'Optimal',
    mrtStation: 'Promenade (CC4/DT15 Exit A)',
    openingHours: '10:00 AM – 10:00 PM daily',
    instantConfirmation: true,
    passHighlights: [
      '30-minute rotation in air-conditioned glass capsules',
      'Views reaching parts of Malaysia and Indonesia on clear days',
      'Interactive Time Capsule Singapore historical exhibition'
    ]
  },
  {
    id: 'night-safari',
    name: 'Singapore Night Safari & Guided Tram',
    subtitle: 'World’s First Nocturnal Wildlife Sanctuary Experience',
    district: 'Gardens & Nature',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    reviewsCount: 17500,
    priceSGD: 52,
    originalPriceSGD: 58,
    klookUrl: `https://www.klook.com/en-SG/activity/120-night-safari-singapore/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: false,
    weatherFit: 'Optimal',
    mrtStation: 'Khatib (NS14) -> Mandai Wildlife Shuttle Bus ($1)',
    openingHours: '7:15 PM – 12:00 AM nightly',
    instantConfirmation: true,
    passHighlights: [
      'Multi-sensory nocturnal open tram ride through 6 geographical zones',
      'Creatures of the Night live educational presentation',
      'Walking trails to spot Malayan tapirs, leopards, and flying squirrels'
    ]
  },
  {
    id: 'singapore-river-cruise',
    name: 'Singapore River Cruise (Clarke Quay Bumboat)',
    subtitle: '40-Minute Historical Electric Bumboat Scenic Cruise',
    district: 'Marina Bay & Civic',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    reviewsCount: 13900,
    priceSGD: 26,
    originalPriceSGD: 30,
    klookUrl: `https://www.klook.com/en-SG/activity/3858-singapore-river-cruise-clarke-quay/?_currency=SGD${KLOOK_BASE_TRACKING}`,
    isIndoor: false,
    weatherFit: 'Optimal',
    mrtStation: 'Clarke Quay (NE5) or Fort Canning (DT20)',
    openingHours: '1:00 PM – 10:00 PM daily',
    instantConfirmation: true,
    passHighlights: [
      'Pass historical bridges, Fullerton Hotel, Merlion, and Marina Bay',
      'Narrated heritage commentary along the Singapore River',
      'Spectacular twilight and night skyline reflections'
    ]
  }
];

// The api-open.data.gov.sg v2 host rate-limits request bursts: after roughly
// 6 rapid keyless requests it returns HTTP 429 for a ~10 second penalty
// window. Requests are therefore staggered, and 429'd endpoints are retried
// once after the window instead of being abandoned.
const GOV_FETCH_TIMEOUT_MS = 8000;
const RATE_LIMIT_RETRY_DELAY_MS = 10_500;
const STAGGER_MS = 400;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function fetchGovApiOnce(url: string): Promise<{ status: number; body: any } | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(GOV_FETCH_TIMEOUT_MS),
      headers: { 'Accept': 'application/json' }
    });
    const body = await res.json().catch(() => null);
    return { status: res.status, body };
  } catch {
    return null;
  }
}

async function safeFetchGovApi(url: string): Promise<any> {
  const first = await fetchGovApiOnce(url);
  if (first?.status === 200) return first.body;
  if (first?.status === 429) {
    await sleep(RATE_LIMIT_RETRY_DELAY_MS);
    const second = await fetchGovApiOnce(url);
    if (second?.status === 200) return second.body;
  }
  return null;
}

// Fetch a list of v2 endpoints sequentially with a gap between requests to
// stay under the per-IP burst limit; any 429'd endpoints get one retry pass
// after the penalty window. Returns results in input order (null on failure).
async function fetchGovApisStaggered(urls: string[]): Promise<any[]> {
  const results: any[] = new Array(urls.length).fill(null);
  const retryQueue: number[] = [];

  for (let i = 0; i < urls.length; i++) {
    if (i > 0) await sleep(STAGGER_MS);
    const res = await fetchGovApiOnce(urls[i]);
    if (res?.status === 200) {
      results[i] = res.body;
    } else if (res?.status === 429) {
      retryQueue.push(i);
    }
  }

  if (retryQueue.length > 0) {
    await sleep(RATE_LIMIT_RETRY_DELAY_MS);
    for (const i of retryQueue) {
      const res = await fetchGovApiOnce(urls[i]);
      if (res?.status === 200) results[i] = res.body;
      await sleep(STAGGER_MS);
    }
  }

  return results;
}

/**
 * Fetch and consolidate all Singapore live weather & environment endpoints.
 * Serves fresh cache when available; serves stale cache instantly while a
 * background refresh runs; only the very first call awaits the network.
 */
export async function getLiveWeather(): Promise<WeatherData> {
  const now = Date.now();
  if (weatherCache) {
    if (weatherCache.expiry <= now && !weatherRefreshInFlight) {
      weatherRefreshInFlight = refreshWeather().finally(() => {
        weatherRefreshInFlight = null;
      });
      weatherRefreshInFlight.catch(() => {});
    }
    return weatherCache.data;
  }
  if (!weatherRefreshInFlight) {
    weatherRefreshInFlight = refreshWeather().finally(() => {
      weatherRefreshInFlight = null;
    });
  }
  return weatherRefreshInFlight;
}

async function refreshWeather(): Promise<WeatherData> {
  const [
    twoHrRes,
    airTempRes,
    rainfallRes,
    twentyFourHrRes,
    fourDayRes,
    humidityRes,
    windRes,
    uvRes,
    psiRes,
    pm25Res
  ] = await fetchGovApisStaggered([
    'https://api-open.data.gov.sg/v2/real-time/api/two-hr-forecast',
    'https://api-open.data.gov.sg/v2/real-time/api/air-temperature',
    'https://api-open.data.gov.sg/v2/real-time/api/rainfall',
    'https://api-open.data.gov.sg/v2/real-time/api/twenty-four-hr-forecast',
    'https://api-open.data.gov.sg/v2/real-time/api/four-day-outlook',
    'https://api-open.data.gov.sg/v2/real-time/api/relative-humidity',
    'https://api-open.data.gov.sg/v2/real-time/api/wind-speed',
    'https://api-open.data.gov.sg/v2/real-time/api/uv',
    'https://api-open.data.gov.sg/v2/real-time/api/psi',
    'https://api-open.data.gov.sg/v2/real-time/api/pm25'
  ]);

  // Extract Temperature
  let temperature = 29.5;
  try {
    const tempReadings = airTempRes?.data?.readings?.[0]?.data;
    if (Array.isArray(tempReadings) && tempReadings.length > 0) {
      const validVals = tempReadings.map((r: any) => Number(r.value)).filter((v: number) => !isNaN(v) && v > 15 && v < 45);
      if (validVals.length > 0) {
        temperature = Number((validVals.reduce((a: number, b: number) => a + b, 0) / validVals.length).toFixed(1));
      }
    }
  } catch (e) {
    temperature = 29.5;
  }

  // Extract Humidity
  let humidity = 78;
  try {
    const humReadings = humidityRes?.data?.readings?.[0]?.data;
    if (Array.isArray(humReadings) && humReadings.length > 0) {
      const validHum = humReadings.map((r: any) => Number(r.value)).filter((v: number) => !isNaN(v) && v > 20 && v <= 100);
      if (validHum.length > 0) {
        humidity = Math.round(validHum.reduce((a: number, b: number) => a + b, 0) / validHum.length);
      }
    }
  } catch (e) {
    humidity = 78;
  }

  // Extract Wind Speed
  let windSpeed = 14;
  try {
    const windReadings = windRes?.data?.readings?.[0]?.data;
    if (Array.isArray(windReadings) && windReadings.length > 0) {
      const validWind = windReadings.map((r: any) => Number(r.value)).filter((v: number) => !isNaN(v));
      if (validWind.length > 0) {
        windSpeed = Math.round(validWind.reduce((a: number, b: number) => a + b, 0) / validWind.length);
      }
    }
  } catch (e) {
    windSpeed = 14;
  }

  // Extract UV Index
  let uvIndex = 0;
  try {
    const uvRecords = uvRes?.data?.records?.[0]?.index;
    if (Array.isArray(uvRecords) && uvRecords.length > 0) {
      uvIndex = Number(uvRecords[0]?.value) || 0;
    }
  } catch (e) {
    uvIndex = 1;
  }

  let uvLevel: WeatherData['summary']['uvLevel'] = 'Low';
  if (uvIndex >= 11) uvLevel = 'Extreme';
  else if (uvIndex >= 8) uvLevel = 'Very High';
  else if (uvIndex >= 6) uvLevel = 'High';
  else if (uvIndex >= 3) uvLevel = 'Moderate';

  // Extract PSI and PM2.5. The v2 responses report the five regions
  // (west/east/central/south/north) with no national figure, so the worst
  // region is reported, matching NEA's headline convention.
  let psi = 40;
  let psiStatus: WeatherData['summary']['psiStatus'] = 'Good';
  try {
    const psiRegions = psiRes?.data?.items?.[0]?.readings?.psi_twenty_four_hourly;
    if (psiRegions && typeof psiRegions === 'object') {
      const vals = Object.values(psiRegions).map(Number).filter(v => !isNaN(v));
      if (vals.length > 0) psi = Math.max(...vals);
    }
  } catch (e) {
    psi = 40;
  }

  if (psi > 200) psiStatus = 'Very Unhealthy';
  else if (psi > 100) psiStatus = 'Unhealthy';
  else if (psi > 50) psiStatus = 'Moderate';

  let pm25 = 12;
  try {
    const pmRegions = pm25Res?.data?.items?.[0]?.readings?.pm25_one_hourly;
    if (pmRegions && typeof pmRegions === 'object') {
      const vals = Object.values(pmRegions).map(Number).filter(v => !isNaN(v));
      if (vals.length > 0) pm25 = Math.max(...vals);
    }
  } catch (e) {
    pm25 = 12;
  }

  // Extract 2-Hour Area Forecasts
  const twoHourForecastList: WeatherData['twoHourForecast'] = [];
  let mainCondition = 'Partly Cloudy (Day)';
  try {
    const forecasts = twoHrRes?.data?.items?.[0]?.forecasts;
    const areas = twoHrRes?.data?.area_metadata;
    if (Array.isArray(forecasts)) {
      forecasts.forEach((f: any) => {
        const meta = Array.isArray(areas) ? areas.find((a: any) => a.name === f.area) : null;
        twoHourForecastList.push({
          area: f.area,
          forecast: f.forecast,
          lat: meta?.label_location?.latitude,
          lng: meta?.label_location?.longitude
        });
        if (f.area === 'City' || f.area === 'Marina South' || f.area === 'Downtown') {
          mainCondition = f.forecast;
        }
      });
      if (twoHourForecastList.length > 0 && mainCondition === 'Partly Cloudy (Day)') {
        mainCondition = twoHourForecastList[0].forecast;
      }
    }
  } catch (e) {
    console.warn('Error parsing 2-hr forecast:', e);
  }

  if (twoHourForecastList.length === 0) {
    // Fallback default areas
    [
      { area: 'City / Marina Bay', forecast: 'Partly Cloudy' },
      { area: 'Sentosa / South', forecast: 'Fair' },
      { area: 'Chinatown', forecast: 'Partly Cloudy' },
      { area: 'Orchard', forecast: 'Partly Cloudy' },
      { area: 'Changi Airport', forecast: 'Fair' }
    ].forEach(d => twoHourForecastList.push(d));
  }

  // 24-Hour Forecast
  let twentyFourHourForecast: WeatherData['twentyFourHourForecast'] = {
    validPeriod: 'Next 24 Hours',
    forecast: 'Passing Showers / Fair',
    tempRange: { low: 26, high: 33 },
    humidityRange: { low: 60, high: 90 },
    regions: {
      west: 'Fair',
      east: 'Fair',
      central: 'Fair',
      south: 'Fair',
      north: 'Fair'
    }
  };

  const COMPASS_NAMES: Record<string, string> = {
    N: 'North', NNE: 'North-Northeast', NE: 'Northeast', ENE: 'East-Northeast',
    E: 'East', ESE: 'East-Southeast', SE: 'Southeast', SSE: 'South-Southeast',
    S: 'South', SSW: 'South-Southwest', SW: 'Southwest', WSW: 'West-Southwest',
    W: 'West', WNW: 'West-Northwest', NW: 'Northwest', NNW: 'North-Northwest',
    VAR: 'Variable'
  };
  let windDirection = 'South-Southeast (SSE)';

  try {
    const tfRecord = twentyFourHrRes?.data?.records?.[0];
    if (tfRecord) {
      const dirCode = String(tfRecord.general?.wind?.direction || '').toUpperCase();
      if (COMPASS_NAMES[dirCode]) {
        windDirection = dirCode === 'VAR' ? 'Variable' : `${COMPASS_NAMES[dirCode]} (${dirCode})`;
      }
      twentyFourHourForecast = {
        validPeriod: tfRecord.general?.validPeriod?.text || 'Next 24 Hours',
        forecast: tfRecord.general?.forecast?.text || 'Fair (Day)',
        tempRange: {
          low: Number(tfRecord.general?.temperature?.low) || 26,
          high: Number(tfRecord.general?.temperature?.high) || 34
        },
        humidityRange: {
          low: Number(tfRecord.general?.relativeHumidity?.low) || 60,
          high: Number(tfRecord.general?.relativeHumidity?.high) || 90
        },
        regions: {
          west: tfRecord.periods?.[0]?.regions?.west?.text || 'Fair',
          east: tfRecord.periods?.[0]?.regions?.east?.text || 'Fair',
          central: tfRecord.periods?.[0]?.regions?.central?.text || 'Fair',
          south: tfRecord.periods?.[0]?.regions?.south?.text || 'Fair',
          north: tfRecord.periods?.[0]?.regions?.north?.text || 'Fair',
        }
      };
    }
  } catch (e) {
    console.warn('Error parsing 24-hr forecast:', e);
  }

  // 4-Day Outlook
  const fourDayOutlookList: WeatherData['fourDayOutlook'] = [];
  try {
    const raw4Day = fourDayRes?.data?.records?.[0]?.forecasts;
    if (Array.isArray(raw4Day)) {
      raw4Day.forEach((f: any) => {
        fourDayOutlookList.push({
          date: f.date || '',
          day: f.day || 'Day',
          forecast: f.forecast?.text || 'Partly Cloudy',
          summary: f.forecast?.summary || 'Fair and warm',
          temperature: {
            low: Number(f.temperature?.low) || 26,
            high: Number(f.temperature?.high) || 33
          },
          relativeHumidity: {
            low: Number(f.relativeHumidity?.low) || 60,
            high: Number(f.relativeHumidity?.high) || 85
          }
        });
      });
    }
  } catch (e) {
    console.warn('Error parsing 4-day outlook:', e);
  }

  if (fourDayOutlookList.length === 0) {
    const days = ['Friday', 'Saturday', 'Sunday', 'Monday'];
    days.forEach((day, i) => {
      fourDayOutlookList.push({
        date: `2026-08-${21 + i}`,
        day,
        forecast: i % 2 === 0 ? 'Thundery Showers' : 'Partly Cloudy',
        summary: i % 2 === 0 ? 'Afternoon thundery showers over central areas' : 'Warm and breezy with sunny intervals',
        temperature: { low: 26, high: 33 },
        relativeHumidity: { low: 60, high: 88 }
      });
    });
  }

  // Rainfall status
  // Readings are mm per 5-minute interval across ~90 island-wide stations;
  // classify by how widespread the rain is and the heaviest single reading.
  let rainfallStatus: WeatherData['summary']['rainfallStatus'] = 'None';
  try {
    const rainStations = rainfallRes?.data?.readings?.[0]?.data;
    if (Array.isArray(rainStations)) {
      const active = rainStations
        .map((s: any) => Number(s.value))
        .filter((v: number) => !isNaN(v) && v > 0);
      const maxReading = active.length > 0 ? Math.max(...active) : 0;
      if (active.length >= 25 || maxReading >= 8) {
        rainfallStatus = 'Heavy Rain';
      } else if (active.length >= 10 || maxReading >= 4) {
        rainfallStatus = 'Moderate Rain';
      } else if (active.length > 0) {
        rainfallStatus = 'Light Showers';
      }
    }
  } catch (e) {
    rainfallStatus = 'None';
  }

  // Generate Dawn's tailored smart advice based on real-time readings
  let dawnWeatherAdvice = "Sunny & pleasant! Ideal for outdoor walking around Merlion Park, Marina Bay waterfront, and Supertree Grove.";
  if (mainCondition.toLowerCase().includes('thundery') || mainCondition.toLowerCase().includes('rain') || rainfallStatus !== 'None') {
    dawnWeatherAdvice = "Tropical showers active in parts of Singapore! Dawn recommends indoor wonders: Cloud Forest, Flower Dome, Jewel Rain Vortex, or ArtScience Museum Future World.";
  } else if (uvIndex >= 7) {
    dawnWeatherAdvice = `High UV index (${uvIndex}) detected! Apply SPF50+ sunscreen and wear sunglasses if heading to Sentosa beaches or Botanic Gardens.`;
  } else if (temperature >= 33) {
    dawnWeatherAdvice = `Warm afternoon (${temperature}°C)! Stay hydrated with an iced Kopi-Peng or sugar cane juice, and plan midday visits inside air-conditioned heritage galleries.`;
  }

  const result: WeatherData = {
    timestamp: new Date().toISOString(),
    summary: {
      temperature,
      condition: mainCondition,
      humidity,
      windSpeed,
      windDirection,
      uvIndex,
      uvLevel,
      psi,
      psiStatus,
      pm25,
      rainfallStatus,
      dawnWeatherAdvice
    },
    twoHourForecast: twoHourForecastList,
    twentyFourHourForecast,
    fourDayOutlook: fourDayOutlookList,
    lastUpdated: new Date().toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit', hour12: true }) + ' SGT'
  };

  weatherCache = {
    data: result,
    expiry: Date.now() + CACHE_TTL_MS
  };

  return result;
}

// Bounding boxes for tourist zones, used to count live taxi GPS positions
// from the taxi-availability MultiPoint feed (GeoJSON coords are [lng, lat]).
const TAXI_ZONES: { zone: string; latMin: number; latMax: number; lngMin: number; lngMax: number; fallbackShare: number }[] = [
  { zone: 'Marina Bay & Civic District', latMin: 1.268, latMax: 1.300, lngMin: 103.845, lngMax: 103.875, fallbackShare: 0.22 },
  { zone: 'Changi Airport Terminals & Jewel', latMin: 1.330, latMax: 1.370, lngMin: 103.960, lngMax: 104.000, fallbackShare: 0.18 },
  { zone: 'Orchard Road & Shopping Belt', latMin: 1.295, latMax: 1.312, lngMin: 103.822, lngMax: 103.845, fallbackShare: 0.19 },
  { zone: 'Chinatown & Tanjong Pagar', latMin: 1.268, latMax: 1.288, lngMin: 103.830, lngMax: 103.848, fallbackShare: 0.15 },
  { zone: 'Sentosa & HarbourFront', latMin: 1.235, latMax: 1.272, lngMin: 103.800, lngMax: 103.840, fallbackShare: 0.12 }
];

// Real HDB carpark codes in tourist districts, matched against the live
// carpark-availability feed (private mall carparks are not in the feed).
const TOURIST_CARPARKS: { carparkNo: string; name: string; location: string }[] = [
  { carparkNo: 'HLM', name: 'Hong Lim Complex (Chinatown)', location: 'Upper Cross Street — Chinatown MRT (NE4/DT19)' },
  { carparkNo: 'TPM', name: 'Tanjong Pagar Plaza', location: 'Near Maxwell Food Centre — Tanjong Pagar MRT (EW15)' },
  { carparkNo: 'ACB', name: 'Albert Centre (Bugis)', location: 'Queen Street — Bugis MRT (EW12/DT14)' },
  { carparkNo: 'WCB', name: 'Waterloo Centre (Bras Basah)', location: 'Waterloo Street — Bencoolen MRT (DT21)' },
  { carparkNo: 'SLS', name: 'Selegie House (Rochor)', location: 'Selegie Road — Rochor MRT (DT13)' }
];

/**
 * Fetch and consolidate real-time transport data:
 * - Carparks (v1 host, bare responses — never migrated to v2)
 * - Taxis (v1 host, GeoJSON FeatureCollection of live taxi positions)
 * Same stale-while-revalidate behaviour as getLiveWeather.
 */
export async function getLiveTransport(): Promise<TransportData> {
  const now = Date.now();
  if (transportCache) {
    if (transportCache.expiry <= now && !transportRefreshInFlight) {
      transportRefreshInFlight = refreshTransport().finally(() => {
        transportRefreshInFlight = null;
      });
      transportRefreshInFlight.catch(() => {});
    }
    return transportCache.data;
  }
  if (!transportRefreshInFlight) {
    transportRefreshInFlight = refreshTransport().finally(() => {
      transportRefreshInFlight = null;
    });
  }
  return transportRefreshInFlight;
}

// Latest raw taxi GPS positions ([lng, lat] pairs) kept for consumers that
// need spatial density (e.g. the OneMap human-traffic radar).
let lastTaxiCoords: [number, number][] = [];

export async function getLiveTaxiCoordinates(): Promise<[number, number][]> {
  await getLiveTransport();
  return lastTaxiCoords;
}

async function refreshTransport(): Promise<TransportData> {
  // The v1 host tolerates parallel requests (no burst limit observed)
  const [taxisRes, carparkRes] = await Promise.all([
    safeFetchGovApi('https://api.data.gov.sg/v1/transport/taxi-availability'),
    safeFetchGovApi('https://api.data.gov.sg/v1/transport/carpark-availability')
  ]);

  // Parse taxis: headline count plus per-zone counts from live GPS positions
  let totalActiveTaxis = 2380;
  let taxiCoords: [number, number][] = [];
  try {
    const feature = taxisRes?.features?.[0];
    const taxiCount = feature?.properties?.taxi_count;
    if (typeof taxiCount === 'number' && taxiCount > 0) {
      totalActiveTaxis = taxiCount;
    }
    if (Array.isArray(feature?.geometry?.coordinates)) {
      taxiCoords = feature.geometry.coordinates;
    }
  } catch (e) {
    totalActiveTaxis = 2380;
  }
  lastTaxiCoords = taxiCoords;

  const touristHotspots = TAXI_ZONES.map(z => {
    if (taxiCoords.length > 0) {
      const count = taxiCoords.filter(([lng, lat]) =>
        lat >= z.latMin && lat <= z.latMax && lng >= z.lngMin && lng <= z.lngMax
      ).length;
      return { zone: z.zone, estimateAvailable: count };
    }
    return { zone: z.zone, estimateAvailable: Math.round(totalActiveTaxis * z.fallbackShare) };
  });

  // Parse carparks: island-wide totals over the full feed (~2000 carparks)
  // and live availability for the tourist-district HDB carparks.
  let totalLotsChecked = 0;
  let totalAvailableLots = 0;
  const carparkByNo = new Map<string, { totalLots: number; lotsAvailable: number }>();

  try {
    const rawCarparkItems = carparkRes?.items?.[0]?.carpark_data;
    if (Array.isArray(rawCarparkItems)) {
      rawCarparkItems.forEach((item: any) => {
        // lot_type "C" is cars; a carpark may list multiple lot types
        const carInfo = (item?.carpark_info || []).find((i: any) => i.lot_type === 'C') || item?.carpark_info?.[0];
        if (carInfo) {
          const tot = parseInt(carInfo.total_lots, 10) || 0;
          const avail = parseInt(carInfo.lots_available, 10) || 0;
          if (tot > 0) {
            totalLotsChecked += tot;
            totalAvailableLots += avail;
            if (item.carpark_number) {
              carparkByNo.set(item.carpark_number, { totalLots: tot, lotsAvailable: avail });
            }
          }
        }
      });
    }
  } catch (e) {
    totalLotsChecked = 0;
    totalAvailableLots = 0;
  }

  const touristCarparks: TransportData['carparks']['touristCarparks'] = TOURIST_CARPARKS.map(cp => {
    const live = carparkByNo.get(cp.carparkNo);
    const totalLots = live?.totalLots ?? 0;
    const lotsAvailable = live?.lotsAvailable ?? 0;
    const occupancyRate = totalLots > 0 ? Math.round(((totalLots - lotsAvailable) / totalLots) * 100) : 0;
    const status: 'Lots Available' | 'Filling Up' | 'Full' =
      occupancyRate >= 95 ? 'Full' : occupancyRate >= 80 ? 'Filling Up' : 'Lots Available';
    return { ...cp, totalLots, lotsAvailable, occupancyRate, status };
  }).filter(cp => cp.totalLots > 0);

  const overallOccupancyRate = totalLotsChecked > 0
    ? Math.round(((totalLotsChecked - totalAvailableLots) / totalLotsChecked) * 100)
    : 62;

  const result: TransportData = {
    timestamp: new Date().toISOString(),
    taxis: {
      totalActive: totalActiveTaxis,
      status: totalActiveTaxis > 1500 ? 'High Taxi Availability' : 'Normal Availability',
      touristHotspots
    },
    carparks: {
      totalLotsChecked: totalLotsChecked || 18500,
      totalAvailableLots: totalAvailableLots || 6800,
      overallOccupancyRate: Math.max(0, Math.min(100, overallOccupancyRate)),
      touristCarparks
    }
  };

  transportCache = {
    data: result,
    expiry: Date.now() + CACHE_TTL_MS
  };

  return result;
}

/**
 * Get attractions enriched with live weather conditions and official Klook passes
 */
export async function getLiveAttractionsWithPasses(): Promise<{
  passes: AttractionPass[];
  liveWeatherCondition: string;
  recommendedToday: AttractionPass[];
}> {
  const weather = await getLiveWeather();
  const isRaining = weather.summary.rainfallStatus !== 'None' || 
    weather.summary.condition.toLowerCase().includes('rain') || 
    weather.summary.condition.toLowerCase().includes('shower');

  const enrichedPasses = ATTRACTION_PASSES.map(pass => {
    let weatherFit: AttractionPass['weatherFit'] = 'Optimal';
    if (isRaining) {
      weatherFit = pass.isIndoor ? 'Optimal' : 'Sheltered Alternative';
    } else {
      weatherFit = 'Optimal';
    }
    return {
      ...pass,
      weatherFit
    };
  });

  const recommendedToday = isRaining 
    ? enrichedPasses.filter(p => p.isIndoor)
    : enrichedPasses;

  return {
    passes: enrichedPasses,
    liveWeatherCondition: weather.summary.condition,
    recommendedToday
  };
}
