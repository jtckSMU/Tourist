import React, { useState, useEffect } from 'react';
import { 
  Navigation, 
  Search, 
  MapPin, 
  Footprints, 
  Car, 
  Bike, 
  Train, 
  Key, 
  CheckCircle2, 
  Clock, 
  Compass, 
  ExternalLink, 
  ArrowRight, 
  Loader2, 
  Sparkles,
  ShieldCheck,
  Building,
  RefreshCw,
  LocateFixed,
  AlertCircle
} from 'lucide-react';
import { OneMapSearchResult, OneMapRouteResponse, OneMapRouteMode } from '../types';

const POPULAR_SINGAPORE_DESTINATIONS = [
  { name: 'Marina Bay Sands', address: '10 Bayfront Ave', lat: 1.2838, lng: 103.8591, type: 'Iconic Sight' },
  { name: 'Gardens by the Bay', address: '18 Marina Gardens Dr', lat: 1.2816, lng: 103.8636, type: 'Nature Wonder' },
  { name: 'Maxwell Food Centre', address: '1 Kadayanallur St', lat: 1.2803, lng: 103.8447, type: 'Hawker Feast' },
  { name: 'Merlion Park', address: '1 Fullerton Rd', lat: 1.2868, lng: 103.8545, type: 'Photo Landmark' },
  { name: 'Raffles Place MRT', address: '5 Raffles Place', lat: 1.2830, lng: 103.8513, type: 'Transit Hub' },
  { name: 'Chinatown Pagoda St', address: 'Pagoda Street', lat: 1.2825, lng: 103.8438, type: 'Heritage District' },
  { name: 'Lau Pa Sat Satay', address: '18 Raffles Quay', lat: 1.2807, lng: 103.8504, type: 'Night Market' },
  { name: 'Jewel Changi Airport', address: '78 Airport Blvd', lat: 1.3602, lng: 103.9898, type: 'Airport Wonder' },
];

interface OneMapNavigatorProps {
  onOpenChatWithQuery?: (q: string) => void;
}

