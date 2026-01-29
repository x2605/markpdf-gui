import { create } from 'zustand';
import type { WatermarkConfig, PDFInfo, WatermarkPosition } from '../types';

interface WatermarkStore {
  // PDF state
  pdfInfo: PDFInfo | null;
  currentPage: number;

  // Watermark config
  config: WatermarkConfig;

  // UI state for drag/resize (screen coordinates)
  position: WatermarkPosition;

  // Actions
  setPdfInfo: (info: PDFInfo | null) => void;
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
  center: true,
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
  currentPage: 1,
  config: { ...defaultConfig },
  position: { ...defaultPosition },

  setPdfInfo: (info) => set({ pdfInfo: info, currentPage: 1 }),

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
