package pdf

import (
	"math"

	"github.com/unidoc/unidoc/pdf/creator"
)

// Watermarkable is a common interface for watermarkable image or paragraph
type Watermarkable interface {
	creator.VectorDrawable
	SetPos(x, y float64)
}

// repeatTiles repeats watermark as tiles on the page
func repeatTiles(watermark Watermarkable, c *creator.Creator, spacing float64) {
	w := watermark.Width()
	h := watermark.Height()
	pw := c.Context().PageWidth
	ph := c.Context().PageHeight

	nw := math.Ceil(pw / (w + spacing))
	nh := math.Ceil(ph / (h + spacing))

	for i := 0; i < int(nw); i++ {
		x := (w + spacing) * float64(i)
		for j := 0; j < int(nh); j++ {
			y := (h + spacing) * float64(j)
			watermark.SetPos(x, y)
			_ = c.Draw(watermark)
		}
	}
}
