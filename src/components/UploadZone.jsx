import { useCallback, useRef, useState } from 'react';

const SUPPORTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const SUPPORTED_EXTENSIONS = '.jpg,.jpeg,.png,.webp';

/**
 * UploadZone.jsx — Drag-and-drop / click-to-upload with visual feedback.
 * @param {{ onFileSelect: (file: File) => void }} props
 */
export default function UploadZone({ onFileSelect }) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragError, setDragError]   = useState(null);
  const inputRef = useRef(null);

  // ── Drag handlers ─────────────────────────────────────────────────────────
  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    setDragError(null);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only reset when leaving the zone itself, not a child element
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!SUPPORTED_TYPES.includes(file.type.toLowerCase())) {
      setDragError(`"${file.name}" is not supported. Please drop a JPG, PNG, or WebP image.`);
      return;
    }

    setDragError(null);
    onFileSelect(file);
  }, [onFileSelect]);

  // ── Click / input handlers ─────────────────────────────────────────────────
  const handleClick = () => inputRef.current?.click();

  const handleInputChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
    // Reset input so the same file can be re-selected
    e.target.value = '';
  }, [onFileSelect]);

  // ── Keyboard ──────────────────────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div className="animate-fade-in w-full">
      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload image — click or drag and drop"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`
          relative w-full rounded-2xl border-2 border-dashed cursor-pointer
          flex flex-col items-center justify-center gap-5 py-16 px-8
          transition-all duration-300 outline-none
          focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent
          ${isDragging
            ? 'border-cyan-400 bg-cyan-500/10 shadow-glow-cyan scale-[1.01]'
            : dragError
              ? 'border-red-500/60 bg-red-500/5'
              : 'border-white/10 bg-white/[0.025] hover:border-violet-500/50 hover:bg-violet-500/5'}
        `}
      >
        {/* Animated icon */}
        <div className={`
          relative flex items-center justify-center w-20 h-20 rounded-2xl
          ${isDragging ? 'animate-bounce' : 'animate-float'}
        `}>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-600/30 to-cyan-500/30 blur-md" />
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600/20 to-cyan-500/20 border border-white/10 flex items-center justify-center">
            {isDragging ? (
              <svg viewBox="0 0 24 24" fill="none" className="w-9 h-9 text-cyan-400" aria-hidden="true">
                <path d="M12 4v12m0 0l-4-4m4 4l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M4 20h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" className="w-9 h-9 text-violet-400" aria-hidden="true">
                <path d="M4 16l4-4 4 4 4-8 4 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M4 6h16M4 20h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="8" cy="9" r="1.5" fill="currentColor"/>
              </svg>
            )}
          </div>
        </div>

        {/* Text */}
        <div className="text-center space-y-2">
          {isDragging ? (
            <p className="text-lg font-semibold text-cyan-300">Drop it here!</p>
          ) : (
            <>
              <p className="text-lg font-semibold text-white">
                Drop your image here
              </p>
              <p className="text-sm text-slate-400">
                or{' '}
                <span className="text-violet-400 font-medium underline underline-offset-2">
                  click to browse
                </span>
              </p>
            </>
          )}
          <p className="text-xs text-slate-500 pt-1">
            Supports JPG · JPEG · PNG · WebP — up to 50 MB
          </p>
        </div>

        {/* Format pills */}
        <div className="flex gap-2 flex-wrap justify-center">
          {['JPG', 'JPEG', 'PNG', 'WebP'].map((fmt) => (
            <span
              key={fmt}
              className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-slate-400"
            >
              {fmt}
            </span>
          ))}
        </div>
      </div>

      {/* Drag error */}
      {dragError && (
        <p className="mt-3 text-sm text-red-400 text-center animate-fade-in">
          {dragError}
        </p>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        id="file-upload-input"
        type="file"
        accept={SUPPORTED_EXTENSIONS}
        onChange={handleInputChange}
        className="hidden"
        aria-label="File upload input"
      />
    </div>
  );
}
