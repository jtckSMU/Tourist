import React, { useState } from 'react';
import { 
  Train, 
  CreditCard, 
  HelpCircle, 
  Sparkles, 
  Volume2, 
  Check, 
  ChevronRight,
  MapPin,
  ExternalLink,
  Navigation,
  Compass
} from 'lucide-react';
import { SINGLISH_TERMS } from '../data/singaporeData';
import { OneMapNavigator } from './OneMapNavigator';

interface TransportHelperProps {
  onOpenChatWithQuery: (q: string) => void;
}

export const TransportHelper: React.FC<TransportHelperProps> = ({
  onOpenChatWithQuery,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [speakingTerm, setSpeakingTerm] = useState<string | null>(null);

  const handleSpeak = (term: string, example: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${term}. For example: ${example}`);
    utterance.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => (v.name.includes('Singapore') || v.name.includes('UK') || v.name.includes('Female')) && v.lang.startsWith('en'));
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.onend = () => setSpeakingTerm(null);
    utterance.onerror = () => setSpeakingTerm(null);
    window.speechSynthesis.speak(utterance);
    setSpeakingTerm(term);
  };

  const filteredSinglish = SINGLISH_TERMS.filter(
    s => selectedCategory === 'All' || s.category === selectedCategory
  );

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-8 my-8 max-w-7xl mx-auto">
      
      {/* MRT & SimplyGo Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-slate-800 pb-8">
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider">
            <Train className="w-4 h-4" /> Singapore Transit Decoded
          </div>
          <h3 className="font-serif text-2xl font-bold text-white">
            MRT & Bus Travel: SimplyGo Tap & Ride
          </h3>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-light">
            You do <strong>NOT</strong> need to buy a transport card if you have a contactless Visa, Mastercard, Apple Pay, or Google Wallet. Simply tap your phone or card directly at the fare gates.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700 space-y-1">
              <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" /> SimplyGo Contactless
              </span>
              <p className="text-[11px] text-slate-400">
                Direct tap on any contactless credit/debit card, Apple Pay, or Google Wallet. No deposit required.
              </p>
            </div>
            <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700 space-y-1">
              <span className="text-amber-400 font-bold text-xs flex items-center gap-1.5">
                <Train className="w-3.5 h-3.5" /> Singapore Tourist Pass
              </span>
              <p className="text-[11px] text-slate-400">
                Unlimited 1/2/3-day rides ($10-$20 SGD). Available at Changi Airport, Orchard, and Chinatown MRT Ticket Offices.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-slate-850 p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs border-b border-slate-700/80 pb-2">
            <span className="font-bold text-slate-300 uppercase tracking-wide">Key MRT Color Lines for Tourists</span>
            <button
              onClick={() => onOpenChatWithQuery("Which MRT line goes from Changi Airport to Marina Bay Sands?")}
              className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" /> Ask Route
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-blue-950/60 border border-blue-850 p-2.5 rounded-xl flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-600 shrink-0" />
              <div>
                <strong className="text-white block">Downtown Line (DT)</strong>
                <span className="text-slate-400 text-[11px]">Bayfront, Telok Ayer, Bugis</span>
              </div>
            </div>

            <div className="bg-amber-950/60 border border-amber-850 p-2.5 rounded-xl flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0" />
              <div>
                <strong className="text-white block">Circle Line (CC)</strong>
                <span className="text-slate-400 text-[11px]">Bayfront, Marina Bay, Botanic Gardens</span>
              </div>
            </div>

            <div className="bg-emerald-950/60 border border-emerald-850 p-2.5 rounded-xl flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-600 shrink-0" />
              <div>
                <strong className="text-white block">East-West Line (EW)</strong>
                <span className="text-slate-400 text-[11px]">Changi Airport, City Hall, Bugis</span>
              </div>
            </div>

            <div className="bg-amber-950/60 border border-amber-850 p-2.5 rounded-xl flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-700 shrink-0" />
              <div>
                <strong className="text-white block">Thomson-East Coast (TE)</strong>
                <span className="text-slate-400 text-[11px]">Maxwell, Gardens by the Bay</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Official Singapore Land Authority (SLA) OneMap Hub */}
      <OneMapNavigator onOpenChatWithQuery={onOpenChatWithQuery} />

      {/* Singlish Dictionary Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-rose-400 text-xs font-bold uppercase tracking-wider">Singapore Cultural Slang</span>
            <h3 className="font-serif text-xl font-bold text-white mt-0.5">Essential Singlish Cheat Sheet</h3>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['All', 'Hawker Dining', 'Social', 'Expression'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  selectedCategory === cat
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredSinglish.map((item) => (
            <div key={item.term} className="bg-slate-850 p-4 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-base text-rose-400">{item.term}</h4>
                <button
                  onClick={() => handleSpeak(item.term, item.example)}
                  title="Listen to pronunciation"
                  className={`p-1.5 rounded-lg text-xs transition-all ${
                    speakingTerm === item.term ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-slate-300">
                <strong>Meaning:</strong> {item.actualUsage}
              </p>
              <div className="text-[11px] text-slate-400 italic bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                {item.example}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
