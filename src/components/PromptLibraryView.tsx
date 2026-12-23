import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Copy, Plus, Search, Trash2, X } from 'lucide-react';
import { AI_TOOLS, ASPECT_RATIOS, STUDIO_MAP, STUDIO_MODULES } from '../data/studioConfig';
import { copyToClipboard } from '../lib/mediaUtils';
import type {
  AspectRatio,
  PromptTemplateItem,
  StudioType,
  TargetTool,
} from '../types/studio';

interface PromptLibraryViewProps {
  items: PromptTemplateItem[];
  loading: boolean;
  isSignedIn: boolean;
  onSignIn: () => void;
  onSaveItem: (entry: {
    title: string;
    studioType: StudioType;
    targetTool: TargetTool;
    aspectRatio: AspectRatio;
    promptEn: string;
    explanationBn: string;
    tags: string[];
  }) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

export function PromptLibraryView({
  items,
  loading,
  isSignedIn,
  onSignIn,
  onSaveItem,
  onDeleteItem,
  onNotify,
}: PromptLibraryViewProps) {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [studioType, setStudioType] = useState<StudioType>('music_video');
  const [targetTool, setTargetTool] = useState<TargetTool>('Google Flow');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [promptEn, setPromptEn] = useState('');
  const [explanationBn, setExplanationBn] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.promptEn.toLowerCase().includes(q) ||
        i.targetTool.toLowerCase().includes(q)
    );
  }, [items, search]);

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      onNotify('প্রম্পট কপি করা হয়েছে।', 'success');
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !promptEn.trim()) {
      onNotify('শিরোনাম ও ইংরেজি প্রম্পট আবশ্যক।', 'error');
      return;
    }
    setSaving(true);
    try {
      const tags = tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8);
      await onSaveItem({
        title: title.trim(),
        studioType,
        targetTool,
        aspectRatio,
        promptEn: promptEn.trim(),
        explanationBn: explanationBn.trim(),
        tags,
      });
      setTitle('');
      setPromptEn('');
      setExplanationBn('');
      setTagsRaw('');
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  };

  if (!isSignedIn) {
    return (
      <div className="space-y-6 pb-12">
        <div className="border-b border-[#1B2748] pb-5">
          <p className="text-xs font-mono text-[#E5C158]">Prompt Library</p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#F8FAFC] mt-1">
            প্রম্পট লাইব্রেরি
          </h1>
        </div>
        <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-10 text-center space-y-4">
          <Bookmark className="w-10 h-10 text-[#5DA9FF] mx-auto" />
          <p className="text-base font-medium text-[#F8FAFC]">
            ব্যক্তিগত প্রম্পট লাইব্রেরি ব্যবহার করতে সাইন-ইন করুন
          </p>
          <p className="text-sm text-[#9FB0D0] max-w-md mx-auto">
            আপনার সেরা ইংরেজি প্রম্পট ও বাংলা নোট ক্লাউডে সংরক্ষণ করে যেকোনো প্রজেক্টে পুনঃব্যবহার করুন।
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#050914] font-semibold text-sm hover:bg-[#E5C158]"
          >
            গুগল দিয়ে সাইন-ইন করুন
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1B2748] pb-5">
        <div>
          <p className="text-xs font-mono text-[#E5C158]">Prompt Library</p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#F8FAFC] mt-1">
            প্রম্পট লাইব্রেরি
          </h1>
          <p className="text-sm text-[#9FB0D0] mt-1 tabular-nums">
            সংরক্ষিত টেমপ্লেট: {items.length}টি
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#050914] font-semibold text-sm hover:bg-[#E5C158] whitespace-nowrap shrink-0"
        >
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAdd ? 'ফর্ম বন্ধ করুন' : 'নতুন প্রম্পট যোগ করুন'}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="bg-[#0B1224] border border-[#24345E] rounded-xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#EDF1FA]">শিরোনাম</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={160}
                placeholder="যেমন: রেইন রুফটপ স্লো ডলি মিউজিক শট"
                className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={studioType}
                onChange={(e) => setStudioType(e.target.value as StudioType)}
                className="rounded-lg bg-[#070C1B] border border-[#24345E] px-2 py-2 text-xs text-[#F8FAFC]"
              >
                {STUDIO_MODULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.navLabelBn}
                  </option>
                ))}
              </select>
              <select
                value={targetTool}
                onChange={(e) => setTargetTool(e.target.value as TargetTool)}
                className="rounded-lg bg-[#070C1B] border border-[#24345E] px-2 py-2 text-xs text-[#F8FAFC]"
              >
                {AI_TOOLS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id}
                  </option>
                ))}
              </select>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="rounded-lg bg-[#070C1B] border border-[#24345E] px-2 py-2 text-xs text-[#F8FAFC]"
              >
                {ASPECT_RATIOS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#EDF1FA]">ইংরেজি প্রম্পট</label>
            <textarea
              rows={4}
              required
              maxLength={5000}
              value={promptEn}
              onChange={(e) => setPromptEn(e.target.value)}
              placeholder="Cinematic slow dolly push-in..."
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3 py-2 text-sm font-mono text-[#F8FAFC]"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#EDF1FA]">বাংলা ব্যাখ্যা (ঐচ্ছিক)</label>
              <input
                type="text"
                maxLength={3500}
                value={explanationBn}
                onChange={(e) => setExplanationBn(e.target.value)}
                className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#EDF1FA]">ট্যাগ (কমা দিয়ে)</label>
              <input
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="cinematic, rain, stage"
                className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#3B82F6] text-white text-sm font-semibold hover:bg-[#2563EB] disabled:opacity-50"
            >
              সংরক্ষণ করুন
            </button>
          </div>
        </form>
      )}

      <div className="relative">
        <Search className="w-4 h-4 text-[#8FA2C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="প্রম্পট শিরোনাম বা শব্দ দিয়ে খুঁজুন..."
          className="w-full rounded-lg bg-[#0B1224] border border-[#1B2748] pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-xl bg-[#0B1224] border border-[#1B2748] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-10 text-center space-y-2">
          <p className="text-base font-medium text-[#F8FAFC]">লাইব্রেরিতে কোনো প্রম্পট নেই</p>
          <p className="text-xs text-[#8FA2C7]">
            স্টুডিও ওয়ার্কস্পেস থেকে &ldquo;লাইব্রেরিতে রাখুন&rdquo; ক্লিক করে অথবা উপরে থেকে নতুন প্রম্পট যোগ করুন।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#F8FAFC]">{item.title}</h3>
                    <p className="text-xs text-[#8FA2C7] mt-0.5 tabular-nums">
                      {STUDIO_MAP[item.studioType]?.navLabelBn} · {item.targetTool} ·{' '}
                      {item.aspectRatio}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => item.id && handleCopy(item.id, item.promptEn)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#111A33] border border-[#24345E] text-xs text-[#5DA9FF]"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      কপি
                    </button>
                    {item.id && (
                      <button
                        type="button"
                        onClick={() => void onDeleteItem(item.id!)}
                        className="p-1.5 text-[#8FA2C7] hover:text-[#FCA5A5]"
                        aria-label="প্রম্পট মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <pre className="whitespace-pre-wrap break-words rounded-lg bg-[#070C1B] border border-[#1B2748] p-3 text-xs font-mono text-[#EDF1FA] max-h-40 overflow-y-auto">
                  {item.promptEn}
                </pre>
                {item.explanationBn && (
                  <p className="text-xs text-[#A7B6D6] leading-relaxed">{item.explanationBn}</p>
                )}
              </div>
              {item.tags.length > 0 && (
                <p className="text-[11px] text-[#8FA2C7] pt-2 border-t border-[#1B2748]/70">
                  {item.tags.join(' · ')}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
