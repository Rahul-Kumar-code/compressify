/**
 * Footer.jsx — Creator credits and "Built for Digital Heroes" CTA.
 */
export default function Footer() {
  return (
    <footer className="w-full mt-12 border-t border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Creator info */}
          <div className="flex flex-col items-center sm:items-start gap-1 text-center sm:text-left">
            <p className="text-sm font-semibold text-white">
              Rahul Kumar
            </p>
            <a
              href="mailto:rk0505469@gmail.com"
              className="text-sm text-slate-400 hover:text-cyan-400 transition-colors duration-200"
            >
              rk0505469@gmail.com
            </a>
            <p className="text-xs text-slate-600 mt-1">
              © {new Date().getFullYear()} Compressify · All rights reserved
            </p>
          </div>

          {/* Digital Heroes CTA */}
          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            id="digital-heroes-btn"
            className="btn-hero whitespace-nowrap"
          >
            {/* Sparkle icon */}
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
            </svg>
            Built for Digital Heroes
          </a>
        </div>
      </div>
    </footer>
  );
}
