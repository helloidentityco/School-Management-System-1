import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  X,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import {
  formatFileSize,
  isDirectViewableUrl,
  loadPdfSourceBytes,
} from '../../lib/pdf-utils';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface PdfViewerDocument {
  fileName: string;
  fileSize?: number;
  dataUrl?: string;
  blob?: Blob;
  url?: string;
  subtitle?: string;
}

interface PdfViewerModalProps {
  document: PdfViewerDocument | null;
  onClose: () => void;
}

type PdfZoomOption = 'fit' | '0.75' | '1' | '1.25' | '1.5' | '2';

const ZOOM_OPTIONS: { id: PdfZoomOption; label: string }[] = [
  { id: 'fit', label: 'Fit' },
  { id: '0.75', label: '75%' },
  { id: '1', label: '100%' },
  { id: '1.25', label: '125%' },
  { id: '1.5', label: '150%' },
  { id: '2', label: '200%' },
];

type ViewerStatus = 'idle' | 'loading' | 'ready' | 'fallback' | 'error';

interface ViewerResolvedState {
  status: ViewerStatus;
  viewUrl: string | null;
  resolvedSize: number | undefined;
  numPages: number;
  message: string;
}

const INITIAL_VIEWER_STATE: ViewerResolvedState = {
  status: 'idle',
  viewUrl: null,
  resolvedSize: undefined,
  numPages: 0,
  message: '',
};

function isCancellationError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const name = 'name' in err ? String((err as { name?: unknown }).name) : '';
  return name === 'RenderingCancelledException' || name === 'AbortException' || name === 'AbortError';
}

function getFriendlyPdfError(err: unknown): string {
  if (!err || typeof err !== 'object') {
    return 'Unable to render this PDF inline. You can open it in a new tab or download it below.';
  }
  const name = 'name' in err ? String((err as { name?: unknown }).name) : '';
  const message = 'message' in err ? String((err as { message?: unknown }).message) : '';
  if (name === 'PasswordException') {
    return 'This PDF is password-protected and cannot be previewed inline.';
  }
  if (name === 'InvalidPDFException') {
    return 'This PDF file appears invalid or corrupted.';
  }
  if (name === 'MissingPDFException') {
    return 'The attached PDF file could not be found.';
  }
  if (message.toLowerCase().includes('worker')) {
    return 'Inline PDF rendering is unavailable in this browser context.';
  }
  return 'Inline preview could not render this document.';
}

