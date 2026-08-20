import React, { useState } from 'react';
import { 
  CloudSun, 
  Sun, 
  CloudRain, 
  Wind, 
  Droplets, 
  ShieldCheck, 
  Car, 
  Compass, 
  ExternalLink, 
  Sparkles, 
  RefreshCw, 
  Ticket, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Info,
  Thermometer,
  Zap,
  Activity,
  AlertCircle,
  Navigation
} from 'lucide-react';
import { LiveWeatherData, LiveTransportData, LiveAttractionPass } from '../types';
import { OneMapNavigator } from './OneMapNavigator';

interface LiveCityDashboardProps {
  weather: LiveWeatherData | null;
  transport: LiveTransportData | null;
  attractionPasses: LiveAttractionPass[];
  isLoading: boolean;
  onRefresh: () => void;
  onOpenChatWithPrompt: (prompt: string) => void;
}

export const LiveCityDashboard: React.FC<LiveCityDashboardProps> = ({
  weather,
  transport,
  attractionPasses,
  isLoading,
  onRefresh,
  onOpenChatWithPrompt
}) => {
  const [selectedArea, setSelectedArea] = useState<string>('City');
  const [filterPassCategory, setFilterPassCategory] = useState<'All' | 'Indoor' | 'Outdoor'>('All');

  const selectedAreaForecast = weather?.twoHourForecast?.find(f => f.area.toLowerCase().includes(selectedArea.toLowerCase())) || 
    weather?.twoHourForecast?.[0] || { area: 'City / Downtown', forecast: 'Partly Cloudy' };

  const filteredPasses = attractionPasses.filter(p => {
    if (filterPassCategory === 'Indoor') return p.isIndoor;
    if (filterPassCategory === 'Outdoor') return !p.isIndoor;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white border border-slate-700 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Direct Live Feeds from data.gov.sg (v1 & v2)</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
              Singapore Real-Time City & Environment Radar
            </h2>
            <p className="text-slate-300 text-sm max-w-2xl">
              Live meteorological sensors, UV exposure, air standards (PSI/PM2.5), active taxis, and carpark lots updated directly from official government telemetries.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-refresh-live-data"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-4 py-2.5 rounded-xl border border-slate-600 text-xs font-semibold transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-rose-400' : ''}`} />
              <span>{isLoading ? 'Updating...' : 'Refresh Live Feeds'}</span>
            </button>
            
            {weather?.lastUpdated && (
              <span className="text-xs text-slate-400 bg-slate-900/60 px-3 py-2 rounded-xl border border-slate-700 font-mono hidden sm:inline-block">
                Updated: {weather.lastUpdated}
              </span>
            )}
          </div>
        </div>

        {/* Dawn's Real-time Live Advisory */}
        {weather?.summary?.dawnWeatherAdvice && (
          <div className="mt-6 pt-5 border-t border-slate-700/80 flex items-start gap-3 bg-slate-800/60 p-4 rounded-2xl border border-slate-700">
            <div className="p-2 bg-rose-500/20 rounded-xl text-rose-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="text-xs font-bold text-rose-300 uppercase tracking-wider">
                Guide Dawn's Real-Time Condition Advisory:
              </div>
              <p className="text-sm text-slate-200 mt-0.5">
                "{weather.summary.dawnWeatherAdvice}"
              </p>
            </div>
            <button
              onClick={() => onOpenChatWithPrompt(`Given the current Singapore weather (${weather.summary.temperature}°C, ${weather.summary.condition}, UV ${weather.summary.uvIndex}), what do you recommend doing right now?`)}
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-950/60 px-3 py-1.5 rounded-xl border border-rose-800/80 cursor-pointer shrink-0"
            >
              <span>Ask Dawn</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Main Grid: Weather Telemetry + Live Transport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 7 Columns: Weather & Sensor Telemetry */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Key Metric Gauges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            
            {/* Temperature */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">Temperature</span>
                <Thermometer className="w-4 h-4 text-amber-500" />
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold font-serif text-slate-900">
                  {weather ? `${weather.summary.temperature}°C` : '--'}
                </div>
                <div className="text-[11px] text-slate-500 font-medium truncate">
                  {weather?.summary?.condition || 'Real-time'}
                </div>
              </div>
            </div>

            {/* UV Index */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">UV Radiation</span>
                <Sun className="w-4 h-4 text-orange-500" />
              </div>
              <div className="mt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold font-serif text-slate-900">
                    {weather ? weather.summary.uvIndex : '--'}
                  </span>
                  <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
                    weather?.summary?.uvLevel === 'High' || weather?.summary?.uvLevel === 'Very High'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {weather?.summary?.uvLevel || 'Low'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-medium">
                  {weather && weather.summary.uvIndex >= 6 ? 'SPF50 Recommended' : 'Low Sun Stress'}
                </div>
              </div>
            </div>

            {/* Air Quality (PSI) */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">Air Quality (PSI)</span>
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="mt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold font-serif text-slate-900">
                    {weather ? weather.summary.psi : '--'}
                  </span>
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {weather?.summary?.psiStatus || 'Good'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-medium">
                  PM2.5: {weather ? `${weather.summary.pm25} µg/m³` : '--'}
                </div>
              </div>
            </div>

            {/* Humidity & Rain */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">Humidity & Rain</span>
                <Droplets className="w-4 h-4 text-sky-500" />
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold font-serif text-slate-900">
                  {weather ? `${weather.summary.humidity}%` : '--'}
                </div>
                <div className="text-[11px] text-slate-500 font-medium truncate">
                  Rain: {weather?.summary?.rainfallStatus || 'None'}
                </div>
              </div>
            </div>

          </div>

          {/* 2-Hour District Weather Radar Selector */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-rose-600" />
                  <span>2-Hour Localized District Forecast</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Live precinct weather telemetry from NEA radar stations
                </p>
              </div>
              <span className="text-xs font-medium bg-rose-50 text-rose-700 px-3 py-1 rounded-full self-start sm:self-auto border border-rose-200">
                Valid: Next 120 Mins
              </span>
            </div>

            {/* Area quick selection tabs */}
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { label: 'Marina Bay / City', key: 'City' },
                { label: 'Sentosa / South', key: 'Sentosa' },
                { label: 'Chinatown / Outram', key: 'Central' },
                { label: 'Orchard / Tanglin', key: 'Tanglin' },
                { label: 'Changi Airport', key: 'Changi' },
                { label: 'Jurong Lake', key: 'Jurong' }
              ].map(area => (
                <button
                  key={area.key}
                  onClick={() => setSelectedArea(area.key)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                    selectedArea === area.key
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {area.label}
                </button>
              ))}
            </div>

            {/* Selected Area Highlight Card */}
            <div className="p-4 bg-gradient-to-r from-slate-50 to-rose-50/40 rounded-2xl border border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="p-3 bg-white rounded-xl shadow-xs border border-slate-200 text-rose-600">
                  <CloudSun className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {selectedAreaForecast.area} Precinct
                  </div>
                  <div className="text-base font-bold text-slate-900">
                    {selectedAreaForecast.forecast}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs">
                  Temp ~{weather?.summary?.temperature || 29.5}°C
                </div>
              </div>
            </div>

            {/* 4-Day Outlook Strip */}
            <div className="pt-2">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                4-Day Islandwide Outlook
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(weather?.fourDayOutlook || []).slice(0, 4).map((day, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
                    <div className="text-xs font-bold text-slate-800">{day.day}</div>
                    <div className="text-[11px] text-slate-500 truncate" title={day.forecast}>
                      {day.forecast}
                    </div>
                    <div className="text-xs font-bold text-slate-900">
                      {day.temperature.low}° - {day.temperature.high}°C
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* Right 5 Columns: Live Transport (Taxis & Carparks) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Active Taxis Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-200">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-slate-900">
                    Live Taxi Fleet
                  </h3>
                  <p className="text-xs text-slate-500">
                    Real-time GPS availability from LTA API
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold font-serif text-amber-600">
                  {transport ? transport.taxis.totalActive.toLocaleString() : '--'}
                </div>
                <div className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
                  {transport?.taxis?.status || 'Active Fleet'}
                </div>
              </div>
            </div>

            {/* Hotspot estimates */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Fleet Distribution near Tourist Hubs:
              </div>
              <div className="space-y-1.5">
                {transport?.taxis?.touristHotspots?.map((spot, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs border border-slate-100">
                    <span className="font-medium text-slate-700">{spot.zone}</span>
                    <span className="font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 font-mono">
                      ~{spot.estimateAvailable} Cabs
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Carpark Occupancy Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900">
                  Tourist Carpark Lots
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time occupancy across major attraction lots
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-slate-900">
                  {transport ? `${transport.carparks.overallOccupancyRate}%` : '--'}
                </div>
                <div className="text-[10px] text-slate-500">Avg Occupancy</div>
              </div>
            </div>

            <div className="space-y-2.5">
              {transport?.carparks?.touristCarparks?.map((cp, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{cp.name}</span>
                    <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 text-[11px]">
                      {cp.lotsAvailable} lots free
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        cp.occupancyRate > 80 ? 'bg-rose-500' : cp.occupancyRate > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${cp.occupancyRate}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{cp.location}</span>
                    <span>{cp.occupancyRate}% full</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Official Klook Instant Attraction Passes & Tickets Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1 rounded-full text-xs font-semibold mb-2">
              <Ticket className="w-3.5 h-3.5 text-rose-600" />
              <span>Official Klook Singapore Instant Entry Passes</span>
            </div>
            <h3 className="font-serif text-2xl font-bold text-slate-900">
              Singapore Tourist Attraction Passes & Skip-The-Line Tickets
            </h3>
            <p className="text-slate-600 text-sm max-w-2xl mt-1">
              Book mobile barcodes directly via Klook in SGD. Filter by indoor/sheltered options based on today's live weather.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 self-start md:self-auto bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            {(['All', 'Indoor', 'Outdoor'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setFilterPassCategory(cat)}
                className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                  filterPassCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat === 'All' ? 'All Attractions' : cat === 'Indoor' ? '☔ Indoor / Air-Con' : '☀️ Open-Air'}
              </button>
            ))}
          </div>
        </div>

        {/* Passes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPasses.map(pass => (
            <div 
              key={pass.id}
              className="rounded-2xl border border-slate-200 hover:border-rose-400 bg-white hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
                <img 
                  src={pass.image} 
                  alt={pass.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span className="bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                    {pass.district}
                  </span>
                  {pass.isIndoor && (
                    <span className="bg-sky-600/90 text-white text-[11px] font-medium px-2 py-0.5 rounded-full">
                      ☔ Air-Con Shelter
                    </span>
                  )}
                </div>

                <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl shadow-md flex items-center gap-1 text-xs font-bold text-slate-900">
                  <span className="text-amber-500">★</span>
                  <span>{pass.rating}</span>
                  <span className="text-slate-400 font-normal">({pass.reviewsCount.toLocaleString()})</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h4 className="font-serif font-bold text-base text-slate-900 leading-snug group-hover:text-rose-600 transition-colors">
                    {pass.name}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {pass.subtitle}
                  </p>
                </div>

                {/* Highlights list */}
                <div className="space-y-1.5 pt-1 border-t border-slate-100">
                  {pass.passHighlights.slice(0, 2).map((h, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{h}</span>
                    </div>
                  ))}
                </div>

                {/* Price and Instant Klook Direct Booking */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium block">From Klook</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-bold font-serif text-slate-900">
                        ${pass.priceSGD} SGD
                      </span>
                      {pass.originalPriceSGD && (
                        <span className="text-xs text-slate-400 line-through">
                          ${pass.originalPriceSGD}
                        </span>
                      )}
                    </div>
                  </div>

                  <a
                    href={pass.klookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    <span>Instant Pass</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Official Singapore Land Authority (SLA) OneMap Hub */}
      <OneMapNavigator onOpenChatWithQuery={onOpenChatWithPrompt} />
    </div>
  );
};
