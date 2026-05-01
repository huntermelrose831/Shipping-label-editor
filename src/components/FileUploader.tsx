import { useRef } from 'react'
import styles from './FileUploader.module.css'

interface Props {
  onFile: (bytes: Uint8Array) => void
}

export function FileUploader({ onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFiles(files: FileList | null) {
    const file = files?.[0]
    if (!file || file.type !== 'application/pdf') return
    const reader = new FileReader()
    reader.onload = (e) => {
      const buf = e.target?.result
      if (buf instanceof ArrayBuffer) onFile(new Uint8Array(buf))
    }
    reader.readAsArrayBuffer(file)
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div
      className={styles.zone}
      onDrop={onDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
    >
      <p>Drop a PDF here or <span className={styles.link}>click to upload</span></p>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        style={{ display: 'none' }}
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  )
}
