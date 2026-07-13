import { useState } from 'react';
import { useWatermarkStore } from '../stores/watermarkStore';
import { AboutModal } from './AboutModal';
import {
  OpenFileDialog,
  SaveFileDialog,
  GetPDFInfo,
  ApplyWatermark,
  ReadPDFFile,
} from '../../wailsjs/go/main/App';

export function Toolbar() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const pdfInfo = useWatermarkStore((s) => s.pdfInfo);
  const setPdfInfo = useWatermarkStore((s) => s.setPdfInfo);
  const config = useWatermarkStore((s) => s.config);
  const position = useWatermarkStore((s) => s.position);
  const resetConfig = useWatermarkStore((s) => s.resetConfig);

  const handleOpenFile = async () => {
    try {
      const path = await OpenFileDialog();
      if (path) {
        const info = await GetPDFInfo(path);
        const pdfData = await ReadPDFFile(path);
        setPdfInfo(info, pdfData);
      }
    } catch (error) {
      console.error('Error opening file:', error);
      alert('파일을 열 수 없습니다.');
    }
  };

  const handleSave = async () => {
    if (!pdfInfo) {
      alert('먼저 PDF 파일을 열어주세요.');
      return;
    }

    try {
      const outputPath = await SaveFileDialog();
      if (!outputPath) return;

      setIsProcessing(true);

      // position은 pt 단위, 그대로 사용
      const finalConfig = {
        ...config,
        center: false,  // 사용자가 직접 위치 지정
        offsetX: position.x,
        offsetY: position.y,
        width: position.width,
        height: position.height,
        boxWidth: position.width,
        boxHeight: position.height,
        // 회전 중심 보정은 백엔드(computeRotatedTopLeft)가 처리. angle 은 프리뷰 각 그대로 전달.
        angle: config.angle,
      };

      await ApplyWatermark(pdfInfo.path, outputPath, finalConfig);

      alert('저장 완료!');
    } catch (error) {
      console.error('Error saving file:', error);
      alert('저장 중 오류가 발생했습니다.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center gap-4">
      <div className="flex items-center gap-2">
        <button
          onClick={handleOpenFile}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
        >
          PDF 열기
        </button>

        <button
          onClick={handleSave}
          disabled={!pdfInfo || isProcessing}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
        >
          {isProcessing ? '처리 중...' : '저장'}
        </button>
      </div>

      <div className="h-6 w-px bg-gray-300" />

      <button
        onClick={resetConfig}
        className="px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm"
      >
        초기화
      </button>

      {pdfInfo && (
        <div className="ml-auto text-sm text-gray-500">
          {pdfInfo.path.split(/[/\\]/).pop()}
        </div>
      )}

      <button
        onClick={() => setShowAbout(true)}
        className={`${pdfInfo ? '' : 'ml-auto'} px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm`}
        title="정보"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>

      <AboutModal isOpen={showAbout} onClose={() => setShowAbout(false)} />
    </div>
  );
}
