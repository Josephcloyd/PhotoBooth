export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Source rectangle that fills a target box like CSS `object-fit: cover`:
 * the photo is scaled uniformly and center-cropped, never stretched.
 */
export function coverCrop(srcW: number, srcH: number, dstW: number, dstH: number): CropRect {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    throw new Error("coverCrop: all dimensions must be positive");
  }
  const srcRatio = srcW / srcH;
  const dstRatio = dstW / dstH;
  if (Math.abs(srcRatio - dstRatio) < 1e-6) return { sx: 0, sy: 0, sw: srcW, sh: srcH };

  if (srcRatio > dstRatio) {
    const sw = srcH * dstRatio;
    return { sx: (srcW - sw) / 2, sy: 0, sw, sh: srcH };
  }
  const sh = srcW / dstRatio;
  return { sx: 0, sy: (srcH - sh) / 2, sw: srcW, sh };
}
