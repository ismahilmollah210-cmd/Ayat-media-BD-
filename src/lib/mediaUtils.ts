import type { MediaAttachmentDraft } from '../types/studio';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDurationBn(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s} সেকেন্ড`;
  if (s === 0) return `${m} মিনিট`;
  return `${m} মিনিট ${s} সেকেন্ড`;
}

export function fileToAttachmentDraft(file: File): Promise<MediaAttachmentDraft> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error(`"${file.name}" ফাইলটি ১০ মেগাবাইটের বেশি বড়।`));
      return;
    }

    const mimeType = file.type || 'application/octet-stream';
    const kind: 'image' | 'audio' | 'video' | null = mimeType.startsWith('image/')
      ? 'image'
      : mimeType.startsWith('audio/')
        ? 'audio'
        : mimeType.startsWith('video/')
          ? 'video'
          : null;

    if (!kind) {
      reject(new Error(`"${file.name}" ফাইলটি সমর্থিত নয় (ছবি, অডিও বা ভিডিও আপলোড করুন)।`));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64Data = result.includes(',') ? result.split(',')[1] : result;
      resolve({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        fileName: file.name,
        mimeType,
        sizeBytes: file.size,
        base64Data,
        previewUrl: kind === 'image' ? result : undefined,
        kind,
      });
    };
    reader.onerror = () => reject(new Error(`"${file.name}" ফাইলটি পড়া যায়নি।`));
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an uploaded official logo into a small PNG/WebP Data URL
 * suitable for storing safely in localStorage and Firestore (< 150 KB).
 */
export function compressLogoToDataUrl(file: File, maxDimension = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('লোগো হিসেবে PNG, JPG বা WebP ছবি নির্বাচন করুন।'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('ছবি প্রসেস করা যায়নি।'));
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/png', 0.9);
        if (dataUrl.length > 175000) {
          resolve(canvas.toDataURL('image/webp', 0.78));
        } else {
          resolve(dataUrl);
        }
      };
      img.onerror = () => reject(new Error('লোগো ছবিটি লোড করা যায়নি।'));
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.onerror = () => reject(new Error('ফাইলটি পড়া যায়নি।'));
    reader.readAsDataURL(file);
  });
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}