export const OneMapNavigator: React.FC<OneMapNavigatorProps> = ({ onOpenChatWithQuery }) => {
  // Search & Geocoding State
  const [searchQuery, setSearchQuery] = useState<string>('Raffles Place');
  const [searchResults, setSearchResults] = useState<OneMapSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  // Reverse Geocoding State
  const [revLat, setRevLat] = useState<string>('1.2838');
  const [revLng, setRevLng] = useState<string>('103.8591');
  const [revResult, setRevResult] = useState<any>(null);
  const [isRevGeocoding, setIsRevGeocoding] = useState<boolean>(false);

  // Multimodal Routing State
  const [startPoint, setStartPoint] = useState<{ name: string; lat: number; lng: number }>({
    name: 'Raffles Place MRT',
    lat: 1.2830,
    lng: 103.8513
  });
  const [endPoint, setEndPoint] = useState<{ name: string; lat: number; lng: number }>({
    name: 'Marina Bay Sands',
    lat: 1.2838,
    lng: 103.8591
  });
  const [routeMode, setRouteMode] = useState<OneMapRouteMode>('walk');
  const [routePlan, setRoutePlan] = useState<OneMapRouteResponse | null>(null);
  const [isCalculatingRoute, setIsCalculatingRoute] = useState<boolean>(false);

  // OneMap Token Minting State
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [tokenStatus, setTokenStatus] = useState<{ token: string | null; expiresIn?: number; message?: string } | null>(null);
  const [isMintingToken, setIsMintingToken] = useState<boolean>(false);

  // Perform Initial Geocode Search & Route Calculation on load
  useEffect(() => {
    handleSearch('Raffles Place');
    handleCalculateRoute(
      1.2830, 
      103.8513, 
      1.2838, 
      103.8591, 
      'walk', 
      'Raffles Place MRT', 
      'Marina Bay Sands'
    );
  }, []);

  const handleSearch = async (queryToSearch?: string) => {
    const term = queryToSearch || searchQuery;
    if (!term.trim()) return;
    setIsSearching(true);
    setHasSearched(true);
    try {
      const res = await fetch(`/api/onemap/search?searchVal=${encodeURIComponent(term)}&pageNum=1`);
      const data = await res.json();
      if (data.results) {
        setSearchResults(data.results);
      }
    } catch (err) {
      console.warn('OneMap search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleReverseGeocode = async (lat?: number, lng?: number) => {
    const targetLat = lat !== undefined ? lat : parseFloat(revLat);
    const targetLng = lng !== undefined ? lng : parseFloat(revLng);
    if (isNaN(targetLat) || isNaN(targetLng)) return;

    setIsRevGeocoding(true);
    try {
      const res = await fetch(`/api/onemap/revgeocode?lat=${targetLat}&lng=${targetLng}&buffer=50`);
      const data = await res.json();
      if (data.GeocodeInfo) {
        setRevResult(data.GeocodeInfo[0] || null);
      }
    } catch (err) {
      console.warn('OneMap reverse geocode error:', err);
    } finally {
      setIsRevGeocoding(false);
    }
  };

  const handleCalculateRoute = async (
    sLat?: number, 
    sLng?: number, 
    eLat?: number, 
    eLng?: number, 
    mode?: OneMapRouteMode,
    sName?: string,
    eName?: string
  ) => {
    const startLatitude = sLat !== undefined ? sLat : startPoint.lat;
    const startLongitude = sLng !== undefined ? sLng : startPoint.lng;
    const endLatitude = eLat !== undefined ? eLat : endPoint.lat;
    const endLongitude = eLng !== undefined ? eLng : endPoint.lng;
    const currentMode = mode || routeMode;
    const startLabel = sName || startPoint.name;
    const endLabel = eName || endPoint.name;

    setIsCalculatingRoute(true);
    try {
      const url = `/api/onemap/route?startLat=${startLatitude}&startLng=${startLongitude}&endLat=${endLatitude}&endLng=${endLongitude}&routeType=${currentMode}&startName=${encodeURIComponent(startLabel)}&endName=${encodeURIComponent(endLabel)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.summary) {
        setRoutePlan(data);
      }
    } catch (err) {
      console.warn('OneMap routing error:', err);
    } finally {
      setIsCalculatingRoute(false);
    }
  };

  const handleMintToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) return;
    setIsMintingToken(true);
    try {
      const res = await fetch('/api/onemap/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, password: passwordInput })
      });
      const data = await res.json();
      setTokenStatus({
        token: data.token || null,
        expiresIn: data.expiresIn,
        message: data.token ? 'Token successfully minted (valid 3 days)!' : 'Credentials rejected by SLA OneMap'
      });
    } catch (err) {
      setTokenStatus({ token: null, message: 'Failed to connect to OneMap authentication server' });
    } finally {
      setIsMintingToken(false);
    }
  };

  const handleSetDestinationFromSearch = (result: OneMapSearchResult) => {
    const lat = parseFloat(result.LATITUDE) || 1.2838;
    const lng = parseFloat(result.LONGITUDE) || 103.8591;
    const name = result.BUILDING || result.SEARCHVAL || result.ROAD_NAME || 'Selected Location';
    
    setEndPoint({ name, lat, lng });
    handleCalculateRoute(startPoint.lat, startPoint.lng, lat, lng, routeMode, startPoint.name, name);
  };

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-8 my-8 max-w-7xl mx-auto shadow-xl">
      
      {/* Header Banner with SLA OneMap Branding */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-rose-500/20 text-rose-300 border border-rose-500/30 px-3 py-1 rounded-full text-xs font-semibold">
            <Compass className="w-3.5 h-3.5 text-rose-400" />
            <span>Official SLA OneMap Singapore Geo-Navigation</span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Singapore Land Authority (SLA) OneMap Hub
          </h3>
          <p className="text-slate-300 text-xs sm:text-sm max-w-3xl leading-relaxed">
            Directly integrating official Singapore Land Authority OneMap APIs for high-precision address geocoding, reverse geocoding, 3-day token minting, and multimodal routing (Walk, Public Transit MRT/Bus, Drive with ERP, and Cycle along Park Connectors).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://www.onemap.gov.sg"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-4 py-2.5 rounded-xl border border-slate-700 text-xs font-semibold transition-all cursor-pointer shadow-md"
          >
            <span>OneMap Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Main Grid: 1. Multimodal Route Engine + 2. SLA Geocoder Search */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left 7 Columns: OneMap Multimodal Route Planner */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-850 p-6 rounded-3xl border border-slate-800 space-y-6 shadow-inner">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5" /> OneMap Multimodal Route Service
                </span>
                <h4 className="font-serif text-xl font-bold text-white mt-1">
                  Point-to-Point Singapore Route Planner
                </h4>
              </div>

              {/* Route Mode Switcher */}
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-2xl border border-slate-800">
                {(
                  [
                    { id: 'walk', label: 'Walk', icon: Footprints },
                    { id: 'pt', label: 'MRT / Bus', icon: Train },
                    { id: 'drive', label: 'Drive', icon: Car },
                    { id: 'cycle', label: 'Cycle', icon: Bike }
                  ] as const
                ).map(mode => {
                  const Icon = mode.icon;
                  const isActive = routeMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => {
                        setRouteMode(mode.id);
                        handleCalculateRoute(undefined, undefined, undefined, undefined, mode.id);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-rose-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Origin & Destination Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-400" /> Start Origin
                </label>
                <select
                  value={`${startPoint.lat},${startPoint.lng}`}
                  onChange={(e) => {
                    const [lat, lng] = e.target.value.split(',').map(Number);
                    const found = POPULAR_SINGAPORE_DESTINATIONS.find(d => d.lat === lat && d.lng === lng);
                    const name = found ? found.name : 'Selected Start';
                    setStartPoint({ name, lat, lng });
                    handleCalculateRoute(lat, lng, endPoint.lat, endPoint.lng, routeMode, name, endPoint.name);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500 cursor-pointer"
                >
                  {POPULAR_SINGAPORE_DESTINATIONS.map(d => (
                    <option key={d.name} value={`${d.lat},${d.lng}`}>
                      {d.name} ({d.type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-rose-400" /> Destination
                </label>
                <select
                  value={`${endPoint.lat},${endPoint.lng}`}
                  onChange={(e) => {
                    const [lat, lng] = e.target.value.split(',').map(Number);
                    const found = POPULAR_SINGAPORE_DESTINATIONS.find(d => d.lat === lat && d.lng === lng);
                    const name = found ? found.name : 'Selected Destination';
                    setEndPoint({ name, lat, lng });
                    handleCalculateRoute(startPoint.lat, startPoint.lng, lat, lng, routeMode, startPoint.name, name);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500 cursor-pointer"
                >
                  {POPULAR_SINGAPORE_DESTINATIONS.map(d => (
                    <option key={d.name} value={`${d.lat},${d.lng}`}>
                      {d.name} ({d.type})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Route Summary Card */}
            {routePlan && (
              <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30">
                      {routeMode === 'walk' && <Footprints className="w-5 h-5" />}
                      {routeMode === 'pt' && <Train className="w-5 h-5" />}
                      {routeMode === 'drive' && <Car className="w-5 h-5" />}
                      {routeMode === 'cycle' && <Bike className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 capitalize">{routeMode} Journey Estimate</div>
                      <div className="text-xl font-bold font-serif text-white flex items-center gap-2">
                        <span>{routePlan.summary.formattedTime}</span>
                        <span className="text-slate-500 text-sm font-normal">({routePlan.summary.formattedDistance})</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-850 px-2.5 py-1 rounded-full">
                      SLA OneMap Verified
                    </span>
                  </div>
                </div>

                {/* Turn by turn steps or transit legs */}
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {routePlan.steps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-xs bg-slate-850 p-3 rounded-xl border border-slate-800/80">
                      <div className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 font-bold flex items-center justify-center shrink-0 text-[10px] mt-0.5 border border-slate-700">
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <div className="text-slate-200 font-medium">{step.instruction}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-2">
                          <span>Dist: {step.distanceMeters}m</span>
                          {step.lineName && <span className="text-sky-400 font-semibold">• Line: {step.lineName}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Ask Dawn route consultation */}
                {onOpenChatWithQuery && (
                  <div className="pt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Want insider scenic detour tips?</span>
                    <button
                      onClick={() => onOpenChatWithQuery(`How is the walk/commute from ${startPoint.name} to ${endPoint.name}? Are there sheltered paths or good photo spots on the way?`)}
                      className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" /> Ask Guide Dawn
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Columns: SLA Geocoder Elastic Search + Reverse Geocode */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Elastic Search Geocoder */}
          <div className="bg-slate-850 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" /> OneMap Geocode Search
              </span>
              <span className="text-[10px] text-slate-400 font-mono">/elastic/search</span>
            </div>

            <h4 className="font-serif text-lg font-bold text-white">
              Singapore Address & Landmark Geocoder
            </h4>

            {/* Search Input Box */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="e.g. Raffles Place, Marina Bay, 049247..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>
              <button
                onClick={() => handleSearch()}
                disabled={isSearching}
                className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Search'}
              </button>
            </div>

            {/* Geocode Search Results List */}
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {searchResults.length > 0 ? (
                searchResults.slice(0, 5).map((res, i) => (
                  <div 
                    key={i} 
                    className="p-3 bg-slate-900 rounded-xl border border-slate-800 hover:border-rose-500/60 transition-all flex items-start justify-between gap-3 text-xs group"
                  >
                    <div className="space-y-0.5 flex-1">
                      <div className="font-bold text-white group-hover:text-rose-300 transition-colors">
                        {res.BUILDING || res.SEARCHVAL}
                      </div>
                      <div className="text-[11px] text-slate-400 line-clamp-1">{res.ADDRESS}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Postal: {res.POSTAL || 'N/A'} • ({parseFloat(res.LATITUDE || '0').toFixed(4)}, {parseFloat(res.LONGITUDE || '0').toFixed(4)})
                      </div>
                    </div>

                    <button
                      onClick={() => handleSetDestinationFromSearch(res)}
                      title="Route to this location"
                      className="bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white p-2 rounded-lg transition-all cursor-pointer shrink-0"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              ) : hasSearched && !isSearching ? (
                <div className="text-center py-4 text-xs text-slate-500">
                  No matching Singapore addresses found. Try landmarks like "Merlion", "Maxwell", or "Marina Bay".
                </div>
              ) : null}
            </div>
          </div>

          {/* Reverse Geocoding Card */}
          <div className="bg-slate-850 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <LocateFixed className="w-3.5 h-3.5" /> Reverse Geocode
              </span>
              <span className="text-[10px] text-slate-400 font-mono">/api/public/revgeocode</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold">Latitude</label>
                <input
                  type="text"
                  value={revLat}
                  onChange={(e) => setRevLat(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono mt-1"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold">Longitude</label>
                <input
                  type="text"
                  value={revLng}
                  onChange={(e) => setRevLng(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono mt-1"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => handleReverseGeocode()}
                disabled={isRevGeocoding}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {isRevGeocoding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Lookup GPS Location'}
              </button>
            </div>

            {revResult && (
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs space-y-1">
                <div className="font-bold text-rose-400 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-rose-400" />
                  <span>{revResult.BUILDINGNAME || 'Location Landmark'}</span>
                </div>
                <div className="text-slate-300 text-[11px]">
                  {revResult.BLOCK ? `Blk ${revResult.BLOCK} ` : ''}{revResult.ROAD}
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  Postal: {revResult.POSTALCODE || 'Singapore'}
                </div>
              </div>
            )}
          </div>

          {/* OneMap Token Authentication Box (Optional custom developer credentials) */}
          <div className="bg-slate-850 p-5 rounded-3xl border border-slate-800 space-y-3 shadow-inner">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                <Key className="w-3.5 h-3.5 text-amber-400" />
                <span>OneMap API Token Manager (3-Day Auth)</span>
              </div>
              <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-850">
                Active Ready
              </span>
            </div>

            <p className="text-[11px] text-slate-400">
              OneMap uses 3-day bearer tokens minted via <code className="text-rose-400">/api/auth/post/getToken</code>. The app handles official token dispatch automatically, and also supports custom credentials if needed.
            </p>

            <form onSubmit={handleMintToken} className="space-y-2 pt-1">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  placeholder="OneMap Email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-600 focus:outline-none"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isMintingToken || !emailInput || !passwordInput}
                className="w-full bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 hover:text-white py-1.5 rounded-lg border border-slate-700 transition-all cursor-pointer disabled:opacity-40"
              >
                {isMintingToken ? 'Minting 3-Day Token...' : 'Mint Custom OneMap Token'}
              </button>
            </form>

            {tokenStatus && (
              <div className={`p-2.5 rounded-xl text-[11px] border ${
                tokenStatus.token ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300' : 'bg-rose-950/50 border-rose-800 text-rose-300'
              }`}>
                {tokenStatus.message}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
