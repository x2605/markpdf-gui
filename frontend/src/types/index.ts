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
  // background / border / padding (text watermark only)
  bgEnabled: boolean;
  bgColor: string;
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
  padding: number;
  // text bounding box in pt — computed by the preview, sent to the backend
  boxWidth: number;
  boxHeight: number;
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
