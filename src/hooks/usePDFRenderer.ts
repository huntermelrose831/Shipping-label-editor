import { useEffect } from 'react'
import type * as pdfjsLib from 'pdfjs-dist'

export function usePDFRenderer(
  doc: pdfjsLib.PDFDocumentProxy | null,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  rotation: number,
  scale: number,
  onPageSize: (width: number, height: number) => void,
  onCanvasDims: (width: number, height: number) => void,
) {
  useEffect(() => {
    if (!doc) return
    const canvas = canvasRef.current
    if (!canvas) return
    let cancelled = false

    doc.getPage(1).then((page) => {
      if (cancelled) return

      const naturalVp = page.getViewport({ scale: 1, rotation: 0 })
      onPageSize(naturalVp.width, naturalVp.height)

      const vp = page.getViewport({ scale, rotation })
      canvas.width = vp.width
      canvas.height = vp.height
      onCanvasDims(vp.width, vp.height)

      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      page.render({ canvasContext: ctx, canvas, viewport: vp })
    })

    return () => { cancelled = true }
  }, [doc, rotation, scale, onPageSize, onCanvasDims, canvasRef])
}
