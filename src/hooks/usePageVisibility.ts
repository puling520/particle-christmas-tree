import { useEffect, useState } from 'react'

/** Turning off the render loop in a hidden tab keeps idle laptops quiet. */
export function usePageVisibility() {
  const [visible, setVisible] = useState(
    typeof document === 'undefined' ? true : !document.hidden,
  )

  useEffect(() => {
    const onChange = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  return visible
}
