package main

import (
	"context"
	_ "embed"
	"encoding/base64"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/wailsapp/wails/v2/pkg/runtime"
	"markpdf/internal/pdf"
)

//go:embed LICENSE
var licenseText string

// Embedded version (set at build time via ldflags, fallback to version.json)
var (
	versionMajor = "0"
	versionMinor = "1"
	versionPatch = "0"
	versionBuild = "100"
)

// App struct
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// OpenFileDialog opens a file dialog for selecting PDF files
func (a *App) OpenFileDialog() (string, error) {
	return runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Select PDF File",
		Filters: []runtime.FileFilter{
			{DisplayName: "PDF Files", Pattern: "*.pdf"},
		},
	})
}

// OpenImageDialog opens a file dialog for selecting image files
func (a *App) OpenImageDialog() (string, error) {
	return runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Select Watermark Image",
		Filters: []runtime.FileFilter{
			{DisplayName: "Images", Pattern: "*.png;*.jpg;*.jpeg;*.gif"},
		},
	})
}

// SaveFileDialog opens a save file dialog
func (a *App) SaveFileDialog() (string, error) {
	return runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{
		Title:           "Save PDF As",
		DefaultFilename: "output.pdf",
		Filters: []runtime.FileFilter{
			{DisplayName: "PDF Files", Pattern: "*.pdf"},
		},
	})
}

// GetPDFInfo returns information about a PDF file
func (a *App) GetPDFInfo(path string) (*pdf.PDFInfo, error) {
	return pdf.GetPDFInfo(path)
}

// ApplyWatermark applies watermark to PDF
func (a *App) ApplyWatermark(sourcePath, outputPath string, config pdf.WatermarkConfig) error {
	return pdf.ApplyWatermark(sourcePath, outputPath, config)
}

// GetDefaultConfig returns default watermark configuration
func (a *App) GetDefaultConfig() pdf.WatermarkConfig {
	return pdf.DefaultConfig()
}

// GetFontList returns available font names
func (a *App) GetFontList() []string {
	return pdf.FontList()
}

// GetTextWidth returns the rendered width (pt) of a single line of text using the
// same font metrics as the output, so the preview box matches the produced PDF.
func (a *App) GetTextWidth(text, font string, fontSize float64) float64 {
	return pdf.TextWidth(text, font, fontSize)
}

// ReadPDFFile reads PDF file and returns base64 encoded content
func (a *App) ReadPDFFile(path string) (string, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	return base64.StdEncoding.EncodeToString(data), nil
}

// GetVersion returns the application version string
func (a *App) GetVersion() string {
	return fmt.Sprintf("%s.%s.%s.%s", versionMajor, versionMinor, versionPatch, versionBuild)
}

// GetLicense returns the embedded LICENSE file content
func (a *App) GetLicense() string {
	return licenseText
}

// ReadImageFile reads image file and returns base64 data URL
func (a *App) ReadImageFile(path string) (string, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}

	// Detect MIME type from extension
	ext := strings.ToLower(filepath.Ext(path))
	var mimeType string
	switch ext {
	case ".png":
		mimeType = "image/png"
	case ".jpg", ".jpeg":
		mimeType = "image/jpeg"
	case ".gif":
		mimeType = "image/gif"
	default:
		mimeType = "application/octet-stream"
	}

	base64Data := base64.StdEncoding.EncodeToString(data)
	return "data:" + mimeType + ";base64," + base64Data, nil
}
