import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Bookmark,
  CheckCircle2,
  Clapperboard,
  Film,
  FolderOpen,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Music2,
  ScanEye,
  Settings,
  UserCheck,
  X,
  AlertCircle,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeDashboard } from './components/HomeDashboard';
import { LogoMark } from './components/LogoMark';
import { ProjectsManagerView } from './components/ProjectsManagerView';
import { PromptLibraryView } from './components/PromptLibraryView';
import { ReferenceAnalyzerView } from './components/ReferenceAnalyzerView';
import { ResearchBrowserView } from './components/ResearchBrowserView';
import { SettingsView } from './components/SettingsView';
import { StudioWorkspace } from './components/StudioWorkspace';
import { NAV_ITEMS } from './data/studioConfig';
import { checkServerHealth } from './lib/apiClient';
import { auth, googleProvider } from './lib/firebase';
import {
  archiveProjectById,
  deleteProjectWithScenes,
  deletePromptTemplate,
  fetchProjectScenes,
  fetchPromptLibrary,
  fetchUserProjects,
  fetchUserSettings,
  saveProjectWithScenes,
  savePromptTemplate,
  saveUserSettings,
  type SaveProjectPayload,
} from './lib/firestoreStore';
import { compressLogoToDataUrl } from './lib/mediaUtils';
import type {
  AspectRatio,
  NavSection,
  PromptTemplateItem,
  SceneItem,
  StudioType,
  TargetTool,
  VideoProject,
} from './types/studio';

const LOCAL_LOGO_KEY = 'ayat_media_bd_logo_v1';
const LOCAL_NAME_KEY = 'ayat_media_bd_name_v1';

const NAV_ICONS: Record<NavSection, React.ComponentType<{ className?: string }>> = {
  home: LayoutDashboard,
  music_video: Music2,
  cartoon_3d: Film,
  short_drama: Clapperboard,
  reference_analyzer: ScanEye,
  personal_face: UserCheck,
  educational: GraduationCap,
  research: Globe,
  projects: FolderOpen,
  library: Bookmark,
  settings: Settings,
};

