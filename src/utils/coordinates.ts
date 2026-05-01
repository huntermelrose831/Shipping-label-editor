/** Crop rect in screen pixels */
export interface ScreenRect {
  x: number
  y: number
  width: number
  height: number
}

/** Crop box in PDF points (origin = bottom-left of the page, per PDF spec) */
export interface PDFRect {
  x1: number // left
  y1: number // bottom
  x2: number // right
  y2: number // top
}

/**
 * Convert a screen-pixel crop rect (origin = top-left of canvas) to a
 * PDF-point bounding box (origin = bottom-left of PDF page).
 *
 * `pageWidthPt` / `pageHeightPt` are the ORIGINAL (unrotated) page dimensions.
 * `canvasWidth` / `canvasHeight` are the RENDERED canvas dimensions at the
 * current rotation (i.e. width/height swap at 90°/270°).
 * `rotation` is 0 | 90 | 180 | 270 (degrees CCW, as used by pdf.js).
 */
export function screenToPDFRect(
  rect: ScreenRect,
  pageWidthPt: number,
  pageHeightPt: number,
  canvasWidth: number,
  canvasHeight: number,
  rotation: number,
): PDFRect {
  // Scale factors: canvas px → points in the rotated space
  const scaleX = (rotation === 90 || rotation === 270 ? pageHeightPt : pageWidthPt) / canvasWidth
  const scaleY = (rotation === 90 || rotation === 270 ? pageWidthPt : pageHeightPt) / canvasHeight

  // Map screen rect to rotated PDF space (still top-left origin)
  const rx = rect.x * scaleX
  const ry = rect.y * scaleY
  const rw = rect.width * scaleX
  const rh = rect.height * scaleY

  // Un-rotate back to natural page coordinates (bottom-left origin)
  switch (rotation) {
    case 0: {
      const pdfH = pageHeightPt
      return { x1: rx, y1: pdfH - ry - rh, x2: rx + rw, y2: pdfH - ry }
    }
    case 90: {
      // Canvas x → page y (from bottom), canvas y → page x (from left)
      return { x1: ry, y1: rx, x2: ry + rh, y2: rx + rw }
    }
    case 180: {
      const pdfW = pageWidthPt
      return { x1: pdfW - rx - rw, y1: ry, x2: pdfW - rx, y2: ry + rh }
    }
    case 270: {
      const pdfW = pageWidthPt
      // Canvas x → page y (inverted), canvas y → page x (from right)
      return {
        x1: pdfW - ry - rh,
        y1: pdfW - rx - rw,
        x2: pdfW - ry,
        y2: pdfW - rx,
      }
    }
    default:
      return { x1: rx, y1: pageHeightPt - ry - rh, x2: rx + rw, y2: pageHeightPt - ry }
  }
}
