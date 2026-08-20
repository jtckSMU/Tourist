import React, { useState } from 'react';
import { 
  Utensils, 
  Coffee, 
  MapPin, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Award, 
  Flame, 
  BookOpen, 
  Check, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { HawkerDish } from '../types';
import { HAWKER_DISHES, SINGLISH_TERMS, KOPI_ORDERING_GUIDE, GUIDE_PROFILE } from '../data/singaporeData';

interface HawkerGuideProps {
  onOpenChatWithQuery: (q: string) => void;
}

export const HawkerGuide: React.FC<HawkerGuideProps> = ({
  onOpenChatWithQuery,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDish, setSelectedDish] = useState<HawkerDish | null>(null);

  // Kopi customizer state
  const [drinkType, setDrinkType] = useState<'Kopi' | 'Teh'>('Kopi');
  const [milkType, setMilkType] = useState<'condensed' | 'evaporated' | 'none'>('condensed');
  const [sugarLevel, setSugarLevel] = useState<'normal' | 'siew-dai' | 'kosong'>('normal');
  const [temp, setTemp] = useState<'hot' | 'peng'>('hot');
  const [strength, setStrength] = useState<'normal' | 'gao' | 'po'>('normal');
  const [isSpeakingDrink, setIsSpeakingDrink] = useState<boolean>(false);

  // Compute Singlish term
  const computeDrinkName = () => {
    let base = drinkType;
    if (milkType === 'evaporated') {
      base += '-C';
    } else if (milkType === 'none') {
      base += '-O';
    }

    let modifiers: string[] = [];
    if (strength === 'gao') modifiers.push('Gao');
    if (strength === 'po') modifiers.push('Po');

    if (sugarLevel === 'siew-dai') modifiers.push('Siew Dai');
    if (sugarLevel === 'kosong') modifiers.push('Kosong');

    if (temp === 'peng') modifiers.push('Peng');

    return `${base} ${modifiers.join(' ')}`.trim();
  };

  const drinkName = computeDrinkName();

  const handleSpeakDrink = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(drinkName);
    utterance.rate = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => (v.name.includes('Singapore') || v.name.includes('UK') || v.name.includes('Female')) && v.lang.startsWith('en'));
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.onend = () => setIsSpeakingDrink(false);
    utterance.onerror = () => setIsSpeakingDrink(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeakingDrink(true);
  };

  const categories = ['All', 'Rice', 'Noodles', 'Breakfast & Snacks', 'Seafood'];

  const filteredDishes = HAWKER_DISHES.filter(
    d => selectedCategory === 'All' || d.category === selectedCategory
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-2 text-rose-600 text-xs font-bold uppercase tracking-wider mb-1">
          <Utensils className="w-4 h-4" /> UNESCO Intangible Cultural Heritage
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Singapore Hawker Food & Kopitiam Guide
        </h2>
        <p className="text-slate-500 text-sm mt-1 max-w-2xl font-light">
          Discover how to eat, order, and chope tables at Singapore’s iconic hawker centres with Dawn's insider recommendations.
        </p>
      </div>

      {/* Interactive Kopi & Teh Builder */}
      <div className="bg-gradient-to-br from-amber-950 via-slate-900 to-amber-900 text-white rounded-3xl p-6 sm:p-8 border border-amber-900/60 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-900/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-600 flex items-center justify-center text-white shadow-md">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-xl text-white">Interactive Kopitiam Drink Builder</h3>
              <p className="text-xs text-amber-300">Crack the Singlish code and order coffee/tea like a true local</p>
            </div>
          </div>

          <button
            onClick={() => onOpenChatWithQuery(`How do I order ${drinkName} and where to find the best cup?`)}
            className="text-xs text-amber-200 hover:text-white bg-amber-900/60 hover:bg-amber-800 px-3.5 py-1.5 rounded-xl border border-amber-700/60 transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Ask Dawn's recommendation
          </button>
        </div>

        {/* Builder Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Base */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">1. Drink Base</span>
            <div className="flex gap-2">
              {(['Kopi', 'Teh'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setDrinkType(t)}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                    drinkType === t
                      ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {t === 'Kopi' ? '☕ Coffee (Kopi)' : '🫖 Tea (Teh)'}
                </button>
              ))}
            </div>
          </div>

          {/* Milk */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">2. Milk Choice</span>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setMilkType('condensed')}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg text-left border transition-all cursor-pointer ${
                  milkType === 'condensed' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                Condensed (Classic sweet)
              </button>
              <button
                onClick={() => setMilkType('evaporated')}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg text-left border transition-all cursor-pointer ${
                  milkType === 'evaporated' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                Evaporated Milk (-C)
              </button>
              <button
                onClick={() => setMilkType('none')}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg text-left border transition-all cursor-pointer ${
                  milkType === 'none' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                No Milk / Black (-O)
              </button>
            </div>
          </div>

          {/* Sweetness */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">3. Sweetness</span>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setSugarLevel('normal')}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg text-left border transition-all cursor-pointer ${
                  sugarLevel === 'normal' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                Standard Sugar
              </button>
              <button
                onClick={() => setSugarLevel('siew-dai')}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg text-left border transition-all cursor-pointer ${
                  sugarLevel === 'siew-dai' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                Less Sugar (Siew Dai)
              </button>
              <button
                onClick={() => setSugarLevel('kosong')}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg text-left border transition-all cursor-pointer ${
                  sugarLevel === 'kosong' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                Zero Sugar (Kosong)
              </button>
            </div>
          </div>

          {/* Strength */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">4. Strength</span>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setStrength('normal')}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg text-left border transition-all cursor-pointer ${
                  strength === 'normal' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                Regular
              </button>
              <button
                onClick={() => setStrength('gao')}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg text-left border transition-all cursor-pointer ${
                  strength === 'gao' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                Extra Strong (Gao)
              </button>
              <button
                onClick={() => setStrength('po')}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg text-left border transition-all cursor-pointer ${
                  strength === 'po' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                Light / Mild (Po)
              </button>
            </div>
          </div>

          {/* Temperature */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">5. Temperature</span>
            <div className="flex gap-2">
              <button
                onClick={() => setTemp('hot')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                  temp === 'hot' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                🔥 Hot
              </button>
              <button
                onClick={() => setTemp('peng')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                  temp === 'peng' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                🧊 Iced (Peng)
              </button>
            </div>
          </div>
        </div>

        {/* Live Order Output Card */}
        <div className="bg-slate-950/80 border border-amber-500/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
              Say this at the drink stall counter:
            </span>
            <div className="font-serif font-black text-2xl sm:text-3xl text-white tracking-tight mt-1 flex items-center gap-3">
              <span>"{drinkName}"</span>
              <button
                onClick={handleSpeakDrink}
                title="Listen to pronunciation"
                className="bg-amber-600 hover:bg-amber-500 text-white p-2 rounded-xl text-sm transition-all cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Estimated Price: <strong>$1.50 - $2.20 SGD</strong> at any neighbourhood kopitiam or hawker stall.
            </p>
          </div>

          <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs text-amber-200">
            <strong>Dawn's Order:</strong> "I always start my day at Maxwell with a hot <em>Kopi-C Siew Dai</em> alongside crispy Kaya Toast!"
          </div>
        </div>
      </div>

      {/* Dish Showcase Section */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-serif font-bold text-2xl text-slate-900">
              National Culinary Treasures
            </h3>
            <p className="text-xs text-slate-500">Every dish includes iconic stall units, MRT stations, and ordering instructions.</p>
          </div>

          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  selectedCategory === cat
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Dishes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map((dish) => (
            <div
              key={dish.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-16/10 bg-slate-900 overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-slate-700">
                    {dish.priceRange}
                  </div>
                  <div className="absolute top-3 right-3 flex gap-1">
                    {Array.from({ length: dish.spiceLevel }).map((_, i) => (
                      <span key={i} className="text-xs" title="Spicy">🌶️</span>
                    ))}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <div className="font-serif font-bold text-lg">{dish.name}</div>
                    <div className="text-xs text-slate-300">{dish.chineseName} ({dish.phonetic})</div>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {dish.description}
                  </p>

                  {/* Iconic Stalls */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Iconic Verified Stalls
                    </span>
                    {dish.iconicStalls.map((stall, idx) => (
                      <div key={idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-xs">
                        <div className="flex items-center justify-between">
                          <strong className="text-slate-900">{stall.stallName}</strong>
                          {stall.michelinStatus && (
                            <span className="bg-red-50 text-red-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-red-200">
                              {stall.michelinStatus}
                            </span>
                          )}
                        </div>
                        <div className="text-slate-500 mt-0.5 flex items-center justify-between text-[11px]">
                          <span>{stall.hawkerCentre} ({stall.stallUnit})</span>
                          <span className="text-sky-600 font-medium">{stall.nearestMRT}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* How to Order */}
                  <div className="bg-rose-50/70 border border-rose-100 p-3 rounded-xl text-xs text-rose-900">
                    <span className="font-bold block mb-1">How to Order:</span>
                    <p className="italic text-slate-700">{dish.howToOrder}</p>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <button
                  onClick={() => onOpenChatWithQuery(`What are the opening hours and queue tips for ${dish.name}?`)}
                  className="w-full bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 font-semibold text-xs py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Ask Dawn for Queue Tips
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hawker Etiquette 101 Guide */}
      <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-6">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-rose-600" />
          <h3 className="font-serif font-bold text-xl text-slate-900">
            Hawker Etiquette 101 (Singapore Customs)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
            <span className="text-2xl">🧻</span>
            <h4 className="font-serif font-bold text-sm text-slate-900">1. The "Chope" Tradition</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              If you see a packet of tissue or an umbrella sitting on an empty table, it means the seat is already claimed. Always bring your own tissue packet to chope a table before ordering!
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
            <span className="text-2xl">🍽️</span>
            <h4 className="font-serif font-bold text-sm text-slate-900">2. Mandatory Tray Return</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              By Singapore law, diners must return used trays, crockery, and drink cups to designated Tray Return Stations. Look for separate Halal and Non-Halal return racks.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
            <span className="text-2xl">💵</span>
            <h4 className="font-serif font-bold text-sm text-slate-900">3. Payment & Small Notes</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              While many stalls now accept SGQR / PayNow, cash ($2, $5, $10 notes) remains universally welcomed. Avoid paying with $50 or $100 notes for small $4 dishes.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
