import React, { useCallback, useEffect, useState } from 'react';
import {
  Users,
  Radio,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  CarTaxiFront,
  RefreshCw,
  MapPin,
  Landmark,
  Sparkles,
  AlertTriangle,
  Leaf
} from 'lucide-react';

interface PrecinctCrowd {
  id: string;
  name: string;
  category: string;
  coordinates: { lat: number; lng: number };
  currentCrowdLevel: 'Low / Peaceful' | 'Moderate' | 'Busy / Lively' | 'Peak Congestion';
  footfallIndex: number;
  footfallTrend: 'rising' | 'steady' | 'falling';
  crowdColor: string;
  bestTimeToVisit: string;
  peakHours: string;
  estimatedWaitMinutes: { attractions: number; dining: number; transitTaxi: number };
  keyHighlights: string[];
  smartConciergeTips: string[];
  planningArea?: string;
  residentPopulation?: number;
  populationYear?: number;
  populationSource?: 'onemap-popapi' | 'baseline-census';
  liveTaxiCount?: number;
}

interface CrowdAnalytics {
  success: boolean;
  source: string;
  apiAuth: string;
  timestamp: string;
  islandwideCrowdLevel: string;
  activeTaxiCountInHotspots: number;
  precincts: PrecinctCrowd[];
  recommendations: {
    leastCrowdedNow: string[];
    livelyNow: string[];
    upcomingPeakWarning: string[];
  };
}

// Static class maps so Tailwind can see every class at build time
const LEVEL_BADGE: Record<string, string> = {
  rose: 'bg-rose-100 text-rose-700 border-rose-200',
  amber: 'bg-amber-100 text-amber-700 border-amber-200',
  sky: 'bg-sky-100 text-sky-700 border-sky-200',
  emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200'
};

const LEVEL_BAR: Record<string, string> = {
  rose: 'bg-rose-500',
  amber: 'bg-amber-500',
  sky: 'bg-sky-500',
  emerald: 'bg-emerald-500'
};

interface CrowdRadarProps {
  onOpenChatWithPrompt: (prompt: string) => void;
}

export const CrowdRadar: React.FC<CrowdRadarProps> = ({ onOpenChatWithPrompt }) => {
  const [data, setData] = useState<CrowdAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchCrowd = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/onemap/crowd');
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.precincts)) {
          setData(json);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch OneMap human traffic radar', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCrowd();
    const interval = setInterval(fetchCrowd, 120000);
    return () => clearInterval(interval);
  }, [fetchCrowd]);

  const trendIcon = (trend: PrecinctCrowd['footfallTrend']) => {
    if (trend === 'rising') return <TrendingUp className="w-3.5 h-3.5 text-rose-500" />;
    if (trend === 'falling') return <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />;
    return <Minus className="w-3.5 h-3.5 text-slate-400" />;
  };

  return (
    <section className="mt-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-rose-600 uppercase mb-2">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>OneMap Human Traffic Radar</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Precinct Crowd Levels & Footfall
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Resident density from the SLA OneMap Population Query API, blended with live LTA
            taxi GPS concentration around each tourist precinct and Dawn's time-of-day visitor model.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {data && (
            <div className="text-right">
              <div className="text-xs font-bold text-slate-900">{data.islandwideCrowdLevel}</div>
              <div className="text-[10px] text-slate-400">Updated {data.timestamp}</div>
            </div>
          )}
          <button
            id="btn-crowd-refresh"
            onClick={fetchCrowd}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold hover:bg-rose-600 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {!data && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
          {isLoading ? 'Scanning live precinct telemetry…' : 'Human traffic radar unavailable right now.'}
        </div>
      )}

      {data && (
        <>
          {/* Recommendations strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wide mb-2">
                <Leaf className="w-4 h-4" /> Least Crowded Now
              </div>
              <ul className="space-y-1.5">
                {data.recommendations.leastCrowdedNow.map((r, i) => (
                  <li key={i} className="text-xs text-emerald-900 leading-snug">{r}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 uppercase tracking-wide mb-2">
                <Sparkles className="w-4 h-4" /> Lively Right Now
              </div>
              <ul className="space-y-1.5">
                {data.recommendations.livelyNow.map((r, i) => (
                  <li key={i} className="text-xs text-amber-900 leading-snug">{r}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-700 uppercase tracking-wide mb-2">
                <AlertTriangle className="w-4 h-4" /> Peak Advisories
              </div>
              <ul className="space-y-1.5">
                {data.recommendations.upcomingPeakWarning.map((r, i) => (
                  <li key={i} className="text-xs text-rose-900 leading-snug">{r}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Precinct grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.precincts.map(p => (
              <div
                key={p.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col gap-3 hover:shadow-lg hover:border-slate-300 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{p.category}</div>
                    <h3 className="text-sm font-extrabold text-slate-900 leading-tight mt-0.5">{p.name}</h3>
                  </div>
                  {trendIcon(p.footfallTrend)}
                </div>

                {/* Footfall meter */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${LEVEL_BADGE[p.crowdColor] || LEVEL_BADGE.sky}`}>
                      {p.currentCrowdLevel}
                    </span>
                    <span className="text-xs font-extrabold text-slate-700">{p.footfallIndex}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${LEVEL_BAR[p.crowdColor] || LEVEL_BAR.sky}`}
                      style={{ width: `${p.footfallIndex}%` }}
                    />
                  </div>
                </div>

                {/* Live signals */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 px-2.5 py-2">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase">
                      <CarTaxiFront className="w-3 h-3" /> Taxis ~1.2km
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {typeof p.liveTaxiCount === 'number' ? p.liveTaxiCount : '—'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 px-2.5 py-2">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase">
                      <Users className="w-3 h-3" /> Residents
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {typeof p.residentPopulation === 'number' ? p.residentPopulation.toLocaleString() : '—'}
                    </div>
                  </div>
                </div>

                {p.planningArea && (
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <Landmark className="w-3 h-3" />
                    <span>
                      {p.planningArea} planning area · {p.populationYear} census
                      {p.populationSource === 'onemap-popapi' ? ' (live popapi)' : ' (baseline)'}
                    </span>
                  </div>
                )}

                <div className="border-t border-slate-100 pt-2.5 space-y-1.5">
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-600">
                    <Clock className="w-3 h-3 mt-0.5 text-emerald-500 shrink-0" />
                    <span><strong className="text-slate-800">Best:</strong> {p.bestTimeToVisit}</span>
                  </div>
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-600">
                    <MapPin className="w-3 h-3 mt-0.5 text-rose-500 shrink-0" />
                    <span><strong className="text-slate-800">Peak:</strong> {p.peakHours}</span>
                  </div>
                </div>

                <button
                  onClick={() => onOpenChatWithPrompt(`Is ${p.name} crowded right now? What's the best time and route to visit today?`)}
                  className="mt-auto text-[11px] font-bold text-rose-600 hover:text-rose-700 text-left cursor-pointer"
                >
                  Ask Dawn about this precinct →
                </button>
              </div>
            ))}
          </div>

          {/* Source footer */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[10px] text-slate-400">
            <span>Data: {data.source}</span>
            <span>
              {data.activeTaxiCountInHotspots > 0 && `${data.activeTaxiCountInHotspots.toLocaleString()} live taxis tracked in hotspots · `}
              Auth: {data.apiAuth}
            </span>
          </div>
        </>
      )}
    </section>
  );
};