function StudioApp() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  // Studio branding & defaults
  const [studioName, setStudioName] = useState<string>(() => {
    try {
      return localStorage.getItem(LOCAL_NAME_KEY) || 'AYAT MEDIA BD';
    } catch {
      return 'AYAT MEDIA BD';
    }
  });
  const [logoDataUrl, setLogoDataUrl] = useState<string>(() => {
    try {
      return localStorage.getItem(LOCAL_LOGO_KEY) || '';
    } catch {
      return '';
    }
  });
  const [defaultTool, setDefaultTool] = useState<TargetTool>('Google Flow');
  const [defaultAspectRatio, setDefaultAspectRatio] = useState<AspectRatio>('16:9');
  const [defaultDurationSeconds, setDefaultDurationSeconds] = useState<number>(30);

  // Persistent Firestore data
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [libraryItems, setLibraryItems] = useState<PromptTemplateItem[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  // Active editing project state
  const [editingProject, setEditingProject] = useState<VideoProject | null>(null);
  const [editingScenes, setEditingScenes] = useState<SceneItem[]>([]);

  // Toast feedback
  const [toast, setToast] = useState<{ msg: string; tone: 'success' | 'error' } | null>(null);
  const notify = useCallback((msg: string, tone: 'success' | 'error' = 'success') => {
    setToast({ msg, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3400);
  }, []);

  // Check backend Gemini health
  useEffect(() => {
    void checkServerHealth().then((h) => setAiConfigured(h.aiConfigured));
  }, []);

  // Subscribe to Firebase Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load user data when authenticated
  const refreshUserData = useCallback(async (uid: string) => {
    setLoadingProjects(true);
    setLoadingLibrary(true);
    try {
      const [projList, libList, settings] = await Promise.all([
        fetchUserProjects(uid),
        fetchPromptLibrary(uid),
        fetchUserSettings(uid),
      ]);
      setProjects(projList);
      setLibraryItems(libList);
      if (settings) {
        setStudioName(settings.studioName || 'AYAT MEDIA BD');
        setDefaultTool(settings.defaultTool || 'Google Flow');
        setDefaultAspectRatio(settings.defaultAspectRatio || '16:9');
        setDefaultDurationSeconds(settings.defaultDurationSeconds || 30);
        if (settings.logoDataUrl) {
          setLogoDataUrl(settings.logoDataUrl);
          try {
            localStorage.setItem(LOCAL_LOGO_KEY, settings.logoDataUrl);
          } catch {
            // ignore storage quota errors
          }
        }
      }
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'ক্লাউড ডেটা লোড করতে সমস্যা হয়েছে।',
        'error'
      );
    } finally {
      setLoadingProjects(false);
      setLoadingLibrary(false);
    }
  }, [notify]);

  useEffect(() => {
    if (!authReady) return;
    if (user?.uid) {
      void refreshUserData(user.uid);
    } else {
      setProjects([]);
      setLibraryItems([]);
    }
  }, [authReady, user?.uid, refreshUserData]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify('সফলভাবে সাইন-ইন সম্পন্ন হয়েছে।', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'সাইন-ইন করা যায়নি।';
      if (!message.includes('popup-closed-by-user')) {
        notify('সাইন-ইন করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।', 'error');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setEditingProject(null);
      setEditingScenes([]);
      notify('সাইন-আউট সম্পন্ন হয়েছে।', 'success');
    } catch {
      notify('সাইন-আউট করা যায়নি।', 'error');
    }
  };

  const handleNavigate = (section: NavSection) => {
    if (section !== activeSection && section !== editingProject?.studioType) {
      setEditingProject(null);
      setEditingScenes([]);
    }
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUploadLogo = async (file: File) => {
    try {
      const dataUrl = await compressLogoToDataUrl(file);
      setLogoDataUrl(dataUrl);
      try {
        localStorage.setItem(LOCAL_LOGO_KEY, dataUrl);
      } catch {
        // ignore storage errors
      }
      if (user?.uid) {
        await saveUserSettings(user.uid, {
          studioName,
          defaultTool,
          defaultAspectRatio,
          defaultDurationSeconds,
          logoDataUrl: dataUrl,
        });
      }
      notify('অফিসিয়াল লোগো সফলভাবে আপডেট হয়েছে।', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'লোগো আপলোড করা যায়নি।', 'error');
    }
  };

  const handleRemoveLogo = async () => {
    setLogoDataUrl('');
    try {
      localStorage.removeItem(LOCAL_LOGO_KEY);
    } catch {
      // ignore
    }
    if (user?.uid) {
      await saveUserSettings(user.uid, {
        studioName,
        defaultTool,
        defaultAspectRatio,
        defaultDurationSeconds,
        logoDataUrl: '',
      });
    }
    notify('লোগো সরানো হয়েছে।', 'success');
  };

  const handleSaveDefaults = async (data: {
    studioName: string;
    defaultTool: TargetTool;
    defaultAspectRatio: AspectRatio;
    defaultDurationSeconds: number;
  }) => {
    setStudioName(data.studioName);
    setDefaultTool(data.defaultTool);
    setDefaultAspectRatio(data.defaultAspectRatio);
    setDefaultDurationSeconds(data.defaultDurationSeconds);
    try {
      localStorage.setItem(LOCAL_NAME_KEY, data.studioName);
    } catch {
      // ignore
    }
    if (user?.uid) {
      await saveUserSettings(user.uid, {
        ...data,
        logoDataUrl,
      });
      notify('সেটিংস ক্লাউডে সংরক্ষিত হয়েছে।', 'success');
    } else {
      notify('সেটিংস লোকালি সংরক্ষিত হয়েছে। ক্লাউডে সংরক্ষণে সাইন-ইন করুন।', 'success');
    }
  };

  const handleOpenProject = async (project: VideoProject) => {
    if (!user?.uid || !project.id) return;
    try {
      const scenes = await fetchProjectScenes(user.uid, project.id);
      setEditingProject(project);
      setEditingScenes(scenes);
      setActiveSection(project.studioType);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      notify('প্রজেক্টের দৃশ্যসমূহ লোড করা যায়নি।', 'error');
    }
  };

  const handleSaveProject = async (payload: SaveProjectPayload): Promise<string | null> => {
    if (!user?.uid) {
      await handleSignIn();
      return null;
    }
    const id = await saveProjectWithScenes(user.uid, payload);
    const updated = await fetchUserProjects(user.uid);
    setProjects(updated);
    return id;
  };

  const handleArchiveProject = async (projectId: string) => {
    if (!user?.uid) return;
    await archiveProjectById(projectId);
    const updated = await fetchUserProjects(user.uid);
    setProjects(updated);
    notify('প্রজেক্টটি আর্কাইভ করা হয়েছে।', 'success');
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!user?.uid) return;
    await deleteProjectWithScenes(user.uid, projectId);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (editingProject?.id === projectId) {
      setEditingProject(null);
      setEditingScenes([]);
    }
    notify('প্রজেক্টটি মুছে ফেলা হয়েছে।', 'success');
  };

  const handleSaveToLibrary = async (entry: {
    title: string;
    studioType: StudioType;
    targetTool: TargetTool;
    aspectRatio: AspectRatio;
    promptEn: string;
    explanationBn: string;
    tags: string[];
  }) => {
    if (!user?.uid) {
      await handleSignIn();
      return;
    }
    await savePromptTemplate(user.uid, entry);
    const updated = await fetchPromptLibrary(user.uid);
    setLibraryItems(updated);
    notify('প্রম্পট লাইব্রেরিতে সংরক্ষিত হয়েছে।', 'success');
  };

  const handleDeleteLibraryItem = async (id: string) => {
    if (!user?.uid) return;
    await deletePromptTemplate(id);
    setLibraryItems((prev) => prev.filter((i) => i.id !== id));
    notify('প্রম্পট লাইব্রেরি থেকে মুছে ফেলা হয়েছে।', 'success');
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeSection);
  const studioNav = NAV_ITEMS.filter((n) => n.group === 'studio');
  const workspaceNav = NAV_ITEMS.filter((n) => n.group === 'workspace');

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-[#1B2748] flex items-center gap-3">
        <LogoMark logoDataUrl={logoDataUrl} size="sm" />
        <button
          type="button"
          onClick={() => handleNavigate('home')}
          className="text-left min-w-0 flex-1"
        >
          <span className="font-display text-sm font-semibold tracking-wide text-[#F8FAFC] block truncate">
            {studioName || 'AYAT MEDIA BD'}
          </span>
          <span className="text-[11px] text-[#E5C158] block truncate">AI Video Prompt Studio</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1 text-[#8FA2C7] hover:text-white"
          aria-label="মেনু বন্ধ করুন"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-medium text-[#7C8FB5] mb-2">প্রোডাকশন স্টুডিও</p>
          {studioNav.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${
                  active
                    ? 'bg-[#111A33] text-[#E5C158] border border-[#D4AF37]/40 font-medium'
                    : 'text-[#A7B6D6] border border-transparent hover:bg-[#0B1224] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.labelBn}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1">
          <p className="px-3 text-[11px] font-medium text-[#7C8FB5] mb-2">ওয়ার্কস্পেস</p>
          {workspaceNav.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${
                  active
                    ? 'bg-[#111A33] text-[#5DA9FF] border border-[#3B82F6]/40 font-medium'
                    : 'text-[#A7B6D6] border border-transparent hover:bg-[#0B1224] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.labelBn}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="p-4 border-t border-[#1B2748] space-y-3">
        {user ? (
          <div className="space-y-2.5">
            <p className="text-xs text-[#9FB0D0] truncate px-1">{user.email}</p>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#24345E] text-xs font-medium text-[#EDF1FA] hover:border-[#FCA5A5]/60 hover:text-[#FCA5A5] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              সাইন-আউট
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#D4AF37] text-[#050914] text-xs font-semibold hover:bg-[#E5C158] transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            গুগল দিয়ে সাইন-ইন
          </button>
        )}
      </div>
    </div>
  );

  const isPromptStudioSection =
    activeSection === 'music_video' ||
    activeSection === 'cartoon_3d' ||
    activeSection === 'short_drama' ||
    activeSection === 'personal_face' ||
    activeSection === 'educational';

  return (
    <div className="min-h-screen flex bg-[#050914] text-[#EDF1FA]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#070C1B] border-r border-[#1B2748] z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#070C1B] border-r border-[#1B2748] z-10 h-full">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Single-Row Top Header */}
        <header className="sticky top-0 z-20 h-[60px] bg-[#050914]/90 backdrop-blur-md border-b border-[#1B2748] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-[#EDF1FA] hover:bg-[#0B1224]"
              aria-label="মেনু খুলুন"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm sm:text-base font-medium text-[#F8FAFC] truncate whitespace-nowrap">
              {activeNavMeta?.labelBn ?? 'ড্যাশবোর্ড'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeSection !== 'music_video' && (
              <button
                type="button"
                onClick={() => {
                  setEditingProject(null);
                  setEditingScenes([]);
                  setActiveSection('music_video');
                }}
                className="px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#050914] text-xs font-semibold hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0"
              >
                নতুন প্রজেক্ট
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
          {activeSection === 'home' && (
            <HomeDashboard
              studioName={studioName}
              logoDataUrl={logoDataUrl}
              onUploadLogo={handleUploadLogo}
              onNavigate={handleNavigate}
              recentProjects={projects}
              onOpenProject={handleOpenProject}
              isSignedIn={Boolean(user)}
              onSignIn={handleSignIn}
            />
          )}

          {isPromptStudioSection && (
            <StudioWorkspace
              studioType={activeSection}
              initialProject={
                editingProject && editingProject.studioType === activeSection
                  ? editingProject
                  : null
              }
              initialScenes={
                editingProject && editingProject.studioType === activeSection ? editingScenes : []
              }
              defaultTool={defaultTool}
              defaultAspectRatio={defaultAspectRatio}
              defaultDurationSeconds={defaultDurationSeconds}
              isSignedIn={Boolean(user)}
              onRequireSignIn={handleSignIn}
              onSaveProject={handleSaveProject}
              onSaveToLibrary={handleSaveToLibrary}
              onNotify={notify}
            />
          )}

          {activeSection === 'reference_analyzer' && (
            <ReferenceAnalyzerView
              defaultTool={defaultTool}
              defaultAspectRatio={defaultAspectRatio}
              isSignedIn={Boolean(user)}
              onRequireSignIn={handleSignIn}
              onSaveToLibrary={handleSaveToLibrary}
              onNotify={notify}
            />
          )}

          {activeSection === 'research' && <ResearchBrowserView />}

          {activeSection === 'projects' && (
            <ProjectsManagerView
              projects={projects}
              loading={loadingProjects}
              isSignedIn={Boolean(user)}
              onSignIn={handleSignIn}
              onOpenProject={handleOpenProject}
              onArchiveProject={handleArchiveProject}
              onDeleteProject={handleDeleteProject}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'library' && (
            <PromptLibraryView
              items={libraryItems}
              loading={loadingLibrary}
              isSignedIn={Boolean(user)}
              onSignIn={handleSignIn}
              onSaveItem={handleSaveToLibrary}
              onDeleteItem={handleDeleteLibraryItem}
              onNotify={notify}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              studioName={studioName}
              logoDataUrl={logoDataUrl}
              defaultTool={defaultTool}
              defaultAspectRatio={defaultAspectRatio}
              defaultDurationSeconds={defaultDurationSeconds}
              userEmail={user?.email ?? null}
              aiConfigured={aiConfigured}
              onUploadLogo={handleUploadLogo}
              onRemoveLogo={handleRemoveLogo}
              onSaveDefaults={handleSaveDefaults}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />
          )}
        </main>

        {/* Restrained Footer */}
        <footer className="border-t border-[#1B2748] px-4 sm:px-6 lg:px-8 py-5 text-xs text-[#7C8FB5] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>{studioName || 'AYAT MEDIA BD'} — AI Video Prompt Studio</span>
          <span>বাহ্যিক এআই ভিডিও টুলের জন্য পেশাদার প্রম্পট ও প্রোডাকশন পরিকল্পনা প্ল্যাটফর্ম</span>
        </footer>
      </div>

      {/* Transient Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-lg border shadow-lg flex items-center gap-2.5 text-sm ${
            toast.tone === 'error'
              ? 'bg-[#231016] border-[#DC2626]/60 text-[#FCA5A5]'
              : 'bg-[#0B1224] border-[#D4AF37]/60 text-[#F8FAFC]'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#E5C158] shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudioApp />
    </ErrorBoundary>
  );
}
