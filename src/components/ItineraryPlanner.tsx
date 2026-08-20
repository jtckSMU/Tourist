import React, { useState } from 'react';
import { 
  Calendar, 
  Sparkles, 
  Clock, 
  DollarSign, 
  MapPin, 
  Printer, 
  Share2, 
  CheckCircle2, 
  ArrowRight, 
  Zap, 
  Users, 
  Flame, 
  Compass, 
  Award,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { CuratedItinerary } from '../types';
import { CURATED_ITINERARIES, GUIDE_PROFILE } from '../data/singaporeData';

interface ItineraryPlannerProps {
  currency: string;
  currencyRate: number;
  onOpenChatWithQuery: (q: string) => void;
}

export const ItineraryPlanner: React.FC<ItineraryPlannerProps> = ({
  currency,
  currencyRate,
  onOpenChatWithQuery,
}) => {
  const [activeItineraryId, setActiveItineraryId] = useState<string>(CURATED_ITINERARIES[0].id);
  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);

  // AI Generator state
  const [showAiGenerator, setShowAiGenerator] = useState<boolean>(false);
  const [aiDays, setAiDays] = useState<number>(3);
  const [aiParty, setAiParty] = useState<string>('Couple');
  const [aiPace, setAiPace] = useState<string>('Balanced');
  const [aiInterests, setAiInterests] = useState<string[]>(['Food', 'Architecture', 'Nature']);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedPlan, setGeneratedPlan] = useState<any | null>(null);

  const currentItinerary = CURATED_ITINERARIES.find(i => i.id === activeItineraryId) || CURATED_ITINERARIES[0];

  const handleGenerateAiPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const response = await fetch('/api/itinerary/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          days: aiDays,
          party: aiParty,
          pace: aiPace,
          interests: aiInterests,
        })
      });
      const data = await response.json();
      setGeneratedPlan(data);
    } catch (err) {
      console.error("Failed to generate plan:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleInterest = (interest: string) => {
    setAiInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header with AI trigger */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 text-xs font-bold uppercase tracking-wider mb-1">
            <Calendar className="w-4 h-4" /> Day-by-Day Master Plans
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Curated Singapore Itineraries
          </h2>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl font-light">
            Designed by Senior Guide Dawn Tan with optimal transit timing, weather considerations, and dining pairings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-toggle-ai-generator"
            onClick={() => setShowAiGenerator(!showAiGenerator)}
            className="bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{showAiGenerator ? 'Hide AI Day Generator' : 'Generate Custom AI Plan'}</span>
          </button>
        </div>
      </div>

      {/* AI Generator Panel */}
      {showAiGenerator && (
        <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-xl space-y-6 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-white">Custom Day Planner Generator</h3>
                <p className="text-xs text-slate-400">Dawn Tan's AI engine crafts tailored routes based on your travel style</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleGenerateAiPlan} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Trip Duration
                </label>
                <select
                  value={aiDays}
                  onChange={(e) => setAiDays(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:ring-2 focus:ring-rose-500"
                >
                  <option value={1}>1 Day (Express Icons)</option>
                  <option value={2}>2 Days (Weekend Trip)</option>
                  <option value={3}>3 Days (The Classic)</option>
                  <option value={4}>4 Days (In-Depth)</option>
                  <option value={5}>5 Days (Complete Singapore)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Travel Group
                </label>
                <select
                  value={aiParty}
                  onChange={(e) => setAiParty(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:ring-2 focus:ring-rose-500"
                >
                  <option value="Solo Traveler">Solo Explorer</option>
                  <option value="Couple">Couple / Romantic</option>
                  <option value="Family with Kids">Family with Young Kids</option>
                  <option value="Seniors">Seniors / Gentle Walking</option>
                  <option value="Friends Group">Group of Friends</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Pace & Intensity
                </label>
                <select
                  value={aiPace}
                  onChange={(e) => setAiPace(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:ring-2 focus:ring-rose-500"
                >
                  <option value="Relaxed">Relaxed (Afternoon breaks)</option>
                  <option value="Balanced">Balanced (Standard tourist)</option>
                  <option value="High Energy">High Energy (Dawn to midnight)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
                Primary Interests (Select all that apply)
              </label>
              <div className="flex flex-wrap gap-2">
                {['Michelin Hawker Food', 'Marina Bay Architecture', 'Gardens & Rainforest', 'Heritage & Temples', 'Sentosa & Beach', 'Cocktails & Rooftops', 'Shopping & Boutiques'].map((interest) => (
                  <button
                    type="button"
                    key={interest}
                    onClick={() => handleToggleInterest(interest)}
                    className={`text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                      aiInterests.includes(interest)
                        ? 'bg-rose-600 text-white border-rose-500 font-semibold'
                        : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                id="btn-generate-ai-submit"
                disabled={isGenerating}
                className="bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all w-full sm:w-auto"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Dawn's AI is designing your custom route...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-amber-300" />
                    <span>Generate My Custom {aiDays}-Day Singapore Plan</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* AI Generated Result Display */}
          {generatedPlan && (
            <div className="mt-6 pt-6 border-t border-slate-800 space-y-6 bg-slate-950/60 p-6 rounded-2xl border border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">AI Generated Custom Plan</span>
                  <h4 className="font-serif font-bold text-xl text-white mt-0.5">{generatedPlan.title}</h4>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-slate-800 px-2.5 py-1 rounded-lg text-slate-300">
                    Pace: {generatedPlan.pace}
                  </span>
                  <span className="text-xs bg-slate-800 px-2.5 py-1 rounded-lg text-slate-300">
                    Party: {generatedPlan.party}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {generatedPlan.days?.map((day: any) => (
                  <div key={day.dayNumber} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-rose-400">Day {day.dayNumber}</span>
                      <span className="text-xs text-slate-400 font-medium truncate max-w-[160px]">{day.theme}</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="bg-slate-800/60 p-2 rounded-xl">
                        <span className="text-rose-400 font-semibold block">{day.morning?.time} • Morning</span>
                        <strong className="text-white block mt-0.5">{day.morning?.title}</strong>
                        <p className="text-slate-400 mt-0.5 line-clamp-2">{day.morning?.desc}</p>
                      </div>

                      <div className="bg-slate-800/60 p-2 rounded-xl">
                        <span className="text-amber-400 font-semibold block">{day.afternoon?.time} • Afternoon</span>
                        <strong className="text-white block mt-0.5">{day.afternoon?.title}</strong>
                        <p className="text-slate-400 mt-0.5 line-clamp-2">{day.afternoon?.desc}</p>
                      </div>

                      <div className="bg-slate-800/60 p-2 rounded-xl">
                        <span className="text-sky-400 font-semibold block">{day.evening?.time} • Evening</span>
                        <strong className="text-white block mt-0.5">{day.evening?.title}</strong>
                        <p className="text-slate-400 mt-0.5 line-clamp-2">{day.evening?.desc}</p>
                      </div>

                      {day.dawnTip && (
                        <div className="bg-rose-950/40 border border-rose-800/60 p-2 rounded-xl text-[11px] text-rose-200">
                          <strong>Dawn's Secret:</strong> {day.dawnTip}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Curated Itinerary Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CURATED_ITINERARIES.map((itinerary) => {
          const isSelected = itinerary.id === activeItineraryId;
          const cost = Math.round(itinerary.estimatedCostSGD * currencyRate);

          return (
            <div
              key={itinerary.id}
              onClick={() => {
                setActiveItineraryId(itinerary.id);
                setActiveDayIndex(0);
              }}
              className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xl ring-2 ring-rose-500'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    isSelected ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {itinerary.durationDays} Days &bull; {itinerary.intensity}
                  </span>
                  <span className={`text-xs font-semibold ${isSelected ? 'text-emerald-400' : 'text-emerald-600'}`}>
                    Est. {currency} {cost}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-lg leading-tight">
                  {itinerary.title}
                </h3>
                <p className={`text-xs mt-1.5 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  {itinerary.tagline}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100/20 flex items-center justify-between text-xs">
                <span className={isSelected ? 'text-slate-400' : 'text-slate-500'}>
                  Ideal for: {itinerary.idealFor}
                </span>
                <span className="font-semibold text-rose-500 flex items-center gap-1">
                  View Timeline <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Itinerary Timeline View */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Timeline Header with Day Tabs */}
        <div className="bg-slate-50 p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">Active Route Overview</span>
            <h3 className="font-serif font-bold text-xl sm:text-2xl text-slate-900 mt-0.5">
              {currentItinerary.title}
            </h3>
          </div>

          {/* Day selection tabs */}
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-slate-200">
            {currentItinerary.days.map((day, idx) => (
              <button
                key={day.dayNumber}
                onClick={() => setActiveDayIndex(idx)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeDayIndex === idx
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Day {day.dayNumber}
              </button>
            ))}
          </div>
        </div>

        {/* Active Day Content */}
        {currentItinerary.days[activeDayIndex] && (
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Day Theme Title */}
            <div className="bg-rose-50/70 border border-rose-100 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-rose-700 uppercase">Day {currentItinerary.days[activeDayIndex].dayNumber} Theme</span>
                <h4 className="font-serif font-bold text-lg text-slate-900">
                  {currentItinerary.days[activeDayIndex].theme}
                </h4>
              </div>
              <button
                onClick={() => onOpenChatWithQuery(`Give me travel tips for Day ${currentItinerary.days[activeDayIndex].dayNumber}: ${currentItinerary.days[activeDayIndex].theme}`)}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 bg-white px-3 py-1.5 rounded-xl border border-rose-200 shadow-2xs cursor-pointer flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" /> Ask Dawn for Adjustments
              </button>
            </div>

            {/* Time Slots Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Morning */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-rose-600 uppercase tracking-wide">Morning</span>
                    <span className="font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {currentItinerary.days[activeDayIndex].morning.time}
                    </span>
                  </div>
                  <h5 className="font-serif font-bold text-base text-slate-900 mt-2">
                    {currentItinerary.days[activeDayIndex].morning.title}
                  </h5>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {currentItinerary.days[activeDayIndex].morning.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-500" /> {currentItinerary.days[activeDayIndex].morning.mrt}
                  </span>
                  <span className="font-semibold text-emerald-600">
                    ~{currency} {Math.round(currentItinerary.days[activeDayIndex].morning.costSGD * currencyRate)}
                  </span>
                </div>
              </div>

              {/* Afternoon */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-600 uppercase tracking-wide">Afternoon</span>
                    <span className="font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {currentItinerary.days[activeDayIndex].afternoon.time}
                    </span>
                  </div>
                  <h5 className="font-serif font-bold text-base text-slate-900 mt-2">
                    {currentItinerary.days[activeDayIndex].afternoon.title}
                  </h5>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {currentItinerary.days[activeDayIndex].afternoon.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-500" /> {currentItinerary.days[activeDayIndex].afternoon.mrt}
                  </span>
                  <span className="font-semibold text-emerald-600">
                    ~{currency} {Math.round(currentItinerary.days[activeDayIndex].afternoon.costSGD * currencyRate)}
                  </span>
                </div>
              </div>

              {/* Evening */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-sky-600 uppercase tracking-wide">Evening</span>
                    <span className="font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {currentItinerary.days[activeDayIndex].evening.time}
                    </span>
                  </div>
                  <h5 className="font-serif font-bold text-base text-slate-900 mt-2">
                    {currentItinerary.days[activeDayIndex].evening.title}
                  </h5>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {currentItinerary.days[activeDayIndex].evening.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-500" /> {currentItinerary.days[activeDayIndex].evening.mrt}
                  </span>
                  <span className="font-semibold text-emerald-600">
                    ~{currency} {Math.round(currentItinerary.days[activeDayIndex].evening.costSGD * currencyRate)}
                  </span>
                </div>
              </div>

            </div>

            {/* Dawn's Secret for this day */}
            <div className="bg-amber-50/90 border border-amber-200/80 rounded-2xl p-4.5 flex items-start gap-3">
              <img
                src={GUIDE_PROFILE.avatarUrl}
                alt="Dawn"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-amber-400"
              />
              <div className="space-y-1">
                <h6 className="text-xs font-bold text-amber-900">
                  Dawn's Daily Insider Tip:
                </h6>
                <p className="text-xs sm:text-sm text-amber-900/90 italic leading-relaxed">
                  "{currentItinerary.days[activeDayIndex].dawnDailySecret}"
                </p>
              </div>
            </div>

            {/* Print & Share Pass Bar */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Ready to explore? Save this day plan offline on your phone.
              </div>
              <button
                onClick={handlePrint}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save Day Pass
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};
