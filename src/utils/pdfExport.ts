import { PDFDocument } from 'pdf-lib'
import type * as pdfjsLib from 'pdfjs-dist'
import type { ScreenRect } from './coordinates'

const OUTPUT_WIDTH_PT = 4 * 72
const OUTPUT_HEIGHT_PT = 6 * 72
const EXPORT_SCALE = 4

export async function exportLabel(
  doc: pdfjsLib.PDFDocumentProxy,
  cropRect: ScreenRect,
  displayScale: number,
  rotation: number,
): Promise<void> {
  const page = await doc.getPage(1)
  const viewport = page.getViewport({ scale: EXPORT_SCALE, rotation })
  const offCanvas = document.createElement('canvas')
  offCanvas.width = Math.round(viewport.width)
  offCanvas.height = Math.round(viewport.height)
  const ctx = offCanvas.getContext('2d')!
  await page.render({ canvasContext: ctx, canvas: offCanvas, viewport }).promise

  const sf = EXPORT_SCALE / displayScale
  const sx = Math.max(0, Math.round(cropRect.x * sf))
  const sy = Math.max(0, Math.round(cropRect.y * sf))
  const sw = Math.min(Math.round(cropRect.width * sf), offCanvas.width - sx)
  const sh = Math.min(Math.round(cropRect.height * sf), offCanvas.height - sy)

  if (sw < 2 || sh < 2) {
    alert('Crop area is too small. Please expand the blue selection box.')
    return
  }

  const cropCanvas = document.createElement('canvas')
  cropCanvas.width = sw
  cropCanvas.height = sh
  cropCanvas.getContext('2d')!.drawImage(offCanvas, sx, sy, sw, sh, 0, 0, sw, sh)

  const pngBlob = await new Promise<Blob>((resolve, reject) =>
    cropCanvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Canvas toBlob failed'))),
      'image/png',
    ),
  )
  const pngBytes = new Uint8Array(await pngBlob.arrayBuffer())

  const outDoc = await PDFDocument.create()
  const img = await outDoc.embedPng(pngBytes)

  const imgAspect = sw / sh
  const outAspect = OUTPUT_WIDTH_PT / OUTPUT_HEIGHT_PT
  let drawW = OUTPUT_WIDTH_PT
  let drawH = OUTPUT_HEIGHT_PT
  if (imgAspect > outAspect) {
    drawH = drawW / imgAspect
  } else {
    drawW = drawH * imgAspect
  }

  const outPage = outDoc.addPage([OUTPUT_WIDTH_PT, OUTPUT_HEIGHT_PT])
  outPage.drawImage(img, {
    x: (OUTPUT_WIDTH_PT - drawW) / 2,
    y: (OUTPUT_HEIGHT_PT - drawH) / 2,
    width: drawW,
    height: drawH,
  })

  const pdfBytes = await outDoc.save()
  triggerDownload(pdfBytes, 'shipping-label.pdf')
}

function triggerDownload(bytes: Uint8Array, filename: string) {
  const blob = new Blob(
    [bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer],
    { type: 'application/pdf' },
  )
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
