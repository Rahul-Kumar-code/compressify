/**
 * formatters.js
 * Pure helper functions for formatting sizes, percentages and filenames.
 */

/**
 * Format bytes into a human-readable string.
 * @param {number} bytes
 * @param {number} [decimals=1]
 * @returns {string}  e.g. "1.4 MB", "256.3 KB", "800 B"
 */
export function formatBytes(bytes, decimals = 1) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(decimals)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(decimals)} MB`;
}

/**
 * Convert bytes to kilobytes (rounded to 1 decimal).
 * @param {number} bytes
 * @returns {string}
 */
export function bytesToKB(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  return (bytes / 1024).toFixed(1);
}

/**
 * Calculate the size reduction percentage.
 * @param {number} originalBytes
 * @param {number} compressedBytes
 * @returns {string}  e.g. "64.3%" or "—"
 */
export function reductionPercent(originalBytes, compressedBytes) {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return '—';
  if (!Number.isFinite(compressedBytes)) return '—';
  const pct = ((originalBytes - compressedBytes) / originalBytes) * 100;
  return `${pct.toFixed(1)}%`;
}

/**
 * Return a numeric reduction percentage (useful for progress bars / coloring).
 * @param {number} originalBytes
 * @param {number} compressedBytes
 * @returns {number}
 */
export function reductionPercentValue(originalBytes, compressedBytes) {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return 0;
  if (!Number.isFinite(compressedBytes)) return 0;
  return ((originalBytes - compressedBytes) / originalBytes) * 100;
}

/**
 * Build a download filename from the original file name and new extension.
 * @param {string} originalName  e.g. "photo.png"
 * @param {string} ext           e.g. "jpg"
 * @returns {string}             e.g. "photo_compressed.jpg"
 */
export function buildDownloadName(originalName, ext) {
  if (!originalName) return `compressed.${ext}`;
  const dotIndex = originalName.lastIndexOf('.');
  const base = dotIndex !== -1 ? originalName.slice(0, dotIndex) : originalName;
  return `${base}_compressed.${ext}`;
}

/**
 * Clamp a value between min and max.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
