// Pre-submission checks targeting Adobe's top rejection reasons:
// QUALITY ISSUES and SIMILAR CONTENT (42% each in Aziz's account sample).

/** 64-bit difference hash from 9x8 grayscale pixels. */
export function dHash(gray: number[]): string {
  let bits = "";
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++)
      bits += gray[y * 9 + x] > gray[y * 9 + x + 1] ? "1" : "0";
  let hex = "";
  for (let i = 0; i < 64; i += 4) hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  return hex;
}

export function hammingDistance(a: string, b: string): number {
  if (!a || !b || a.length !== b.length) return 64;
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) { d += x & 1; x >>= 1; }
  }
  return d;
}

/** Near-duplicate threshold: <=6 of 64 bits differ. */
export const SIMILAR_THRESHOLD = 6;
export function findSimilar<T extends { id: string; phash?: string }>(items: T[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (let i = 0; i < items.length; i++) {
    if (!items[i].phash) continue;
    for (let j = i + 1; j < items.length; j++) {
      if (!items[j].phash) continue;
      if (hammingDistance(items[i].phash!, items[j].phash!) <= SIMILAR_THRESHOLD) {
        out.set(items[i].id, [...(out.get(items[i].id) || []), items[j].id]);
        out.set(items[j].id, [...(out.get(items[j].id) || []), items[i].id]);
      }
    }
  }
  return out;
}

/** Laplacian variance: low values mean blurry/soft image. */
export function sharpnessScore(gray: number[], width: number, height: number): number {
  let sum = 0, sumSq = 0, n = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const lap = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - width] - gray[i + width];
      sum += lap; sumSq += lap * lap; n++;
    }
  }
  if (!n) return 0;
  const mean = sum / n;
  return Math.round(sumSq / n - mean * mean);
}

export const MIN_SHARPNESS = 80;
export const MIN_MEGAPIXELS = 4; // Adobe minimum is lower; 4MP is a safe quality floor

export function qualityWarnings(input: { sharpness?: number; width?: number; height?: number }): string[] {
  const warnings: string[] = [];
  if (input.sharpness !== undefined && input.sharpness < MIN_SHARPNESS)
    warnings.push(`حدة منخفضة (${input.sharpness}) — خطر رفض جودة`);
  if (input.width && input.height && (input.width * input.height) / 1e6 < MIN_MEGAPIXELS)
    warnings.push(`دقة منخفضة (${input.width}×${input.height})`);
  return warnings;
}

/** Measure hash + sharpness + size from a base64 frame in the browser. */
export async function measureFrame(base64: string, mimeType: string): Promise<{
  phash: string; sharpness: number; width: number; height: number; warnings: string[];
} | null> {
  try {
    const blob = await (await fetch(`data:${mimeType};base64,${base64}`)).blob();
    const bitmap = await createImageBitmap(blob);
    const grayOf = (w: number, h: number): number[] => {
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(bitmap, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const gray: number[] = [];
      for (let i = 0; i < data.length; i += 4)
        gray.push(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      return gray;
    };
    const phash = dHash(grayOf(9, 8));
    const sharpness = sharpnessScore(grayOf(256, 256), 256, 256);
    const { width, height } = bitmap;
    bitmap.close();
    return { phash, sharpness, width, height, warnings: qualityWarnings({ sharpness, width, height }) };
  } catch {
    return null;
  }
}
