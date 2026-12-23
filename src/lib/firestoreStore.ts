import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  getDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  AspectRatio,
  ProjectStatus,
  PromptTemplateItem,
  SceneItem,
  StudioType,
  TargetTool,
  UserSettingsData,
  VideoProject,
} from '../types/studio';

// Blueprint maxLength constants (mirrored verbatim from firebase-blueprint.json)
const MAX_TITLE = 120;
const MAX_PROMPT_TITLE = 160;
const MAX_CONCEPT = 4000;
const MAX_LYRICS = 10000;
const MAX_TIMING = 3000;
const MAX_CHARACTER = 4000;
const MAX_STYLE = 1000;
const MAX_REF_NOTES = 3000;
const MAX_MASTER_PROMPT = 8000;
const MAX_EXPLANATION = 8000;
const MAX_MEDIA_NAMES = 10;
const MAX_TAGS = 8;
const MAX_LOGO_URL = 180000;

function safeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${random}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function clampInt(val: number, min: number, max: number): number {
  const n = Math.round(Number(val) || min);
  return Math.min(max, Math.max(min, n));
}

export async function fetchUserProjects(uid: string): Promise<VideoProject[]> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VideoProject, 'id'>) }));
  } catch (error) {
    // Fallback without orderBy if composite index is still building
    try {
      const qFallback = query(collection(db, path), where('ownerId', '==', uid), limit(50));
      const snap = await getDocs(qFallback);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VideoProject, 'id'>) }));
    } catch (fallbackErr) {
      handleFirestoreError(fallbackErr, OperationType.LIST, path);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchProjectScenes(uid: string, projectId: string): Promise<SceneItem[]> {
  const path = `projects/${projectId}/scenes`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('sceneNumber', 'asc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SceneItem, 'id'>) }));
  } catch {
    try {
      const qFallback = query(collection(db, path), where('ownerId', '==', uid), limit(40));
      const snap = await getDocs(qFallback);
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<SceneItem, 'id'>) }))
        .sort((a, b) => a.sceneNumber - b.sceneNumber);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
}

export interface SaveProjectPayload {
  id?: string;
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
  scenes?: SceneItem[];
}

