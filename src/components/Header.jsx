/**
 * Header.jsx — App logo, tagline, and privacy badge.
 */
export default function Header() {
  return (
    <header className="w-full pt-8 pb-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Logo + tagline */}
        <div className="flex flex-col items-center sm:items-start gap-1">
          <div className="flex items-center gap-3">
            {/* Icon */}
            <div className="relative w-10 h-10 flex items-center justify-center">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 blur-sm opacity-70" />
              <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-glow-violet">
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" aria-hidden="true">
                  <path d="M4 16l4-4 4 4 4-8 4 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <rect x="2" y="3" width="20" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </div>
            </div>

            <h1 className="text-3xl font-black tracking-tight gradient-text">Compressify</h1>
          </div>
          <p className="text-sm text-slate-400 font-medium">
            Browser-native image compression — fast, private, free
          </p>
        </div>

        {/* Privacy badge */}
        <div className="flex items-center gap-2 glass px-4 py-2 text-xs text-slate-300">
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-cyan-400 flex-shrink-0" aria-hidden="true">
            <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd"/>
          </svg>
          <span>100% client-side · No uploads · No servers</span>
        </div>
      </div>
    </header>
  );
}
