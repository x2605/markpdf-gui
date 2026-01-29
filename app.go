package main

import (
	"context"

	"github.com/wailsapp/wails/v2/pkg/runtime"
	"markpdf/internal/pdf"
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