export async function saveProjectWithScenes(
  uid: string,
  payload: SaveProjectPayload
): Promise<string> {
  const projectId = payload.id && /^[a-zA-Z0-9_-]+$/.test(payload.id) ? payload.id : safeId('prj');
  const projectPath = `projects/${projectId}`;
  const isUpdate = Boolean(payload.id);
  const cleanedScenes = (payload.scenes ?? []).slice(0, 40);

  const projectData = {
    title: clampStr(payload.title || 'নতুন ভিডিও প্রজেক্ট', MAX_TITLE) || 'নতুন ভিডিও প্রজেক্ট',
    studioType: payload.studioType,
    targetTool: payload.targetTool,
    durationSeconds: clampInt(payload.durationSeconds, 5, 600),
    aspectRatio: payload.aspectRatio,
    status: payload.status,
    concept: clampStr(payload.concept, MAX_CONCEPT),
    lyricsOrScript: clampStr(payload.lyricsOrScript, MAX_LYRICS),
    singerTiming: clampStr(payload.singerTiming, MAX_TIMING),
    characterDescription: clampStr(payload.characterDescription, MAX_CHARACTER),
    visualStyle: clampStr(payload.visualStyle, MAX_STYLE),
    referenceNotes: clampStr(payload.referenceNotes, MAX_REF_NOTES),
    mediaNames: (payload.mediaNames ?? [])
      .slice(0, MAX_MEDIA_NAMES)
      .map((n) => clampStr(n, 160))
      .filter(Boolean),
    masterPromptEn: clampStr(payload.masterPromptEn, MAX_MASTER_PROMPT),
    bengaliExplanation: clampStr(payload.bengaliExplanation, MAX_EXPLANATION),
    sceneCount: cleanedScenes.length,
    updatedAt: serverTimestamp(),
  };

  try {
    const projectRef = doc(db, 'projects', projectId);
    if (isUpdate) {
      await updateDoc(projectRef, {
        title: projectData.title,
        targetTool: projectData.targetTool,
        durationSeconds: projectData.durationSeconds,
        aspectRatio: projectData.aspectRatio,
        status: projectData.status,
        concept: projectData.concept,
        lyricsOrScript: projectData.lyricsOrScript,
        singerTiming: projectData.singerTiming,
        characterDescription: projectData.characterDescription,
        visualStyle: projectData.visualStyle,
        referenceNotes: projectData.referenceNotes,
        mediaNames: projectData.mediaNames,
        masterPromptEn: projectData.masterPromptEn,
        bengaliExplanation: projectData.bengaliExplanation,
        sceneCount: projectData.sceneCount,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(projectRef, {
        ownerId: uid,
        ...projectData,
        createdAt: serverTimestamp(),
      });
    }

    if (payload.scenes !== undefined) {
      // Replace scenes in subcollection using batch
      const existingSnap = await getDocs(
        query(collection(db, `${projectPath}/scenes`), where('ownerId', '==', uid), limit(40))
      );
      const batch = writeBatch(db);
      for (const existingDoc of existingSnap.docs) {
        batch.delete(existingDoc.ref);
      }
      cleanedScenes.forEach((scene, index) => {
        const sceneId = `scn_${index + 1}_${Date.now().toString(36)}`;
        const sceneRef = doc(db, `${projectPath}/scenes`, sceneId);
        batch.set(sceneRef, {
          ownerId: uid,
          projectId,
          sceneNumber: clampInt(scene.sceneNumber || index + 1, 1, 40),
          titleBn: clampStr(scene.titleBn || `দৃশ্য ${index + 1}`, 160),
          timecode: clampStr(scene.timecode || '00:00 - 00:06', 40),
          durationSec: clampInt(scene.durationSec || 6, 1, 120),
          cameraAngle: clampStr(scene.cameraAngle, 240),
          lightingMood: clampStr(scene.lightingMood, 240),
          dialogueOrLyric: clampStr(scene.dialogueOrLyric, 1200),
          promptEn: clampStr(scene.promptEn, 3500),
          explanationBn: clampStr(scene.explanationBn, 3500),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    }

    return projectId;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, projectPath);
  }
}

export async function archiveProjectById(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await updateDoc(doc(db, 'projects', projectId), {
      status: 'archived',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProjectWithScenes(uid: string, projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    const scenesSnap = await getDocs(
      query(collection(db, `${path}/scenes`), where('ownerId', '==', uid), limit(40))
    );
    const batch = writeBatch(db);
    scenesSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'projects', projectId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPromptLibrary(uid: string): Promise<PromptTemplateItem[]> {
  const path = 'promptLibrary';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PromptTemplateItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePromptTemplate(
  uid: string,
  item: Omit<PromptTemplateItem, 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const promptId = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : safeId('tpl');
  const path = `promptLibrary/${promptId}`;
  const isUpdate = Boolean(item.id);
  const tags = (item.tags ?? [])
    .slice(0, MAX_TAGS)
    .map((t) => clampStr(t, 40))
    .filter(Boolean);

  try {
    const ref = doc(db, 'promptLibrary', promptId);
    if (isUpdate) {
      await updateDoc(ref, {
        title: clampStr(item.title, MAX_PROMPT_TITLE) || 'সংরক্ষিত প্রম্পট',
        studioType: item.studioType,
        targetTool: item.targetTool,
        aspectRatio: item.aspectRatio,
        promptEn: clampStr(item.promptEn, 5000),
        explanationBn: clampStr(item.explanationBn, 3500),
        tags,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        title: clampStr(item.title, MAX_PROMPT_TITLE) || 'সংরক্ষিত প্রম্পট',
        studioType: item.studioType,
        targetTool: item.targetTool,
        aspectRatio: item.aspectRatio,
        promptEn: clampStr(item.promptEn, 5000),
        explanationBn: clampStr(item.explanationBn, 3500),
        tags,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return promptId;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deletePromptTemplate(promptId: string): Promise<void> {
  const path = `promptLibrary/${promptId}`;
  try {
    await deleteDoc(doc(db, 'promptLibrary', promptId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserSettings(uid: string): Promise<UserSettingsData | null> {
  const path = `userSettings/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'userSettings', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserSettingsData;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserSettings(
  uid: string,
  settings: Omit<UserSettingsData, 'ownerId' | 'updatedAt'>
): Promise<void> {
  const path = `userSettings/${uid}`;
  try {
    const ref = doc(db, 'userSettings', uid);
    const existsSnap = await getDoc(ref);
    const payload = {
      studioName: clampStr(settings.studioName || 'AYAT MEDIA BD', MAX_TITLE) || 'AYAT MEDIA BD',
      defaultTool: settings.defaultTool,
      defaultAspectRatio: settings.defaultAspectRatio,
      defaultDurationSeconds: clampInt(settings.defaultDurationSeconds, 5, 600),
      logoDataUrl: (settings.logoDataUrl ?? '').slice(0, MAX_LOGO_URL),
      updatedAt: serverTimestamp(),
    };
    if (existsSnap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
