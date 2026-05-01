import { Rnd } from 'react-rnd'
import type { ScreenRect } from '../utils/coordinates'
import styles from './CropOverlay.module.css'

interface Props {
  canvasWidth: number
  canvasHeight: number
  cropRect: ScreenRect
  onChange: (rect: ScreenRect) => void
}

export function CropOverlay({ canvasWidth, canvasHeight, cropRect, onChange }: Props) {
  return (
    <div
      className={styles.overlay}
      style={{ width: canvasWidth, height: canvasHeight }}
    >
      <Rnd
        size={{ width: cropRect.width, height: cropRect.height }}
        position={{ x: cropRect.x, y: cropRect.y }}
        bounds="parent"
        onDragStop={(_e, d) =>
          onChange({ ...cropRect, x: d.x, y: d.y })
        }
        onResizeStop={(_e, _dir, _ref, delta, position) =>
          onChange({
            x: position.x,
            y: position.y,
            width: cropRect.width + delta.width,
            height: cropRect.height + delta.height,
          })
        }
        className={styles.handle}
        enableResizing={{
          top: true, bottom: true, left: true, right: true,
          topLeft: true, topRight: true, bottomLeft: true, bottomRight: true,
        }}
      >
        <div className={styles.inner} />
      </Rnd>
    </div>
  )
}
