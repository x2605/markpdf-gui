import { useEffect, useRef } from 'react';
import interact from 'interactjs';
import { useWatermarkStore } from '../stores/watermarkStore';
import { measureTextBox, boxHeightToFontSize, cssFontFamily } from '../utils/measureText';

export function WatermarkOverlay() {
  const overlayRef = useRef<HTMLDivElement>(null);

  const config = useWatermarkStore((s) => s.config);
  const position = useWatermarkStore((s) => s.position);
  const setPosition = useWatermarkStore((s) => s.setPosition);
  const pdfInfo = useWatermarkStore((s) => s.pdfInfo);
  const imageData = useWatermarkStore((s) => s.imageData);
  const viewScale = useWatermarkStore((s) => s.viewScale);

  // position은 pt 단위, 화면 표시는 px 단위
  const positionPx = {
    x: position.x * viewScale,
    y: position.y * viewScale,
    width: position.width * viewScale,
    height: position.height * viewScale,
  };

  // 텍스트 워터마크: fontSize/내용/폰트/여백이 바뀌면 박스 크기를 자연 크기+여백으로
  // 재계산 (fontSize → 박스 방향의 연동). 박스 리사이즈는 아래 resize 핸들러가
  // fontSize 를 역산하고, 그 결과 이 effect 가 다시 박스를 확정함.
  useEffect(() => {
    if (config.type !== 'text') return;
    let cancelled = false;
    measureTextBox(config).then(({ width, height }) => {
      if (!cancelled) setPosition({ width, height });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.type, config.content, config.fontSize, config.font, config.padding]);

  useEffect(() => {
    if (!overlayRef.current || !pdfInfo) return;

    const interactable = interact(overlayRef.current)
      .draggable({
        inertia: false,
        // resize 핸들(.rh)에서 시작한 포인터는 드래그로 취급하지 않음.
        // → 본체 어디를 잡아도 위치 이동이 됨 (기존엔 경계 전체가 resize 라 이동 불가).
        ignoreFrom: '.rh',
        modifiers: [
          interact.modifiers.restrictRect({
            restriction: 'parent',
            endOnly: true,
          }),
        ],
        listeners: {
          move: (event) => {
            const currentPos = useWatermarkStore.getState().position;
            const scale = useWatermarkStore.getState().viewScale;
            // px 이동량을 pt로 변환
            const x = currentPos.x + event.dx / scale;
            const y = currentPos.y + event.dy / scale;
            setPosition({ x, y });
          },
        },
      })
      .resizable({
        // 8개 핸들 요소에서만 크기 조절 (본체는 이동 전용)
        edges: {
          top: '.rh-top',
          bottom: '.rh-bottom',
          left: '.rh-left',
          right: '.rh-right',
        },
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
            const state = useWatermarkStore.getState();
            const scale = state.viewScale;
            const cfg = state.config;
            // px를 pt로 변환
            const x = state.position.x + event.deltaRect.left / scale;
            const y = state.position.y + event.deltaRect.top / scale;

            if (cfg.type === 'text') {
              // 텍스트: 박스 높이 변화를 fontSize 로 역산. width/height 는 위 effect 가
              // measureTextBox 로 다시 확정하므로 여기선 위치만 반영.
              const newBoxH = event.rect.height / scale;
              const fs = boxHeightToFontSize(newBoxH, cfg.padding);
              state.setConfig({ fontSize: fs });
              state.setPosition({ x, y });
            } else {
              state.setPosition({
                x,
                y,
                width: event.rect.width / scale,
                height: event.rect.height / scale,
              });
            }
          },
        },
      });

    return () => {
      interactable.unset();
    };
  }, [pdfInfo, config.type]);

  if (!pdfInfo) return null;

  const isImage = config.type === 'image' && config.content && imageData;
  const handleClass = 'rh absolute w-3 h-3 bg-blue-500 border border-white';

  return (
    <div
      ref={overlayRef}
      className="absolute cursor-move touch-none select-none"
      style={{
        left: positionPx.x,
        top: positionPx.y,
        width: positionPx.width,
        height: positionPx.height,
        transform: `rotate(${config.angle}deg)`,
        transformOrigin: 'center center',
      }}
    >
      {/* 편집 테두리 (시각용, 클릭 통과) */}
      <div className="absolute inset-0 border-2 border-blue-500 border-dashed pointer-events-none" />

      {/* Watermark content */}
      <div
        className="w-full h-full flex items-center justify-center overflow-hidden"
        style={{
          // 워터마크(배경+텍스트/이미지)에만 투명도 적용 — 편집 핸들/점선은 불투명 유지
          opacity: config.opacity,
          ...(!isImage
            ? {
                backgroundColor: config.bgEnabled ? `#${config.bgColor}` : undefined,
                border: config.borderEnabled
                  ? `${Math.max(1, config.borderWidth * viewScale)}px solid #${config.borderColor}`
                  : undefined,
                boxSizing: 'border-box' as const,
              }
            : {}),
        }}
      >
        {isImage ? (
          <img
            src={imageData!}
            alt="watermark"
            className="w-full h-full object-fill pointer-events-none"
            draggable={false}
          />
        ) : (
          <span
            className="whitespace-nowrap pointer-events-none"
            style={{
              fontFamily: cssFontFamily(config.font),
              // pt 를 px 로: 화면 스케일을 곱해 박스와 정확히 맞춤
              fontSize: `${config.fontSize * viewScale}px`,
              fontWeight: config.font.includes('bold') ? 'bold' : 'normal',
              fontStyle: config.font.includes('italic') || config.font.includes('oblique') ? 'italic' : 'normal',
              color: `#${config.color}`,
              lineHeight: 1,
            }}
          >
            {config.content || 'WATERMARK'}
          </span>
        )}
      </div>

      {/* Resize handles — 본체 위에 배치, 여기서만 크기 조절 */}
      <div className={`${handleClass} -top-1.5 -left-1.5 rh-top rh-left cursor-nw-resize`} />
      <div className={`${handleClass} -top-1.5 -right-1.5 rh-top rh-right cursor-ne-resize`} />
      <div className={`${handleClass} -bottom-1.5 -left-1.5 rh-bottom rh-left cursor-sw-resize`} />
      <div className={`${handleClass} -bottom-1.5 -right-1.5 rh-bottom rh-right cursor-se-resize`} />
      <div className={`${handleClass} -top-1.5 left-1/2 -translate-x-1/2 rh-top cursor-n-resize`} />
      <div className={`${handleClass} -bottom-1.5 left-1/2 -translate-x-1/2 rh-bottom cursor-s-resize`} />
      <div className={`${handleClass} -left-1.5 top-1/2 -translate-y-1/2 rh-left cursor-w-resize`} />
      <div className={`${handleClass} -right-1.5 top-1/2 -translate-y-1/2 rh-right cursor-e-resize`} />
    </div>
  );
}
