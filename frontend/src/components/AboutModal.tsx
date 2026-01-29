import { useEffect, useState } from 'react';
import { GetVersion, GetLicense } from '../../wailsjs/go/main/App';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const [version, setVersion] = useState('...');
  const [license, setLicense] = useState('');

  useEffect(() => {
    if (isOpen) {
      GetVersion().then(setVersion).catch(() => setVersion('unknown'));
      GetLicense().then(setLicense).catch(() => setLicense('Failed to load license'));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-blue-500 text-white px-6 py-4">
          <h2 className="text-xl font-bold">MarkPDF GUI</h2>
          <p className="text-blue-100 text-sm">v{version}</p>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          <p className="text-gray-700 mb-4">
            PDF 파일에 이미지 또는 텍스트 워터마크를 추가하는 도구입니다.
          </p>

          <div className="mb-4">
            <h3 className="font-semibold text-gray-800 mb-2">주요 기능</h3>
            <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
              <li>이미지/텍스트 워터마크 지원</li>
              <li>드래그 앤 드롭으로 위치 조절</li>
              <li>타일 패턴 반복</li>
              <li>특정 페이지 선택 적용</li>
            </ul>
          </div>

          <div className="mb-4">
            <h3 className="font-semibold text-gray-800 mb-2">라이센스</h3>
            <p className="text-sm text-gray-600 mb-2">
              Original by <strong>ajaxray</strong> / GUI by <strong>x2605</strong>
            </p>
            <textarea
              readOnly
              value={license}
              className="w-full h-32 text-xs text-gray-600 bg-gray-50 p-2 rounded border border-gray-200 resize-none font-mono"
            />
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 mb-2">기술 스택</h3>
            <div className="text-sm text-gray-600 flex flex-wrap gap-2">
              <span className="bg-gray-100 px-2 py-1 rounded">Go</span>
              <span className="bg-gray-100 px-2 py-1 rounded">Wails v2</span>
              <span className="bg-gray-100 px-2 py-1 rounded">React</span>
              <span className="bg-gray-100 px-2 py-1 rounded">TypeScript</span>
              <span className="bg-gray-100 px-2 py-1 rounded">PDF.js</span>
              <span className="bg-gray-100 px-2 py-1 rounded">UniDoc</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
