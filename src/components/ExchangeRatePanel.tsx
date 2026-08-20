import React, { useEffect, useState } from 'react';
import {
  Banknote,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  ArrowRightLeft,
  Landmark
} from 'lucide-react';

export interface FxRate {
  currencyCode: string;
  currencyName: string;
  unit: number;
  sgdPerUnit: number;
  rateTo1SGD: number;
  change24hPercent: number;
  inverse: number;
}

export interface FxResponse {
  success: boolean;
  source: string;
  mode: 'mas-official' | 'ecb-live' | 'baseline';
  asOfDate: string;
  lastUpdated: string;
  baseCurrency: 'SGD';
  rates: Record<string, FxRate>;
  ratesList: FxRate[];
  disclaimer: string;
}

const FLAGS: Record<string, string> = {
  USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', AUD: '🇦🇺', JPY: '🇯🇵', CNY: '🇨🇳',
  MYR: '🇲🇾', HKD: '🇭🇰', THB: '🇹🇭', IDR: '🇮🇩', INR: '🇮🇳', KRW: '🇰🇷',
  TWD: '🇹🇼', NZD: '🇳🇿', CHF: '🇨🇭', CAD: '🇨🇦', PHP: '🇵🇭', VND: '🇻🇳'
};

const MODE_LABEL: Record<FxResponse['mode'], string> = {
  'mas-official': 'MAS Official Daily',
  'ecb-live': 'Live ECB Cross-Rates',
  'baseline': 'Offline Baseline'
};

interface ExchangeRatePanelProps {
  onRatesLoaded?: (data: FxResponse) => void;
}

export const ExchangeRatePanel: React.FC<ExchangeRatePanelProps> = ({ onRatesLoaded }) => {
  const [data, setData] = useState<FxResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [amount, setAmount] = useState<string>('100');
  const [fromCcy, setFromCcy] = useState<string>('USD');

  const fetchRates = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/exchange-rates');
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.ratesList)) {
          setData(json);
          onRatesLoaded?.(json);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch daily exchange rates', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
    // Daily rates — refresh every 30 minutes matching the server cache
    const interval = setInterval(fetchRates, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const changeIcon = (chg: number) => {
    if (chg > 0) return <TrendingUp className="w-3 h-3 text-rose-500" />;
    if (chg < 0) return <TrendingDown className="w-3 h-3 text-emerald-500" />;
    return <Minus className="w-3 h-3 text-slate-300" />;
  };

  const converted = (() => {
    if (!data) return null;
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return null;
    const rate = data.rates[fromCcy];
    if (!rate) return null;
    const sgd = (amt / rate.unit) * rate.sgdPerUnit;
    return sgd.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  })();

  return (
    <section className="mt-10">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-emerald-600 uppercase mb-2">
            <Landmark className="w-4 h-4" />
            <span>MAS Daily SGD Exchange Rates</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Tourist Money Matters
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            End-of-period daily rates for budgeting hawker feasts, attraction passes, and shopping —
            sourced from the Monetary Authority of Singapore's statistics gateway.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {data && (
            <div className="text-right">
              <div className="text-xs font-bold text-slate-900">{MODE_LABEL[data.mode]}</div>
              <div className="text-[10px] text-slate-400">As of {data.asOfDate} · {data.lastUpdated}</div>
            </div>
          )}
          <button
            id="btn-fx-refresh"
            onClick={fetchRates}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold hover:bg-emerald-600 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {!data && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
          {isLoading ? 'Fetching daily SGD rates…' : 'Exchange rates unavailable right now.'}
        </div>
      )}

      {data && (
        <>
          {/* Quick converter */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 mb-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wide">
              <ArrowRightLeft className="w-4 h-4" /> Quick Convert to SGD
            </div>
            <div className="flex items-center gap-2 flex-1">
              <input
                id="fx-amount"
                type="number"
                min="0"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-28 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <select
                id="fx-from"
                value={fromCcy}
                onChange={e => setFromCcy(e.target.value)}
                className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                {data.ratesList.map(r => (
                  <option key={r.currencyCode} value={r.currencyCode}>
                    {FLAGS[r.currencyCode] || ''} {r.currencyCode}
                  </option>
                ))}
              </select>
              <span className="text-sm font-bold text-slate-500">=</span>
              <span className="text-lg font-extrabold text-emerald-700">
                {converted ? `S$${converted}` : '—'}
              </span>
            </div>
          </div>

          {/* Rates grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {data.ratesList.map(r => (
              <div
                key={r.currencyCode}
                className="rounded-2xl border border-slate-200 bg-white p-3 hover:shadow-md hover:border-slate-300 transition-all"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-extrabold text-slate-900">
                    {FLAGS[r.currencyCode] || ''} {r.currencyCode}
                  </span>
                  {changeIcon(r.change24hPercent)}
                </div>
                <div className="text-base font-extrabold text-slate-800 leading-none">
                  {r.sgdPerUnit.toFixed(4)}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  SGD per {r.unit === 100 ? '100 units' : 'unit'}
                </div>
                {r.change24hPercent !== 0 && (
                  <div className={`text-[10px] font-bold mt-0.5 ${r.change24hPercent > 0 ? 'text-rose-500' : 'text-emerald-600'}`}>
                    {r.change24hPercent > 0 ? '+' : ''}{r.change24hPercent}% vs prev day
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-start gap-2 text-[10px] text-slate-400">
            <Banknote className="w-3.5 h-3.5 shrink-0" />
            <span>{data.source}. {data.disclaimer}</span>
          </div>
        </>
      )}
    </section>
  );
};
