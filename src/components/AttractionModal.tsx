import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Clock, 
  DollarSign, 
  Camera, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  ExternalLink,
  Users,
  Compass,
  AlertCircle
} from 'lucide-react';
import { Attraction } from '../types';
import { GUIDE_PROFILE } from '../data/singaporeData';

interface AttractionModalProps {
  attraction: Attraction | null;
  onClose: () => void;
  currency: string;
  currencyRate: number;
  onOpenChatWithQuery: (q: string) => void;
}

export const AttractionModal: React.FC<AttractionModalProps> = ({
  attraction,
  onClose,
  currency,
  currencyRate,
  onOpenChatWithQuery,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  if (!attraction) return null;

  const convertedPrice = Math.round(attraction.ticketPrice * currencyRate);

  const handleToggleAudio = () => {
    if (!('speechSynthesis' in window) || !attraction.audioGuideNarration) return;

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      window.speechSynthesis.cancel();
      const text = `${attraction.audioGuideTitle || attraction.name}. ${attraction.audioGuideNarration}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => (v.name.includes('Singapore') || v.name.includes('UK') || v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google US English')) && v.lang.startsWith('en'));
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-label={attraction.name}
      >
        {/* Header Hero Image */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-900 shrink-0">
          <img
            src={attraction.image}
            alt={attraction.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* Close button */}
          <button
            onClick={() => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              onClose();
            }}
            className="absolute top-4 right-4 bg-slate-900/80 hover:bg-slate-900 text-white p-2.5 rounded-full border border-slate-700 backdrop-blur-md transition-all cursor-pointer z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badge & District */}
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
              {attraction.district}
            </span>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border backdrop-blur-md ${
              attraction.crowdStatus === 'Peak'
                ? 'bg-amber-500/80 text-white border-amber-300'
                : attraction.crowdStatus === 'Moderate'
                ? 'bg-sky-500/80 text-white border-sky-300'
                : 'bg-emerald-500/80 text-white border-emerald-300'
            }`}>
              Live Crowd: {attraction.crowdStatus}
            </span>
          </div>

          {/* Title & Subtitle */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-baseline gap-2">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
                {attraction.name}
              </h2>
            </div>
            <p className="text-slate-300 text-sm mt-1 font-light">
              {attraction.subtitle}
            </p>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Duration</span>
              <span className="text-sm font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-rose-500" /> {attraction.duration}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Ticket Price</span>
              <span className="text-sm font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                {attraction.ticketPrice === 0 ? 'FREE Admission' : `${currency} ${convertedPrice}`}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">MRT Station</span>
              <span className="text-sm font-bold text-slate-900 flex items-center gap-1 mt-0.5 truncate" title={attraction.mrtStation}>
                <MapPin className="w-3.5 h-3.5 text-sky-500" /> {attraction.mrtStation}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Rating</span>
              <span className="text-sm font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                ⭐ {attraction.rating} ({attraction.reviewsCount.toLocaleString()})
              </span>
            </div>
          </div>

          {/* Audio Walking Guide Player */}
          {attraction.audioGuideNarration && (
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-4 sm:p-5 border border-slate-700 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                      Audio Guide
                    </span>
                    <h4 className="font-serif font-bold text-base text-white">
                      {attraction.audioGuideTitle}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-300 italic">
                    Narrated by Senior STB Guide Dawn Tan
                  </p>
                </div>

                <button
                  id="btn-play-modal-audio"
                  onClick={handleToggleAudio}
                  className={`px-4 py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 ${
                    isPlayingAudio
                      ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                      : 'bg-white hover:bg-slate-100 text-slate-900'
                  }`}
                >
                  {isPlayingAudio ? (
                    <>
                      <VolumeX className="w-4 h-4" /> Pause Narration
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-rose-600" /> Play Voice Tour
                    </>
                  )}
                </button>
              </div>

              <div className="mt-3 text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800">
                "{attraction.audioGuideNarration}"
              </div>
            </div>
          )}

          {/* Dawn's Insider Secret Tip */}
          <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
              <img
                src={GUIDE_PROFILE.avatarUrl}
                alt="Dawn"
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover border border-amber-400"
              />
              <span>Dawn's Insider Secret & Pro-Tip:</span>
            </div>
            <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed">
              "{attraction.dawnInsiderTip}"
            </p>
          </div>

          {/* Best Photography Angle */}
          <div className="bg-sky-50/80 border border-sky-200/90 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-sky-950 font-bold text-sm">
              <Camera className="w-4 h-4 text-sky-600" />
              <span>Best Photography Angle & Spot:</span>
            </div>
            <p className="text-xs sm:text-sm text-sky-900 leading-relaxed">
              {attraction.bestPhotoSpot}
            </p>
          </div>

          {/* Key Highlights */}
          <div>
            <h4 className="font-serif font-bold text-base text-slate-900 mb-2.5">
              Experience Highlights
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {attraction.highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Transport & Opening Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase block">Opening Hours</span>
              <p className="text-xs font-medium text-slate-800 mt-1">{attraction.openingHours}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase block">MRT Transit Details</span>
              <p className="text-xs font-medium text-slate-800 mt-1">{attraction.mrtLine}</p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => onOpenChatWithQuery(`Tell me more about visiting ${attraction.name} and what to eat nearby`)}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Ask Dawn about this location
          </button>

          <button
            onClick={() => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              onClose();
            }}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
