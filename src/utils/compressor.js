/**
 * compressor.js
 * Client-side image compression utilities using the Canvas API.
 * Supports quality-based compression and binary-search target-size compression.
 * All object URLs created here must be revoked by the caller using revokeObjectURL().
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Load a File/Blob into an HTMLImageElement.
 * Automatically revokes the temporary object URL after the image loads/errors.
 * @param {File|Blob} file
 * @returns {Promise<HTMLImageElement>}
 */
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image. The file may be corrupt or unsupported.'));
    };

    img.src = url;
  });
}

/**
 * Draw an image onto a canvas and export it as a Blob.
 * Aspect ratio is always preserved (no stretching).
 * @param {HTMLImageElement} img
 * @param {number} quality  0.0–1.0
 * @param {string} mimeType  'image/jpeg' | 'image/webp'
 * @returns {Promise<Blob>}
 */
function canvasToBlob(img, quality, mimeType) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Unable to obtain 2D canvas context.'));
      return;
    }

    // White background for PNG→JPEG transparency handling
    if (mimeType === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas produced an empty blob. Try a different format.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

/**
 * Determine the best output MIME type for a given input file.
 * PNG files are converted to JPEG (lossy) to enable quality compression.
 * @param {File} file
 * @returns {{ mimeType: string, ext: string, convertedFromPng: boolean }}
 */
function resolveOutputFormat(file) {
  const type = file.type.toLowerCase();
  if (type === 'image/webp') {
    return { mimeType: 'image/webp', ext: 'webp', convertedFromPng: false };
  }
  const convertedFromPng = type === 'image/png';
  return { mimeType: 'image/jpeg', ext: 'jpg', convertedFromPng };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} CompressionResult
 * @property {Blob}   blob             - The compressed image blob (caller must revoke objectUrl when done)
 * @property {string} objectUrl        - Object URL for the compressed blob
 * @property {number} sizeBytes        - Compressed size in bytes
 * @property {number} quality          - Quality value used (0–1)
 * @property {boolean} achievedTarget  - Whether target size was met (target-size mode only)
 * @property {string|null} warning     - Human-readable explanation when target cannot be achieved
 * @property {string} ext              - File extension for download ('jpg' | 'webp')
 * @property {boolean} convertedFromPng - True when PNG was converted to JPEG for quality compression
 */

/**
 * Compress an image at a specific quality level.
 * @param {File} file
 * @param {number} quality  0.0–1.0
 * @param {AbortSignal} [signal]
 * @returns {Promise<CompressionResult>}
 */
export async function compressWithQuality(file, quality, signal) {
  if (signal?.aborted) throw new DOMException('Compression aborted', 'AbortError');

  validateFile(file);

  const clampedQuality = Math.max(0.01, Math.min(1.0, quality));
  const { mimeType, ext, convertedFromPng } = resolveOutputFormat(file);

  const img = await loadImage(file);

  if (signal?.aborted) throw new DOMException('Compression aborted', 'AbortError');

  const blob = await canvasToBlob(img, clampedQuality, mimeType);
  const objectUrl = URL.createObjectURL(blob);

  return {
    blob,
    objectUrl,
    sizeBytes: blob.size,
    quality: clampedQuality,
    achievedTarget: true,
    warning: convertedFromPng
      ? 'PNG was converted to JPEG to enable quality compression. Transparency will be filled with white.'
      : null,
    ext,
    convertedFromPng,
  };
}

/**
 * Compress an image to as close to a target file size as possible using binary search.
 * If the target cannot be reached, returns the smallest achievable size and explains why.
 *
 * @param {File}     file
 * @param {number}   targetKB     Target size in kilobytes (must be > 0)
 * @param {Function} [onProgress] Callback (0–1) reporting binary-search progress
 * @param {AbortSignal} [signal]
 * @returns {Promise<CompressionResult>}
 */
export async function compressToTargetSize(file, targetKB, onProgress, signal) {
  if (signal?.aborted) throw new DOMException('Compression aborted', 'AbortError');

  validateFile(file);

  if (!Number.isFinite(targetKB) || targetKB <= 0) {
    throw new Error('Target size must be a positive number.');
  }

  const targetBytes = targetKB * 1024;
  const { mimeType, ext, convertedFromPng } = resolveOutputFormat(file);
  const img = await loadImage(file);

  const baseWarning = convertedFromPng
    ? 'PNG was converted to JPEG to enable quality compression. Transparency will be filled with white.'
    : null;

  if (signal?.aborted) throw new DOMException('Compression aborted', 'AbortError');

  // --- Check if original size is already under target ---
  const originalSizeBytes = file.size;
  if (originalSizeBytes <= targetBytes) {
    // Still compress at quality=1 to normalize format
    const blob = await canvasToBlob(img, 1.0, mimeType);
    const objectUrl = URL.createObjectURL(blob);
    return {
      blob,
      objectUrl,
      sizeBytes: blob.size,
      quality: 1.0,
      achievedTarget: true,
      warning: baseWarning
        ? baseWarning
        : 'The original image is already at or below the target size. Returned at maximum quality.',
      ext,
      convertedFromPng,
    };
  }

  // --- Check upper bound (quality = 1.0 might already be ≤ target) ---
  onProgress?.(0.05);
  const highBlob = await canvasToBlob(img, 1.0, mimeType);
  if (highBlob.size <= targetBytes) {
    const objectUrl = URL.createObjectURL(highBlob);
    return {
      blob: highBlob,
      objectUrl,
      sizeBytes: highBlob.size,
      quality: 1.0,
      achievedTarget: true,
      warning: baseWarning,
      ext,
      convertedFromPng,
    };
  }

  // --- Check lower bound (quality = 0.01 is the minimum) ---
  onProgress?.(0.1);
  const lowBlob = await canvasToBlob(img, 0.01, mimeType);
  if (lowBlob.size > targetBytes) {
    // Even minimum quality exceeds target
    const objectUrl = URL.createObjectURL(lowBlob);
    const minKB = (lowBlob.size / 1024).toFixed(1);
    return {
      blob: lowBlob,
      objectUrl,
      sizeBytes: lowBlob.size,
      quality: 0.01,
      achievedTarget: false,
      warning:
        `Target of ${targetKB} KB could not be achieved — ` +
        `the minimum compressed size for this image is ~${minKB} KB. ` +
        `Returned the smallest possible result. ` +
        (baseWarning ? baseWarning : ''),
      ext,
      convertedFromPng,
    };
  }

  // --- Binary search between lo=0.01 and hi=1.0 ---
  let lo = 0.01;
  let hi = 1.0;
  let bestBlob = lowBlob; // guaranteed to be ≤ target
  let bestQuality = lo;
  const MAX_ITERATIONS = 16;

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    if (signal?.aborted) throw new DOMException('Compression aborted', 'AbortError');

    const progress = 0.1 + (i / MAX_ITERATIONS) * 0.85;
    onProgress?.(progress);

    if (hi - lo < 0.01) break; // Precision threshold reached

    const mid = (lo + hi) / 2;
    const blob = await canvasToBlob(img, mid, mimeType);

    if (blob.size <= targetBytes) {
      // This quality fits — try higher to get closer to target
      bestBlob = blob;
      bestQuality = mid;
      lo = mid;
    } else {
      // Too large — try lower quality
      hi = mid;
    }
  }

  onProgress?.(1.0);
  const objectUrl = URL.createObjectURL(bestBlob);
  const achievedKB = (bestBlob.size / 1024).toFixed(1);

  return {
    blob: bestBlob,
    objectUrl,
    sizeBytes: bestBlob.size,
    quality: bestQuality,
    achievedTarget: true,
    warning:
      baseWarning ??
      (bestBlob.size < targetBytes * 0.85
        ? `Closest achievable size is ${achievedKB} KB (binary search precision limit).`
        : null),
    ext,
    convertedFromPng,
  };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const SUPPORTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 50;

/**
 * Validate a File before compression. Throws descriptive errors on failure.
 * @param {File} file
 */
export function validateFile(file) {
  if (!file || !(file instanceof File)) {
    throw new Error('No file provided.');
  }
  if (!SUPPORTED_TYPES.includes(file.type.toLowerCase())) {
    throw new Error(
      `Unsupported file type "${file.type}". Please upload a JPG, JPEG, PNG, or WebP image.`
    );
  }
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(
      `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed size is ${MAX_FILE_SIZE_MB} MB.`
    );
  }
  if (file.size === 0) {
    throw new Error('The selected file is empty.');
  }
}
