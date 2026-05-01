import styles from './Toolbar.module.css'

interface Props {
  onRotateCW: () => void
  onRotateCCW: () => void
  onExport: () => void
  canExport: boolean
  exporting: boolean
}

export function Toolbar({ onRotateCW, onRotateCCW, onExport, canExport, exporting }: Props) {
  return (
    <div className={styles.bar}>
      <button className={styles.btn} onClick={onRotateCCW} title="Rotate 90° counter-clockwise">
        ↺ Rotate CCW
      </button>
      <button className={styles.btn} onClick={onRotateCW} title="Rotate 90° clockwise">
        ↻ Rotate CW
      </button>
      <button
        className={`${styles.btn} ${styles.export}`}
        onClick={onExport}
        disabled={!canExport}
        title="Download cropped 4×6 PDF"
      >
        {exporting ? 'Generating...' : '⬇ Export 4×6 PDF'}
      </button>
    </div>
  )
}
