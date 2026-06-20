import { clamp } from '../utils/formatters';

const MIN_QUALITY = 10;
const MAX_QUALITY = 100;

/**
 * CompressionControls.jsx — Mode toggle (Quality/Target), slider or KB input,
 * Compress button, and Reset button.
 */
export default function CompressionControls({
  mode,
  onModeChange,
  quality,
  onQualityChange,
  targetKB,
  onTargetKBChange,
  isCompressing,
  onCompress,
  onReset,
  progress,
}) {
  const isQualityMode = mode === 'quality';

  const handleQualityInput = (e) => {
    const val = clamp(Number(e.target.value), MIN_QUALITY, MAX_QUALITY);
    onQualityChange(val);
  };

  const handleTargetInput = (e) => {
    // Only allow positive numbers and empty
    const raw = e.target.value;
    if (raw === '' || (/^\d*\.?\d*$/.test(raw) && Number(raw) >= 0)) {
      onTargetKBChange(raw);
    }
  };

  const sliderPct = `${((quality - MIN_QUALITY) / (MAX_QUALITY - MIN_QUALITY)) * 100}%`;

  return (
    <div className="glass-strong p-6 animate-slide-up space-y-5">
      {/* ── Mode selector ───────────────────────────────────────────────── */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
          Compression Mode
        </p>
        <div
          role="tablist"
          aria-label="Compression mode"
          className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]"
        >
          <button
            id="tab-quality"
            role="tab"
            aria-selected={isQualityMode}
            onClick={() => onModeChange('quality')}
            className={`mode-tab ${isQualityMode ? 'mode-tab-active' : 'mode-tab-inactive'}`}
          >
            Quality Slider
          </button>
          <button
            id="tab-target"
            role="tab"
            aria-selected={!isQualityMode}
            onClick={() => onModeChange('target')}
            className={`mode-tab ${!isQualityMode ? 'mode-tab-active' : 'mode-tab-inactive'}`}
          >
            Target File Size
          </button>
        </div>
      </div>

      {/* ── Controls ────────────────────────────────────────────────────── */}
      {isQualityMode ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="quality-slider" className="text-sm font-medium text-slate-300">
              Image Quality
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-bold gradient-text">{quality}</span>
              <span className="text-slate-500 text-sm">%</span>
            </div>
          </div>

          <input
            id="quality-slider"
            type="range"
            min={MIN_QUALITY}
            max={MAX_QUALITY}
            step={1}
            value={quality}
            onChange={handleQualityInput}
            className="slider"
            style={{ '--slider-pct': sliderPct }}
            aria-label={`Quality: ${quality}%`}
            disabled={isCompressing}
          />

          <div className="flex justify-between text-xs text-slate-600">
            <span>Smaller file</span>
            <span>Higher quality</span>
          </div>

          {/* Quality hint */}
          <p className="text-xs text-slate-500">
            {quality >= 85
              ? '✨ Near-lossless quality — minimal visual difference'
              : quality >= 60
                ? '⚡ Balanced — good quality with solid size reduction'
                : quality >= 35
                  ? '🗜️ Aggressive compression — noticeable artifacts possible'
                  : '⚠️ Maximum compression — significant quality loss expected'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <label htmlFor="target-size-input" className="text-sm font-medium text-slate-300 block">
            Target File Size
          </label>
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <input
                id="target-size-input"
                type="text"
                inputMode="decimal"
                value={targetKB}
                onChange={handleTargetInput}
                placeholder="e.g. 150"
                disabled={isCompressing}
                className="
                  w-full px-4 py-3 pr-14 rounded-xl text-white font-medium
                  bg-white/[0.05] border border-white/10
                  placeholder-slate-600 outline-none
                  focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20
                  disabled:opacity-50 disabled:cursor-not-allowed
                  transition-all duration-200
                "
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 pointer-events-none">
                KB
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Uses binary search over quality to reach as close to your target as possible.
            If the target cannot be achieved, the smallest possible result is returned.
          </p>
        </div>
      )}

      {/* ── Progress bar (target-size mode) ─────────────────────────────── */}
      {isCompressing && !isQualityMode && (
        <div className="space-y-1.5 animate-fade-in">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Binary search in progress…</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${Math.round(progress * 100)}%` }}
              role="progressbar"
              aria-valuenow={Math.round(progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      )}

      {/* ── Actions ─────────────────────────────────────────────────────── */}
      <div className="flex gap-3 pt-1">
        <button
          id="compress-btn"
          onClick={onCompress}
          disabled={isCompressing || (!isQualityMode && !targetKB)}
          className="btn-primary flex-1"
        >
          {isCompressing ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Compressing…
            </>
          ) : (
            <>
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd"/>
              </svg>
              Compress Image
            </>
          )}
        </button>

        <button
          id="reset-btn"
          onClick={onReset}
          disabled={isCompressing}
          className="btn-secondary px-5"
          aria-label="Upload a new image"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd"/>
          </svg>
          New Image
        </button>
      </div>
    </div>
  );
}
