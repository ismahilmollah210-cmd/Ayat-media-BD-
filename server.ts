import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/webm',
  'audio/mp4',
  'video/mp4',
  'video/webm',
]);

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10MB raw limit per attachment (approx 13.3MB base64)
const MAX_ATTACHMENTS = 4;

interface UploadedMediaPayload {
  fileName?: string;
  mimeType?: string;
  base64Data?: string;
}

type ContentBlock =
  | { type: 'text'; text: string }
  | { type: 'image'; mime_type: string; data: string }
  | { type: 'audio'; mime_type: string; data: string }
  | { type: 'video'; mime_type: string; data: string };

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiError(error: unknown): { status: number; messageBn: string; detail: string } {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      messageBn:
        'এআই সেবার অনুমতি প্রত্যাখ্যাত হয়েছে বা API Key সঠিক নয়। Settings > Secrets প্যানেলে GEMINI_API_KEY পরীক্ষা করুন।',
      detail: raw,
    };
  }

  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      messageBn:
        'এই মুহূর্তে এআই অনুরোধের কোটা সীমা পূর্ণ হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন অথবা Settings > Secrets প্যানেলে বিলিং-সক্রিয় কী ব্যবহার করুন।',
      detail: raw,
    };
  }

  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 502,
      messageBn:
        'নির্বাচিত এআই মডেলটি বর্তমানে পাওয়া যায়নি। সার্ভার কনফিগারেশন পরীক্ষা করুন।',
      detail: raw,
    };
  }

  return {
    status: 502,
    messageBn: 'এআই সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    detail: raw,
  };
}

function sanitizeMediaBlocks(attachments: unknown): { blocks: ContentBlock[]; rejected: string[] } {
  const blocks: ContentBlock[] = [];
  const rejected: string[] = [];

  if (!Array.isArray(attachments)) {
    return { blocks, rejected };
  }

  for (const item of attachments.slice(0, MAX_ATTACHMENTS)) {
    const media = item as UploadedMediaPayload;
    const rawMime = typeof media.mimeType === 'string' ? media.mimeType.trim().toLowerCase() : '';
    const fileName = typeof media.fileName === 'string' ? media.fileName.slice(0, 120) : 'attachment';
    const rawBase64 = typeof media.base64Data === 'string' ? media.base64Data.trim() : '';

    if (!rawMime || !ALLOWED_MIME_TYPES.has(rawMime) || !rawBase64) {
      rejected.push(`${fileName}: অসমর্থিত ফাইল ফরম্যাট`);
      continue;
    }

    const cleaned = rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64;
    const approxBytes = Math.ceil((cleaned.length * 3) / 4);
    if (approxBytes > MAX_ATTACHMENT_BYTES) {
      rejected.push(`${fileName}: ফাইলটি ১০ মেগাবাইটের বেশি বড়`);
      continue;
    }

    const normalizedMime = rawMime === 'audio/mp3' ? 'audio/mpeg' : rawMime;
    if (normalizedMime.startsWith('image/')) {
      blocks.push({ type: 'image', mime_type: normalizedMime, data: cleaned });
    } else if (normalizedMime.startsWith('audio/')) {
      blocks.push({ type: 'audio', mime_type: normalizedMime, data: cleaned });
    } else if (normalizedMime.startsWith('video/')) {
      blocks.push({ type: 'video', mime_type: normalizedMime, data: cleaned });
    }
  }

  return { blocks, rejected };
}

