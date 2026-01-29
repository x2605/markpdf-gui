# MarkPDF GUI - Watermark PDF files using image or text

> **Note**: This is a fork of [ajaxray/markpdf](https://github.com/ajaxray/markpdf) with a GUI layer added using Wails. This project is maintained separately and not intended for upstream contribution. Licensed under AGPL-3.0, same as the original project.

A GUI application for watermarking PDF files using image or text.
With simple drag-and-drop interface to configure position, opacity, rotation, and more.

## Features

- Simple and intuitive GUI interface
- Real-time preview of watermark placement
- Drag-and-drop positioning
- Image and text watermark support
- Opacity, rotation, and size controls
- Tile pattern option
- Page selection

## Build

### Prerequisites

- [Go](https://golang.org/dl/) 1.21+
- [Node.js](https://nodejs.org/) 18+
- [Wails](https://wails.io/) v2

```bash
# Install Wails CLI
go install github.com/wailsapp/wails/v2/cmd/wails@latest
```

### Build Commands

```bash
# Development mode (hot reload)
./build.sh --dev

# Production build
./build.sh

# Build without incrementing version
./build.sh --no-increment
```

The built executable will be at `build/bin/markpdf-gui.exe` (Windows).

## CLI Usage (Original)

The original CLI functionality is still available. See below for command examples.

### Image watermarking

```bash
# watermark with all default options (on top left corner with 50% opacity)
markpdf "path/to/source.pdf" "img/logo.png" "path/to/output.pdf"

# watermark at center
markpdf "path/to/source.pdf" "img/logo.png" "path/to/output.pdf" --center

# watermark at right top with 20px offset from edge and full opaque
markpdf "path/to/source.pdf" "img/logo.png" "path/to/output.pdf" --offset-x=-20 --offset-y=20 --opacity=1.0

# stretch full width of page at page middle, with 30% opacity
markpdf "path/to/source.pdf" "img/logo.png" "path/to/output.pdf" --scale-width-center --opacity=0.3

# Add image as tiles all over the page
markpdf "path/to/source.pdf" "img/logo.png" "path/to/output.pdf" --tiles
```

### Text watermarking

```bash
# watermark text at right top with 20px offset from edge
markpdf "path/to/source.pdf" "The Company Name" "path/to/output.pdf" --offset-x=-20 --offset-y=20

# Place text at center with bold-italic "Times Roman" font in blue color
markpdf "path/to/source.pdf" "The Company Name" "path/to/output.pdf" --center --font=times_bold_italic --color=0000FF
```

#### Text placeholders

- `{{.Page}}` - current page number
- `{{.Pages}}` - total page count
- `{{.Filename}}` - source filename

#### Supported fonts

- **Courier**: `courier`, `courier_bold`, `courier_oblique`, `courier_bold_oblique`
- **Helvetica**: `helvetica`, `helvetica_bold`, `helvetica_oblique`, `helvetica_bold_oblique`
- **Times Roman**: `times`, `times_bold`, `times_italic`, `times_bold_italic`

## Tech Stack

- Go + Wails v2
- React + TypeScript
- PDF.js (preview)
- UniDoc (PDF processing)

## License

AGPL-3.0 - See [LICENSE](LICENSE) file.

## Credits

- Original CLI tool by [ajaxray](https://github.com/ajaxray)
- GUI implementation by [x2605](https://github.com/x2605)
- PDF processing powered by [UniDoc](https://unidoc.io/)
