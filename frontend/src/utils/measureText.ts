import type { WatermarkConfig } from '../types';
import { GetTextWidth } from '../../wailsjs/go/main/App';

// Map a watermark font id to a CSS font-family (used only to render the preview
// glyphs; the box size comes from the backend metrics below).
export function cssFontFamily(font: string): string {
  if (font.includes('times')) return '"Times New Roman", serif';
  if (font.includes('courier')) return '"Courier New", monospace';
  return 'Helvetica, Arial, sans-serif';
}

// Compute the watermark box (pt) from the SAME font metrics the backend uses to
// render (unidoc AFM), via the GetTextWidth binding. This makes the preview box
// match the produced PDF exactly, so text no longer overflows its box/border.
// Height is derived from fontSize so boxHeightToFontSize round-trips exactly.
export async function measureTextBox(config: WatermarkConfig): Promise<{ width: number; height: number }> {
  const text = config.content || 'WATERMARK';
  let textWidth: number;
  try {
    textWidth = await GetTextWidth(text, config.font, config.fontSize);
  } catch {
    // Fallback rough estimate if the backend call fails.
    textWidth = text.length * config.fontSize * 0.55;
  }
  return {
    width: textWidth + 2 * config.padding,
    height: config.fontSize + 2 * config.padding,
  };
}

// Invert a box height (pt) back to a fontSize (pt). Mirrors measureTextBox's
// height = fontSize + 2*padding.
export function boxHeightToFontSize(boxHeight: number, padding: number): number {
  return Math.max(0.1, boxHeight - 2 * padding);
}
