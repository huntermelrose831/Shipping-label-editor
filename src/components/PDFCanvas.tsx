import { useRef } from 'react'
import { usePDFRenderer } from '../hooks/usePDFRenderer'
import type * as pdfjsLib from 'pdfjs-dist'
import styles from './PDFCanvas.module.css'

interface Props {
  doc: pdfjsLib.PDFDocumentProxy
  rotation: number
  scale: number
  onPageSize: (w: number, h: number) => void
  onCanvasDims: (w: number, h: number) => void
}

export function PDFCanvas({ doc, rotation, scale, onPageSize, onCanvasDims }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  usePDFRenderer(doc, canvasRef, rotation, scale, onPageSize, onCanvasDims)

  return (
    <div className={styles.wrapper}>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  )
}
