import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  Copy,
  FileAudio,
  FileVideo,
  HelpCircle,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { AI_TOOLS, ASPECT_RATIOS, STUDIO_MAP } from '../data/studioConfig';
import {
  explainPromptInBengali,
  generateVideoPlan,
} from '../lib/apiClient';
import {
  copyToClipboard,
  fileToAttachmentDraft,
  formatBytes,
  formatDurationBn,
} from '../lib/mediaUtils';
import type {
  AspectRatio,
  MediaAttachmentDraft,
  SceneItem,
  StudioType,
  TargetTool,
  VideoProject,
} from '../types/studio';

interface StudioWorkspaceProps {
  studioType: StudioType;
  initialProject: VideoProject | null;
  initialScenes: SceneItem[];
  defaultTool: TargetTool;
  defaultAspectRatio: AspectRatio;
  defaultDurationSeconds: number;
  isSignedIn: boolean;
  onRequireSignIn: () => void;
  onSaveProject: (payload: {
    id?: string;
    title: string;
    studioType: StudioType;
    targetTool: TargetTool;
    durationSeconds: number;
    aspectRatio: AspectRatio;
    status: 'draft' | 'planned';
    concept: string;
    lyricsOrScript: string;
    singerTiming: string;
    characterDescription: string;
    visualStyle: string;
    referenceNotes: string;
    mediaNames: string[];
    masterPromptEn: string;
    bengaliExplanation: string;
    scenes: SceneItem[];
  }) => Promise<string | null>;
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

export function StudioWorkspace({
  studioType,
  initialProject,
  initialScenes,
  defaultTool,
  defaultAspectRatio,
  defaultDurationSeconds,
  isSignedIn,
  onRequireSignIn,
  onSaveProject,
  onSaveToLibrary,
  onNotify,
}: StudioWorkspaceProps) {
  const studio = STUDIO_MAP[studioType];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [projectId, setProjectId] = useState<string | undefined>(initialProject?.id);
  const [title, setTitle] = useState(initialProject?.title ?? '');
  const [targetTool, setTargetTool] = useState<TargetTool>(
    initialProject?.targetTool ?? defaultTool
  );
  const [durationSeconds, setDurationSeconds] = useState<number>(
    initialProject?.durationSeconds ?? studio.defaultDuration ?? defaultDurationSeconds
  );
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(
    initialProject?.aspectRatio ?? studio.defaultAspectRatio ?? defaultAspectRatio
  );
  const [concept, setConcept] = useState(initialProject?.concept ?? '');
  const [lyricsOrScript, setLyricsOrScript] = useState(initialProject?.lyricsOrScript ?? '');
  const [singerTiming, setSingerTiming] = useState(initialProject?.singerTiming ?? '');
  const [characterDescription, setCharacterDescription] = useState(
    initialProject?.characterDescription ?? ''
  );
  const [visualStyle, setVisualStyle] = useState(
    initialProject?.visualStyle ?? studio.stylePresets[0] ?? ''
  );
  const [referenceNotes, setReferenceNotes] = useState(initialProject?.referenceNotes ?? '');
  const [attachments, setAttachments] = useState<MediaAttachmentDraft[]>([]);
  const [savedMediaNames, setSavedMediaNames] = useState<string[]>(initialProject?.mediaNames ?? []);

  const [characterLockEn, setCharacterLockEn] = useState('');
  const [masterPromptEn, setMasterPromptEn] = useState(initialProject?.masterPromptEn ?? '');
  const [bengaliExplanation, setBengaliExplanation] = useState(
    initialProject?.bengaliExplanation ?? ''
  );
  const [scenes, setScenes] = useState<SceneItem[]>(initialScenes);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setProjectId(initialProject?.id);
    setTitle(initialProject?.title ?? '');
    setTargetTool(initialProject?.targetTool ?? defaultTool);
    setDurationSeconds(initialProject?.durationSeconds ?? studio.defaultDuration);
    setAspectRatio(initialProject?.aspectRatio ?? studio.defaultAspectRatio);
    setConcept(initialProject?.concept ?? '');
    setLyricsOrScript(initialProject?.lyricsOrScript ?? '');
    setSingerTiming(initialProject?.singerTiming ?? '');
    setCharacterDescription(initialProject?.characterDescription ?? '');
    setVisualStyle(initialProject?.visualStyle ?? studio.stylePresets[0] ?? '');
    setReferenceNotes(initialProject?.referenceNotes ?? '');
    setSavedMediaNames(initialProject?.mediaNames ?? []);
    setAttachments([]);
    setMasterPromptEn(initialProject?.masterPromptEn ?? '');
    setBengaliExplanation(initialProject?.bengaliExplanation ?? '');
    setScenes(initialScenes);
    setCharacterLockEn('');
    setErrorMsg(null);
  }, [studioType, initialProject?.id]);

  const markCopied = (key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const handleCopy = async (text: string, key: string, label: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      markCopied(key);
      onNotify(`${label} কপি করা হয়েছে`, 'success');
    } else {
      onNotify('কপি করা যায়নি। অনুগ্রহ করে ম্যানুয়ালি নির্বাচন করে কপি করুন।', 'error');
    }
  };

  const handleCopyAll = async () => {
    const lines: string[] = [
      `=== ${title || studio.titleBn} (${targetTool} | ${aspectRatio} | ${durationSeconds}s) ===`,
      '',
    ];
    if (characterLockEn) {
      lines.push('--- CHARACTER CONSISTENCY LOCK ---', characterLockEn, '');
    }
    if (masterPromptEn) {
      lines.push('--- MASTER PROMPT (ENGLISH) ---', masterPromptEn, '');
    }
    if (scenes.length > 0) {
      lines.push('--- SCENE-BY-SCENE PROMPTS ---');
      scenes.forEach((sc) => {
        lines.push(
          `\n[Scene ${sc.sceneNumber} | ${sc.timecode} | ${sc.durationSec}s] ${sc.titleBn}`,
          `Camera: ${sc.cameraAngle} | Lighting: ${sc.lightingMood}`,
          sc.dialogueOrLyric ? `Lyric/Dialogue: ${sc.dialogueOrLyric}` : '',
          `Prompt: ${sc.promptEn}`,
          `ব্যাখ্যা: ${sc.explanationBn}`
        );
      });
    }
    if (bengaliExplanation) {
      lines.push('\n--- বাংলা ডিরেক্টর গাইড ---', bengaliExplanation);
    }
    await handleCopy(lines.filter(Boolean).join('\n'), 'all', 'সম্পূর্ণ প্ল্যান');
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    e.target.value = '';

    const remaining = Math.max(0, 4 - attachments.length);
    if (remaining === 0) {
      onNotify('একসাথে সর্বোচ্চ ৪টি রেফারেন্স ফাইল যুক্ত করা যায়।', 'error');
      return;
    }

    const added: MediaAttachmentDraft[] = [];
    for (const f of files.slice(0, remaining)) {
      try {
        const draft = await fileToAttachmentDraft(f);
        added.push(draft);
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'ফাইল যুক্ত করা যায়নি।', 'error');
      }
    }
    if (added.length > 0) {
      setAttachments((prev) => [...prev, ...added]);
    }
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    if (!title.trim() && !concept.trim() && !lyricsOrScript.trim()) {
      setErrorMsg('প্রম্পট জেনারেট করতে অন্তত প্রজেক্টের নাম, মূল ধারণা অথবা স্ক্রিপ্ট/গানের কথা লিখুন।');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateVideoPlan({
        title: title.trim() || studio.titleBn,
        studioType,
        targetTool,
        durationSeconds,
        aspectRatio,
        concept,
        lyricsOrScript,
        singerTiming,
        characterDescription,
        visualStyle,
        referenceNotes,
        attachments,
      });

      setCharacterLockEn(result.characterLockEn);
      setMasterPromptEn(result.masterPromptEn);
      setBengaliExplanation(result.bengaliExplanation);
      setScenes(result.scenes);
      if (result.characterLockEn && !characterDescription.trim()) {
        setCharacterDescription(result.characterLockEn);
      }
      if (result.skippedAttachments && result.skippedAttachments.length > 0) {
        onNotify(`কিছু ফাইল বাদ দেওয়া হয়েছে: ${result.skippedAttachments[0]}`, 'error');
      } else {
        onNotify('সিন-বাই-সিন প্রম্পট ও বাংলা ব্যাখ্যা তৈরি হয়েছে।', 'success');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'প্রম্পট তৈরিতে সমস্যা হয়েছে।';
      setErrorMsg(msg);
      onNotify(msg, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExplainMaster = async () => {
    if (!masterPromptEn.trim()) {
      onNotify('ব্যাখ্যা করার জন্য আগে মাস্টার প্রম্পট তৈরি করুন বা লিখুন।', 'error');
      return;
    }
    setIsExplaining(true);
    try {
      const res = await explainPromptInBengali({ promptEn: masterPromptEn, targetTool });
      setBengaliExplanation(res.explanationBn);
      onNotify('মাস্টার প্রম্পটের বাংলা ব্যাখ্যা হালনাগাদ হয়েছে।', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'ব্যাখ্যা তৈরি করা যায়নি।', 'error');
    } finally {
      setIsExplaining(false);
    }
  };

  const handleSave = async () => {
    if (!isSignedIn) {
      onRequireSignIn();
      return;
    }
    setIsSaving(true);
    try {
      const allMediaNames = Array.from(
        new Set([...savedMediaNames, ...attachments.map((a) => a.fileName)])
      ).slice(0, 10);

      const savedId = await onSaveProject({
        id: projectId,
        title: title.trim() || `${studio.titleBn} প্রজেক্ট`,
        studioType,
        targetTool,
        durationSeconds,
        aspectRatio,
        status: masterPromptEn.trim() ? 'planned' : 'draft',
        concept,
        lyricsOrScript,
        singerTiming,
        characterDescription,
        visualStyle,
        referenceNotes,
        mediaNames: allMediaNames,
        masterPromptEn,
        bengaliExplanation,
        scenes,
      });

      if (savedId) {
        setProjectId(savedId);
        setSavedMediaNames(allMediaNames);
        onNotify('প্রজেক্ট ক্লাউডে সফলভাবে সংরক্ষিত হয়েছে।', 'success');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'প্রজেক্ট সংরক্ষণ করা যায়নি।', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveMasterToLibrary = async () => {
    if (!isSignedIn) {
      onRequireSignIn();
      return;
    }
    if (!masterPromptEn.trim()) {
      onNotify('লাইব্রেরিতে সংরক্ষণের আগে একটি মাস্টার প্রম্পট তৈরি করুন।', 'error');
      return;
    }
    await onSaveToLibrary({
      title: title.trim() || `${studio.titleBn} মাস্টার প্রম্পট`,
      studioType,
      targetTool,
      aspectRatio,
      promptEn: masterPromptEn,
      explanationBn: bengaliExplanation,
      tags: [studio.subtitleEn.split(' ')[0], targetTool],
    });
  };

  const handleAddScene = () => {
    const nextNum = scenes.length + 1;
    setScenes((prev) => [
      ...prev,
      {
        sceneNumber: nextNum,
        titleBn: `নতুন দৃশ্য ${nextNum}`,
        timecode: '00:00 - 00:06',
        durationSec: 6,
        cameraAngle: 'Medium tracking shot, 35mm lens',
        lightingMood: 'Soft golden key light with deep navy shadows',
        dialogueOrLyric: '',
        promptEn: '',
        explanationBn: '',
      },
    ]);
  };

  const updateScene = (index: number, patch: Partial<SceneItem>) => {
    setScenes((prev) => prev.map((sc, i) => (i === index ? { ...sc, ...patch } : sc)));
  };

  const removeScene = (index: number) => {
    setScenes((prev) =>
      prev.filter((_, i) => i !== index).map((sc, i) => ({ ...sc, sceneNumber: i + 1 }))
    );
  };

  const isArchived = initialProject?.status === 'archived';

  return (
    <div className="space-y-8 pb-12">
      {/* Studio Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1B2748] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#E5C158]">{studio.subtitleEn}</p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#F8FAFC]">{studio.titleBn}</h1>
          <p className="text-sm text-[#9FB0D0] max-w-2xl">{studio.descriptionBn}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || isArchived}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#111A33] border border-[#24345E] text-sm font-medium text-[#EDF1FA] hover:border-[#5DA9FF]/60 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {projectId ? 'পরিবর্তন সংরক্ষণ' : 'প্রজেক্ট সংরক্ষণ'}
          </button>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || isArchived}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#050914] font-semibold text-sm hover:bg-[#E5C158] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            প্রম্পট প্ল্যান তৈরি করুন
          </button>
        </div>
      </div>

      {isArchived && (
        <div className="bg-[#0B1224] border border-[#D4AF37]/40 rounded-lg px-4 py-3 text-sm text-[#E5C158] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          এই প্রজেক্টটি আর্কাইভ করা আছে। এটি শুধুমাত্র দেখার ও কপি করার জন্য সংরক্ষিত।
        </div>
      )}

      {errorMsg && (
        <div className="bg-[#231016] border border-[#DC2626]/50 rounded-lg px-4 py-3 text-sm text-[#FCA5A5] flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        {/* Left: Planning Form */}
        <div className="xl:col-span-5 space-y-5 bg-[#0B1224] border border-[#1B2748] rounded-xl p-5 sm:p-6">
          <div className="space-y-1.5">
            <label htmlFor="project-title" className="block text-sm font-medium text-[#EDF1FA]">
              প্রজেক্টের নাম
            </label>
            <input
              id="project-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              disabled={isArchived}
              placeholder="যেমন: রাতের বৃষ্টি মিউজিক ভিডিও প্ল্যান"
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
            />
          </div>

          {/* Tool Selector */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[#EDF1FA]">
              টার্গেট এআই ভিডিও টুল
            </span>
            <div className="grid grid-cols-2 gap-2">
              {AI_TOOLS.map((tool) => {
                const active = targetTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    disabled={isArchived}
                    onClick={() => setTargetTool(tool.id)}
                    className={`text-left px-3 py-2.5 rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#111A33] border-[#D4AF37] text-[#E5C158]'
                        : 'bg-[#070C1B] border-[#1B2748] text-[#A7B6D6] hover:border-[#3B82F6]/50'
                    }`}
                  >
                    <p className="text-sm font-semibold font-display">{tool.id}</p>
                    <p className="text-[11px] text-[#8FA2C7] mt-0.5 line-clamp-1">{tool.descBn}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Manual Duration & Aspect Ratio */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="duration-sec" className="block text-sm font-medium text-[#EDF1FA]">
                মোট ডিউরেশন (সেকেন্ড)
              </label>
              <input
                id="duration-sec"
                type="number"
                min={5}
                max={600}
                step={5}
                disabled={isArchived}
                value={durationSeconds}
                onChange={(e) =>
                  setDurationSeconds(Math.min(600, Math.max(5, Number(e.target.value) || 5)))
                }
                className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#F8FAFC] focus:outline-none focus:border-[#5DA9FF]"
              />
              <p className="text-xs text-[#8FA2C7] tabular-nums">
                সময়কাল: {formatDurationBn(durationSeconds)}
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="aspect-ratio" className="block text-sm font-medium text-[#EDF1FA]">
                অ্যাসপেক্ট রেশিও
              </label>
              <select
                id="aspect-ratio"
                disabled={isArchived}
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#5DA9FF]"
              >
                {ASPECT_RATIOS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.labelBn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Core Concept */}
          <div className="space-y-1.5">
            <label htmlFor="concept" className="block text-sm font-medium text-[#EDF1FA]">
              ভিডিওর মূল ধারণা ও গল্প
            </label>
            <textarea
              id="concept"
              rows={3}
              maxLength={4000}
              disabled={isArchived}
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder={studio.conceptPlaceholderBn}
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
            />
          </div>

          {/* Lyrics / Script & Singer Timing */}
          {studio.supportsLyrics && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="lyrics-script" className="block text-sm font-medium text-[#EDF1FA]">
                  {studio.lyricsLabelBn}
                </label>
                <textarea
                  id="lyrics-script"
                  rows={4}
                  maxLength={10000}
                  disabled={isArchived}
                  value={lyricsOrScript}
                  onChange={(e) => setLyricsOrScript(e.target.value)}
                  placeholder={studio.lyricsPlaceholderBn}
                  className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="singer-timing" className="block text-sm font-medium text-[#EDF1FA]">
                  গায়ক / ভয়েসওভার টাইমিং (ঐচ্ছিক)
                </label>
                <input
                  id="singer-timing"
                  type="text"
                  maxLength={3000}
                  disabled={isArchived}
                  value={singerTiming}
                  onChange={(e) => setSingerTiming(e.target.value)}
                  placeholder="যেমন: 00:00-00:08 ইন্ট্রো, 00:08-00:22 প্রথম অন্তরা, 00:22-00:35 কোরাসে লিপ-সিঙ্ক"
                  className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
                />
              </div>
            </div>
          )}

          {/* Consistent Character Description */}
          {studio.supportsCharacter && (
            <div className="space-y-1.5">
              <label htmlFor="character-desc" className="block text-sm font-medium text-[#EDF1FA]">
                ধারাবাহিক চরিত্রের বর্ণনা (Character Lock)
              </label>
              <textarea
                id="character-desc"
                rows={3}
                maxLength={4000}
                disabled={isArchived}
                value={characterDescription}
                onChange={(e) => setCharacterDescription(e.target.value)}
                placeholder="বয়স, মুখাবয়ব, পোশাক, চুলের ধরন, বিশেষ চিহ্ন—যেন সব দৃশ্যে একই চরিত্র থাকে..."
                className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
              />
            </div>
          )}

          {/* Visual Style Presets */}
          <div className="space-y-2">
            <label htmlFor="visual-style" className="block text-sm font-medium text-[#EDF1FA]">
              ভিজ্যুয়াল স্টাইল ও লাইটিং (ইংরেজি বা বাংলা)
            </label>
            <input
              id="visual-style"
              type="text"
              maxLength={1000}
              disabled={isArchived}
              value={visualStyle}
              onChange={(e) => setVisualStyle(e.target.value)}
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#5DA9FF]"
            />
            <div className="flex flex-wrap gap-1.5">
              {studio.stylePresets.map((preset, i) => (
                <button
                  key={preset}
                  type="button"
                  disabled={isArchived}
                  onClick={() => setVisualStyle(preset)}
                  className="text-[11px] px-2.5 py-1 rounded border border-[#1B2748] bg-[#070C1B] text-[#9FB0D0] hover:border-[#D4AF37]/60 hover:text-[#E5C158] transition-colors"
                >
                  প্রিসেট {i + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Reference Notes */}
          <div className="space-y-1.5">
            <label htmlFor="ref-notes" className="block text-sm font-medium text-[#EDF1FA]">
              অতিরিক্ত রেফারেন্স বা ক্যামেরা নির্দেশনা
            </label>
            <textarea
              id="ref-notes"
              rows={2}
              maxLength={3000}
              disabled={isArchived}
              value={referenceNotes}
              onChange={(e) => setReferenceNotes(e.target.value)}
              placeholder="স্লো ডলি ইন, ড্রোন শট, গোল্ডেন আওয়ার বা এভয়েড করতে চান এমন কিছু..."
              className="w-full rounded-lg bg-[#070C1B] border border-[#24345E] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
            />
          </div>

          {/* Media Uploader */}
          <div className="space-y-3 pt-2 border-t border-[#1B2748]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-[#EDF1FA]">রেফারেন্স মিডিয়া আপলোড</p>
                <p className="text-xs text-[#8FA2C7]">{studio.mediaHintBn}</p>
              </div>
              <button
                type="button"
                disabled={isArchived}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111A33] border border-[#24345E] text-xs font-medium text-[#5DA9FF] hover:border-[#5DA9FF]/60 whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                ফাইল যুক্ত করুন
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,audio/*,video/mp4,video/webm"
                onChange={handleFilesSelected}
                className="hidden"
              />
            </div>

            {attachments.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-2.5 p-2 rounded-lg bg-[#070C1B] border border-[#1B2748]"
                  >
                    {att.previewUrl ? (
                      <img
                        src={att.previewUrl}
                        alt={att.fileName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded object-cover shrink-0"
                      />
                    ) : att.kind === 'audio' ? (
                      <FileAudio className="w-8 h-8 text-[#E5C158] shrink-0" />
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
                      aria-label="ফাইল সরান"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {savedMediaNames.length > 0 && (
              <p className="text-xs text-[#8FA2C7]">
                সংরক্ষিত রেফারেন্স তালিকা: {savedMediaNames.join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Right: Generated Prompt Output */}
        <div className="xl:col-span-7 space-y-6">
          {/* Output Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B1224] border border-[#1B2748] rounded-xl px-5 py-3.5">
            <div className="text-xs text-[#8FA2C7] tabular-nums">
              {targetTool} · {aspectRatio} · {formatDurationBn(durationSeconds)} · {scenes.length}টি দৃশ্য
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveMasterToLibrary}
                disabled={!masterPromptEn.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#24345E] text-xs font-medium text-[#EDF1FA] hover:border-[#D4AF37]/60 disabled:opacity-40 whitespace-nowrap"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                লাইব্রেরিতে রাখুন
              </button>
              <button
                type="button"
                onClick={handleCopyAll}
                disabled={!masterPromptEn.trim() && scenes.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3B82F6] text-white text-xs font-semibold hover:bg-[#2563EB] disabled:opacity-40 whitespace-nowrap"
              >
                {copiedKey === 'all' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                সব কপি করুন
              </button>
            </div>
          </div>

          {/* Loading State */}
          {isGenerating && (
            <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-10 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#E5C158] animate-spin mx-auto" />
              <p className="text-base font-medium text-[#F8FAFC]">
                {targetTool}-এর জন্য সিন-বাই-সিন প্রম্পট পরিকল্পনা তৈরি হচ্ছে...
              </p>
              <p className="text-xs text-[#8FA2C7]">
                ক্যারেক্টার কনসিস্টেন্সি, ক্যামেরা লেন্স, লাইটিং এবং বাংলা ব্যাখ্যা প্রস্তুত করা হচ্ছে।
              </p>
            </div>
          )}

          {/* Master Prompt English */}
          <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#F8FAFC]">
                  ইংরেজি মাস্টার প্রম্পট (Master Prompt)
                </h2>
                <p className="text-xs text-[#8FA2C7]">
                  এটি কপি করে সরাসরি {targetTool}-এ পেস্ট করুন
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExplainMaster}
                  disabled={isExplaining || !masterPromptEn.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#24345E] text-xs text-[#5DA9FF] hover:border-[#5DA9FF]/60 disabled:opacity-40 whitespace-nowrap"
                >
                  {isExplaining ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <HelpCircle className="w-3.5 h-3.5" />
                  )}
                  বাংলায় ব্যাখ্যা
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(masterPromptEn, 'master', 'মাস্টার প্রম্পট')}
                  disabled={!masterPromptEn.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111A33] border border-[#24345E] text-xs text-[#E5C158] hover:border-[#D4AF37]/60 disabled:opacity-40 whitespace-nowrap"
                >
                  {copiedKey === 'master' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  কপি
                </button>
              </div>
            </div>

            <textarea
              rows={5}
              maxLength={8000}
              disabled={isArchived}
              value={masterPromptEn}
              onChange={(e) => setMasterPromptEn(e.target.value)}
              placeholder="এখানে তৈরি হওয়া সম্পূর্ণ ইংরেজি মাস্টার প্রম্পট দেখা যাবে। চাইলে নিজেও সম্পাদনা করতে পারবেন।"
              className="w-full rounded-lg bg-[#070C1B] border border-[#1B2748] px-4 py-3 text-sm font-mono leading-relaxed text-[#EDF1FA] placeholder-[#5F7299] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          {/* Bengali Explanation */}
          <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-5 sm:p-6 space-y-2.5">
            <h2 className="text-base font-semibold text-[#F8FAFC]">
              বাংলা ব্যাখ্যা ও ডিরেক্টর গাইড
            </h2>
            <textarea
              rows={4}
              maxLength={8000}
              disabled={isArchived}
              value={bengaliExplanation}
              onChange={(e) => setBengaliExplanation(e.target.value)}
              placeholder="প্রম্পটটি কীভাবে ব্যবহার করবেন, কোন আলো ও ক্যামেরা অ্যাঙ্গেল কাজ করবে—তা এখানে বাংলায় ব্যাখ্যা করা হবে।"
              className="w-full rounded-lg bg-[#070C1B] border border-[#1B2748] px-4 py-3 text-sm leading-relaxed text-[#D8E2F5] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
            />
          </div>

          {/* Scene-by-Scene Breakdown */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#F8FAFC]">সিন-বাই-সিন প্রম্পট তালিকা</h2>
                <p className="text-xs text-[#8FA2C7]">
                  প্রতিটি দৃশ্য আলাদাভাবে কপি, সম্পাদনা বা নতুন দৃশ্য যুক্ত করুন
                </p>
              </div>
              <button
                type="button"
                disabled={isArchived}
                onClick={handleAddScene}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#24345E] bg-[#0B1224] text-xs font-medium text-[#EDF1FA] hover:border-[#D4AF37]/60 disabled:opacity-40 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                দৃশ্য যোগ করুন
              </button>
            </div>

            {scenes.length === 0 ? (
              <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-8 text-center space-y-2">
                <p className="text-sm font-medium text-[#EDF1FA]">
                  এখনো কোনো দৃশ্য তৈরি করা হয়নি
                </p>
                <p className="text-xs text-[#8FA2C7]">
                  বাম দিকের ফর্মটি পূরণ করে &ldquo;প্রম্পট প্ল্যান তৈরি করুন&rdquo; বাটনে ক্লিক করুন অথবা ম্যানুয়ালি দৃশ্য যোগ করুন।
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {scenes.map((scene, index) => (
                  <div
                    key={`${scene.id ?? 'new'}-${index}`}
                    className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1B2748]/80 pb-3">
                      <div className="flex flex-wrap items-center gap-3 min-w-0 flex-1">
                        <span className="font-mono tabular-nums text-xs font-semibold text-[#E5C158]">
                          দৃশ্য {String(scene.sceneNumber).padStart(2, '0')}
                        </span>
                        <input
                          type="text"
                          disabled={isArchived}
                          value={scene.titleBn}
                          onChange={(e) => updateScene(index, { titleBn: e.target.value })}
                          className="bg-transparent text-sm font-semibold text-[#F8FAFC] focus:outline-none border-b border-transparent focus:border-[#5DA9FF] min-w-[140px] flex-1"
                        />
                        <input
                          type="text"
                          disabled={isArchived}
                          value={scene.timecode}
                          onChange={(e) => updateScene(index, { timecode: e.target.value })}
                          className="bg-[#070C1B] border border-[#1B2748] rounded px-2 py-0.5 text-xs font-mono tabular-nums text-[#9FB0D0] w-28"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              scene.promptEn,
                              `scene-${index}`,
                              `দৃশ্য ${scene.sceneNumber}`
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#111A33] border border-[#24345E] text-xs text-[#5DA9FF] hover:border-[#5DA9FF]/60 whitespace-nowrap"
                        >
                          {copiedKey === `scene-${index}` ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          কপি
                        </button>
                        {!isArchived && (
                          <button
                            type="button"
                            onClick={() => removeScene(index)}
                            className="p-1.5 rounded text-[#8FA2C7] hover:text-[#FCA5A5]"
                            aria-label="দৃশ্য মুছুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-[#8FA2C7] block mb-1">ক্যামেরা ও লেন্স</span>
                        <input
                          type="text"
                          disabled={isArchived}
                          value={scene.cameraAngle}
                          onChange={(e) => updateScene(index, { cameraAngle: e.target.value })}
                          className="w-full rounded bg-[#070C1B] border border-[#1B2748] px-2.5 py-1.5 text-[#D8E2F5]"
                        />
                      </div>
                      <div>
                        <span className="text-[#8FA2C7] block mb-1">লাইটিং ও আবহ</span>
                        <input
                          type="text"
                          disabled={isArchived}
                          value={scene.lightingMood}
                          onChange={(e) => updateScene(index, { lightingMood: e.target.value })}
                          className="w-full rounded bg-[#070C1B] border border-[#1B2748] px-2.5 py-1.5 text-[#D8E2F5]"
                        />
                      </div>
                    </div>

                    {scene.dialogueOrLyric && (
                      <p className="text-xs text-[#E5C158]/90 bg-[#070C1B] border border-[#1B2748] rounded px-3 py-2">
                        সংলাপ / লিরিক: {scene.dialogueOrLyric}
                      </p>
                    )}

                    <div className="space-y-1">
                      <span className="text-xs text-[#8FA2C7]">ইংরেজি ভিডিও প্রম্পট</span>
                      <textarea
                        rows={3}
                        disabled={isArchived}
                        value={scene.promptEn}
                        onChange={(e) => updateScene(index, { promptEn: e.target.value })}
                        className="w-full rounded-lg bg-[#070C1B] border border-[#1B2748] px-3 py-2 text-xs font-mono leading-relaxed text-[#EDF1FA] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-xs text-[#8FA2C7]">বাংলা ব্যাখ্যা</span>
                      <textarea
                        rows={2}
                        disabled={isArchived}
                        value={scene.explanationBn}
                        onChange={(e) => updateScene(index, { explanationBn: e.target.value })}
                        className="w-full rounded-lg bg-[#070C1B] border border-[#1B2748] px-3 py-2 text-xs leading-relaxed text-[#A7B6D6] focus:outline-none focus:border-[#5DA9FF]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
