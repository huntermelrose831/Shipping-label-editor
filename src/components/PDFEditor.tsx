import { useState, useCallback } from 'react'
import { usePDFDocument } from '../hooks/usePDFDocument'
import { PDFCanvas } from './PDFCanvas'
import { CropOverlay } from './CropOverlay'
import { Toolbar } from './Toolbar'
import { FileUploader } from './FileUploader'
import { exportLabel } from '../utils/pdfExport'
import type { ScreenRect } from '../utils/coordinates'
import styles from './PDFEditor.module.css'

const DISPLAY_SCALE = 1.5 // must match the scale passed to PDFCanvas

export function PDFEditor() {
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null)
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0)
  const [canvasWidth, setCanvasWidth] = useState(0)
  const [canvasHeight, setCanvasHeight] = useState(0)
  const [cropRect, setCropRect] = useState<ScreenRect>({ x: 0, y: 0, width: 0, height: 0 })
  const [exporting, setExporting] = useState(false)

  const { doc, error } = usePDFDocument(pdfBytes)

  // Keep a stable no-op for the page-size callback (not needed for canvas export)
  const handlePageSize = useCallback(() => {}, [])

  const handleCanvasDims = useCallback((w: number, h: number) => {
    setCanvasWidth(w)
    setCanvasHeight(h)
    // Reset crop to centre 80% of the (possibly rotated) canvas
    const margin = 0.1
    setCropRect({
      x: w * margin,
      y: h * margin,
      width: w * (1 - 2 * margin),
      height: h * (1 - 2 * margin),
    })
  }, [])

  function rotateCW() {
    setRotation((r) => ((r + 90) % 360) as 0 | 90 | 180 | 270)
  }

  function rotateCCW() {
    setRotation((r) => ((r + 270) % 360) as 0 | 90 | 180 | 270)
  }

  async function handleExport() {
    if (!doc) return
    setExporting(true)
    try {
      await exportLabel(doc, cropRect, DISPLAY_SCALE, rotation)
    } catch (err) {
      console.error('Export failed:', err)
      alert('Export failed. Check the browser console for details.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className={styles.root}>
      {!doc && (
        <div className={styles.uploaderWrap}>
          <h1 className={styles.title}>Shipping Label Editor</h1>
          <p className={styles.subtitle}>Rotate &amp; crop your label, then export as a 4×6 PDF</p>
          {error && <p className={styles.error}>{error}</p>}
          <FileUploader onFile={setPdfBytes} />
        </div>
      )}

      {doc && (
        <>
          <Toolbar
            onRotateCW={rotateCW}
            onRotateCCW={rotateCCW}
            onExport={handleExport}
            canExport={!exporting && cropRect.width > 0 && cropRect.height > 0}
            exporting={exporting}
          />
          <div className={styles.editorArea}>
            <div className={styles.canvasContainer}>
              <PDFCanvas
                doc={doc}
                rotation={rotation}
                scale={DISPLAY_SCALE}
                onPageSize={handlePageSize}
                onCanvasDims={handleCanvasDims}
              />
              {canvasWidth > 0 && (
                <CropOverlay
                  canvasWidth={canvasWidth}
                  canvasHeight={canvasHeight}
                  cropRect={cropRect}
                  onChange={setCropRect}
                />
              )}
            </div>
          </div>
          <button className={styles.changeFile} onClick={() => setPdfBytes(null)}>
            ← Load a different PDF
          </button>
        </>
      )}
    </div>
  )
}
