import { useEffect, useRef, useState } from 'react'
import { SHARE_EVENT } from '@/lib/share'

export function ShareToast() {
  const [message, setMessage] = useState('')
  const timer = useRef<number | null>(null)

  useEffect(() => {
    const onShare = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail
      setMessage(detail)
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setMessage(''), 2_400)
    }

    window.addEventListener(SHARE_EVENT, onShare)
    return () => {
      window.removeEventListener(SHARE_EVENT, onShare)
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  return (
    <div
      className={`share-toast ${message ? 'is-visible' : ''}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {message}
    </div>
  )
}
