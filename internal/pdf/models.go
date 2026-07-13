package pdf

// WatermarkConfig holds all watermark settings
type WatermarkConfig struct {
	// Watermark type: "image" or "text"
	Type    string `json:"type"`
	Content string `json:"content"` // Image path or text content

	// Position
	OffsetX float64 `json:"offsetX"`
	OffsetY float64 `json:"offsetY"`
	Center  bool    `json:"center"`

	// Size (for image)
	Scale       float64 `json:"scale"`       // Percentage (100 = original)
	Width       float64 `json:"width"`       // Target width in points (0 = auto)
	Height      float64 `json:"height"`      // Target height in points (0 = auto)
	ScaleWidth  bool    `json:"scaleWidth"`  // Scale to page width
	ScaleHeight bool    `json:"scaleHeight"` // Scale to page height

	// Style
	Opacity float64 `json:"opacity"` // 0.0 to 1.0
	Angle   float64 `json:"angle"`   // 0 to 360

	// Text options
	Font     string  `json:"font"`
	FontSize float64 `json:"fontSize"`
	Color    string  `json:"color"` // Hex color without #

	// Text box (bounding box in points, computed by the preview and sent over).
	// Used as the source of truth for size and rotation-center so preview matches output.
	BoxWidth  float64 `json:"boxWidth"`
	BoxHeight float64 `json:"boxHeight"`

	// Text background / border / padding (text watermark only)
	BgEnabled     bool    `json:"bgEnabled"`
	BgColor       string  `json:"bgColor"` // Hex color without #
	BorderEnabled bool    `json:"borderEnabled"`
	BorderColor   string  `json:"borderColor"` // Hex color without #
	BorderWidth   float64 `json:"borderWidth"` // points
	Padding       float64 `json:"padding"`     // points, inner gap between text and box edge

	// Tile options
	Tiles   bool    `json:"tiles"`
	Spacing float64 `json:"spacing"`

	// Pages to apply (empty = all pages)
	Pages []int `json:"pages"`
}

// PDFInfo holds PDF document information
type PDFInfo struct {
	Path       string  `json:"path"`
	PageCount  int     `json:"pageCount"`
	PageWidth  float64 `json:"pageWidth"`
	PageHeight float64 `json:"pageHeight"`
}

// PageInfo holds individual page information
type PageInfo struct {
	Number int     `json:"number"`
	Width  float64 `json:"width"`
	Height float64 `json:"height"`
}

// DefaultConfig returns a WatermarkConfig with sensible defaults
func DefaultConfig() WatermarkConfig {
	return WatermarkConfig{
		Type:        "text",
		Scale:       100,
		Opacity:     0.5,
		Angle:       0,
		Font:        "helvetica_bold",
		FontSize:    18,
		Color:       "333333",
		BgEnabled:   false,
		BgColor:     "ffffff",
		BorderEnabled: false,
		BorderColor: "000000",
		BorderWidth: 1,
		Padding:     0,
		Spacing:     0,
		Pages:       []int{},
	}
}

// FontList returns available font names
func FontList() []string {
	return []string{
		"courier", "courier_bold", "courier_oblique", "courier_bold_oblique",
		"helvetica", "helvetica_bold", "helvetica_oblique", "helvetica_bold_oblique",
		"times", "times_bold", "times_italic", "times_bold_italic",
	}
}
