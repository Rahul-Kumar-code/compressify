import { formatBytes } from '../utils/formatters';

/**
 * ImagePreview.jsx — Side-by-side original and compressed image previews.
 */
export default function ImagePreview({ sourceUrl, sourceFile, result, isCompressing }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up">
      {/* Original */}
      <PreviewPanel
        label="Original"
        badgeColor="bg-slate-600/60"
        url={sourceUrl}
        size={sourceFile?.size}
        filename={sourceFile?.name}
        isEmpty={!sourceUrl}
        emptyText="No image selected"
      />

      {/* Compressed */}
      <PreviewPanel
        label="Compressed"
        badgeColor="bg-violet-600/60"
        url={result?.objectUrl}
        size={result?.sizeBytes}
        filename={result ? `compressed.${result.ext}` : null}
        isEmpty={!result}
        emptyText={isCompressing ? 'Compressing…' : 'Compressed preview will appear here'}
        isCompressing={isCompressing}
      />
    </div>
  );
}

// ── Internal panel ──────────────────────────────────────────────────────────
function PreviewPanel({ label, badgeColor, url, size, filename, isEmpty, emptyText, isCompressing }) {
  return (
    <div className="glass overflow-hidden">
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
        <span className="text-sm font-semibold text-white">{label}</span>
        {size != null && (
          <span className={`text-xs font-medium text-white px-2.5 py-1 rounded-full ${badgeColor}`}>
            {formatBytes(size)}
          </span>
        )}
      </div>

      {/* Image area */}
      <div className="relative aspect-[4/3] bg-[#0d1325] flex items-center justify-center overflow-hidden">
        {url ? (
          <img
            src={url}
            alt={filename || label}
            className="w-full h-full object-contain animate-fade-in"
            draggable={false}
          />
        ) : (
          <EmptyState text={emptyText} isCompressing={isCompressing} />
        )}
      </div>

      {/* Filename */}
      {filename && (
        <div className="px-4 py-2.5 border-t border-white/[0.06]">
          <p className="text-xs text-slate-500 truncate" title={filename}>{filename}</p>
        </div>
      )}
    </div>
  );
}

// ── Empty / loading state ───────────────────────────────────────────────────
function EmptyState({ text, isCompressing }) {
  return (
    <div className="flex flex-col items-center gap-3 p-8 text-center">
      {isCompressing ? (
        <>
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
            <div className="absolute inset-0 rounded-full border-2 border-t-violet-500 border-r-cyan-500 animate-spin" />
          </div>
          <p className="text-sm text-slate-400 animate-pulse">{text}</p>
        </>
      ) : (
        <>
          <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-slate-700" aria-hidden="true">
            <rect x="4" y="4" width="40" height="40" rx="6" stroke="currentColor" strokeWidth="2"/>
            <path d="M4 32l10-10 8 8 6-8 10 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="16" cy="16" r="4" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <p className="text-sm text-slate-600">{text}</p>
        </>
      )}
    </div>
  );
}
