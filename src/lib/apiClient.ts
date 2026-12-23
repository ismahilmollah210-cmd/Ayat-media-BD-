import type {
  AspectRatio,
  MediaAttachmentDraft,
  ReferenceAnalysisResult,
  ResearchResult,
  SceneItem,
  StudioType,
  TargetTool,
} from '../types/studio';

export interface GeneratePlanRequest {
  title: string;
  studioType: StudioType;
  targetTool: TargetTool;
  durationSeconds: number;
  aspectRatio: AspectRatio;
  concept: string;
  lyricsOrScript: string;
  singerTiming: string;
  characterDescription: string;
  visualStyle: string;
  referenceNotes: string;
  attachments: MediaAttachmentDraft[];
}

export interface GeneratePlanResponse {
  characterLockEn: string;
  masterPromptEn: string;
  bengaliExplanation: string;
  scenes: SceneItem[];
  skippedAttachments?: string[];
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data.error === 'string' && data.error
        ? data.error
        : 'সার্ভারের সাথে যোগাযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
    );
  }
  return data as T;
}

export async function checkServerHealth(): Promise<{ aiConfigured: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { aiConfigured: false };
    const data = await res.json();
    return { aiConfigured: Boolean(data.aiConfigured) };
  } catch {
    return { aiConfigured: false };
  }
}

export async function generateVideoPlan(
  req: GeneratePlanRequest
): Promise<GeneratePlanResponse> {
  return postJson<GeneratePlanResponse>('/api/gemini/generate-plan', {
    ...req,
    attachments: req.attachments.map((a) => ({
      fileName: a.fileName,
      mimeType: a.mimeType,
      base64Data: a.base64Data,
    })),
  });
}

export async function analyzeReferenceMedia(params: {
  notes: string;
  targetTool: TargetTool;
  aspectRatio: AspectRatio;
  attachments: MediaAttachmentDraft[];
}): Promise<ReferenceAnalysisResult> {
  return postJson<ReferenceAnalysisResult>('/api/gemini/analyze-reference', {
    notes: params.notes,
    targetTool: params.targetTool,
    aspectRatio: params.aspectRatio,
    attachments: params.attachments.map((a) => ({
      fileName: a.fileName,
      mimeType: a.mimeType,
      base64Data: a.base64Data,
    })),
  });
}

export async function runLiveResearch(params: {
  query: string;
  category: 'tools' | 'tutorials' | 'animation' | 'references' | 'general';
}): Promise<ResearchResult> {
  return postJson<ResearchResult>('/api/gemini/research', params);
}

export async function explainPromptInBengali(params: {
  promptEn: string;
  targetTool: TargetTool;
}): Promise<{ explanationBn: string }> {
  return postJson<{ explanationBn: string }>('/api/gemini/explain-prompt', params);
}
