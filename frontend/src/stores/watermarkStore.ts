import { create } from 'zustand';
import type { WatermarkConfig, PDFInfo, WatermarkPosition } from '../types';

interface WatermarkStore {
  // PDF state
  pdfInfo: PDFInfo | null;
  pdfData: string | null;  // base64 encoded PDF data
  currentPage: number;
  viewScale: number;  // PDF render scale (px per pt)
  viewportSize: { width: number; height: number };  // PDF page size in pt (from PDF.js)

  // Watermark config
  config: WatermarkConfig;
  imageData: string | null;  // base64 data URL for image watermark

  // UI state for drag/resize (pt coordinates - PDF native unit)
  position: WatermarkPosition;

  // Actions
  setPdfInfo: (info: PDFInfo | null, data?: string | null) => void;
  setImageData: (data: string | null) => void;
  setViewScale: (scale: number) => void;
  setViewportSize: (size: { width: number; height: number }) => void;
  setCurrentPage: (page: number) => void;
  setConfig: (config: Partial<WatermarkConfig>) => void;
  setPosition: (pos: Partial<WatermarkPosition>) => void;
  resetConfig: () => void;
  togglePage: (page: number) => void;
  selectAllPages: () => void;
  deselectAllPages: () => void;
}

const defaultConfig: WatermarkConfig = {
  type: 'text',
  content: 'WATERMARK',
  offsetX: 0,
  offsetY: 0,
  center: false,  // GUI에서는 사용자가 직접 위치 지정
  scale: 100,
  width: 0,
  height: 0,
  scaleWidth: false,
  scaleHeight: false,
  opacity: 0.5,
  angle: 0,
  font: 'helvetica_bold',
  fontSize: 48,
  color: '333333',
  bgEnabled: false,
  bgColor: 'ffffff',
  borderEnabled: false,
  borderColor: '000000',
  borderWidth: 1,
  padding: 4,
  boxWidth: 0,
  boxHeight: 0,
  tiles: false,
  spacing: 0,
  pages: [],
};

const defaultPosition: WatermarkPosition = {
  x: 100,
  y: 100,
  width: 200,
  height: 50,
};

export const useWatermarkStore = create<WatermarkStore>((set, get) => ({
  pdfInfo: null,
  pdfData: null,
  currentPage: 1,
  viewScale: 1,
  viewportSize: { width: 595, height: 842 },  // A4 default
  config: { ...defaultConfig },
  imageData: null,
  position: { ...defaultPosition },

  setPdfInfo: (info, data = null) => set({ pdfInfo: info, pdfData: data, currentPage: 1 }),

  setImageData: (data) => set({ imageData: data }),

  setViewScale: (scale) => set({ viewScale: scale }),

  setViewportSize: (size) => set({ viewportSize: size }),

  setCurrentPage: (page) => set({ currentPage: page }),

  setConfig: (partial) => set((state) => ({
    config: { ...state.config, ...partial }
  })),

  setPosition: (partial) => set((state) => ({
    position: { ...state.position, ...partial }
  })),

  resetConfig: () => set({ config: { ...defaultConfig }, position: { ...defaultPosition } }),

  togglePage: (page) => set((state) => {
    const pages = state.config.pages.includes(page)
      ? state.config.pages.filter(p => p !== page)
      : [...state.config.pages, page].sort((a, b) => a - b);
    return { config: { ...state.config, pages } };
  }),

  selectAllPages: () => set((state) => {
    if (!state.pdfInfo) return state;
    const pages = Array.from({ length: state.pdfInfo.pageCount }, (_, i) => i + 1);
    return { config: { ...state.config, pages } };
  }),

  deselectAllPages: () => set((state) => ({
    config: { ...state.config, pages: [] }
  })),
}));
