import { useWatermarkStore } from '../stores/watermarkStore';
import { OpenImageDialog, ReadImageFile } from '../../wailsjs/go/main/App';

// 1 pt = 25.4/72 mm
const PT_TO_MM = 25.4 / 72;

interface SpinInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
}

function SpinInput({ label, value, onChange, min = 0, step = 1 }: SpinInputProps) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-xs text-gray-600 w-6">{label}</span>
      <div className="flex items-center border border-gray-300 rounded">
        <button
          className="px-1.5 py-0.5 text-gray-600 hover:bg-gray-100 border-r border-gray-300"
          onClick={() => onChange(Math.max(min, value - step))}
        >
          -
        </button>
        <input
          type="number"
          value={Math.round(value)}
          onChange={(e) => onChange(Math.max(min, Number(e.target.value)))}
          className="w-14 text-center text-xs py-0.5 border-none focus:outline-none"
          min={min}
          step={step}
        />
        <button
          className="px-1.5 py-0.5 text-gray-600 hover:bg-gray-100 border-l border-gray-300"
          onClick={() => onChange(value + step)}
        >
          +
        </button>
      </div>
    </div>
  );
}

const fontOptions = [
  { value: 'helvetica', label: 'Helvetica' },
  { value: 'helvetica_bold', label: 'Helvetica Bold' },
  { value: 'times', label: 'Times' },
  { value: 'times_bold', label: 'Times Bold' },
  { value: 'courier', label: 'Courier' },
  { value: 'courier_bold', label: 'Courier Bold' },
];

