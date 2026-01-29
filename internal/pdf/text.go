package pdf

import (
	"math"

	"github.com/unidoc/unidoc/pdf/creator"
	"github.com/unidoc/unidoc/pdf/model/fonts"
)

// drawText draws the text watermark on the page
func drawText(p *creator.Paragraph, c *creator.Creator, config *WatermarkConfig) {
	p.SetFont(getFontByName(config.Font))
	p.SetFontSize(config.FontSize)
	p.SetPos(config.OffsetX, config.OffsetY)
	p.SetColor(creator.ColorRGBFromHex("#" + config.Color))
	p.SetAngle(config.Angle)

	_ = c.Draw(p)
}

// adjustTextPosition adjusts text position based on config
func adjustTextPosition(p *creator.Paragraph, c *creator.Creator, config *WatermarkConfig) {
	pageWidth := c.Context().PageWidth
	pageHeight := c.Context().PageHeight

	p.SetTextAlignment(creator.TextAlignmentLeft)
	p.SetEnableWrap(false)

	if config.Tiles {
		p.SetWidth(p.Width())
		p.SetTextAlignment(creator.TextAlignmentCenter)
		config.OffsetX, config.OffsetY = 0, 0
	} else if config.Center {
		p.SetWidth(p.Width())
		p.SetTextAlignment(creator.TextAlignmentCenter)
		config.OffsetX = (pageWidth / 2) - (p.Width() / 2)
		config.OffsetY = (pageHeight / 2) - (p.Height() / 2)
	} else {
		if config.OffsetX < 0 {
			p.SetWidth(p.Width())
			p.SetTextAlignment(creator.TextAlignmentRight)
			config.OffsetX = pageWidth - (math.Abs(config.OffsetX) + p.Width())
		}
		if config.OffsetY < 0 {
			config.OffsetY = pageHeight - (math.Abs(config.OffsetY) + p.Height())
		}
	}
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
