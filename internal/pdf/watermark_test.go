package pdf

import (
	"bytes"
	"math"
	"os"
	"path/filepath"
	"testing"

	"github.com/unidoc/unidoc/pdf/creator"
)

func makeBlankPDF(t *testing.T, path string) {
	t.Helper()
	c := creator.New()
	c.NewPage()
	if err := c.WriteToFile(path); err != nil {
		t.Fatalf("blank pdf: %v", err)
	}
}

// Exercises the full text render path: Block container + background Rectangle +
// border + Paragraph + center-pivot rotation. Catches runtime panics / nil derefs.
func TestApplyWatermarkTextBackgroundRotation(t *testing.T) {
	dir := t.TempDir()
	src := filepath.Join(dir, "src.pdf")
	out := filepath.Join(dir, "out.pdf")
	makeBlankPDF(t, src)

	cfg := DefaultConfig()
	cfg.Type = "text"
	cfg.Content = "WATERMARK"
	cfg.FontSize = 48
	cfg.OffsetX = 100
	cfg.OffsetY = 100
	cfg.BoxWidth = 220
	cfg.BoxHeight = 56
	cfg.Angle = 45
	cfg.BgEnabled = true
	cfg.BgColor = "ffff00"
	cfg.BorderEnabled = true
	cfg.BorderColor = "000000"
	cfg.BorderWidth = 2
	cfg.Padding = 4

	if err := ApplyWatermark(src, out, cfg); err != nil {
		t.Fatalf("ApplyWatermark text: %v", err)
	}
	if fi, err := os.Stat(out); err != nil || fi.Size() == 0 {
		t.Fatalf("output missing/empty: %v", err)
	}
}

func approx(a, b float64) bool { return math.Abs(a-b) < 1e-6 }

func TestComputeRotatedTopLeft(t *testing.T) {
	const boxX, boxY, boxW, boxH = 100.0, 200.0, 220.0, 56.0

	// angle 0: top-left unchanged, pdfAngle 0
	px, py, a := computeRotatedTopLeft(boxX, boxY, boxW, boxH, 0)
	if !approx(px, boxX) || !approx(py, boxY) || !approx(a, 0) {
		t.Fatalf("angle0: got (%v,%v,%v), want (%v,%v,0)", px, py, a, boxX, boxY)
	}

	// angle 90 (CSS clockwise, top-down): (dx,dy) -> (-dy, dx); pdfAngle -90
	cx, cy := boxX+boxW/2, boxY+boxH/2
	dx, dy := -boxW/2, -boxH/2
	wantX, wantY := cx-dy, cy+dx
	px, py, a = computeRotatedTopLeft(boxX, boxY, boxW, boxH, 90)
	if !approx(px, wantX) || !approx(py, wantY) || !approx(a, -90) {
		t.Fatalf("angle90: got (%v,%v,%v), want (%v,%v,-90)", px, py, a, wantX, wantY)
	}
}

// Verifies the vendored Block.SetOpacity patch actually emits an ExtGState
// (alpha) resource for semi-transparent text.
func TestTextOpacityEmitsExtGState(t *testing.T) {
	dir := t.TempDir()
	src := filepath.Join(dir, "src.pdf")
	out := filepath.Join(dir, "out.pdf")
	makeBlankPDF(t, src)

	cfg := DefaultConfig()
	cfg.Content = "WM"
	cfg.FontSize = 40
	cfg.BoxWidth = 100
	cfg.BoxHeight = 48
	cfg.Opacity = 0.4
	if err := ApplyWatermark(src, out, cfg); err != nil {
		t.Fatalf("ApplyWatermark: %v", err)
	}
	data, err := os.ReadFile(out)
	if err != nil {
		t.Fatalf("read output: %v", err)
	}
	if !bytes.Contains(data, []byte("ExtGState")) {
		t.Fatalf("expected ExtGState (alpha) in output for opacity<1")
	}
}
