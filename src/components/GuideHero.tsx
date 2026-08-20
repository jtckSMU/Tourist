import React, { useState } from 'react';
import { 
  Award, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Search, 
  Compass, 
  MapPin, 
  CheckCircle2,
  CalendarCheck,
  Coffee,
  MessageSquare,
  Sun,
  CloudRain,
  Radio,
  Ticket
} from 'lucide-react';
import { GUIDE_PROFILE } from '../data/singaporeData';
import { LiveWeatherData } from '../types';

interface GuideHeroProps {
  onOpenChatWithPrompt: (promptText: string) => void;
  onExploreClick: () => void;
  onPlanTripClick: () => void;
  onOpenLiveRadarClick?: () => void;
  onSearchChange: (query: string) => void;
  searchQuery: string;
  weather?: LiveWeatherData | null;
}

export const GuideHero: React.FC<GuideHeroProps> = ({
  onOpenChatWithPrompt,
  onExploreClick,
  onPlanTripClick,
  onOpenLiveRadarClick,
  onSearchChange,
  searchQuery,
  weather,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const handleToggleVoiceIntro = () => {
    if ('speechSynthesis' in window) {
      if (isPlayingAudio) {
        window.speechSynthesis.cancel();
        setIsPlayingAudio(false);
      } else {
        window.speechSynthesis.cancel();
        const text = "Hello and welcome to Singapore! I'm Dawn Tan, your licensed tourist guide. Whether you're standing in front of Marina Bay Sands, craving our famous Hainanese Chicken Rice, or planning an unforgettable itinerary, I'm right here to help you experience our sunny island like a true insider.";
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95;
        utterance.pitch = 1.05;
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => (v.name.includes('Singapore') || v.name.includes('UK') || v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google US English')) && v.lang.startsWith('en'));
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
        utterance.onend = () => setIsPlayingAudio(false);
        utterance.onerror = () => setIsPlayingAudio(false);
        window.speechSynthesis.speak(utterance);
        setIsPlayingAudio(true);
      }
    }
  };

  const popularQuestions = [
    { label: '🍗 Best Chicken Rice stall?', query: 'Where is the best Hainanese Chicken Rice near Marina Bay or Chinatown?' },
    { label: '🌧️ Live rain forecast today?', query: 'Based on the live weather data, is it going to rain in Marina Bay in the next 2 hours?' },
    { label: '🎟️ Book Klook Attraction Passes', query: 'Which Singapore attraction passes should I book on Klook for skip-the-line entry?' },
    { label: '🌅 Marina Bay sunset spot?', query: 'Where is the best spot to photograph Marina Bay Sands at sunset?' },
    { label: '☕ How to order Kopi like a local?', query: 'Explain how to order traditional Nanyang Kopi and Kopi-C Siew Dai' },
    { label: '🚇 How to pay for MRT & buses?', query: 'Do I need an EZ-Link card or can I use Apple Pay / credit card for the MRT?' },
  ];

  return (
    <div className="relative bg-gradient-to-b from-slate-900 via-slate-850 to-slate-900 text-white overflow-hidden border-b border-slate-800">
      {/* Background ambient lighting and skyline blur */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-500 via-sky-600 to-transparent pointer-events-none" />
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-luminosity pointer-events-none"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1600&q=80')` }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Guide Persona Card matching the photo */}
          <div className="lg:col-span-5 order-2 lg:order-1 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md bg-slate-800/90 rounded-3xl p-5 border border-slate-700/80 shadow-2xl shadow-rose-950/40 backdrop-blur-xl group">
              {/* STB Badge floating badge */}
              <div className="absolute -top-3.5 left-6 bg-rose-600 text-white text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5 z-20 border border-rose-400/40">
                <Award className="w-3.5 h-3.5" /> STB Licensed Senior Guide
              </div>

              {/* Guide Portrait Image */}
              <div className="relative rounded-2xl overflow-hidden aspect-4/5 bg-slate-900 border border-slate-700/60 shadow-inner">
                <img
                  src={GUIDE_PROFILE.avatarUrl}
                  alt="Dawn Tan - Singapore Tourism Board Licensed Tour Guide"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top group-hover:scale-103 transition-transform duration-500"
                />
                
                {/* Live Status indicator */}
                <div className="absolute bottom-3 left-3 bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-slate-200 font-medium">On Duty at Marina Bay Promenade</span>
                </div>

                {/* Audio voice preview toggle button */}
                <button
                  id="btn-voice-intro-hero"
                  onClick={handleToggleVoiceIntro}
                  aria-label="Listen to Guide Dawn's audio introduction"
                  className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md border transition-all cursor-pointer ${
                    isPlayingAudio
                      ? 'bg-rose-600 text-white border-rose-400 animate-bounce'
                      : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:bg-slate-900 hover:text-white'
                  }`}
                  title="Listen to Dawn's audio welcome"
                >
                  {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>

              {/* Guide Credentials & Bio Details */}
              <div className="mt-4 pt-3 border-t border-slate-700/70">
                <div className="flex items-baseline justify-between">
                  <div>
                    <h2 className="font-serif font-bold text-xl text-white tracking-tight">
                      {GUIDE_PROFILE.name}{' '}
                      <span className="font-sans text-sm font-normal text-slate-400">({GUIDE_PROFILE.chineseName})</span>
                    </h2>
                    <p className="text-xs text-rose-400 font-medium">
                      Senior Tourist Guide &bull; 12+ Years Experience
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-mono bg-slate-900/80 px-2 py-0.5 rounded text-amber-300 border border-slate-700">
                      ★ 4.98 (800+ Tours)
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="bg-slate-700/70 text-slate-300 px-2 py-0.5 rounded-md">🗣️ English & Mandarin</span>
                  <span className="bg-slate-700/70 text-slate-300 px-2 py-0.5 rounded-md">🏛️ Marina Bay & Heritage</span>
                  <span className="bg-slate-700/70 text-slate-300 px-2 py-0.5 rounded-md">🍲 UNESCO Hawker Connoisseur</span>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <button
                    id="btn-hero-talk-dawn"
                    onClick={() => onOpenChatWithPrompt('')}
                    className="flex-1 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-semibold text-xs py-2.5 px-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat with Guide Dawn</span>
                  </button>
                  <button
                    id="btn-hero-quick-plan"
                    onClick={onPlanTripClick}
                    className="bg-slate-700 hover:bg-slate-600 text-slate-200 hover:text-white font-medium text-xs py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CalendarCheck className="w-3.5 h-3.5 text-teal-400" />
                    <span>Custom Itinerary</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Content & Welcome */}
          <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
            <div className="inline-flex items-center gap-2 bg-rose-950/60 border border-rose-800/60 px-3.5 py-1.5 rounded-full text-xs font-semibold text-rose-300">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>Singapore's Official Smart Tourist Companion</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
                Discover Singapore with Your Personal{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-red-300 to-amber-300">
                  Licensed Guide
                </span>
              </h1>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl font-light">
                From Moshe Safdie’s architectural marvels at Marina Bay to Michelin-starred street stalls in Chinatown and secret night walks, let Dawn lead you through the sights, stories, and authentic flavors of the Lion City.
              </p>
            </div>

            {/* Quick Search Bar */}
            <div className="relative max-w-xl">
              <div className="relative flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-slate-400" />
                <input
                  id="hero-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search sights, hawker food, MRT lines, or photo spots..."
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent shadow-lg transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="absolute right-3 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-2.5 py-1 rounded-lg"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Quick Prompts Chips */}
            <div className="space-y-2.5 pt-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-rose-400" /> Popular Questions for Dawn:
              </p>
              <div className="flex flex-wrap gap-2">
                {popularQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    id={`quick-chip-${idx}`}
                    onClick={() => onOpenChatWithPrompt(q.query)}
                    className="bg-slate-800/70 hover:bg-rose-900/40 hover:border-rose-700/80 border border-slate-700/80 text-slate-300 hover:text-white text-xs px-3 py-1.5 rounded-xl transition-all cursor-pointer text-left shadow-xs"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Key Highlight Metrics */}
            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 max-w-xl">
              <div className="grid grid-cols-3 gap-4 flex-1">
                <div>
                  <div className="text-2xl font-bold font-serif text-white">100%</div>
                  <div className="text-xs text-slate-400 font-medium">STB Certified</div>
                </div>
                <div>
                  <div className="text-2xl font-bold font-serif text-rose-400">
                    {weather ? `${weather.summary.temperature}°C` : '8+'}
                  </div>
                  <div className="text-xs text-slate-400 font-medium">
                    {weather ? `Live Temp (UV ${weather.summary.uvIndex})` : 'Iconic Districts'}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold font-serif text-amber-400">Live</div>
                  <div className="text-xs text-slate-400 font-medium">data.gov.sg Feeds</div>
                </div>
              </div>

              {onOpenLiveRadarClick && (
                <button
                  id="btn-hero-open-radar"
                  onClick={onOpenLiveRadarClick}
                  className="bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/80 text-emerald-300 hover:text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span>View Live Weather & Taxis</span>
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
