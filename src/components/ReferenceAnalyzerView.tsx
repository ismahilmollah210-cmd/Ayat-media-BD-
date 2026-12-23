import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  Copy,
  FileVideo,
  Loader2,
  ScanEye,
  Upload,
  X,
} from 'lucide-react';
import { AI_TOOLS, ASPECT_RATIOS } from '../data/studioConfig';
import { analyzeReferenceMedia } from '../lib/apiClient';
import { copyToClipboard, fileToAttachmentDraft, formatBytes } from '../lib/mediaUtils';
import type {
  AspectRatio,
  MediaAttachmentDraft,
  ReferenceAnalysisResult,
  StudioType,
  TargetTool,
} from '../types/studio';

interface ReferenceAnalyzerViewProps {
  defaultTool: TargetTool;
  defaultAspectRatio: AspectRatio;
  isSignedIn: boolean;
  onRequireSignIn: () => void;
  onSaveToLibrary: (entry: {
    title: string;
    studioType: StudioType;
    targetTool: TargetTool;
    aspectRatio: AspectRatio;
    promptEn: string;
    explanationBn: string;
    tags: string[];
  }) => Promise<void>;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

export function ReferenceAnalyzerView({
  defaultTool,
  defaultAspectRatio,
  isSignedIn,
  onRequireSignIn,
  onSaveToLibrary,
  onNotify,
}: ReferenceAnalyzerViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [targetTool, setTargetTool] = useState<TargetTool>(defaultTool);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(defaultAspectRatio);
  const [notes, setNotes] = useState('');
  const [attachments, setAttachments] = useState<MediaAttachmentDraft[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ReferenceAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    for (const file of files.slice(0, Math.max(0, 4 - attachments.length))) {
      try {
        const draft = await fileToAttachmentDraft(file);
        setAttachments((prev) => [...prev, draft]);
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'ফাইল যুক্ত করা যায়নি।', 'error');
      }
    }
  };

