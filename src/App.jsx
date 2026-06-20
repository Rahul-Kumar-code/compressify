import { useState, useRef, useCallback } from 'react';
import Header from './components/Header';
import UploadZone from './components/UploadZone';
import CompressionControls from './components/CompressionControls';
import ImagePreview from './components/ImagePreview';
import StatsPanel from './components/StatsPanel';
import DownloadButton from './components/DownloadButton';
import ErrorBanner from './components/ErrorBanner';
import Footer from './components/Footer';
import { compressWithQuality, compressToTargetSize, validateFile } from './utils/compressor';

// Compression modes
const MODE_QUALITY = 'quality';
const MODE_TARGET = 'target';

export default function App() {
  // ── Source image ──────────────────────────────────────────────────────────
  const [sourceFile, setSourceFile]     = useState(null);
  const [sourceUrl, setSourceUrl]       = useState(null);   // object URL (revoked on change)

  // ── Compression settings ──────────────────────────────────────────────────
  const [mode, setMode]                 = useState(MODE_QUALITY);
  const [quality, setQuality]           = useState(80);      // 1–100
  const [targetKB, setTargetKB]         = useState('');

  // ── Result state ──────────────────────────────────────────────────────────
  const [result, setResult]             = useState(null);    // CompressionResult | null
  const [progress, setProgress]         = useState(0);       // 0–1 during target-size mode
  const [isCompressing, setIsCompressing] = useState(false);

  // ── Error state ───────────────────────────────────────────────────────────
  const [error, setError]               = useState(null);

  // Abort controller ref for cancellable compression
  const abortRef = useRef(null);

  // ── Cleanup helpers ───────────────────────────────────────────────────────
  const clearResult = useCallback(() => {
    if (result?.objectUrl) URL.revokeObjectURL(result.objectUrl);
    setResult(null);
    setProgress(0);
  }, [result]);

  const clearSource = useCallback(() => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    setSourceUrl(null);
    setSourceFile(null);
  }, [sourceUrl]);

  // ── File selection ────────────────────────────────────────────────────────
  const handleFileSelect = useCallback((file) => {
    setError(null);
    try {
      validateFile(file);
    } catch (err) {
      setError(err.message);
      return;
    }

    // Clean up previous state
    clearResult();
    clearSource();
    abortRef.current?.abort();

    setSourceFile(file);
    setSourceUrl(URL.createObjectURL(file));
  }, [clearResult, clearSource]);

  // ── Compress ──────────────────────────────────────────────────────────────
  const handleCompress = useCallback(async () => {
    if (!sourceFile) return;

    // Abort any in-flight compression
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    clearResult();
    setIsCompressing(true);
    setProgress(0);

    try {
      let res;

      if (mode === MODE_QUALITY) {
        setProgress(0.3);
        res = await compressWithQuality(sourceFile, quality / 100, controller.signal);
        setProgress(1);
      } else {
        const kb = parseFloat(targetKB);
        if (!Number.isFinite(kb) || kb <= 0) {
          throw new Error('Please enter a valid target size (e.g. 150).');
        }
        res = await compressToTargetSize(
          sourceFile,
          kb,
          (p) => setProgress(p),
          controller.signal
        );
      }

      setResult(res);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Compression failed. Please try again.');
      }
    } finally {
      setIsCompressing(false);
    }
  }, [sourceFile, mode, quality, targetKB, clearResult]);

  // ── Reset ─────────────────────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    clearResult();
    clearSource();
    setError(null);
    setMode(MODE_QUALITY);
    setQuality(80);
    setTargetKB('');
  }, [clearResult, clearSource]);

  return (
    <div className="min-h-screen bg-space flex flex-col">
      {/* Ambient background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="blob blob-violet" />
        <div className="blob blob-cyan" />
        <div className="blob blob-indigo" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Error banner */}
          {error && (
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
          )}

          {/* Upload zone — always visible until image chosen */}
          {!sourceFile ? (
            <UploadZone onFileSelect={handleFileSelect} />
          ) : (
            <>
              {/* Compression controls */}
              <CompressionControls
                mode={mode}
                onModeChange={(m) => { setMode(m); clearResult(); }}
                quality={quality}
                onQualityChange={(q) => { setQuality(q); clearResult(); }}
                targetKB={targetKB}
                onTargetKBChange={(v) => { setTargetKB(v); clearResult(); }}
                isCompressing={isCompressing}
                onCompress={handleCompress}
                onReset={handleReset}
                progress={progress}
              />

              {/* Image previews */}
              <ImagePreview
                sourceUrl={sourceUrl}
                sourceFile={sourceFile}
                result={result}
                isCompressing={isCompressing}
              />

              {/* Stats + Download */}
              {result && (
                <>
                  <StatsPanel
                    sourceFile={sourceFile}
                    result={result}
                    targetKB={mode === MODE_TARGET ? parseFloat(targetKB) : null}
                  />
                  <DownloadButton result={result} sourceFile={sourceFile} />
                </>
              )}
            </>
          )}
        </main>

        <Footer />
      </div>
    </div>
  );
}