export function PdfViewerModal({ document: pdfDoc, onClose }: PdfViewerModalProps) {
  const [zoomOption, setZoomOption] = useState<PdfZoomOption>('fit');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);
  const [pageRenderError, setPageRenderError] = useState<string>('');
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [viewerState, setViewerState] = useState<ViewerResolvedState>(INITIAL_VIEWER_STATE);

  const pdfProxyRef = useRef<PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Track viewport width so "Fit" zoom scales cleanly across modal/screen sizes
  useEffect(() => {
    if (!pdfDoc) return;
    const node = scrollContainerRef.current;
    if (!node) return;

    const updateWidth = () => {
      const next = Math.max(240, node.clientWidth - 48);
      setContainerWidth((prev) => (Math.abs(prev - next) >= 4 ? next : prev));
    };

    updateWidth();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, [pdfDoc, viewerState.status]);

  // Decode source, create/revoke object URL, and load PDF document via PDF.js (no <object>/<iframe>)
  useEffect(() => {
    if (!pdfDoc) {
      setViewerState(INITIAL_VIEWER_STATE);
      setCurrentPage(1);
      setPageRenderError('');
      setIsRenderingPage(false);
      return;
    }

    let cancelled = false;
    let createdObjectUrl: string | null = null;
    let activeLoadingTask: ReturnType<typeof pdfjsLib.getDocument> | null = null;
    let activePdfProxy: PDFDocumentProxy | null = null;
    const abortController = new AbortController();

    setZoomOption('fit');
    setCurrentPage(1);
    setPageRenderError('');
    setIsRenderingPage(false);
    setViewerState({
      status: 'loading',
      viewUrl: null,
      resolvedSize: pdfDoc.fileSize,
      numPages: 0,
      message: '',
    });

    const load = async () => {
      const sourceResult = await loadPdfSourceBytes(
        {
          dataUrl: pdfDoc.dataUrl,
          blob: pdfDoc.blob,
          url: pdfDoc.url,
        },
        abortController.signal
      );

      if (cancelled) return;

      if (!sourceResult.ok) {
        const directUrl = isDirectViewableUrl(pdfDoc.url) ? pdfDoc.url.trim() : null;
        if (directUrl) {
          setViewerState({
            status: 'fallback',
            viewUrl: directUrl,
            resolvedSize: pdfDoc.fileSize,
            numPages: 0,
            message: sourceResult.error,
          });
          return;
        }
        setViewerState({
          status: 'error',
          viewUrl: null,
          resolvedSize: pdfDoc.fileSize,
          numPages: 0,
          message: sourceResult.error,
        });
        return;
      }

      createdObjectUrl = URL.createObjectURL(sourceResult.blob);
      const resolvedSize =
        typeof pdfDoc.fileSize === 'number' && pdfDoc.fileSize > 0
          ? pdfDoc.fileSize
          : sourceResult.byteLength;

      try {
        // Slice bytes so PDF.js worker transfer cannot detach/empty the source buffer
        const workerBytes = sourceResult.bytes.slice();
        activeLoadingTask = pdfjsLib.getDocument({
          data: workerBytes,
        });

        const proxy = await activeLoadingTask.promise;
        if (cancelled) {
          await proxy.cleanup().catch(() => undefined);
          return;
        }

        activePdfProxy = proxy;
        pdfProxyRef.current = proxy;

        setViewerState({
          status: 'ready',
          viewUrl: createdObjectUrl,
          resolvedSize,
          numPages: proxy.numPages,
          message: '',
        });
      } catch (err) {
        if (cancelled || isCancellationError(err)) return;
        setViewerState({
          status: 'fallback',
          viewUrl: createdObjectUrl,
          resolvedSize,
          numPages: 0,
          message: getFriendlyPdfError(err),
        });
      }
    };

    void load();

    return () => {
      cancelled = true;
      abortController.abort();

      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore already completed render tasks
        }
        renderTaskRef.current = null;
      }

      if (activePdfProxy) {
        void activePdfProxy.cleanup().catch(() => undefined);
      }

      if (activeLoadingTask) {
        void activeLoadingTask.destroy().catch(() => undefined);
      }
      pdfProxyRef.current = null;

      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [pdfDoc]);

  // Render the active PDF page onto the HTML5 <canvas> with crisp HiDPI scaling
  useEffect(() => {
    if (!pdfDoc || viewerState.status !== 'ready') return;
    const proxy = pdfProxyRef.current;
    const canvas = canvasRef.current;
    if (!proxy || !canvas) return;

    let cancelled = false;
    const pageNum = Math.min(Math.max(1, currentPage), Math.max(1, proxy.numPages));

    setIsRenderingPage(true);
    setPageRenderError('');

    const renderPage = async () => {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore
        }
        renderTaskRef.current = null;
      }

      try {
        const page = await proxy.getPage(pageNum);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const availableWidth =
          containerWidth > 0
            ? containerWidth
            : Math.max(240, (scrollContainerRef.current?.clientWidth ?? 860) - 48);

        const cssScale =
          zoomOption === 'fit'
            ? Math.min(2.2, Math.max(0.5, availableWidth / baseViewport.width))
            : Number(zoomOption);

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssViewport = page.getViewport({ scale: cssScale });
        const renderViewport = page.getViewport({ scale: cssScale * dpr });

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Unable to initialize canvas rendering context.');
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const task = page.render({
          canvas,
          canvasContext: ctx,
          viewport: renderViewport,
        });
        renderTaskRef.current = task;

        await task.promise;
        if (cancelled) return;
        renderTaskRef.current = null;
        setIsRenderingPage(false);
      } catch (err) {
        if (cancelled || isCancellationError(err)) return;
        renderTaskRef.current = null;
        setIsRenderingPage(false);
        setPageRenderError(getFriendlyPdfError(err));
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore
        }
        renderTaskRef.current = null;
      }
    };
  }, [pdfDoc, viewerState.status, currentPage, zoomOption, containerWidth]);

  // Keyboard shortcuts: Escape closes modal, Left/Right arrows navigate pages
  useEffect(() => {
    if (!pdfDoc) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
        return;
      }
      if (viewerState.status === 'ready' && viewerState.numPages > 1) {
        if (e.key === 'ArrowLeft') {
          setCurrentPage((prev) => Math.max(1, prev - 1));
        } else if (e.key === 'ArrowRight') {
          setCurrentPage((prev) => Math.min(viewerState.numPages, prev + 1));
        }
      }
    };
    window.document.addEventListener('keydown', handleKeyDown, true);
    return () => window.document.removeEventListener('keydown', handleKeyDown, true);
  }, [pdfDoc, onClose, viewerState.status, viewerState.numPages]);

  if (!pdfDoc || typeof window === 'undefined') return null;

  const activeViewUrl = viewerState.viewUrl;
  const downloadHref = activeViewUrl ?? pdfDoc.dataUrl ?? pdfDoc.url ?? undefined;
  const displayFileSize = viewerState.resolvedSize ?? pdfDoc.fileSize;
  const canOpenOrDownload = viewerState.status === 'ready' || viewerState.status === 'fallback';
  const hasMultiplePages = viewerState.status === 'ready' && viewerState.numPages > 1;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-viewer-modal-title"
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="fixed inset-0 bg-[#000000]/65 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="pdf-viewer-modal-title"
                className="truncate font-display text-sm font-bold text-[#000000]"
                title={pdfDoc.fileName}
              >
                {pdfDoc.fileName}
              </h2>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {pdfDoc.subtitle ? pdfDoc.subtitle : 'PDF Document'}
                {typeof displayFileSize === 'number' && displayFileSize > 0 && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="font-mono tabular-nums">
                      {formatFileSize(displayFileSize)}
                    </span>
                  </>
                )}
                {viewerState.status === 'ready' && viewerState.numPages > 0 && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="font-mono tabular-nums">
                      {viewerState.numPages} {viewerState.numPages === 1 ? 'page' : 'pages'}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {viewerState.status === 'ready' && (
              <div
                role="group"
                aria-label="PDF zoom level"
                className="hidden md:inline-flex items-center rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-0.5"
              >
                {ZOOM_OPTIONS.map((opt) => {
                  const active = zoomOption === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setZoomOption(opt.id)}
                      aria-pressed={active}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0023BC] text-white'
                          : 'text-slate-600 hover:text-[#000000]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}

            {activeViewUrl && canOpenOrDownload && (
              <a
                href={activeViewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0023BC]/30 bg-[#EEF2FF] px-3 text-xs font-semibold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white whitespace-nowrap"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open in Tab</span>
              </a>
            )}

            {downloadHref && canOpenOrDownload && (
              <a
                href={downloadHref}
                download={pdfDoc.fileName}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3.5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Download PDF</span>
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF viewer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#000000]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Viewer Body — pure HTML5 canvas renderer via PDF.js (never triggers Chrome iframe/object blocks) */}
        <div
          ref={scrollContainerRef}
          className="relative flex-1 overflow-auto bg-[#F4F6FC]"
        >
          {viewerState.status === 'loading' && (
            <div className="flex h-full flex-col items-center justify-center gap-2.5 p-6">
              <Loader2 className="h-6 w-6 animate-spin text-[#0023BC]" />
              <p className="text-xs font-semibold text-slate-700">Rendering PDF preview...</p>
            </div>
          )}

          {viewerState.status === 'error' && (
            <div className="flex h-full items-center justify-center p-6">
              <div className="max-w-md rounded-xl border border-rose-200 bg-white p-6 text-center shadow-sm">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <h3 className="mt-3 font-display text-sm font-bold text-[#000000]">
                  Unable to Preview PDF
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {viewerState.message}
                </p>
                <div className="mt-5 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-9 items-center rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white hover:bg-[#171717]"
                  >
                    Close Viewer
                  </button>
                </div>
              </div>
            </div>
          )}

          {(viewerState.status === 'fallback' || (viewerState.status === 'ready' && pageRenderError)) && (
            <div className="flex h-full items-center justify-center p-6">
              <div className="w-full max-w-md rounded-xl border border-[#D4D8E8] bg-white p-6 text-center shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
                  <FileText className="h-6 w-6" />
                </div>
                <h3
                  className="mt-3 truncate font-display text-sm font-bold text-[#000000]"
                  title={pdfDoc.fileName}
                >
                  {pdfDoc.fileName}
                </h3>
                {typeof displayFileSize === 'number' && displayFileSize > 0 && (
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                    PDF Document · {formatFileSize(displayFileSize)}
                  </p>
                )}
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {pageRenderError || viewerState.message} Open the document in a new tab or download
                  it directly to view all pages.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  {activeViewUrl && (
                    <a
                      href={activeViewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open in New Tab</span>
                    </a>
                  )}
                  {downloadHref && (
                    <a
                      href={downloadHref}
                      download={pdfDoc.fileName}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5 stroke-[2.5]" />
                      <span>Download PDF</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {viewerState.status === 'ready' && !pageRenderError && (
            <div className="flex min-h-full items-start justify-center p-4 sm:p-6">
              <div className="relative rounded-lg border border-[#D4D8E8] bg-white shadow-sm">
                <canvas
                  ref={canvasRef}
                  aria-label={`Page ${currentPage} of ${pdfDoc.fileName}`}
                  className="block rounded-lg"
                />
                {isRenderingPage && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-white/60">
                    <Loader2 className="h-5 w-5 animate-spin text-[#0023BC]" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-white px-5 py-2.5 text-xs text-slate-600">
          {hasMultiplePages ? (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <span className="px-2 font-mono text-xs font-semibold text-[#000000] tabular-nums">
                Page {currentPage} / {viewerState.numPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(viewerState.numPages, p + 1))}
                disabled={currentPage >= viewerState.numPages}
                aria-label="Next page"
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <span>
              {viewerState.status === 'error'
                ? 'Attach a valid .pdf file (up to 2 MB) to preview it inline.'
                : viewerState.status === 'ready'
                ? 'Rendered inline with PDF.js canvas viewer.'
                : 'Use Open in Tab or Download PDF to inspect the full file.'}
            </span>
          )}

          <div className="flex items-center gap-3">
            {viewerState.status === 'ready' && (
              <div className="inline-flex items-center gap-1 md:hidden">
                {ZOOM_OPTIONS.filter((o) => o.id === 'fit' || o.id === '1' || o.id === '1.5').map(
                  (opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setZoomOption(opt.id)}
                      className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                        zoomOption === opt.id
                          ? 'bg-[#0023BC] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                )}
              </div>
            )}
            <span className="font-mono text-[11px] text-slate-500">PDF · Local Workspace</span>
          </div>
        </div>
      </div>
    </div>,
    window.document.body
  );
}
