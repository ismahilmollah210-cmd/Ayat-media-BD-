import React, { useRef } from 'react';
import {
  ArrowRight,
  Bookmark,
  Clapperboard,
  Film,
  FolderOpen,
  Globe,
  GraduationCap,
  Music2,
  ScanEye,
  Settings,
  Upload,
  UserCheck,
  Video,
} from 'lucide-react';
import { HERO_IMAGE, STUDIO_MODULES } from '../data/studioConfig';
import { formatDurationBn } from '../lib/mediaUtils';
import type { NavSection, StudioType, VideoProject } from '../types/studio';
import { LogoMark } from './LogoMark';

interface HomeDashboardProps {
  studioName: string;
  logoDataUrl: string;
  onUploadLogo: (file: File) => void;
  onNavigate: (section: NavSection) => void;
  recentProjects: VideoProject[];
  onOpenProject: (project: VideoProject) => void;
  isSignedIn: boolean;
  onSignIn: () => void;
}

const STUDIO_ICONS: Record<StudioType, React.ComponentType<{ className?: string }>> = {
  music_video: Music2,
  cartoon_3d: Film,
  short_drama: Clapperboard,
  reference_analyzer: ScanEye,
  personal_face: UserCheck,
  educational: GraduationCap,
};

export function HomeDashboard({
  studioName,
  logoDataUrl,
  onUploadLogo,
  onNavigate,
  recentProjects,
  onOpenProject,
  isSignedIn,
  onSignIn,
}: HomeDashboardProps) {
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadLogo(file);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6 bg-[#0B1224] border border-[#1B2748] rounded-xl p-6 sm:p-8">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-4">
              <LogoMark logoDataUrl={logoDataUrl} size="lg" />
              <div className="min-w-0">
                <p className="font-display text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#E5C158] uppercase">
                  {studioName || 'AYAT MEDIA BD'} PRESENT
                </p>
                <p className="text-xs text-[#8FA2C7] mt-1">
                  প্রফেশনাল এআই ভিডিও প্রোডাকশন প্ল্যানিং ও প্রম্পট স্টুডিও
                </p>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#F8FAFC] leading-[1.2]">
              সিনেম্যাটিক ভিডিওর জন্য বাংলায় পরিকল্পনা, ইংরেজিতে মাস্টার প্রম্পট
            </h1>

            <p className="text-sm sm:text-base text-[#A7B6D6] leading-relaxed max-w-2xl">
              মিউজিক ভিডিও, থ্রিডি কার্টুন, শর্ট ড্রামা, পার্সোনাল ফেস কিংবা এডুকেশনাল ভিডিও—যেকোনো প্রজেক্টের
              সিন-বাই-সিন ইংরেজি প্রম্পট, চরিত্রের ধারাবাহিক বর্ণনা ও বাংলা ডিরেক্টর গাইড তৈরি করুন। এই স্টুডিও
              সরাসরি ভিডিও তৈরি করে না; এটি PAVO AI, Google Flow, GenV ও TAAFT AI-এর জন্য প্রফেশনাল প্রোডাকশন
              প্ল্যান ও প্রম্পট প্রস্তুত করে।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('music_video')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#050914] font-semibold text-sm hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0"
            >
              <Video className="w-4 h-4" />
              নতুন প্রজেক্ট শুরু করুন
            </button>

            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#111A33] border border-[#24345E] text-[#EDF1FA] font-medium text-sm hover:border-[#5DA9FF]/60 hover:text-[#5DA9FF] transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-4 h-4" />
              {logoDataUrl ? 'অফিসিয়াল লোগো পরিবর্তন' : 'অফিসিয়াল লোগো আপলোড'}
            </button>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />

            {!isSignedIn && (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#3B82F6]/40 text-[#5DA9FF] font-medium text-sm hover:bg-[#3B82F6]/10 transition-colors whitespace-nowrap shrink-0"
              >
                ক্লাউডে সংরক্ষণে সাইন-ইন
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-[#1B2748] bg-[#0B1224] min-h-[260px]">
          <img
            src={HERO_IMAGE}
            alt="AYAT MEDIA BD সিনেম্যাটিক ডিরেক্টিং স্টুডিও"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:absolute lg:inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050914]/92 via-[#050914]/35 to-transparent flex flex-col justify-end p-6">
            <p className="font-display text-xs tracking-[0.16em] text-[#E5C158] uppercase">
              External Tool Ready
            </p>
            <p className="text-sm text-[#EDF1FA] mt-1 font-medium">
              PAVO AI · Google Flow · GenV · TAAFT AI
            </p>
            <p className="text-xs text-[#A7B6D6] mt-1">
              ম্যানুয়াল ডিউরেশন, অ্যাসপেক্ট রেশিও ও ক্যারেক্টার লকসহ পূর্ণ প্রম্পট আউটপুট।
            </p>
          </div>
        </div>
      </section>

      {/* Studio Modules Grid (1-6) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1B2748]/80 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F8FAFC]">প্রোডাকশন স্টুডিওসমূহ</h2>
            <p className="text-xs sm:text-sm text-[#8FA2C7] mt-1">
              আপনার ভিডিওর ধরন অনুযায়ী সঠিক স্টুডিও বেছে নিন
            </p>
          </div>
          <p className="text-xs font-mono tabular-nums text-[#8FA2C7]">৬টি বিশেষায়িত মডিউল</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {STUDIO_MODULES.map((studio, index) => {
            const Icon = STUDIO_ICONS[studio.id];
            return (
              <button
                key={studio.id}
                type="button"
                onClick={() => onNavigate(studio.id)}
                className="group text-left bg-[#0B1224] border border-[#1B2748] rounded-xl overflow-hidden hover:border-[#D4AF37]/60 transition-colors flex flex-col"
              >
                {studio.image ? (
                  <div className="relative h-40 w-full overflow-hidden bg-[#070C1B]">
                    <img
                      src={studio.image}
                      alt={studio.titleBn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1224] via-[#0B1224]/25 to-transparent" />
                  </div>
                ) : (
                  <div className="relative h-40 w-full bg-[#070C1B] flex items-center justify-center overflow-hidden border-b border-[#1B2748]/70">
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          studio.id === 'reference_analyzer'
                            ? 'radial-gradient(circle at 30% 40%, #3B82F6 0%, transparent 55%)'
                            : 'radial-gradient(circle at 70% 40%, #D4AF37 0%, transparent 55%)',
                      }}
                    />
                    <Icon className="w-12 h-12 text-[#E5C158]/85 group-hover:scale-105 transition-transform" />
                  </div>
                )}

                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-[#8FA2C7] font-mono tabular-nums">
                      {String(index + 1).padStart(2, '0')} · {studio.subtitleEn}
                    </p>
                    <h3 className="text-lg font-semibold text-[#F8FAFC] group-hover:text-[#E5C158] transition-colors">
                      {studio.titleBn}
                    </h3>
                    <p className="text-sm text-[#9FB0D0] leading-relaxed">{studio.descriptionBn}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#1B2748]/70 text-xs">
                    <span className="text-[#8FA2C7] tabular-nums">
                      {studio.defaultAspectRatio} · {formatDurationBn(studio.defaultDuration)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#5DA9FF] font-medium">
                      খুলুন
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Workspace Quick Access (7-10) */}
      <section className="space-y-5">
        <div className="border-b border-[#1B2748]/80 pb-3">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#F8FAFC]">ওয়ার্কস্পেস ও টুলস</h2>
          <p className="text-xs sm:text-sm text-[#8FA2C7] mt-1">
            রিসার্চ, সংরক্ষিত প্রজেক্ট, প্রম্পট লাইব্রেরি ও স্টুডিও সেটিংস
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              id: 'research' as NavSection,
              num: '07',
              title: 'ইন্টারনেট ও এআই রিসার্চ',
              desc: 'লাইভ ওয়েব সার্চে এআই ভিডিও টুল ও টিউটোরিয়াল খুঁজুন',
              icon: Globe,
            },
            {
              id: 'projects' as NavSection,
              num: '08',
              title: 'আমার প্রজেক্টসমূহ',
              desc: 'সংরক্ষিত প্রজেক্ট দেখুন, সম্পাদনা ও পরিচালনা করুন',
              icon: FolderOpen,
            },
            {
              id: 'library' as NavSection,
              num: '09',
              title: 'প্রম্পট লাইব্রেরি',
              desc: 'বারবার ব্যবহারের জন্য সেরা ইংরেজি প্রম্পট সংরক্ষণ করুন',
              icon: Bookmark,
            },
            {
              id: 'settings' as NavSection,
              num: '10',
              title: 'সেটিংস ও ব্র্যান্ডিং',
              desc: 'অফিসিয়াল লোগো, ডিফল্ট টুল ও অ্যাসপেক্ট রেশিও নির্ধারণ করুন',
              icon: Settings,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="text-left bg-[#0B1224] border border-[#1B2748] rounded-xl p-5 hover:border-[#5DA9FF]/60 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between text-[#5DA9FF]">
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-mono tabular-nums text-[#8FA2C7]">{item.num}</span>
                </div>
                <h3 className="text-base font-semibold text-[#F8FAFC]">{item.title}</h3>
                <p className="text-xs text-[#9FB0D0] leading-relaxed">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Projects Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#1B2748]/80 pb-3">
          <h2 className="text-xl font-semibold text-[#F8FAFC]">সাম্প্রতিক প্রজেক্ট</h2>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-xs font-medium text-[#5DA9FF] hover:underline whitespace-nowrap"
          >
            সব প্রজেক্ট দেখুন
          </button>
        </div>

        {recentProjects.length === 0 ? (
          <div className="bg-[#0B1224] border border-[#1B2748] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-[#F8FAFC]">
                {isSignedIn
                  ? 'এখনো কোনো প্রজেক্ট সংরক্ষিত নেই।'
                  : 'প্রজেক্ট ক্লাউডে সংরক্ষণ করতে গুগল অ্যাকাউন্টে সাইন-ইন করুন।'}
              </p>
              <p className="text-xs text-[#8FA2C7]">
                উপরের যেকোনো স্টুডিও থেকে আপনার প্রথম ভিডিও প্রম্পট প্ল্যান তৈরি করুন।
              </p>
            </div>
            <button
              type="button"
              onClick={() => (isSignedIn ? onNavigate('music_video') : onSignIn())}
              className="px-4 py-2 rounded-lg bg-[#111A33] border border-[#24345E] text-sm font-medium text-[#E5C158] hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0"
            >
              {isSignedIn ? 'প্রথম প্রজেক্ট তৈরি করুন' : 'সাইন-ইন করুন'}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#1B2748] bg-[#0B1224] border border-[#1B2748] rounded-xl overflow-hidden">
            {recentProjects.slice(0, 5).map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project)}
                className="w-full text-left px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#111A33]/70 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F8FAFC] truncate">{project.title}</p>
                  <p className="text-xs text-[#8FA2C7] mt-0.5 tabular-nums">
                    {project.targetTool} · {project.aspectRatio} ·{' '}
                    {formatDurationBn(project.durationSeconds)} · {project.sceneCount}টি দৃশ্য
                  </p>
                </div>
                <span className="text-xs text-[#5DA9FF] whitespace-nowrap shrink-0">সম্পাদনা করুন →</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
