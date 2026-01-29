export interface WatermarkConfig {
  type: 'image' | 'text';
  content: string;
  offsetX: number;
  offsetY: number;
  center: boolean;
  scale: number;
  width: number;
  height: number;
  scaleWidth: boolean;
  scaleHeight: boolean;
  opacity: number;
  angle: number;
  font: string;
  fontSize: number;
  color: string;
  tiles: boolean;
  spacing: number;
  pages: number[];
}

export interface PDFInfo {
  path: string;
  pageCount: number;
  pageWidth: number;
  pageHeight: number;
}

export interface WatermarkPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}
