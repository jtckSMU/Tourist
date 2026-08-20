import React, { useState } from 'react';
import { 
  MapPin, 
  Clock, 
  Calendar, 
  Users, 
  CheckCircle2, 
  Award, 
  X, 
  DollarSign, 
  ShieldCheck, 
  QrCode, 
  Printer, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { GuidedTourPackage, TourBooking } from '../types';
import { GUIDED_TOURS, GUIDE_PROFILE } from '../data/singaporeData';

interface TourBookingModalProps {
  currency: string;
  currencyRate: number;
  onOpenChatWithQuery: (q: string) => void;
}

export const TourBookingModal: React.FC<TourBookingModalProps> = ({
  currency,
  currencyRate,
  onOpenChatWithQuery,
}) => {
  const [selectedTour, setSelectedTour] = useState<GuidedTourPackage>(GUIDED_TOURS[0]);
  const [showBookingForm, setShowBookingForm] = useState<boolean>(false);
  const [leadName, setLeadName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [date, setDate] = useState<string>('2026-08-25');
  const [timeSlot, setTimeSlot] = useState<string>('5:00 PM (Sunset VIP)');
  const [guestsCount, setGuestsCount] = useState<number>(2);
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] = useState<TourBooking | null>(null);

  const handleOpenBooking = (tour: GuidedTourPackage) => {
    setSelectedTour(tour);
    setShowBookingForm(true);
    setConfirmedBooking(null);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName || !email) return;

    const totalSGD = selectedTour.priceSGD * guestsCount;
    const ref = `SG-VIP-${Math.floor(100000 + Math.random() * 900000)}`;

    const newBooking: TourBooking = {
      id: `bk-${Date.now()}`,
      tourId: selectedTour.id,
      tourTitle: selectedTour.title,
      leadGuestName: leadName,
      email,
      contactNumber: contact,
      date,
      timeSlot,
      guestsCount,
      totalPriceSGD: totalSGD,
      specialRequests,
      bookingRef: ref,
      status: 'Confirmed',
      bookedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    setConfirmedBooking(newBooking);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-600 text-xs font-bold uppercase tracking-wider mb-1">
            <Award className="w-4 h-4" /> Official STB Licensed Experience
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Book a Guided Tour with Dawn Tan
          </h2>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl font-light">
            Private and small-group walking tours conducted in accordance with Singapore Tourism Board regulations. Maximum 10 guests per group for an intimate, premium experience.
          </p>
        </div>

        <div className="bg-slate-900 text-white px-4 py-2.5 rounded-2xl flex items-center gap-3 self-start md:self-auto border border-slate-800">
          <div className="relative">
            <img
              src={GUIDE_PROFILE.avatarUrl}
              alt="Dawn"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-rose-500"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
          </div>
          <div className="text-xs">
            <div className="font-bold text-white">Direct Guide Booking</div>
            <span className="text-emerald-400 font-mono">Guaranteed STB Guide</span>
          </div>
        </div>
      </div>

      {/* Tours Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {GUIDED_TOURS.map((tour) => {
          const price = Math.round(tour.priceSGD * currencyRate);

          return (
            <div
              key={tour.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-16/10 bg-slate-900 overflow-hidden">
                  <img
                    src={tour.image}
                    alt={tour.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-rose-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md">
                    {tour.badge}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                    <span className="bg-slate-900/90 text-xs font-mono px-2 py-0.5 rounded font-bold border border-slate-700">
                      {currency} {price} / guest
                    </span>
                    <span className="text-xs font-semibold bg-slate-900/80 px-2 py-0.5 rounded">
                      ⭐ {tour.rating} ({tour.reviewsCount})
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <h3 className="font-serif font-bold text-lg text-slate-900 leading-snug">
                    {tour.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {tour.description}
                  </p>

                  <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>{tour.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      <span className="truncate">{tour.meetingPoint}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Max {tour.maxGroupSize} guests (Intimate Group)</span>
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Tour Inclusions & Highlights:
                    </span>
                    {tour.highlights.slice(0, 3).map((h, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 space-y-2">
                <button
                  id={`btn-book-tour-${tour.id}`}
                  onClick={() => handleOpenBooking(tour)}
                  className="w-full bg-slate-900 hover:bg-rose-600 text-white font-semibold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Select Date & Book Pass</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onOpenChatWithQuery(`Can you tell me more about what we will see during the "${tour.title}"?`)}
                  className="w-full text-slate-500 hover:text-rose-600 text-[11px] font-medium py-1 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" /> Inquire with Dawn before booking
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
            role="dialog"
            aria-modal="true"
          >
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">STB Licensed Tour Booking</span>
                <h3 className="font-serif font-bold text-lg text-white mt-0.5">{selectedTour.title}</h3>
              </div>
              <button
                onClick={() => setShowBookingForm(false)}
                className="text-slate-400 hover:text-white p-2 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Booking Form / Voucher Confirmation */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
              {confirmedBooking ? (
                /* Confirmed Digital Pass Voucher */
                <div className="space-y-6 text-center">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Booking Confirmed</span>
                    <h4 className="font-serif font-bold text-2xl text-slate-900">Your Singapore Tour Pass is Ready!</h4>
                    <p className="text-xs text-slate-500">
                      A copy has been simulated for your reservation under Ref: <strong className="font-mono text-slate-900">{confirmedBooking.bookingRef}</strong>
                    </p>
                  </div>

                  {/* Digital Voucher Card */}
                  <div className="bg-slate-900 text-white rounded-3xl p-6 border-2 border-dashed border-rose-500/80 text-left space-y-4 shadow-xl">
                    <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                      <div>
                        <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Official Tour Pass</span>
                        <h5 className="font-serif font-bold text-base text-white">{confirmedBooking.tourTitle}</h5>
                      </div>
                      <div className="bg-white p-1.5 rounded-lg text-slate-950">
                        <QrCode className="w-8 h-8" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Lead Guest</span>
                        <strong className="text-white">{confirmedBooking.leadGuestName}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Guests</span>
                        <strong className="text-white">{confirmedBooking.guestsCount} Guests</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Date & Time</span>
                        <strong className="text-white">{confirmedBooking.date} @ {confirmedBooking.timeSlot}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Total Paid</span>
                        <strong className="text-emerald-400">{currency} {Math.round(confirmedBooking.totalPriceSGD * currencyRate)}</strong>
                      </div>
                    </div>

                    <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 text-xs space-y-1">
                      <span className="text-slate-400 block text-[11px]">Meeting Point:</span>
                      <p className="text-white font-medium">{selectedTour.meetingPoint}</p>
                      <span className="text-[10px] text-amber-300">Look for Guide Dawn holding the official STB badge & iPad.</span>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => window.print()}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print Tour Pass
                    </button>
                    <button
                      onClick={() => setShowBookingForm(false)}
                      className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                /* Form */
                <form onSubmit={handleSubmitBooking} className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                    <span className="text-xs text-slate-500">Selected Experience</span>
                    <h4 className="font-serif font-bold text-sm text-slate-900">{selectedTour.title}</h4>
                    <span className="text-xs font-semibold text-rose-600">
                      Rate: {currency} {Math.round(selectedTour.priceSGD * currencyRate)} / guest
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                        Lead Guest Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="e.g. Jonathan Tang"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-rose-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. travel@example.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                        Tour Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-rose-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                        Time Slot
                      </label>
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-rose-500"
                      >
                        <option value="10:00 AM (Morning Tour)">10:00 AM (Morning)</option>
                        <option value="2:30 PM (Afternoon Tour)">2:30 PM (Afternoon)</option>
                        <option value="5:00 PM (Sunset VIP)">5:00 PM (Sunset VIP)</option>
                        <option value="7:30 PM (Night Lights Walk)">7:30 PM (Night Walk)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                        Guests Count
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={guestsCount}
                        onChange={(e) => setGuestsCount(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                      Dietary or Accessibility Requests (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="e.g. Vegetarian, wheelchair access, child stroller..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  {/* Pricing Total Calculation */}
                  <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 block">Total for {guestsCount} Guests:</span>
                      <strong className="text-lg text-emerald-400">
                        {currency} {Math.round(selectedTour.priceSGD * guestsCount * currencyRate)}
                      </strong>
                    </div>
                    <button
                      type="submit"
                      id="btn-confirm-tour-booking"
                      className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg transition-all cursor-pointer"
                    >
                      Confirm Booking Voucher
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
