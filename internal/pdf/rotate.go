package pdf

import "math"

// computeRotatedTopLeft converts a preview box (rotated about its CENTER, CSS
// clockwise) into the top-left position + angle that unidoc's Block/Image need
// (both rotate about their upper-LEFT corner).
//
// The final rendered image is fully determined by "actual top-left position +
// orientation". So we feed unidoc the top-left position after a center rotation,
// and it reproduces the center-pivot look even though it pivots on the corner.
//
// All coordinates are in points, top-down (same as the preview and as
// Block.SetPos, which internally flips y via PageHeight - y - height).
//
//	boxX, boxY : box upper-left (top-down pt)
//	boxW, boxH : box size (pt)
//	angleDeg   : preview angle (CSS clockwise, degrees)
//
// Returns the top-left (px, py) to pass to SetPos and the angle to pass to
// SetAngle. pdfAngle is negated because unidoc's RotateDeg is CCW in a y-up
// space, i.e. visually clockwise there equals -angle.
func computeRotatedTopLeft(boxX, boxY, boxW, boxH, angleDeg float64) (px, py, pdfAngle float64) {
	theta := angleDeg * math.Pi / 180.0
	cx := boxX + boxW/2
	cy := boxY + boxH/2
	// top-left relative to center
	dx := -boxW / 2
	dy := -boxH / 2
	// CSS clockwise rotation in a top-down space
	rx := dx*math.Cos(theta) - dy*math.Sin(theta)
	ry := dx*math.Sin(theta) + dy*math.Cos(theta)
	px = cx + rx
	py = cy + ry
	pdfAngle = -angleDeg
	return px, py, pdfAngle
}