export function ControlPanel() {
  const config = useWatermarkStore((s) => s.config);
  const position = useWatermarkStore((s) => s.position);
  const setConfig = useWatermarkStore((s) => s.setConfig);
  const setPosition = useWatermarkStore((s) => s.setPosition);
  const setImageData = useWatermarkStore((s) => s.setImageData);
  const pdfInfo = useWatermarkStore((s) => s.pdfInfo);

  // position은 pt 단위, mm로 변환해서 표시
  const ptToMm = (pt: number) => pt * PT_TO_MM;

  const handleSelectImage = async () => {
    try {
      const path = await OpenImageDialog();
      if (path) {
        const imageData = await ReadImageFile(path);
        setConfig({ type: 'image', content: path });
        setImageData(imageData);

        // 이미지 원본 크기를 가져와서 position 설정
        const img = new Image();
        img.onload = () => {
          // 이미지 크기를 px에서 pt로 변환 (72 DPI 기준)
          // 실제로는 이미지 DPI를 알 수 없으므로 적절한 기본 크기로 스케일
          const maxSize = 200; // pt 기준 최대 크기
          const aspectRatio = img.width / img.height;

          let width: number, height: number;
          if (aspectRatio >= 1) {
            width = maxSize;
            height = maxSize / aspectRatio;
          } else {
            height = maxSize;
            width = maxSize * aspectRatio;
          }

          setPosition({ width, height });
        };
        img.src = imageData;
      }
    } catch (error) {
      console.error('Error selecting image:', error);
    }
  };

  return (
    <div className="w-72 bg-white border-l border-gray-200 p-4 overflow-y-auto">
      <h2 className="text-lg font-semibold mb-4">워터마크 설정</h2>

      {/* Type selector */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">종류</label>
        <div className="flex gap-2">
          <button
            className={`flex-1 py-2 px-3 rounded text-sm ${
              config.type === 'text' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'
            }`}
            onClick={() => setConfig({ type: 'text' })}
          >
            텍스트
          </button>
          <button
            className={`flex-1 py-2 px-3 rounded text-sm ${
              config.type === 'image' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'
            }`}
            onClick={() => setConfig({ type: 'image' })}
          >
            이미지
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {config.type === 'text' ? '텍스트' : '이미지'}
        </label>
        {config.type === 'text' ? (
          <input
            type="text"
            value={config.content}
            onChange={(e) => setConfig({ content: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            placeholder="워터마크 텍스트"
          />
        ) : (
          <button
            onClick={handleSelectImage}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-3 rounded text-sm text-left truncate"
          >
            {config.content ? config.content.split(/[/\\]/).pop() : '이미지 선택...'}
          </button>
        )}
      </div>

      {/* Text options */}
      {config.type === 'text' && (
        <>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">폰트</label>
            <select
              value={config.font}
              onChange={(e) => setConfig({ font: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            >
              {fontOptions.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">폰트 크기 (pt)</label>
            <input
              type="number"
              step={1}
              value={config.fontSize}
              onChange={(e) => {
                const v = Number(e.target.value);
                setConfig({ fontSize: v > 0 ? v : 0.1 });
              }}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
            <p className="text-xs text-gray-400 mt-1">하한·상한 없음 (박스 드래그로도 조절됨)</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">색상</label>
            <input
              type="color"
              value={`#${config.color}`}
              onChange={(e) => setConfig({ color: e.target.value.slice(1) })}
              className="w-full h-10 rounded cursor-pointer"
            />
          </div>

          {/* 배경 */}
          <div className="mb-4">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <input
                type="checkbox"
                checked={config.bgEnabled}
                onChange={(e) => setConfig({ bgEnabled: e.target.checked })}
                className="rounded"
              />
              <span>배경</span>
            </label>
            {config.bgEnabled && (
              <input
                type="color"
                value={`#${config.bgColor}`}
                onChange={(e) => setConfig({ bgColor: e.target.value.slice(1) })}
                className="w-full h-8 rounded cursor-pointer"
              />
            )}
          </div>

          {/* 테두리 */}
          <div className="mb-4">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <input
                type="checkbox"
                checked={config.borderEnabled}
                onChange={(e) => setConfig({ borderEnabled: e.target.checked })}
                className="rounded"
              />
              <span>테두리</span>
            </label>
            {config.borderEnabled && (
              <div className="space-y-2">
                <input
                  type="color"
                  value={`#${config.borderColor}`}
                  onChange={(e) => setConfig({ borderColor: e.target.value.slice(1) })}
                  className="w-full h-8 rounded cursor-pointer"
                />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">두께</span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={config.borderWidth}
                    onChange={(e) => setConfig({ borderWidth: Math.max(0, Number(e.target.value)) })}
                    className="w-20 border border-gray-300 rounded px-2 py-1 text-xs"
                  />
                  <span className="text-xs text-gray-500">pt</span>
                </div>
              </div>
            )}
          </div>

          {/* 여백 */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">여백 (padding)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                step={1}
                value={config.padding}
                onChange={(e) => setConfig({ padding: Math.max(0, Number(e.target.value)) })}
                className="w-20 border border-gray-300 rounded px-2 py-1 text-xs"
              />
              <span className="text-xs text-gray-500">pt</span>
            </div>
          </div>
        </>
      )}

      {/* Common options */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          투명도: {Math.round(config.opacity * 100)}%
        </label>
        <input
          type="range"
          min="0"
          max="100"
          value={config.opacity * 100}
          onChange={(e) => setConfig({ opacity: Number(e.target.value) / 100 })}
          className="w-full"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          회전: {config.angle}°
        </label>
        <input
          type="range"
          min="0"
          max="360"
          value={config.angle}
          onChange={(e) => setConfig({ angle: Number(e.target.value) })}
          className="w-full"
        />
      </div>

      {/* Position controls */}
      <div className="mb-4 p-3 bg-gray-50 rounded">
        <label className="block text-sm font-medium text-gray-700 mb-2">위치 및 크기 (pt)</label>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <SpinInput
            label="X"
            value={position.x}
            onChange={(v) => setPosition({ x: v })}
          />
          <SpinInput
            label="Y"
            value={position.y}
            onChange={(v) => setPosition({ y: v })}
          />
          <SpinInput
            label="W"
            value={position.width}
            onChange={(v) => setPosition({ width: v })}
            min={10}
          />
          <SpinInput
            label="H"
            value={position.height}
            onChange={(v) => setPosition({ height: v })}
            min={10}
          />
        </div>

        {/* Size in mm (reference only) */}
        <div className="pt-2 border-t border-gray-200">
          <label className="block text-xs text-gray-500 mb-1">mm 환산 (참고용)</label>
          <div className="grid grid-cols-2 gap-1 text-xs text-gray-500">
            <div>X: {ptToMm(position.x).toFixed(1)}</div>
            <div>Y: {ptToMm(position.y).toFixed(1)}</div>
            <div>W: {ptToMm(position.width).toFixed(1)}</div>
            <div>H: {ptToMm(position.height).toFixed(1)}</div>
          </div>
        </div>
      </div>

      {/* Tiles option */}
      <div className="mb-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={config.tiles}
            onChange={(e) => setConfig({ tiles: e.target.checked })}
            className="rounded"
          />
          <span>타일 패턴으로 반복</span>
        </label>
        {config.tiles && (
          <div className="mt-2">
            <label className="block text-sm text-gray-600 mb-1">
              간격: {config.spacing}pt ({ptToMm(config.spacing).toFixed(1)}mm)
            </label>
            <input
              type="range"
              min="0"
              max="200"
              value={config.spacing}
              onChange={(e) => setConfig({ spacing: Number(e.target.value) })}
              className="w-full"
            />
          </div>
        )}
      </div>

      {/* Page info */}
      {pdfInfo && (
        <div className="text-sm text-gray-500 mt-4 pt-4 border-t">
          <p>PDF 크기: {ptToMm(pdfInfo.pageWidth).toFixed(1)} × {ptToMm(pdfInfo.pageHeight).toFixed(1)} mm</p>
          <p className="text-xs text-gray-400">({Math.round(pdfInfo.pageWidth)} × {Math.round(pdfInfo.pageHeight)} pt)</p>
          <p>페이지 수: {pdfInfo.pageCount}</p>
        </div>
      )}
    </div>
  );
}