  const handleAnalyze = async () => {
    setErrorMsg(null);
    if (attachments.length === 0 && !notes.trim()) {
      setErrorMsg('বিশ্লেষণের জন্য অন্তত একটি রেফারেন্স ছবি/স্ক্রিনশট/ভিডিও আপলোড করুন অথবা নোট লিখুন।');
      return;
    }

    setIsAnalyzing(true);
    try {
      const data = await analyzeReferenceMedia({
        notes,
        targetTool,
        aspectRatio,
        attachments,
      });
      setResult(data);
      onNotify('রেফারেন্স বিশ্লেষণ সম্পন্ন হয়েছে।', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'বিশ্লেষণে সমস্যা হয়েছে।';
      setErrorMsg(msg);
      onNotify(msg, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyPrompt = async () => {
    if (!result?.reusablePromptEn) return;
    const ok = await copyToClipboard(result.reusablePromptEn);
    if (ok) {
      setCopied(true);
      onNotify('রেফারেন্স প্রম্পট টেমপ্লেট কপি হয়েছে।', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSaveTemplate = async () => {
    if (!isSignedIn) {
      onRequireSignIn();
      return;
    }
    if (!result?.reusablePromptEn) return;
    await onSaveToLibrary({
      title: `রেফারেন্স স্টাইল — ${targetTool}`,
      studioType: 'reference_analyzer',
      targetTool,
      aspectRatio,
      promptEn: result.reusablePromptEn,
      explanationBn: `${result.summaryBn}\n\nলাইটিং: ${result.lightingBn}\nক্যামেরা: ${result.cameraMovementBn}`,
      tags: ['Reference', targetTool],
    });
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-[#1B2748] pb-5 space-y-1.5">
        <p className="text-xs font-mono text-[#E5C158]">Reference Video Analyzer</p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#F8FAFC]">
          রেফারেন্স ভিডিও বিশ্লেষক
        </h1>
        <p className="text-sm text-[#9FB0D0] max-w-2xl">
          রেফারেন্স স্ক্রিনশট, ফ্রেম বা ছোট ভিডিও ক্লিপ (MP4/WebM) আপলোড করে তার লাইটিং, ক্যামেরা মুভমেন্ট,
          কালার প্যালেট ও পেসিং বিশ্লেষণ করুন এবং ব্যবহারযোগ্য ইংরেজি প্রম্পট বের করুন।
        </p>
      </div>

      {errorMsg && (
        <div className="bg-[#231016] border border-[#DC2626]/50 rounded-lg px-4 py-3 text-sm text-[#FCA5A5] flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        <div className="xl:col-span-5 bg-[#0B1224] border border-[#1B2748] rounded-xl p-6 space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#EDF1FA]">রেফারেন্স ফাইল আপলোড</p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="w-full py-8 px-4 rounded-xl border border-dashed border-[#3B82F6]/50 bg-[#070C1B] hover:border-[#D4AF37] transition-colors flex flex-col items-center justify-center gap-2 text-center"
            >
              <Upload className="w-7 h-7 text-[#5DA9FF]" />
              <span className="text-sm font-medium text-[#F8FAFC]">
                ছবি, স্ক্রিনশট বা ছোট ভিডিও ক্লিপ নির্বাচন করুন
              </span>
              <span className="text-xs text-[#8FA2C7]">
                JPG, PNG, WebP, MP4, WebM · সর্বোচ্চ ৪টি ফাইল (প্রতিটি ১০ এমবি)
              </span>
            </button>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*,video/mp4,video/webm"
              onChange={handleFiles}
              className="hidden"
            />
          </div>

          {attachments.length > 0 && (
            <div className="space-y-2">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-[#070C1B] border border-[#1B2748]"
                >
                  {att.previewUrl ? (
                    <img
                      src={att.previewUrl}
                      alt={att.fileName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded object-cover shrink-0"
                    />
                  ) : (
                    <FileVideo className="w-8 h-8 text-[#5DA9FF] shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#EDF1FA] truncate">{att.fileName}</p>
                    <p className="text-[11px] font-mono text-[#8FA2C7]">
                      {formatBytes(att.sizeBytes)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== att.id))}
                    className="p-1 text-[#8FA2C7] hover:text-[#FCA5A5]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ref-tool" className="block text-xs font-medium text-[#EDF1FA]">
                টার্গেট টুল
              </label>
              <select
                id="ref-tool"
                value={targetTool}
                onChange={(e) => setTargetTool(e.target.value as TargetTool)}
                className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3 py-2 text-sm text-[#F8FAFC]"
              >
                {AI_TOOLS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ref-ratio" className="block text-xs font-medium text-[#EDF1FA]">
                অ্যাসপেক্ট রেশিও
              </label>
              <select
                id="ref-ratio"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3 py-2 text-sm text-[#F8FAFC]"
              >
                {ASPECT_RATIOS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ref-analysis-notes" className="block text-sm font-medium text-[#EDF1FA]">
              কী বিশ্লেষণ করতে চান?
            </label>
            <textarea
              id="ref-analysis-notes"
              rows={3}
              maxLength={3000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="যেমন: এই দৃশ্যের আলো, ক্যামেরা লেন্স, কালার টোন ও স্লো-মোশন মুভমেন্ট বিশ্লেষণ করে আমার মিউজিক ভিডিওর জন্য প্রম্পট বানিয়ে দাও।"
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
            />
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#D4AF37] text-[#050914] font-semibold text-sm hover:bg-[#E5C158] disabled:opacity-50 transition-colors"
          >
            {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanEye className="w-4 h-4" />}
            রেফারেন্স বিশ্লেষণ করুন
          </button>
        </div>

        <div className="xl:col-span-7 space-y-5">
          {!result && !isAnalyzing && (
            <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-10 text-center space-y-2">
              <ScanEye className="w-10 h-10 text-[#5DA9FF]/70 mx-auto" />
              <p className="text-base font-medium text-[#F8FAFC]">বিশ্লেষণের ফলাফল এখানে দেখা যাবে</p>
              <p className="text-xs text-[#8FA2C7]">
                একটি রেফারেন্স ছবি বা ছোট ভিডিও ক্লিপ যুক্ত করে &ldquo;রেফারেন্স বিশ্লেষণ করুন&rdquo; বাটনে ক্লিক করুন।
              </p>
            </div>
          )}

          {isAnalyzing && (
            <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-10 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#E5C158] animate-spin mx-auto" />
              <p className="text-sm font-medium text-[#F8FAFC]">
                ভিজ্যুয়াল কম্পোজিশন, লাইটিং ও ক্যামেরা স্টাইল বিশ্লেষণ করা হচ্ছে...
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-5">
              <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-semibold text-[#F8FAFC]">ভিজ্যুয়াল বিশ্লেষণ (বাংলা)</h2>
                <p className="text-sm text-[#D8E2F5] leading-relaxed">{result.summaryBn}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#1B2748]">
                  <div>
                    <p className="text-xs text-[#E5C158] font-medium mb-1">লাইটিং ও আবহ</p>
                    <p className="text-sm text-[#A7B6D6] leading-relaxed">{result.lightingBn}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5DA9FF] font-medium mb-1">ক্যামেরা মুভমেন্ট</p>
                    <p className="text-sm text-[#A7B6D6] leading-relaxed">
                      {result.cameraMovementBn}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#1B2748]">
                  <p className="text-xs text-[#8FA2C7] mb-2">পেসিং ও এডিটিং ছন্দ</p>
                  <p className="text-sm text-[#A7B6D6] leading-relaxed">{result.pacingBn}</p>
                </div>

                {result.colorPalette.length > 0 && (
                  <div className="pt-3 border-t border-[#1B2748]">
                    <p className="text-xs text-[#8FA2C7] mb-2">শনাক্তকৃত কালার প্যালেট</p>
                    <div className="flex flex-wrap gap-3 text-xs font-mono text-[#D8E2F5]">
                      {result.colorPalette.map((color) => (
                        <div key={color} className="inline-flex items-center gap-2">
                          <span
                            className="w-4 h-4 rounded border border-white/20 shrink-0"
                            style={{ backgroundColor: color.startsWith('#') ? color : '#1B2748' }}
                          />
                          <span>{color}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#F8FAFC]">
                    পুনঃব্যবহারযোগ্য ইংরেজি প্রম্পট টেমপ্লেট
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveTemplate}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#24345E] text-xs text-[#EDF1FA] hover:border-[#D4AF37]/60 whitespace-nowrap"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      লাইব্রেরিতে সংরক্ষণ
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3B82F6] text-white text-xs font-medium hover:bg-[#2563EB] whitespace-nowrap"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      কপি করুন
                    </button>
                  </div>
                </div>
                <pre className="whitespace-pre-wrap break-words rounded-lg bg-[#070C1B] border border-[#1B2748] p-4 text-sm font-mono text-[#EDF1FA] leading-relaxed">
                  {result.reusablePromptEn}
                </pre>
                {result.tipsBn && (
                  <p className="text-xs text-[#9FB0D0] leading-relaxed pt-1">
                    ব্যবহারের পরামর্শ: {result.tipsBn}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
