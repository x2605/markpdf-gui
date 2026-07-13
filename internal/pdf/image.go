package pdf

import (
	"math"

	"github.com/unidoc/unidoc/pdf/creator"
)

// drawImage draws the image watermark on the page
func drawImage(watermarkImg *creator.Image, c *creator.Creator, config *WatermarkConfig) {
	watermarkImg.SetOpacity(config.Opacity)

	if config.Tiles {
		watermarkImg.SetAngle(config.Angle)
		repeatTiles(watermarkImg, c, config.Spacing)
		return
	}

	// unidoc's Image rotates about its upper-left corner, but the preview rotates
	// about the box center. Compensate so preview matches output.
	px, py, a := computeRotatedTopLeft(config.OffsetX, config.OffsetY, watermarkImg.Width(), watermarkImg.Height(), config.Angle)
	watermarkImg.SetPos(px, py)
	watermarkImg.SetAngle(a)
	_ = c.Draw(watermarkImg)
}

// adjustImagePosition adjusts image position based on config
func adjustImagePosition(watermarkImg *creator.Image, c *creator.Creator, config *WatermarkConfig) {
	pageWidth := c.Context().PageWidth
	pageHeight := c.Context().PageHeight

	// Apply explicit width/height if set
	if config.Width > 0 && config.Height > 0 {
		// 비율 무시하고 정확한 크기로 설정
		watermarkImg.SetWidth(config.Width)
		watermarkImg.SetHeight(config.Height)
	} else if config.Width > 0 {
		watermarkImg.ScaleToWidth(config.Width)
	} else if config.Height > 0 {
		watermarkImg.ScaleToHeight(config.Height)
	} else if config.Scale != 100 {
		// Scale by percentage
		newWidth := config.Scale * watermarkImg.Width() / 100
		watermarkImg.ScaleToWidth(newWidth)
	}

	if config.Tiles {
		config.OffsetX, config.OffsetY = 0, 0
		return
	}

	// Handle scale to page options
	if config.ScaleWidth && config.Center {
		watermarkImg.ScaleToWidth(pageWidth)
		config.OffsetX = 0
		config.OffsetY = (pageHeight - watermarkImg.Height()) / 2
	} else if config.ScaleHeight && config.Center {
		watermarkImg.ScaleToHeight(pageHeight)
		config.OffsetX = (pageWidth - watermarkImg.Width()) / 2
		config.OffsetY = 0
	} else if config.ScaleWidth {
		watermarkImg.ScaleToWidth(pageWidth)
		config.OffsetX = 0
	} else if config.ScaleHeight {
		watermarkImg.ScaleToHeight(pageHeight)
		config.OffsetY = 0
	} else if config.Center {
		config.OffsetX = (pageWidth - watermarkImg.Width()) / 2
		config.OffsetY = (pageHeight - watermarkImg.Height()) / 2
	}

	// Handle negative offsets (from right/bottom edge)
	if config.OffsetX < 0 {
		config.OffsetX = pageWidth - (watermarkImg.Width() + math.Abs(config.OffsetX))
	}
	if config.OffsetY < 0 {
		config.OffsetY = pageHeight - (watermarkImg.Height() + math.Abs(config.OffsetY))
	}
}
