import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { GuideHero } from './components/GuideHero';
import { AttractionExplorer } from './components/AttractionExplorer';
import { AttractionModal } from './components/AttractionModal';
import { ItineraryPlanner } from './components/ItineraryPlanner';
import { HawkerGuide } from './components/HawkerGuide';
import { TourBookingModal } from './components/TourBookingModal';
import { TransportHelper } from './components/TransportHelper';
import { ChatDrawer } from './components/ChatDrawer';
import { LiveCityDashboard } from './components/LiveCityDashboard';
import { CrowdRadar } from './components/CrowdRadar';
import { ExchangeRatePanel, FxResponse } from './components/ExchangeRatePanel';
import { TalkToUs } from './components/TalkToUs';
import { Attraction, LiveWeatherData, LiveTransportData, LiveAttractionPass } from './types';
import { GUIDE_PROFILE } from './data/singaporeData';
import { MessageSquare, Award, Heart, Sparkles, MapPin, Compass, Radio } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';

const CURRENCY_RATES: Record<string, number> = {
  SGD: 1.0,
  USD: 0.75,
  EUR: 0.69,
  GBP: 0.59,
  AUD: 1.15,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'explore' | 'live-radar' | 'itinerary' | 'hawker' | 'tours'>('explore');
  const [currency, setCurrency] = useState<'SGD' | 'USD' | 'EUR' | 'GBP' | 'AUD'>('SGD');
  const [selectedAttraction, setSelectedAttraction] = useState<Attraction | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Live Singapore Telemetry Data State
  const [liveWeather, setLiveWeather] = useState<LiveWeatherData | null>(null);
  const [liveTransport, setLiveTransport] = useState<LiveTransportData | null>(null);
  const [attractionPasses, setAttractionPasses] = useState<LiveAttractionPass[]>([]);
  const [isLoadingLiveData, setIsLoadingLiveData] = useState<boolean>(false);

  const fetchLiveTelemetry = async () => {
    setIsLoadingLiveData(true);
    try {
      const res = await fetch('/api/live/all');
      if (res.ok) {
        const data = await res.json();
        if (data.weather) setLiveWeather(data.weather);
        if (data.transport) setLiveTransport(data.transport);
        if (data.attractionPasses) setAttractionPasses(data.attractionPasses);
      }
    } catch (err) {
      console.warn('Failed to fetch live Singapore telemetry, using default estimates', err);
    } finally {
      setIsLoadingLiveData(false);
    }
  };

  useEffect(() => {
    fetchLiveTelemetry();
    // Poll every 90 seconds for live weather & taxi updates
    const interval = setInterval(fetchLiveTelemetry, 90000);
    return () => clearInterval(interval);
  }, []);

  // Load daily exchange rates once so price conversion is live on every tab
  useEffect(() => {
    fetch('/api/exchange-rates')
      .then(res => (res.ok ? res.json() : null))
      .then(json => {
        if (json?.success && json.rates) setLiveFxRates(json);
      })
      .catch(() => {});
  }, []);

  // Live daily rates (MAS/ECB) override the static defaults once loaded.
  // rateTo1SGD is "foreign units per 1 SGD", matching CURRENCY_RATES semantics.
  const [liveFxRates, setLiveFxRates] = useState<FxResponse | null>(null);
  const currencyRate = currency === 'SGD'
    ? 1.0
    : liveFxRates?.rates?.[currency]?.rateTo1SGD || CURRENCY_RATES[currency] || 1.0;

  const handleOpenChatWithPrompt = (promptText: string) => {
    setChatInitialPrompt(promptText);
    setIsChatOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-rose-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenChat={() => handleOpenChatWithPrompt('')}
        currency={currency}
        setCurrency={setCurrency}
        weather={liveWeather}
        transport={liveTransport}
      />

      {/* Hero Section matching the user's tour guide image */}
      <GuideHero
        onOpenChatWithPrompt={handleOpenChatWithPrompt}
        onExploreClick={() => setActiveTab('explore')}
        onPlanTripClick={() => setActiveTab('itinerary')}
        onOpenLiveRadarClick={() => setActiveTab('live-radar')}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
        weather={liveWeather}
      />

      {/* Main Tab Content */}
      <main className="flex-1">
        {activeTab === 'explore' && (
          <>
            <AttractionExplorer
              onSelectAttraction={setSelectedAttraction}
              currency={currency}
              currencyRate={currencyRate}
              searchQuery={searchQuery}
              onOpenChatWithQuery={handleOpenChatWithPrompt}
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <TransportHelper onOpenChatWithQuery={handleOpenChatWithPrompt} />
            </div>
            <TalkToUs />
          </>
        )}

        {activeTab === 'live-radar' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <LiveCityDashboard
              weather={liveWeather}
              transport={liveTransport}
              attractionPasses={attractionPasses}
              isLoading={isLoadingLiveData}
              onRefresh={fetchLiveTelemetry}
              onOpenChatWithPrompt={handleOpenChatWithPrompt}
            />
            <CrowdRadar onOpenChatWithPrompt={handleOpenChatWithPrompt} />
            <ExchangeRatePanel onRatesLoaded={setLiveFxRates} />
          </div>
        )}

        {activeTab === 'itinerary' && (
          <ItineraryPlanner
            currency={currency}
            currencyRate={currencyRate}
            onOpenChatWithQuery={handleOpenChatWithPrompt}
          />
        )}

        {activeTab === 'hawker' && (
          <HawkerGuide
            onOpenChatWithQuery={handleOpenChatWithPrompt}
          />
        )}

        {activeTab === 'tours' && (
          <TourBookingModal
            currency={currency}
            currencyRate={currencyRate}
            onOpenChatWithQuery={handleOpenChatWithPrompt}
          />
        )}
      </main>

      {/* Attraction Details Modal */}
      <AttractionModal
        attraction={selectedAttraction}
        onClose={() => setSelectedAttraction(null)}
        currency={currency}
        currencyRate={currencyRate}
        onOpenChatWithQuery={(q) => {
          setSelectedAttraction(null);
          handleOpenChatWithPrompt(q);
        }}
      />

      {/* AI Tour Guide Chat Drawer */}
      <ChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        initialPrompt={chatInitialPrompt}
      />

      {/* Floating Action Button to summon Guide Dawn */}
      {!isChatOpen && (
        <button
          id="btn-floating-ask-dawn"
          onClick={() => handleOpenChatWithPrompt('')}
          className="fixed bottom-6 right-6 z-40 bg-slate-900 hover:bg-rose-600 text-white rounded-full p-3.5 sm:px-5 sm:py-3.5 shadow-2xl hover:shadow-rose-600/30 flex items-center gap-3 border border-slate-700 hover:border-rose-500 transition-all cursor-pointer group"
          title="Chat with Tour Guide Dawn"
        >
          <div className="relative">
            <img
              src={GUIDE_PROFILE.avatarUrl}
              alt="Guide Dawn"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-rose-500 shadow-xs group-hover:scale-105 transition-transform"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900 animate-pulse" />
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
              <span>Ask Guide Dawn</span>
              <Sparkles className="w-3 h-3 text-amber-300" />
            </div>
            <span className="text-[10px] text-slate-300 font-medium">Licensed STB Concierge</span>
          </div>
        </button>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-600 flex items-center justify-center text-white font-serif font-black text-sm">
                  SG
                </div>
                <span className="font-serif font-bold text-lg text-white">
                  Singapore Tourism Concierge
                </span>
                <span className="bg-rose-950/80 text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded border border-rose-800/80">
                  STB Certified
                </span>
              </div>
              <p className="text-slate-400 text-xs max-w-md font-light">
                Official smart guide companion designed with licensed Tourist Guide Dawn Tan (Lic STB-TG/2012/8892A).
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-300">
              <button onClick={() => setActiveTab('explore')} className="hover:text-white cursor-pointer">Attractions</button>
              <button onClick={() => setActiveTab('live-radar')} className="hover:text-white cursor-pointer flex items-center gap-1 text-emerald-400">
                <Radio className="w-3 h-3" /> Live Weather & Taxis
              </button>
              <button onClick={() => setActiveTab('itinerary')} className="hover:text-white cursor-pointer">AI Itinerary</button>
              <button onClick={() => setActiveTab('hawker')} className="hover:text-white cursor-pointer">Hawker Food & Kopi</button>
              <button onClick={() => setActiveTab('tours')} className="hover:text-white cursor-pointer">Book VIP Tours</button>
              <button onClick={() => handleOpenChatWithPrompt('What are Singapore emergency tourist numbers?')} className="hover:text-white cursor-pointer">Emergency & Visitor Centers</button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              &copy; {new Date().getFullYear()} LionCity Guide &bull; Singapore Tourism Companion &bull; Powered by Gemini AI & data.gov.sg
            </div>
            <div className="flex items-center gap-2">
              <span>Made with ❤️ for Singapore travelers</span>
            </div>
          </div>
        </div>
      </footer>
      <Analytics />
    </div>
  );
}
