import { useCallback } from 'react';
import { buildDownloadName, formatBytes } from '../utils/formatters';

/**
 * DownloadButton.jsx — Anchor-based download for the compressed image blob.
 */
export default function DownloadButton({ result, sourceFile }) {
  const filename = buildDownloadName(sourceFile?.name, result?.ext ?? 'jpg');

  const handleDownload = useCallback(() => {
    if (!result?.objectUrl) return;

    const a = document.createElement('a');
    a.href     = result.objectUrl;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    // Clean up the temporary anchor immediately
    document.body.removeChild(a);
  }, [result, filename]);

  if (!result) return null;

  return (
    <div className="glass p-6 flex flex-col sm:flex-row items-center justify-between gap-4 animate-slide-up">
      {/* File info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600/30 to-cyan-500/30 border border-white/10 flex items-center justify-center flex-shrink-0">
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-cyan-400" aria-hidden="true">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd"/>
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate" title={filename}>
            {filename}
          </p>
          <p className="text-xs text-slate-400">
            {formatBytes(result.sizeBytes)} · {result.ext?.toUpperCase()}
          </p>
        </div>
      </div>

      {/* Download button */}
      <button
        id="download-btn"
        onClick={handleDownload}
        className="btn-primary flex-shrink-0"
        aria-label={`Download ${filename}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd"/>
        </svg>
        Download
      </button>
    </div>
  );
}
