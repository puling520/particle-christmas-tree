interface LoadingOverlayProps {
  ready: boolean
}

export function LoadingOverlay({ ready }: LoadingOverlayProps) {
  return (
    <div
      className={`loading-overlay ${ready ? 'is-ready' : ''}`}
      role="status"
      aria-live="polite"
      aria-hidden={ready}
    >
      <span className="loading-orb" aria-hidden="true" />
      <span className="loading-copy">正在点亮星光…</span>
    </div>
  )
}
