export type District =
  | 'All'
  | 'Marina Bay & Civic'
  | 'Chinatown & Heritage'
  | 'Gardens & Nature'
  | 'Hawker & Culinary'
  | 'Sentosa & Islands'
  | 'Modern & Nightlife';

export interface Attraction {
  id: string;
  name: string;
  subtitle: string;
  district: District;
  image: string;
  rating: number;
  reviewsCount: number;
  duration: string;
  ticketPrice: number; // in SGD (0 for free)
  openingHours: string;
  mrtStation: string;
  mrtLine: string; // e.g. "Circle / Downtown (Bayfront DT16/CE1)"
  dawnInsiderTip: string;
  bestPhotoSpot: string;
  crowdStatus: 'Calm' | 'Moderate' | 'Peak';
  audioGuideTitle?: string;
  audioGuideNarration?: string;
  highlights: string[];
  tags: string[];
  lat?: number;
  lng?: number;
}

export interface HawkerDish {
  id: string;
  name: string;
  chineseName: string;
  phonetic: string;
  category: 'Noodles' | 'Rice' | 'Seafood' | 'Dessert & Drinks' | 'Breakfast & Snacks';
  image: string;
  priceRange: string;
  description: string;
  iconicStalls: {
    stallName: string;
    hawkerCentre: string;
    stallUnit: string;
    nearestMRT: string;
    michelinStatus?: string;
  }[];
  howToOrder: string;
  spiceLevel: number; // 0-3
  dietaryNote?: string;
}

export interface CuratedItinerary {
  id: string;
  title: string;
  tagline: string;
  durationDays: number;
  idealFor: string;
  intensity: 'Relaxed' | 'Balanced' | 'High Energy';
  estimatedCostSGD: number;
  coverImage: string;
  days: {
    dayNumber: number;
    theme: string;
    morning: {
      time: string;
      title: string;
      location: string;
      description: string;
      mrt: string;
      costSGD: number;
    };
    afternoon: {
      time: string;
      title: string;
      location: string;
      description: string;
      mrt: string;
      costSGD: number;
    };
    evening: {
      time: string;
      title: string;
      location: string;
      description: string;
      mrt: string;
      costSGD: number;
    };
    dawnDailySecret: string;
  }[];
}

export interface GuidedTourPackage {
  id: string;
  title: string;
  duration: string;
  priceSGD: number;
  meetingPoint: string;
  maxGroupSize: number;
  rating: number;
  reviewsCount: number;
  image: string;
  badge: string;
  description: string;
  highlights: string[];
  included: string[];
}

export interface TourBooking {
  id: string;
  tourId: string;
  tourTitle: string;
  leadGuestName: string;
  email: string;
  contactNumber: string;
  date: string;
  timeSlot: string;
  guestsCount: number;
  totalPriceSGD: number;
  specialRequests?: string;
  bookingRef: string;
  status: 'Confirmed' | 'Pending';
  bookedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'dawn';
  text: string;
  timestamp: string;
  quickActions?: string[];
  relatedAttractionId?: string;
}

export interface SinglishPhrase {
  term: string;
  literalMeaning: string;
  actualUsage: string;
  example: string;
  category: 'Hawker Dining' | 'Social' | 'Directions' | 'Expression';
}

export interface LiveWeatherData {
  timestamp: string;
  summary: {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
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

export interface LiveTransportData {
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
    overallOccupancyRate: number;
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

export interface LiveAttractionPass {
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

export interface OneMapSearchResult {
  SEARCHVAL: string;
  BLK_NO: string;
  ROAD_NAME: string;
  BUILDING: string;
  ADDRESS: string;
  POSTAL: string;
  X: string;
  Y: string;
  LATITUDE: string;
  LONGITUDE: string;
}

export type OneMapRouteMode = 'walk' | 'drive' | 'cycle' | 'pt';

export interface OneMapRouteResponse {
  routeType: OneMapRouteMode;
  status: 'ok' | 'simulated';
  summary: {
    totalDistanceMeters: number;
    totalTimeSeconds: number;
    formattedTime: string;
    formattedDistance: string;
    startPoint: string;
    endPoint: string;
  };
  steps: {
    instruction: string;
    distanceMeters: number;
    durationSeconds: number;
    mode?: string;
    lineName?: string;
  }[];
  transitLegs?: {
    type: 'WALK' | 'TRANSIT' | 'BUS' | 'SUBWAY';
    duration: number;
    instruction: string;
    line?: string;
    stopsCount?: number;
  }[];
}

