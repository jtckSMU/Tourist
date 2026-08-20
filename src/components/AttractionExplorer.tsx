import React, { useState } from 'react';
import { 
  Compass, 
  MapPin, 
  Clock, 
  DollarSign, 
  Volume2, 
  Sparkles, 
  Eye, 
  Search, 
  SlidersHorizontal,
  ChevronRight,
  Award
} from 'lucide-react';
import { Attraction, District } from '../types';
import { ATTRACTIONS, GUIDE_PROFILE } from '../data/singaporeData';

interface AttractionExplorerProps {
  onSelectAttraction: (attraction: Attraction) => void;
  currency: string;
  currencyRate: number;
  searchQuery: string;
  onOpenChatWithQuery: (query: string) => void;
}

const DISTRICT_TABS: District[] = [
  'All',
  'Marina Bay & Civic',
  'Chinatown & Heritage',
  'Gardens & Nature',
  'Hawker & Culinary',
  'Sentosa & Islands',
  'Modern & Nightlife'
];

export const AttractionExplorer: React.FC<AttractionExplorerProps> = ({
  onSelectAttraction,
  currency,
  currencyRate,
  searchQuery,
  onOpenChatWithQuery,
}) => {
  const [selectedDistrict, setSelectedDistrict] = useState<District>('All');
  const [filterOnlyFree, setFilterOnlyFree] = useState<boolean>(false);

  const filteredAttractions = ATTRACTIONS.filter((item) => {
    const matchesDistrict = selectedDistrict === 'All' || item.district === selectedDistrict;
    const matchesFree = !filterOnlyFree || item.ticketPrice === 0;
    const matchesSearch = 
      !searchQuery ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.mrtStation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesDistrict && matchesFree && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 text-xs font-bold uppercase tracking-wider mb-1">
            <Compass className="w-4 h-4" /> Curated Singapore Icons
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Must-Visit Landmarks & Hidden Gems
          </h2>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl font-light">
            Every sight features verified opening hours, MRT transit instructions, and licensed tour guide insights from Dawn.
          </p>
        </div>

        {/* Free admission toggle */}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-2 rounded-xl cursor-pointer hover:bg-slate-200/80 transition-all">
            <input
              type="checkbox"
              checked={filterOnlyFree}
              onChange={(e) => setFilterOnlyFree(e.target.checked)}
              className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
            />
            <span>Show Free Admission Only</span>
          </label>
        </div>
      </div>

      {/* District Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {DISTRICT_TABS.map((tab) => (
          <button
            key={tab}
            id={`district-tab-${tab.replace(/\s+/g, '-').toLowerCase()}`}
            onClick={() => setSelectedDistrict(tab)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedDistrict === tab
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      {filteredAttractions.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
          <Compass className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-serif font-bold text-slate-800">No matching attractions found</h3>
          <p className="text-sm text-slate-500 mt-1">Try clearing your search query or selecting another district filter.</p>
          <button
            onClick={() => {
              setSelectedDistrict('All');
              setFilterOnlyFree(false);
            }}
            className="mt-4 bg-rose-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAttractions.map((attraction) => {
            const convertedPrice = Math.round(attraction.ticketPrice * currencyRate);

            return (
              <div
                key={attraction.id}
                id={`card-attraction-${attraction.id}`}
                className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group"
              >
                {/* Image & Badges */}
                <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-900">
                  <img
                    src={attraction.image}
                    alt={attraction.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-slate-700">
                      {attraction.district}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border backdrop-blur-md ${
                      attraction.crowdStatus === 'Peak'
                        ? 'bg-amber-500/85 text-white border-amber-300'
                        : attraction.crowdStatus === 'Moderate'
                        ? 'bg-sky-500/85 text-white border-sky-300'
                        : 'bg-emerald-500/85 text-white border-emerald-300'
                    }`}>
                      {attraction.crowdStatus} Crowd
                    </span>
                  </div>

                  {/* Price overlay */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                    <div>
                      <span className="text-xs font-mono bg-rose-600/90 px-2 py-0.5 rounded font-bold">
                        {attraction.ticketPrice === 0 ? 'FREE ENTRY' : `${currency} ${convertedPrice}`}
                      </span>
                    </div>
                    <div className="text-xs font-semibold flex items-center gap-1 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-700">
                      <span>⭐ {attraction.rating}</span>
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-serif font-bold text-lg text-slate-900 group-hover:text-rose-600 transition-colors leading-snug">
                      {attraction.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {attraction.subtitle}
                    </p>

                    <div className="mt-3 flex items-center gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-rose-500" /> {attraction.duration}
                      </span>
                      <span className="flex items-center gap-1 truncate" title={attraction.mrtStation}>
                        <MapPin className="w-3.5 h-3.5 text-sky-500" /> {attraction.mrtStation}
                      </span>
                    </div>

                    {/* Dawn's Quick Quote */}
                    <div className="mt-3.5 bg-rose-50/70 border border-rose-100/90 rounded-2xl p-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-800 mb-1">
                        <img
                          src={GUIDE_PROFILE.avatarUrl}
                          alt="Dawn"
                          referrerPolicy="no-referrer"
                          className="w-4 h-4 rounded-full object-cover"
                        />
                        <span>Dawn's Tip:</span>
                      </div>
                      <p className="text-xs text-slate-700 line-clamp-2 italic">
                        "{attraction.dawnInsiderTip}"
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onSelectAttraction(attraction)}
                      className="flex-1 bg-slate-900 hover:bg-rose-600 text-white font-medium text-xs py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Full Guide & Audio</span>
                    </button>
                    <button
                      onClick={() => onOpenChatWithQuery(`How do I get to ${attraction.name} and what is the best route?`)}
                      title="Ask Dawn about this place"
                      className="bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 p-2.5 rounded-xl border border-slate-200 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
