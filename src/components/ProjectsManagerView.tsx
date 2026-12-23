import React, { useMemo, useState } from 'react';
import { Archive, FolderOpen, Plus, Search, Trash2 } from 'lucide-react';
import { STUDIO_MAP, STUDIO_MODULES } from '../data/studioConfig';
import { formatDurationBn } from '../lib/mediaUtils';
import type { NavSection, StudioType, VideoProject } from '../types/studio';

interface ProjectsManagerViewProps {
  projects: VideoProject[];
  loading: boolean;
  isSignedIn: boolean;
  onSignIn: () => void;
  onOpenProject: (project: VideoProject) => void;
  onArchiveProject: (projectId: string) => Promise<void>;
  onDeleteProject: (projectId: string) => Promise<void>;
  onNavigate: (section: NavSection) => void;
}

export function ProjectsManagerView({
  projects,
  loading,
  isSignedIn,
  onSignIn,
  onOpenProject,
  onArchiveProject,
  onDeleteProject,
  onNavigate,
}: ProjectsManagerViewProps) {
  const [search, setSearch] = useState('');
  const [studioFilter, setStudioFilter] = useState<StudioType | 'all'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (studioFilter !== 'all' && p.studioType !== studioFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.targetTool.toLowerCase().includes(q) ||
        p.concept.toLowerCase().includes(q)
      );
    });
  }, [projects, search, studioFilter]);

  if (!isSignedIn) {
    return (
      <div className="space-y-6 pb-12">
        <div className="border-b border-[#1B2748] pb-5">
          <p className="text-xs font-mono text-[#E5C158]">My Projects</p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#F8FAFC] mt-1">
            আমার প্রজেক্টসমূহ
          </h1>
        </div>
        <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-10 text-center space-y-4">
          <FolderOpen className="w-10 h-10 text-[#E5C158] mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[#F8FAFC]">
              ক্লাউডে প্রজেক্ট সংরক্ষণ ও দেখতে সাইন-ইন করুন
            </h2>
            <p className="text-sm text-[#9FB0D0] max-w-md mx-auto">
              গুগল অ্যাকাউন্টে সাইন-ইন করলে আপনার সব ভিডিও প্ল্যান, সিন-বাই-সিন প্রম্পট ও সেটিংস
              যেকোনো ডিভাইস থেকে নিরাপদে ফিরে পাবেন।
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#050914] font-semibold text-sm hover:bg-[#E5C158] transition-colors"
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
          <p className="text-xs font-mono text-[#E5C158]">My Projects</p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#F8FAFC] mt-1">
            আমার প্রজেক্টসমূহ
          </h1>
          <p className="text-sm text-[#9FB0D0] mt-1 tabular-nums">
            মোট সংরক্ষিত প্রজেক্ট: {projects.length}টি
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('music_video')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#050914] font-semibold text-sm hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          নতুন প্রজেক্ট
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8FA2C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="প্রজেক্টের নাম বা টুল দিয়ে খুঁজুন..."
            className="w-full rounded-lg bg-[#0B1224] border border-[#1B2748] pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#5F7299] focus:outline-none focus:border-[#5DA9FF]"
          />
        </div>
        <select
          value={studioFilter}
          onChange={(e) => setStudioFilter(e.target.value as StudioType | 'all')}
          className="rounded-lg bg-[#0B1224] border border-[#1B2748] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#5DA9FF]"
        >
          <option value="all">সব স্টুডিও</option>
          {STUDIO_MODULES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.titleBn}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-[#0B1224] border border-[#1B2748] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-10 text-center space-y-2">
          <p className="text-base font-medium text-[#F8FAFC]">কোনো প্রজেক্ট পাওয়া যায়নি</p>
          <p className="text-xs text-[#8FA2C7]">
            নতুন একটি প্রজেক্ট তৈরি করে ক্লাউডে সংরক্ষণ করুন।
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#1B2748] bg-[#0B1224] border border-[#1B2748] rounded-xl overflow-hidden">
          {filtered.map((project) => {
            const meta = STUDIO_MAP[project.studioType];
            const statusText =
              project.status === 'archived'
                ? 'আর্কাইভ'
                : project.status === 'planned'
                  ? 'পরিকল্পিত'
                  : 'খসড়া';
            return (
              <div
                key={project.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#111A33]/60 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="text-base font-semibold text-[#F8FAFC] hover:text-[#E5C158] transition-colors text-left truncate block max-w-full"
                  >
                    {project.title}
                  </button>
                  <p className="text-xs text-[#8FA2C7] tabular-nums">
                    {meta?.navLabelBn ?? project.studioType} · {project.targetTool} ·{' '}
                    {project.aspectRatio} · {formatDurationBn(project.durationSeconds)} ·{' '}
                    {project.sceneCount}টি দৃশ্য · {statusText}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#111A33] border border-[#24345E] text-xs font-medium text-[#5DA9FF] hover:border-[#5DA9FF]/60 whitespace-nowrap"
                  >
                    {project.status === 'archived' ? 'দেখুন' : 'সম্পাদনা করুন'}
                  </button>
                  {project.status !== 'archived' && project.id && (
                    <button
                      type="button"
                      onClick={() => void onArchiveProject(project.id!)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#24345E] text-xs text-[#E5C158] hover:border-[#D4AF37]/60 whitespace-nowrap"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      আর্কাইভ
                    </button>
                  )}
                  {project.id && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(project.id!)}
                      className="p-1.5 rounded-lg border border-[#1B2748] text-[#8FA2C7] hover:text-[#FCA5A5] hover:border-[#DC2626]/50"
                      aria-label="প্রজেক্ট মুছুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Inline Delete Confirmation Dialog */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1224] border border-[#24345E] rounded-xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-semibold text-[#F8FAFC]">প্রজেক্ট মুছে ফেলবেন?</h3>
            <p className="text-sm text-[#9FB0D0]">
              এই প্রজেক্ট এবং এর সব দৃশ্যের প্রম্পট স্থায়ীভাবে মুছে যাবে।
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-[#24345E] text-sm text-[#EDF1FA]"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = confirmDeleteId;
                  setConfirmDeleteId(null);
                  await onDeleteProject(id);
                }}
                className="px-4 py-2 rounded-lg bg-[#DC2626] text-white text-sm font-medium hover:bg-[#B91C1C]"
              >
                হ্যাঁ, মুছুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
