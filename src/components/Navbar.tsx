import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Sun, 
  CloudRain, 
  Clock, 
  MessageSquare, 
  Compass, 
  Calendar, 
  Utensils, 
  Award, 
  CheckCircle2, 
  DollarSign,
  Activity,
  Radio,
  Car,
  Ticket
} from 'lucide-react';
import { LiveWeatherData, LiveTransportData } from '../types';

interface NavbarProps {
  activeTab: 'explore' | 'itinerary' | 'hawker' | 'tours' | 'live-radar';
  setActiveTab: (tab: 'explore' | 'itinerary' | 'hawker' | 'tours' | 'live-radar') => void;
  onOpenChat: () => void;
  currency: 'SGD' | 'USD' | 'EUR' | 'GBP' | 'AUD';
  setCurrency: (c: 'SGD' | 'USD' | 'EUR' | 'GBP' | 'AUD') => void;
  weather?: LiveWeatherData | null;
  transport?: LiveTransportData | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenChat,
  currency,
  setCurrency,
  weather,
  transport,
}) => {
  const [sgTime, setSgTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const sgString = now.toLocaleTimeString('en-US', {
          timeZone: 'Asia/Singapore',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });
        setSgTime(sgString);
      } catch {
        setSgTime('12:00 PM SGT');
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Top Banner with STB certification & live telemetry data from data.gov.sg */}
      <div className="bg-slate-900 text-slate-200 text-xs px-4 py-1.5 font-medium">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 bg-rose-600/90 text-white px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide">
              <Award className="w-3 h-3" /> STB CERTIFIED
            </span>
            <span className="hidden sm:inline text-slate-300">
              Tourist Guide Lic: <strong className="text-white font-mono">STB-TG/2012/8892A</strong>
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-[11px] sm:text-xs">
            {/* Live Weather Indicator */}
            <div 
              onClick={() => setActiveTab('live-radar')}
              className="flex items-center gap-1.5 text-amber-300 hover:text-amber-200 cursor-pointer bg-slate-800/80 px-2.5 py-0.5 rounded-md border border-slate-700 transition-colors"
              title="Click to open Live Singapore Environmental Radar"
            >
              <Sun className="w-3.5 h-3.5" />
              <span>
                {weather ? `${weather.summary.temperature}°C (UV ${weather.summary.uvIndex})` : '29.5°C Live'}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            {/* Live Active Taxis */}
            {transport && (
              <div 
                onClick={() => setActiveTab('live-radar')}
                className="hidden md:flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700 transition-colors"
              >
                <Car className="w-3 h-3 text-amber-400" />
                <span className="font-mono text-emerald-400">{transport.taxis.totalActive.toLocaleString()}</span>
                <span>Taxis</span>
              </div>
            )}

            {/* Live Singapore Clock */}
            <div className="flex items-center gap-1 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-teal-400" />
              <span>SGT: <span className="font-mono text-white">{sgTime || 'Live'}</span></span>
            </div>

            {/* Currency Selector */}
            <div className="flex items-center gap-1 bg-slate-800 px-2 py-0.5 rounded text-slate-300 border border-slate-700">
              <DollarSign className="w-3 h-3 text-emerald-400" />
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as any)}
                aria-label="Select Currency"
                className="bg-transparent text-white font-semibold cursor-pointer outline-none text-xs"
              >
                <option value="SGD" className="bg-slate-800 text-white">SGD ($)</option>
                <option value="USD" className="bg-slate-800 text-white">USD ($)</option>
                <option value="EUR" className="bg-slate-800 text-white">EUR (€)</option>
                <option value="GBP" className="bg-slate-800 text-white">GBP (£)</option>
                <option value="AUD" className="bg-slate-800 text-white">AUD ($)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Identity */}
          <div 
            id="nav-brand-logo"
            onClick={() => setActiveTab('explore')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-600 via-red-600 to-rose-700 flex items-center justify-center text-white shadow-md shadow-rose-500/20 group-hover:scale-105 transition-transform">
              <span className="font-serif font-black text-xl tracking-tighter">SG</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-bold text-lg sm:text-xl text-slate-900 leading-none">
                  LionCity<span className="text-rose-600 font-sans">Guide</span>
                </span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                VIP Concierge &bull; Guided by Dawn Tan
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200">
            <button
              id="tab-btn-explore"
              onClick={() => setActiveTab('explore')}
              className={`px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'explore'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Compass className={`w-4 h-4 ${activeTab === 'explore' ? 'text-rose-600' : 'text-slate-400'}`} />
              Must-Visit Sights
            </button>
            <button
              id="tab-btn-live-radar"
              onClick={() => setActiveTab('live-radar')}
              className={`px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'live-radar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Radio className={`w-4 h-4 ${activeTab === 'live-radar' ? 'text-rose-600 animate-pulse' : 'text-emerald-500'}`} />
              <span>Live Radar & Passes</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            </button>
            <button
              id="tab-btn-itinerary"
              onClick={() => setActiveTab('itinerary')}
              className={`px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'itinerary'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Calendar className={`w-4 h-4 ${activeTab === 'itinerary' ? 'text-rose-600' : 'text-slate-400'}`} />
              Itineraries
            </button>
            <button
              id="tab-btn-hawker"
              onClick={() => setActiveTab('hawker')}
              className={`px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'hawker'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Utensils className={`w-4 h-4 ${activeTab === 'hawker' ? 'text-rose-600' : 'text-slate-400'}`} />
              Hawker Food
            </button>
            <button
              id="tab-btn-tours"
              onClick={() => setActiveTab('tours')}
              className={`px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'tours'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <MapPin className={`w-4 h-4 ${activeTab === 'tours' ? 'text-rose-600' : 'text-slate-400'}`} />
              Guided Tours
            </button>
          </nav>

          {/* Ask Dawn AI Guide Button */}
          <div className="flex items-center gap-2">
            <button
              id="btn-open-concierge-chat"
              onClick={onOpenChat}
              className="bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs sm:text-sm px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl shadow-md shadow-rose-600/20 hover:shadow-lg transition-all flex items-center gap-2 group cursor-pointer"
            >
              <div className="relative">
                <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full ring-2 ring-rose-600 animate-ping" />
              </div>
              <span className="hidden sm:inline">Ask Guide Dawn</span>
              <span className="sm:hidden">Ask Dawn</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-100 overflow-x-auto gap-1">
          <button
            id="m-tab-explore"
            onClick={() => setActiveTab('explore')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
              activeTab === 'explore' ? 'bg-rose-50 text-rose-600' : 'text-slate-600'
            }`}
          >
            Sights
          </button>
          <button
            id="m-tab-live-radar"
            onClick={() => setActiveTab('live-radar')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'live-radar' ? 'bg-rose-50 text-rose-600' : 'text-slate-600'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live Radar</span>
          </button>
          <button
            id="m-tab-itinerary"
            onClick={() => setActiveTab('itinerary')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
              activeTab === 'itinerary' ? 'bg-rose-50 text-rose-600' : 'text-slate-600'
            }`}
          >
            Itineraries
          </button>
          <button
            id="m-tab-hawker"
            onClick={() => setActiveTab('hawker')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
              activeTab === 'hawker' ? 'bg-rose-50 text-rose-600' : 'text-slate-600'
            }`}
          >
            Hawker
          </button>
          <button
            id="m-tab-tours"
            onClick={() => setActiveTab('tours')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
              activeTab === 'tours' ? 'bg-rose-50 text-rose-600' : 'text-slate-600'
            }`}
          >
            Tours
          </button>
        </div>
      </div>
    </header>
  );
};

