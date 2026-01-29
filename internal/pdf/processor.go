package pdf

import (
	"bytes"
	"fmt"
	"os"
	"path/filepath"
	"text/template"

	"github.com/unidoc/unidoc/pdf/creator"
	pdfmodel "github.com/unidoc/unidoc/pdf/model"
)

// Recipient holds template data for text watermarks
type Recipient struct {
	Page, Pages int
	Filename    string
}

// GetPDFInfo returns information about a PDF file
func GetPDFInfo(path string) (*PDFInfo, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, fmt.Errorf("failed to open PDF: %w", err)
	}
	defer f.Close()

	pdfReader, err := pdfmodel.NewPdfReader(f)
	if err != nil {
		return nil, fmt.Errorf("failed to parse PDF: %w", err)
	}

	numPages, err := pdfReader.GetNumPages()
	if err != nil {
		return nil, fmt.Errorf("failed to get page count: %w", err)
	}

	// Get first page dimensions
	var pageWidth, pageHeight float64
	if numPages > 0 {
		page, err := pdfReader.GetPage(1)
		if err == nil {
			mediaBox, err := page.GetMediaBox()
			if err == nil {
				pageWidth = mediaBox.Urx - mediaBox.Llx
				pageHeight = mediaBox.Ury - mediaBox.Lly
			}
		}
	}

	return &PDFInfo{
		Path:       path,
		PageCount:  numPages,
		PageWidth:  pageWidth,
		PageHeight: pageHeight,
	}, nil
}

// ApplyWatermark applies watermark to a PDF file
func ApplyWatermark(inputPath, outputPath string, config WatermarkConfig) error {
	c := creator.New()

	isImageMark := isImageMark(config.Content)

	f, err := os.Open(inputPath)
	if err != nil {
		return fmt.Errorf("failed to open source file: %w", err)
	}
	defer f.Close()

	pdfReader, err := pdfmodel.NewPdfReader(f)
	if err != nil {
		return fmt.Errorf("failed to parse source file: %w", err)
	}

	numPages, err := pdfReader.GetNumPages()
	if err != nil {
		return fmt.Errorf("failed to get page count: %w", err)
	}

	// Prepare template data
	rec := Recipient{
		Pages:    numPages,
		Filename: filepath.Base(inputPath[:len(inputPath)-len(filepath.Ext(inputPath))]),
	}

	var t *template.Template
	watermarkIsATemplate := false
	if !isImageMark {
		watermarkIsATemplate = isWatermarkATemplate(config.Content)
		if watermarkIsATemplate {
			t = template.Must(template.New("watermark").Parse(config.Content))
		}
	}

	// Prepare watermark objects
	var watermarkImg *creator.Image
	var para *creator.Paragraph

	for i := 0; i < numPages; i++ {
		pageNum := i + 1
		rec.Page = pageNum

		page, err := pdfReader.GetPage(pageNum)
		if err != nil {
			return fmt.Errorf("failed to read page %d: %w", pageNum, err)
		}

		c.AddPage(page)

		// Check if this page should have watermark
		if !shouldApplyToPage(pageNum, config.Pages) {
			continue
		}

		if isImageMark {
			if watermarkImg == nil {
				watermarkImg, err = creator.NewImageFromFile(config.Content)
				if err != nil {
					return fmt.Errorf("failed to load watermark image: %w", err)
				}
				adjustImagePosition(watermarkImg, c, &config)
			}
			drawImage(watermarkImg, c, &config)
		} else {
			if para == nil {
				para = creator.NewParagraph(config.Content)
				adjustTextPosition(para, c, &config)
			}
			if watermarkIsATemplate {
				applyTemplate(t, &rec, para)
			}
			drawText(para, c, &config)
		}
	}

	return c.WriteToFile(outputPath)
}

// shouldApplyToPage checks if watermark should be applied to given page
func shouldApplyToPage(pageNum int, pages []int) bool {
	if len(pages) == 0 {
		return true // Apply to all pages
	}
	for _, p := range pages {
		if p == pageNum {
			return true
		}
	}
	return false
}

// isImageMark checks if watermark content is an image file
func isImageMark(watermark string) bool {
	_, err := os.Stat(watermark)
	return err == nil
}

// isWatermarkATemplate checks if text contains template placeholders
func isWatermarkATemplate(watermark string) bool {
	t := template.Must(template.New("watermark").Parse(watermark))
	buf := new(bytes.Buffer)
	err := t.Execute(buf, Recipient{0, 0, "out.pdf"})
	if err != nil {
		return false
	}
	return buf.String() != watermark
}

// applyTemplate applies template data to paragraph
func applyTemplate(t *template.Template, rec *Recipient, para *creator.Paragraph) {
	buf := new(bytes.Buffer)
	err := t.Execute(buf, rec)
	if err == nil {
		para.SetText(buf.String())
	}
}
