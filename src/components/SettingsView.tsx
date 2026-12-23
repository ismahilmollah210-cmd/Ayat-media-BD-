import React, { useRef, useState } from 'react';
import { LogIn, LogOut, Save, Trash2, Upload } from 'lucide-react';
import { AI_TOOLS, ASPECT_RATIOS } from '../data/studioConfig';
import type { AspectRatio, TargetTool } from '../types/studio';
import { LogoMark } from './LogoMark';

interface SettingsViewProps {
  studioName: string;
  logoDataUrl: string;
  defaultTool: TargetTool;
  defaultAspectRatio: AspectRatio;
  defaultDurationSeconds: number;
  userEmail: string | null;
  aiConfigured: boolean | null;
  onUploadLogo: (file: File) => void;
  onRemoveLogo: () => void;
  onSaveDefaults: (data: {
    studioName: string;
    defaultTool: TargetTool;
    defaultAspectRatio: AspectRatio;
    defaultDurationSeconds: number;
  }) => Promise<void>;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function SettingsView({
  studioName,
  logoDataUrl,
  defaultTool,
  defaultAspectRatio,
  defaultDurationSeconds,
  userEmail,
  aiConfigured,
  onUploadLogo,
  onRemoveLogo,
  onSaveDefaults,
  onSignIn,
  onSignOut,
}: SettingsViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [nameInput, setNameInput] = useState(studioName);
  const [toolInput, setToolInput] = useState<TargetTool>(defaultTool);
  const [ratioInput, setRatioInput] = useState<AspectRatio>(defaultAspectRatio);
  const [durationInput, setDurationInput] = useState<number>(defaultDurationSeconds);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveDefaults({
        studioName: nameInput.trim() || 'AYAT MEDIA BD',
        defaultTool: toolInput,
        defaultAspectRatio: ratioInput,
        defaultDurationSeconds: Math.min(600, Math.max(5, Number(durationInput) || 30)),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-12 max-w-4xl">
      <div className="border-b border-[#1B2748] pb-5 space-y-1.5">
        <p className="text-xs font-mono text-[#E5C158]">Settings &amp; Branding</p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#F8FAFC]">
          সেটিংস ও স্টুডিও ব্র্যান্ডিং
        </h1>
        <p className="text-sm text-[#9FB0D0]">
          অফিসিয়াল লোগো আপলোড করুন, ডিফল্ট এআই ভিডিও টুল নির্ধারণ করুন এবং ক্লাউড অ্যাকাউন্ট পরিচালনা করুন।
        </p>
      </div>

      {/* Official Logo Upload */}
      <section className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <LogoMark logoDataUrl={logoDataUrl} size="lg" />
            <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">অফিসিয়াল স্টুডিও লোগো</h2>
              <p className="text-xs text-[#8FA2C7] mt-1">
                PNG, JPG বা WebP ফরম্যাটে আপলোড করুন। হোম স্ক্রিন ও সাইডবারে স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#050914] text-sm font-semibold hover:bg-[#E5C158] whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              লোগো আপলোড
            </button>
            {logoDataUrl && (
              <button
                type="button"
                onClick={onRemoveLogo}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#24345E] text-sm text-[#FCA5A5] hover:border-[#DC2626]/50 whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" />
                সরান
              </button>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onUploadLogo(file);
                  e.target.value = '';
                }
              }}
            />
          </div>
        </div>
      </section>

      {/* Default Production Preferences */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-6 space-y-5"
      >
        <h2 className="text-base font-semibold text-[#F8FAFC] border-b border-[#1B2748] pb-3">
          ডিফল্ট প্রোডাকশন সেটিংস
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="studio-name" className="block text-sm font-medium text-[#EDF1FA]">
              স্টুডিওর নাম
            </label>
            <input
              id="studio-name"
              type="text"
              maxLength={120}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="def-tool" className="block text-sm font-medium text-[#EDF1FA]">
              ডিফল্ট এআই ভিডিও টুল
            </label>
            <select
              id="def-tool"
              value={toolInput}
              onChange={(e) => setToolInput(e.target.value as TargetTool)}
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            >
              {AI_TOOLS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="def-ratio" className="block text-sm font-medium text-[#EDF1FA]">
              ডিফল্ট অ্যাসপেক্ট রেশিও
            </label>
            <select
              id="def-ratio"
              value={ratioInput}
              onChange={(e) => setRatioInput(e.target.value as AspectRatio)}
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            >
              {ASPECT_RATIOS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.labelBn}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="def-duration" className="block text-sm font-medium text-[#EDF1FA]">
              ডিফল্ট ডিউরেশন (সেকেন্ড)
            </label>
            <input
              id="def-duration"
              type="number"
              min={5}
              max={600}
              value={durationInput}
              onChange={(e) => setDurationInput(Number(e.target.value) || 30)}
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#F8FAFC]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#3B82F6] text-white text-sm font-semibold hover:bg-[#2563EB] disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            সেটিংস সংরক্ষণ করুন
          </button>
        </div>
      </form>

      {/* Account & Cloud Storage */}
      <section className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#F8FAFC] border-b border-[#1B2748] pb-3">
          ক্লাউড অ্যাকাউন্ট ও সংরক্ষণ
        </h2>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-[#EDF1FA]">
              {userEmail ? `সংযুক্ত অ্যাকাউন্ট: ${userEmail}` : 'কোনো অ্যাকাউন্টে সাইন-ইন করা নেই'}
            </p>
            <p className="text-xs text-[#8FA2C7]">
              সাইন-ইন করলে আপনার প্রজেক্ট, দৃশ্য ও প্রম্পট লাইব্রেরি Cloud Firestore-এ স্থায়ীভাবে সংরক্ষিত থাকে।
            </p>
          </div>
          {userEmail ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#24345E] text-sm text-[#EDF1FA] hover:border-[#FCA5A5]/60 hover:text-[#FCA5A5] whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              সাইন-আউট
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#050914] text-sm font-semibold hover:bg-[#E5C158] whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              গুগল সাইন-ইন
            </button>
          )}
        </div>

        <div className="pt-3 border-t border-[#1B2748] space-y-1.5 text-xs text-[#9FB0D0]">
          <p>
            এআই ব্যাকএন্ড সেবা:{' '}
            {aiConfigured === null
              ? 'পরীক্ষা করা হচ্ছে'
              : aiConfigured
                ? 'সার্ভারের সাথে সংযুক্ত (সিকিউর ব্যাকএন্ড)'
                : 'সার্ভারে GEMINI_API_KEY সেট করা হয়নি — Settings > Secrets প্যানেল পরীক্ষা করুন।'}
          </p>
          <p>
            গুরুত্বপূর্ণ ঘোষণা: AYAT MEDIA BD — AI VIDEO PROMPT STUDIO সরাসরি কোনো ভিডিও ফাইল জেনারেট করে না।
            এটি PAVO AI, Google Flow, GenV এবং TAAFT AI-এর মতো বাহ্যিক ভিডিও-জেনারেশন টুলের জন্য
            সিন-বাই-সিন ইংরেজি প্রম্পট ও বাংলা পরিকল্পনা তৈরি করে।
          </p>
        </div>
      </section>
    </div>
  );
}
