import React, { useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Globe,
  Loader2,
  Search,
} from 'lucide-react';
import { runLiveResearch } from '../lib/apiClient';
import type { ResearchResult } from '../types/studio';

type ResearchCategory = 'tools' | 'tutorials' | 'animation' | 'references' | 'general';

const CATEGORIES: Array<{ id: ResearchCategory; labelBn: string; suggestion: string }> = [
  {
    id: 'tools',
    labelBn: 'এআই ভিডিও টুলস',
    suggestion: 'best AI video prompt tools like Google Flow PAVO AI 2026',
  },
  {
    id: 'tutorials',
    labelBn: 'টিউটোরিয়াল ও গাইড',
    suggestion: 'cinematic AI music video prompting workflow tutorial',
  },
  {
    id: 'animation',
    labelBn: 'থ্রিডি অ্যানিমেশন রিসোর্স',
    suggestion: 'consistent 3D cartoon character prompt techniques AI video',
  },
  {
    id: 'references',
    labelBn: 'রেফারেন্স ও লাইটিং',
    suggestion: 'cinematic camera angles and lighting terminology for video prompts',
  },
  {
    id: 'general',
    labelBn: 'সাধারণ রিসার্চ',
    suggestion: 'latest updates in AI video generation storytelling workflows',
  },
];

export function ResearchBrowserView() {
  const [category, setCategory] = useState<ResearchCategory>('tools');
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchResult | null>(null);

  const handleSearch = async (overrideQuery?: string) => {
    const finalQuery = (overrideQuery ?? query).trim();
    if (!finalQuery) {
      setErrorMsg('অনুগ্রহ করে অনুসন্ধানের বিষয় লিখুন।');
      return;
    }

    setErrorMsg(null);
    setIsSearching(true);
    try {
      const data = await runLiveResearch({ query: finalQuery, category });
      setResult(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'লাইভ অনুসন্ধান সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।'
      );
      setResult(null);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-[#1B2748] pb-5 space-y-1.5">
        <p className="text-xs font-mono text-[#5DA9FF]">Internet Browser &amp; AI Research</p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#F8FAFC]">
          ইন্টারনেট ব্রাউজার ও এআই রিসার্চ
        </h1>
        <p className="text-sm text-[#9FB0D0] max-w-2xl">
          লাইভ Google Search গ্রাউন্ডিং-এর মাধ্যমে এআই ভিডিও টুল, টিউটোরিয়াল, থ্রিডি অ্যানিমেশন রিসোর্স ও
          সিনেম্যাটিক রেফারেন্স অনুসন্ধান করুন। এখানে কোনো ভুয়া বা পূর্বলিখিত ফলাফল দেখানো হয় না।
        </p>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#111A33] border-[#D4AF37] text-[#E5C158]'
                  : 'bg-[#0B1224] border-[#1B2748] text-[#A7B6D6] hover:border-[#3B82F6]/50'
              }`}
            >
              {cat.labelBn}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSearch();
        }}
        className="flex flex-col sm:flex-row gap-3 bg-[#0B1224] border border-[#1B2748] rounded-xl p-4"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8FA2C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={400}
            placeholder="যেমন: Google Flow camera prompt tips বা best AI video tools 2026"
            className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
          />
        </div>
        <button
          type="submit"
          disabled={isSearching}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#3B82F6] text-white text-sm font-semibold hover:bg-[#2563EB] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
          লাইভ সার্চ করুন
        </button>
      </form>

      {/* Real Quick-Search Prompts */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#8FA2C7]">প্রস্তাবিত সার্চ:</span>
        {CATEGORIES.slice(0, 4).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setCategory(cat.id);
              setQuery(cat.suggestion);
              void handleSearch(cat.suggestion);
            }}
            className="px-2.5 py-1 rounded border border-[#1B2748] bg-[#0B1224] text-[#9FB0D0] hover:border-[#5DA9FF]/60 hover:text-[#5DA9FF] transition-colors"
          >
            {cat.labelBn}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="bg-[#231016] border border-[#DC2626]/50 rounded-lg px-4 py-3 text-sm text-[#FCA5A5] flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isSearching && (
        <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-10 text-center space-y-3">
          <Loader2 className="w-8 h-8 text-[#5DA9FF] animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#F8FAFC]">
            লাইভ ওয়েব থেকে যাচাইকৃত তথ্য সংগ্রহ করা হচ্ছে...
          </p>
        </div>
      )}

      {!result && !isSearching && !errorMsg && (
        <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-10 text-center space-y-2">
          <Globe className="w-10 h-10 text-[#E5C158]/75 mx-auto" />
          <p className="text-base font-medium text-[#F8FAFC]">
            আপনার অনুসন্ধান শুরু করতে উপরে বিষয় লিখুন
          </p>
          <p className="text-xs text-[#8FA2C7] max-w-md mx-auto">
            এই রিসার্চ প্যানেলটি সরাসরি সার্ভার-সাইড লাইভ ওয়েব সার্চ ব্যবহার করে এবং প্রকৃত সোর্স লিংকসহ
            বাংলায় সারসংক্ষেপ দেখায়।
          </p>
        </div>
      )}

      {result && !isSearching && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 bg-[#0B1224] border border-[#1B2748] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2748] pb-3">
              <h2 className="text-lg font-semibold text-[#F8FAFC]">লাইভ রিসার্চ সারসংক্ষেপ</h2>
              <span className="text-xs text-[#8FA2C7] tabular-nums">
                {result.grounded ? `${result.sources.length}টি যাচাইকৃত উৎস` : 'সরাসরি উত্তর'}
              </span>
            </div>
            <div className="text-sm text-[#D8E2F5] leading-relaxed whitespace-pre-wrap">
              {result.answerBn}
            </div>
          </div>

          <div className="xl:col-span-4 bg-[#0B1224] border border-[#1B2748] rounded-xl p-5 space-y-3">
            <h3 className="text-base font-semibold text-[#F8FAFC] border-b border-[#1B2748] pb-2.5">
              ওয়েব সোর্স লিংকসমূহ
            </h3>
            {result.sources.length === 0 ? (
              <p className="text-xs text-[#8FA2C7]">
                এই অনুসন্ধানের জন্য কোনো নির্দিষ্ট বাহ্যিক ওয়েব লিংক পাওয়া যায়নি।
              </p>
            ) : (
              <ul className="divide-y divide-[#1B2748]">
                {result.sources.map((src) => (
                  <li key={src.url} className="py-2.5">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-2 text-sm text-[#5DA9FF] hover:text-[#E5C158] transition-colors"
                    >
                      <span className="leading-snug break-words min-w-0">{src.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 mt-1 shrink-0 opacity-75 group-hover:opacity-100" />
                    </a>
                    <p className="text-[11px] font-mono text-[#7C8FB5] truncate mt-0.5">{src.url}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
