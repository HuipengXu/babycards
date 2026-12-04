import JSZip from 'jszip';
import { CARD_VOLUMES, OFFICIAL_CARD_BACK } from '../data/aapCards';
import type { GuardianCard } from '../types/card';
import {
  buildZipManifestEntries,
  inferImageExtension,
  sanitizeFilenameSegment,
} from './deckLogic';

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadRasterImage(
  imageUrl: string,
  filename: string
): Promise<void> {
  if (imageUrl.startsWith('data:')) {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    triggerBlobDownload(blob, filename);
    return;
  }
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`无法获取图片资源: ${response.status}`);
  }
  const blob = await response.blob();
  triggerBlobDownload(blob, filename);
}

export async function downloadCardAsset(
  card: GuardianCard,
  resolvedImageUrl?: string
): Promise<void> {
  const url = resolvedImageUrl ?? card.imageUrl;
  if (!url) {
    throw new Error('该卡牌尚未绘制原画，可先复制绘卡提示词或上传原画图');
  }
  const safeTitle = sanitizeFilenameSegment(card.title);
  const ext = inferImageExtension(url);
  const safeName = `AAP守护卡_${card.id}_${safeTitle}.${ext}`;
  await downloadRasterImage(url, safeName);
}

export function downloadTextFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  triggerBlobDownload(blob, filename);
}

export interface ZipExportProgress {
  completed: number;
  total: number;
  phase: 'fetching' | 'packing';
}

export async function downloadAllCardsZip(
  cards: GuardianCard[],
  customImages?: Record<string, string>,
  onProgress?: (progress: ZipExportProgress) => void
): Promise<{ totalFiles: number; zipBytes: number }> {
  const entries = buildZipManifestEntries(
    cards,
    CARD_VOLUMES,
    OFFICIAL_CARD_BACK.imageUrl,
    customImages
  );

  if (entries.length === 0) {
    throw new Error('暂无可打包的高清原图');
  }

  const zip = new JSZip();
  let completed = 0;
  onProgress?.({ completed: 0, total: entries.length, phase: 'fetching' });

  const CONCURRENCY = 6;
  let cursor = 0;

  const worker = async () => {
    while (cursor < entries.length) {
      const idx = cursor++;
      const entry = entries[idx];
      const response = await fetch(entry.imageUrl);
      if (!response.ok) {
        throw new Error(`读取图片失败（${entry.label}）: HTTP ${response.status}`);
      }
      const buffer = await response.arrayBuffer();
      zip.file(entry.path, buffer, { binary: true });
      completed += 1;
      onProgress?.({ completed, total: entries.length, phase: 'fetching' });
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, entries.length) }, () => worker())
  );

  onProgress?.({ completed: entries.length, total: entries.length, phase: 'packing' });

  // JPEG files are already compressed; STORE mode is lossless, fast, and universally readable.
  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'STORE',
  });

  const filename = `AAP_育儿守护卡_全套${entries.length}张高清原图.zip`;
  triggerBlobDownload(zipBlob, filename);

  return {
    totalFiles: entries.length,
    zipBytes: zipBlob.size,
  };
}

