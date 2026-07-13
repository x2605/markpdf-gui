import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { useWatermarkStore } from '../stores/watermarkStore';

// Set worker path (PDF.js 4.x uses .mjs extension)
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.mjs`;

interface PDFViewerProps {
  children?: React.ReactNode;
}

export function PDFViewer({ children }: PDFViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [pageDimensions, setPageDimensions] = useState({ width: 0, height: 0 });
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = 100%
  const [renderedZoom, setRenderedZoom] = useState(1); // 실제 렌더링된 줌 레벨
  const renderTimeoutRef = useRef<number | null>(null);

  const pdfInfo = useWatermarkStore((s) => s.pdfInfo);
  const pdfData = useWatermarkStore((s) => s.pdfData);
  const currentPage = useWatermarkStore((s) => s.currentPage);
  const setViewScale = useWatermarkStore((s) => s.setViewScale);
  const setViewportSize = useWatermarkStore((s) => s.setViewportSize);

  // 마우스 휠로 확대/축소 (Shift + 휠)
  const handleWheel = (e: React.WheelEvent) => {
    if (e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoomLevel(prev => Math.max(0.25, Math.min(4, prev + delta)));
    }
  };

  // 줌 레벨 변경 시 debounce하여 렌더링
  useEffect(() => {
    if (renderTimeoutRef.current) {
      clearTimeout(renderTimeoutRef.current);
    }
    renderTimeoutRef.current = window.setTimeout(() => {
      setRenderedZoom(zoomLevel);
    }, 150);
    return () => {
      if (renderTimeoutRef.current) {
        clearTimeout(renderTimeoutRef.current);
      }
    };
  }, [zoomLevel]);

  useEffect(() => {
    if (!pdfInfo?.path || !pdfData || !canvasRef.current) return;

    const renderPage = async () => {
      try {
        // Load PDF from base64 data (Wails WebView cannot access file:// protocol)
        const binaryData = atob(pdfData);
        const bytes = new Uint8Array(binaryData.length);
        for (let i = 0; i < binaryData.length; i++) {
          bytes[i] = binaryData.charCodeAt(i);
        }
        const loadingTask = pdfjsLib.getDocument({ data: bytes });
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(currentPage);

        const canvas = canvasRef.current!;
        const context = canvas.getContext('2d')!;

        // Calculate scale to fit container
        const container = containerRef.current!;
        const containerWidth = container.clientWidth - 40;
        const containerHeight = container.clientHeight - 40;

        const viewport = page.getViewport({ scale: 1 });
        const scaleX = containerWidth / viewport.width;
        const scaleY = containerHeight / viewport.height;
        const baseScale = Math.min(scaleX, scaleY, 1.5);
        const newScale = baseScale * renderedZoom;

        setScale(newScale);
        setViewScale(newScale);
        // viewport 크기는 pt 단위 (scale=1)
        setViewportSize({ width: viewport.width, height: viewport.height });

        const scaledViewport = page.getViewport({ scale: newScale });

        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;

        setPageDimensions({
          width: scaledViewport.width,
          height: scaledViewport.height,
        });

        await page.render({
          canvasContext: context,
          viewport: scaledViewport,
        }).promise;
      } catch (error) {
        console.error('Error rendering PDF:', error);
      }
    };

    renderPage();
  }, [pdfInfo?.path, pdfData, currentPage, renderedZoom, setViewScale, setViewportSize]);

  if (!pdfInfo) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100 text-gray-500">
        <div className="text-center">
          <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="mt-4 text-lg">PDF 파일을 열어주세요</p>
          <p className="text-sm text-gray-400">파일 → 열기 또는 Ctrl+O</p>
        </div>
      </div>
    );
  }

  const displayScale = zoomLevel / renderedZoom;
  const displayWidth = pageDimensions.width * displayScale;
  const displayHeight = pageDimensions.height * displayScale;

  const clampZoom = (z: number) => Math.max(0.25, Math.min(4, Math.round(z * 100) / 100));

  return (
    <div className="flex-1 relative flex flex-col overflow-hidden">
      <div ref={containerRef} className="flex-1 bg-gray-200 overflow-auto p-5" onWheel={handleWheel}>
        <div
          className="flex items-center justify-center"
          style={{
            minWidth: '100%',
            minHeight: '100%',
            width: displayWidth > 0 ? `max(100%, ${displayWidth + 40}px)` : '100%',
            height: displayHeight > 0 ? `max(100%, ${displayHeight + 40}px)` : '100%',
          }}
        >
          <div
            className="relative bg-white shadow-lg"
            style={{
              width: pageDimensions.width,
              height: pageDimensions.height,
              transform: `scale(${displayScale})`,
              transformOrigin: 'center center',
            }}
          >
            <canvas ref={canvasRef} className="block" />
            {children}
          </div>
        </div>
      </div>

      {/* Zoom controls (Shift+휠 로도 조절 가능) */}
      <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-white/95 rounded-lg shadow-lg px-3 py-1.5 border border-gray-200">
        <button
          className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-100 text-gray-700 text-lg leading-none"
          onClick={() => setZoomLevel((z) => clampZoom(z - 0.1))}
          title="축소"
        >
          −
        </button>
        <input
          type="range"
          min={0.25}
          max={4}
          step={0.05}
          value={zoomLevel}
          onChange={(e) => setZoomLevel(Number(e.target.value))}
          className="w-28"
          title="확대/축소"
        />
        <button
          className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-100 text-gray-700 text-lg leading-none"
          onClick={() => setZoomLevel((z) => clampZoom(z + 0.1))}
          title="확대"
        >
          +
        </button>
        <span className="text-xs text-gray-600 w-10 text-center tabular-nums">{Math.round(zoomLevel * 100)}%</span>
        <button
          className="text-xs text-gray-500 hover:text-gray-800 px-1"
          onClick={() => setZoomLevel(1)}
          title="100%로 재설정"
        >
          100%
        </button>
      </div>
    </div>
  );
}
