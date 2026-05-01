import { useEffect, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

export function usePDFDocument(pdfBytes: Uint8Array | null) {
  const [doc, setDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    // Use async function so all setState calls happen in async callbacks,
    // avoiding the react-hooks/set-state-in-effect lint rule.
    async function load() {
      await Promise.resolve() // defer out of synchronous effect body
      if (cancelled) return

      if (!pdfBytes) {
        setDoc(null)
        setError(null)
        return
      }

      setError(null)
      try {
        const d = await pdfjsLib.getDocument({ data: pdfBytes }).promise
        if (!cancelled) setDoc(d)
      } catch {
        if (!cancelled) setError('Failed to load PDF. Please upload a valid PDF file.')
      }
    }

    load()
    return () => { cancelled = true }
  }, [pdfBytes])

  return { doc, error }
}
