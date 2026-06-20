import { formatBytes, reductionPercent, reductionPercentValue } from '../utils/formatters';

/**
 * StatsPanel.jsx — Grid of stats cards: original, target, compressed, reduction.
 */
export default function StatsPanel({ sourceFile, result, targetKB }) {
  const originalBytes  = sourceFile?.size ?? 0;
  const compressedBytes = result?.sizeBytes ?? 0;
  const reduction      = reductionPercentValue(originalBytes, compressedBytes);
  const reductionStr   = reductionPercent(originalBytes, compressedBytes);

  // Colour-code the reduction
  const reductionColor =
    reduction >= 60 ? 'text-emerald-400' :
    reduction >= 30 ? 'text-cyan-400'    :
    reduction >= 10 ? 'text-violet-400'  :
                      'text-slate-400';

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Warning / info message from compressor */}
      {result?.warning && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-sm text-amber-300">
          <svg viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-400" aria-hidden="true">
            <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd"/>
          </svg>
          <span className="leading-relaxed">{result.warning}</span>
        </div>
      )}

      {/* Stats grid */}
      <div className={`grid gap-3 ${targetKB ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3'}`}>
        <StatCard
          label="Original"
          value={formatBytes(originalBytes)}
          sub={`${(originalBytes / 1024).toFixed(1)} KB`}
          icon={
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd"/>
            </svg>
          }
          iconColor="text-slate-400"
        />

        {targetKB && (
          <StatCard
            label="Target"
            value={`${targetKB} KB`}
            sub={result.achievedTarget ? '✓ Achieved' : '✗ Not reached'}
            icon={
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
              </svg>
            }
            iconColor={result.achievedTarget ? 'text-emerald-400' : 'text-amber-400'}
            subColor={result.achievedTarget ? 'text-emerald-400' : 'text-amber-400'}
          />
        )}

        <StatCard
          label="Compressed"
          value={formatBytes(compressedBytes)}
          sub={`${(compressedBytes / 1024).toFixed(1)} KB`}
          icon={
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
              <path fillRule="evenodd" d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm4.707 4.707a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L8.414 11H11a3 3 0 013 3 1 1 0 102 0 5 5 0 00-5-5H8.414l1.293-1.293z" clipRule="evenodd"/>
            </svg>
          }
          iconColor="text-violet-400"
        />

        <StatCard
          label="Saved"
          value={reductionStr}
          sub={`${formatBytes(originalBytes - compressedBytes)} smaller`}
          icon={
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
              <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd"/>
            </svg>
          }
          iconColor={reductionColor}
          valueColor={reductionColor}
        />
      </div>

      {/* Mini quality tag */}
      {result?.quality != null && (
        <p className="text-xs text-slate-500 text-center">
          Compressed at quality{' '}
          <span className="text-slate-300 font-medium">
            {Math.round(result.quality * 100)}%
          </span>
          {result.convertedFromPng && (
            <> · <span className="text-amber-400">PNG → JPEG</span></>
          )}
        </p>
      )}
    </div>
  );
}

// ── Internal stat card ──────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon, iconColor = 'text-slate-400', valueColor, subColor }) {
  return (
    <div className="stat-card">
      <div className={`${iconColor} mb-1`}>{icon}</div>
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`text-xl font-bold leading-tight ${valueColor ?? 'text-white'}`}>{value}</p>
      {sub && (
        <p className={`text-xs mt-0.5 ${subColor ?? 'text-slate-500'}`}>{sub}</p>
      )}
    </div>
  );
}
