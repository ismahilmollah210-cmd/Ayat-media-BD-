export type StudioType =
  | 'music_video'
  | 'cartoon_3d'
  | 'short_drama'
  | 'reference_analyzer'
  | 'personal_face'
  | 'educational';

export type NavSection =
  | 'home'
  | StudioType
  | 'research'
  | 'projects'
  | 'library'
  | 'settings';

export type TargetTool = 'PAVO AI' | 'Google Flow' | 'GenV' | 'TAAFT AI';

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5' | '21:9';

export type ProjectStatus = 'draft' | 'planned' | 'archived';

export interface SceneItem {
  id?: string;
  sceneNumber: number;
  titleBn: string;
  timecode: string;
  durationSec: number;
  cameraAngle: string;
  lightingMood: string;
  dialogueOrLyric: string;
  promptEn: string;
  explanationBn: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VideoProject {
  id?: string;
  ownerId: string;
  title: string;
  studioType: StudioType;
  targetTool: TargetTool;
  durationSeconds: number;
  aspectRatio: AspectRatio;
  status: ProjectStatus;
  concept: string;
  lyricsOrScript: string;
  singerTiming: string;
  characterDescription: string;
  visualStyle: string;
  referenceNotes: string;
  mediaNames: string[];
  masterPromptEn: string;
  bengaliExplanation: string;
  sceneCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PromptTemplateItem {
  id?: string;
  ownerId: string;
  title: string;
  studioType: StudioType;
  targetTool: TargetTool;
  aspectRatio: AspectRatio;
  promptEn: string;
  explanationBn: string;
  tags: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserSettingsData {
  ownerId: string;
  studioName: string;
  defaultTool: TargetTool;
  defaultAspectRatio: AspectRatio;
  defaultDurationSeconds: number;
  logoDataUrl: string;
  updatedAt?: unknown;
}

export interface MediaAttachmentDraft {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  base64Data: string;
  previewUrl?: string;
  kind: 'image' | 'audio' | 'video';
}

export interface ResearchResult {
  answerBn: string;
  sources: Array<{ url: string; title: string }>;
  searchedAt: string;
  grounded: boolean;
}

export interface ReferenceAnalysisResult {
  summaryBn: string;
  lightingBn: string;
  cameraMovementBn: string;
  colorPalette: string[];
  pacingBn: string;
  reusablePromptEn: string;
  tipsBn: string;
  skippedAttachments?: string[];
}
