package pdf

import (
	"github.com/unidoc/unidoc/pdf/creator"
	"github.com/unidoc/unidoc/pdf/model/fonts"
)

// drawText draws the text watermark on the current page.
//
// The text is placed inside a Block sized to the preview box (BoxWidth/BoxHeight,
// which already includes padding). An optional background/border rectangle fills
// the box, and the whole box (background + text) is rotated as one unit about the
// box center — matching the preview.
func drawText(text string, c *creator.Creator, config *WatermarkConfig) {
	boxW := config.BoxWidth
	boxH := config.BoxHeight
	// Fallback if the preview didn't supply a box size (e.g. CLI-style callers).
	if boxW <= 0 {
		boxW = 1
	}
	if boxH <= 0 {
		boxH = 1
	}

	box := creator.NewBlock(boxW, boxH)

	// Background and/or border rectangle, filling the whole box.
	if config.BgEnabled || config.BorderEnabled {
		rect := creator.NewRectangle(0, 0, boxW, boxH)
		if config.BgEnabled {
			rect.SetFillColor(creator.ColorRGBFromHex("#" + config.BgColor))
		}
		if config.BorderEnabled {
			rect.SetBorderColor(creator.ColorRGBFromHex("#" + config.BorderColor))
			rect.SetBorderWidth(config.BorderWidth)
		} else {
			// NewRectangle defaults to a 1pt black border; disable it.
			rect.SetBorderWidth(0)
		}
		_ = box.Draw(rect)
	}

	// Text, inset by padding from the box's upper-left corner. Because the box is
	// sized as (text bbox + 2*padding), this also centers the text in the box.
	p := creator.NewParagraph(text)
	p.SetFont(getFontByName(config.Font))
	p.SetFontSize(config.FontSize)
	p.SetEnableWrap(false)
	p.SetColor(creator.ColorRGBFromHex("#" + config.Color))
	// unidoc 은 텍스트를 baseline 기준으로 그려서 그대로 두면 아래로 치우침. 표준 폰트
	// cap-height 기준 근사(~0.15*fontSize)만큼 올려 박스 세로 중앙에 맞춤.
	p.SetPos(config.Padding, config.Padding-0.15*config.FontSize)
	_ = box.Draw(p)

	// Place + rotate the whole box, compensating unidoc's upper-left pivot into
	// the preview's center pivot.
	px, py, a := computeRotatedTopLeft(config.OffsetX, config.OffsetY, boxW, boxH, config.Angle)
	box.SetPos(px, py)
	box.SetAngle(a)
	box.SetOpacity(config.Opacity) // 배경+텍스트 통째로 alpha 적용 (vendored unidoc 패치)
	_ = c.Draw(box)
}

// getFontByName returns font by name
func getFontByName(fontName string) fonts.Font {
	switch fontName {
	case "courier":
		return fonts.NewFontCourier()
	case "courier_bold":
		return fonts.NewFontCourierBold()
	case "courier_oblique":
		return fonts.NewFontCourierOblique()
	case "courier_bold_oblique":
		return fonts.NewFontCourierBoldOblique()
	case "helvetica":
		return fonts.NewFontHelvetica()
	case "helvetica_bold":
		return fonts.NewFontHelveticaBold()
	case "helvetica_oblique":
		return fonts.NewFontHelveticaOblique()
	case "helvetica_bold_oblique":
		return fonts.NewFontHelveticaBoldOblique()
	case "times":
		return fonts.NewFontTimesRoman()
	case "times_bold":
		return fonts.NewFontTimesBold()
	case "times_italic":
		return fonts.NewFontTimesItalic()
	case "times_bold_italic":
		return fonts.NewFontTimesBoldItalic()
	default:
		return fonts.NewFontHelveticaBold()
	}
}

// TextWidth returns the rendered width in points of a single (unwrapped) line of
// text, using unidoc's own font metrics. The UI calls this (via app.GetTextWidth)
// so the preview box matches the output exactly, avoiding text overflowing its box.
func TextWidth(text, font string, fontSize float64) float64 {
	if text == "" {
		return 0
	}
	p := creator.NewParagraph(text)
	p.SetFont(getFontByName(font))
	p.SetFontSize(fontSize)
	p.SetEnableWrap(false)
	return p.Width()
}