function stripJsonFence(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

const STUDIO_LABELS_EN: Record<string, string> = {
  music_video: 'Music Video Production',
  cartoon_3d: '3D Cartoon Animation',
  short_drama: 'Short Story & Cinematic Drama',
  reference_analyzer: 'Reference Video Breakdown & Style Transfer',
  personal_face: 'Personal Face / Spokesperson Video',
  educational: 'Educational & Explainer Video',
};

const TOOL_OPTIMIZATION_NOTES: Record<string, string> = {
  'PAVO AI':
    'Optimize prompts for PAVO AI with crisp subject consistency tokens, camera movement phrasing, explicit lighting direction, shot duration cues, and concise negative constraints at the end.',
  'Google Flow':
    'Optimize prompts for Google Flow (cinematic scene continuity) using natural director prose, lens focal length, dolly/tracking camera moves, start-to-end visual beats, and seamless scene transition language.',
  GenV:
    'Optimize prompts for GenV with high-clarity visual hierarchy: primary subject, micro-expressions, environment physics, volumetric lighting, color palette hex/tone mood, and aspect-ratio framing.',
  'TAAFT AI':
    'Optimize prompts for TAAFT AI catalog video generators with modular, tool-agnostic cinematic phrasing, clear subject anchors, motion intensity, and clean frame composition cues.',
};

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '25mb' }));

  // Health & configuration check (never returns secret key)
  app.get('/api/health', (_req: Request, res: Response) => {
    const aiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
    res.json({
      status: 'ok',
      aiConfigured,
      service: 'AYAT MEDIA BD AI Video Prompt Studio',
    });
  });

  // Generate complete scene-by-scene AI video plan + master English prompt + Bengali explanation
  app.post('/api/gemini/generate-plan', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'সার্ভারে GEMINI_API_KEY সেট করা নেই। প্রম্পট জেনারেট করতে Settings > Secrets প্যানেলে API Key যুক্ত করুন।',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const title = String(body.title ?? '').trim().slice(0, 120);
      const studioType = String(body.studioType ?? 'music_video').trim();
      const targetTool = String(body.targetTool ?? 'Google Flow').trim();
      const durationSeconds = Math.min(600, Math.max(5, Number(body.durationSeconds) || 30));
      const aspectRatio = String(body.aspectRatio ?? '16:9').trim();
      const concept = String(body.concept ?? '').trim().slice(0, 4000);
      const lyricsOrScript = String(body.lyricsOrScript ?? '').trim().slice(0, 10000);
      const singerTiming = String(body.singerTiming ?? '').trim().slice(0, 3000);
      const characterDescription = String(body.characterDescription ?? '').trim().slice(0, 4000);
      const visualStyle = String(body.visualStyle ?? '').trim().slice(0, 1000);
      const referenceNotes = String(body.referenceNotes ?? '').trim().slice(0, 3000);

      if (!title && !concept && !lyricsOrScript) {
        res.status(400).json({
          error: 'অনুগ্রহ করে অন্তত প্রজেক্টের নাম, মূল ধারণা অথবা স্ক্রিপ্ট/গানের কথা লিখুন।',
        });
        return;
      }

      const { blocks: mediaBlocks, rejected } = sanitizeMediaBlocks(body.attachments);
      const targetSceneCount = Math.min(12, Math.max(3, Math.round(durationSeconds / 8)));

      const systemInstruction = `You are a world-class film director and AI video prompt architect working for "AYAT MEDIA BD — AI VIDEO PROMPT STUDIO".
IMPORTANT TRUTH RULE: You NEVER claim to render or generate actual video files. You strictly produce professional production plans, consistent character locks, scene-by-scene English video prompts, and clear Bengali director explanations for external video-generation tools (PAVO AI, Google Flow, GenV, TAAFT AI).

Tool-specific prompt craft:
${TOOL_OPTIMIZATION_NOTES[targetTool] || TOOL_OPTIMIZATION_NOTES['Google Flow']}

Language rules:
- All video prompts ("masterPromptEn", "characterLockEn", each scene's "promptEn", "cameraAngle", "lightingMood") MUST be in crisp, vivid, production-grade English.
- All explanations and scene titles ("bengaliExplanation", each scene's "titleBn", each scene's "explanationBn") MUST be in natural, clear, professional Bengali (বাংলা).
- Respect the exact requested duration (${durationSeconds} seconds) and aspect ratio (${aspectRatio}). Scene durations should add up closely to ${durationSeconds} seconds.
- Plan around ${targetSceneCount} cohesive scenes (between 3 and 12 scenes).
- Maintain rock-solid visual continuity of characters, wardrobe, props, and color grading across every scene prompt.
- If reference images/audio/video are attached, study their visual composition, lighting, wardrobe, mood, rhythm, or face traits carefully and incorporate them into your prompt plan (while remaining ethical and respectful).`;

      const briefText = `Create a complete AI video prompt production plan with these specifications:
- Studio Mode: ${STUDIO_LABELS_EN[studioType] || studioType}
- Project Title: ${title || 'Untitled Production'}
- Target External AI Video Tool: ${targetTool}
- Total Duration: ${durationSeconds} seconds
- Aspect Ratio: ${aspectRatio}
- Visual Style / Mood: ${visualStyle || 'Cinematic dark luxury realism, natural lens physics, controlled color grading'}
- Core Concept / Story: ${concept || 'Not specified — derive creatively from script/lyrics and visual style.'}
- Song Lyrics / Script / Dialogue: ${lyricsOrScript || 'Not provided'}
- Singer / Voiceover Timing Notes: ${singerTiming || 'Not provided'}
- Consistent Character Description: ${characterDescription || 'Define a compelling, consistent lead character description.'}
- Reference Notes: ${referenceNotes || 'None'}
${rejected.length ? `\nNote: Some attachments were skipped: ${rejected.join('; ')}` : ''}

Return strictly valid JSON matching the requested schema.`;

      const input: ContentBlock[] = [...mediaBlocks, { type: 'text', text: briefText }];

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              characterLockEn: {
                type: 'string',
                description: 'Consistent reusable English character lock block for visual continuity.',
              },
              masterPromptEn: {
                type: 'string',
                description: 'Complete cohesive English master prompt optimized for the selected AI video tool.',
              },
              bengaliExplanation: {
                type: 'string',
                description: 'Clear Bengali director guide explaining how to use the master prompt and achieve the best result in the external tool.',
              },
              scenes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    sceneNumber: { type: 'integer' },
                    titleBn: { type: 'string' },
                    timecode: { type: 'string' },
                    durationSec: { type: 'integer' },
                    cameraAngle: { type: 'string' },
                    lightingMood: { type: 'string' },
                    dialogueOrLyric: { type: 'string' },
                    promptEn: { type: 'string' },
                    explanationBn: { type: 'string' },
                  },
                  required: [
                    'sceneNumber',
                    'titleBn',
                    'timecode',
                    'durationSec',
                    'cameraAngle',
                    'lightingMood',
                    'dialogueOrLyric',
                    'promptEn',
                    'explanationBn',
                  ],
                },
              },
            },
            required: ['characterLockEn', 'masterPromptEn', 'bengaliExplanation', 'scenes'],
          },
        },
      });

      const rawText = interaction.output_text;
      if (!rawText) {
        res.status(502).json({
          error: 'এআই থেকে কোনো ফলাফল পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
        });
        return;
      }

      const parsed = JSON.parse(stripJsonFence(rawText));
      res.json({
        characterLockEn: String(parsed.characterLockEn ?? ''),
        masterPromptEn: String(parsed.masterPromptEn ?? ''),
        bengaliExplanation: String(parsed.bengaliExplanation ?? ''),
        scenes: Array.isArray(parsed.scenes)
          ? parsed.scenes.slice(0, 20).map((s: Record<string, unknown>, idx: number) => ({
              sceneNumber: Number(s.sceneNumber) || idx + 1,
              titleBn: String(s.titleBn ?? `দৃশ্য ${idx + 1}`).slice(0, 160),
              timecode: String(s.timecode ?? '00:00 - 00:06').slice(0, 40),
              durationSec: Math.min(120, Math.max(1, Math.round(Number(s.durationSec) || 6))),
              cameraAngle: String(s.cameraAngle ?? 'Medium cinematic tracking shot').slice(0, 240),
              lightingMood: String(s.lightingMood ?? 'Moody key light with subtle rim').slice(0, 240),
              dialogueOrLyric: String(s.dialogueOrLyric ?? '').slice(0, 1200),
              promptEn: String(s.promptEn ?? '').slice(0, 3500),
              explanationBn: String(s.explanationBn ?? '').slice(0, 3500),
            }))
          : [],
        skippedAttachments: rejected,
      });
    } catch (error) {
      const mapped = mapGeminiError(error);
      console.error('[/api/gemini/generate-plan]', mapped.detail);
      res.status(mapped.status).json({ error: mapped.messageBn });
    }
  });

  // Analyze uploaded reference media (screenshots / images / short video clips)
  app.post('/api/gemini/analyze-reference', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'সার্ভারে GEMINI_API_KEY সেট করা নেই। রেফারেন্স বিশ্লেষণ করতে Settings > Secrets প্যানেলে API Key যুক্ত করুন।',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const notes = String(body.notes ?? '').trim().slice(0, 3000);
      const targetTool = String(body.targetTool ?? 'Google Flow').trim();
      const aspectRatio = String(body.aspectRatio ?? '16:9').trim();
      const { blocks: mediaBlocks, rejected } = sanitizeMediaBlocks(body.attachments);

      if (mediaBlocks.length === 0 && !notes) {
        res.status(400).json({
          error: 'বিশ্লেষণের জন্য অন্তত একটি রেফারেন্স ছবি/স্ক্রিনশট/ভিডিও আপলোড করুন অথবা নোট লিখুন।',
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: `You are a senior cinematographer and AI prompt analyst for AYAT MEDIA BD. Analyze the provided reference media or notes carefully. Never claim to generate videos directly—output a detailed cinematography breakdown in Bengali plus a clean, reusable English prompt template optimized for ${targetTool} (${aspectRatio}).`,
        input: [
          ...mediaBlocks,
          {
            type: 'text',
            text: `Analyze this reference video/image material.
User notes: ${notes || 'Extract visual DNA, lighting, lens, camera movement, color grading, and pacing.'}
Target tool: ${targetTool} | Aspect ratio: ${aspectRatio}
Return JSON strictly matching the schema.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summaryBn: { type: 'string' },
              lightingBn: { type: 'string' },
              cameraMovementBn: { type: 'string' },
              colorPalette: {
                type: 'array',
                items: { type: 'string' },
              },
              pacingBn: { type: 'string' },
              reusablePromptEn: { type: 'string' },
              tipsBn: { type: 'string' },
            },
            required: [
              'summaryBn',
              'lightingBn',
              'cameraMovementBn',
              'colorPalette',
              'pacingBn',
              'reusablePromptEn',
              'tipsBn',
            ],
          },
        },
      });

      const rawText = interaction.output_text;
      if (!rawText) {
        res.status(502).json({ error: 'বিশ্লেষণের ফলাফল তৈরি হয়নি। আবার চেষ্টা করুন।' });
        return;
      }

      const parsed = JSON.parse(stripJsonFence(rawText));
      res.json({
        summaryBn: String(parsed.summaryBn ?? ''),
        lightingBn: String(parsed.lightingBn ?? ''),
        cameraMovementBn: String(parsed.cameraMovementBn ?? ''),
        colorPalette: Array.isArray(parsed.colorPalette) ? parsed.colorPalette.slice(0, 8) : [],
        pacingBn: String(parsed.pacingBn ?? ''),
        reusablePromptEn: String(parsed.reusablePromptEn ?? ''),
        tipsBn: String(parsed.tipsBn ?? ''),
        skippedAttachments: rejected,
      });
    } catch (error) {
      const mapped = mapGeminiError(error);
      console.error('[/api/gemini/analyze-reference]', mapped.detail);
      res.status(mapped.status).json({ error: mapped.messageBn });
    }
  });

  // Live Google Search grounded Internet Research (never fabricates search results!)
  app.post('/api/gemini/research', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'সার্ভারে GEMINI_API_KEY সেট করা নেই। লাইভ ইন্টারনেট রিসার্চ চালু করতে Settings > Secrets প্যানেলে API Key যুক্ত করুন।',
      });
      return;
    }

    try {
      const query = String(req.body?.query ?? '').trim().slice(0, 400);
      const category = String(req.body?.category ?? 'general').trim();

      if (!query) {
        res.status(400).json({ error: 'অনুগ্রহ করে অনুসন্ধানের বিষয় লিখুন।' });
        return;
      }

      const categoryContext: Record<string, string> = {
        tools: 'AI video generation tools, features, pricing, and prompt tips',
        tutorials: 'video production tutorials, cinematography guides, and AI filmmaking workflows',
        animation: '3D cartoon animation pipelines, character consistency, and styling resources',
        references: 'cinematic lighting references, camera lenses, shot composition, and visual moodboards',
        general: 'AI video production planning, prompts, and creative workflows',
      };

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: `You are a live web research assistant for "AYAT MEDIA BD — AI VIDEO PROMPT STUDIO".
Use the Google Search tool to find real, current, verified information on the web.
Write a clear, helpful summary in Bengali (বাংলা) with practical bullet points and English tool/term names where appropriate.
Strictly ground every claim in the live search results—never invent URLs, fake tools, or fabricated results.`,
        input: `Research focus: ${categoryContext[category] || categoryContext.general}
Search query: ${query}
Summarize key findings clearly in Bengali and highlight actionable takeaways for AI video prompt creators.`,
        tools: [{ type: 'google_search' }],
      });

      const answerBn = interaction.output_text ?? '';
      const sourcesMap = new Map<string, { url: string; title: string }>();

      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url && !sourcesMap.has(ann.url)) {
                  let fallbackTitle = ann.url;
                  try {
                    fallbackTitle = new URL(ann.url).hostname.replace(/^www\./, '');
                  } catch {
                    fallbackTitle = ann.url;
                  }
                  sourcesMap.set(ann.url, {
                    url: ann.url,
                    title: ann.title || fallbackTitle,
                  });
                }
              }
            }
          }
        }
      }

      res.json({
        answerBn,
        sources: Array.from(sourcesMap.values()),
        searchedAt: new Date().toISOString(),
        grounded: sourcesMap.size > 0,
      });
    } catch (error) {
      const mapped = mapGeminiError(error);
      console.error('[/api/gemini/research]', mapped.detail);
      res.status(mapped.status).json({ error: mapped.messageBn });
    }
  });

  // Explain or refine any English prompt in Bengali
  app.post('/api/gemini/explain-prompt', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'সার্ভারে GEMINI_API_KEY সেট করা নেই। Settings > Secrets প্যানেলে API Key পরীক্ষা করুন।',
      });
      return;
    }

    try {
      const promptEn = String(req.body?.promptEn ?? '').trim().slice(0, 6000);
      const targetTool = String(req.body?.targetTool ?? 'Google Flow').trim();

      if (!promptEn) {
        res.status(400).json({ error: 'ব্যাখ্যা করার জন্য একটি ইংরেজি প্রম্পট দিন।' });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a bilingual AI film prompt mentor for AYAT MEDIA BD. Explain English AI video prompts clearly in Bengali (বাংলা), highlighting camera movement, lighting, subject consistency, and optimization tips for the target external tool.',
        input: `Target Tool: ${targetTool}\nPrompt:\n${promptEn}\n\nProvide a clear Bengali explanation broken into short readable sections: (1) দৃশ্যের মূল ভাব, (2) ক্যামেরা ও লাইটিং, (3) ${targetTool}-এ ভালো ফলাফলের পরামর্শ।`,
      });

      res.json({ explanationBn: interaction.output_text ?? '' });
    } catch (error) {
      const mapped = mapGeminiError(error);
      console.error('[/api/gemini/explain-prompt]', mapped.detail);
      res.status(mapped.status).json({ error: mapped.messageBn });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AYAT MEDIA BD server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
