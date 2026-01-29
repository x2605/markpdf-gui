import { useEffect, useRef } from 'react';
import interact from 'interactjs';
import { useWatermarkStore } from '../stores/watermarkStore';

export function WatermarkOverlay() {
  const overlayRef = useRef<HTMLDivElement>(null);

  const config = useWatermarkStore((s) => s.config);
  const position = useWatermarkStore((s) => s.position);
  const setPosition = useWatermarkStore((s) => s.setPosition);
  const pdfInfo = useWatermarkStore((s) => s.pdfInfo);

  useEffect(() => {
    if (!overlayRef.current || !pdfInfo) return;

    const interactable = interact(overlayRef.current)
      .draggable({
        inertia: false,
        modifiers: [
          interact.modifiers.restrictRect({
            restriction: 'parent',
            endOnly: true,
          }),
        ],
        listeners: {
          move: (event) => {
            const x = position.x + event.dx;
            const y = position.y + event.dy;
            setPosition({ x, y });
          },
        },
      })
      .resizable({
        edges: { left: true, right: true, bottom: true, top: true },
        modifiers: [
          interact.modifiers.restrictSize({
            min: { width: 20, height: 20 },
          }),
          interact.modifiers.aspectRatio({
            ratio: 'preserve',
            enabled: config.type === 'image',
          }),
        ],
        listeners: {
          move: (event) => {
            let { x, y } = position;
            x += event.deltaRect.left;
            y += event.deltaRect.top;

            setPosition({
              x,
              y,
              width: event.rect.width,
              height: event.rect.height,
            });
          },
        },
      });

    return () => {
      interactable.unset();
    };
  }, [pdfInfo, config.type]);

  if (!pdfInfo) return null;

  const isImage = config.type === 'image' && config.content;

  return (
    <div
      ref={overlayRef}
      className="absolute cursor-move touch-none select-none"
      style={{
        left: position.x,
        top: position.y,
        width: position.width,
        height: position.height,
        opacity: config.opacity,
        transform: `rotate(${config.angle}deg)`,
        transformOrigin: 'center center',
      }}
    >
      {/* Border and resize handles */}
      <div className="absolute inset-0 border-2 border-blue-500 border-dashed">
        {/* Corner handles */}
        <div className="absolute -top-1 -left-1 w-3 h-3 bg-blue-500 cursor-nw-resize" />
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 cursor-ne-resize" />
        <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-blue-500 cursor-sw-resize" />
        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 cursor-se-resize" />
        {/* Edge handles */}
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-blue-500 cursor-n-resize" />
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-blue-500 cursor-s-resize" />
        <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-3 h-3 bg-blue-500 cursor-w-resize" />
        <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-3 h-3 bg-blue-500 cursor-e-resize" />
      </div>

      {/* Watermark content */}
      <div className="w-full h-full flex items-center justify-center overflow-hidden">
        {isImage ? (
          <img
            src={`file://${config.content}`}
            alt="watermark"
            className="max-w-full max-h-full object-contain pointer-events-none"
            draggable={false}
          />
        ) : (
          <span
            className="whitespace-nowrap pointer-events-none"
            style={{
              fontFamily: config.font.includes('times') ? 'Times New Roman' :
                         config.font.includes('courier') ? 'Courier New' : 'Helvetica',
              fontSize: `${config.fontSize}px`,
              fontWeight: config.font.includes('bold') ? 'bold' : 'normal',
              fontStyle: config.font.includes('italic') || config.font.includes('oblique') ? 'italic' : 'normal',
              color: `#${config.color}`,
            }}
          >
            {config.content || 'WATERMARK'}
          </span>
        )}
      </div>
    </div>
  );
}
