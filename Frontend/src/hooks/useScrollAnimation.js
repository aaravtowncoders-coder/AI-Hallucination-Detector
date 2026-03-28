import { useEffect, useRef } from 'react'

/**
 * Adds 'scroll-visible' to elements with scroll-fade / scroll-fade-left /
 * scroll-fade-right / scroll-scale when they enter the viewport.
 */
export function useScrollAnimation() {
  useEffect(() => {
    const selectors = '.scroll-fade, .scroll-fade-left, .scroll-fade-right, .scroll-scale'
    const els = document.querySelectorAll(selectors)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('scroll-visible')
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )

    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  })
}

/**
 * Parallax: updates --scroll-y CSS var on body so CSS can use it.
 */
export function useParallax() {
  useEffect(() => {
    const onScroll = () => {
      document.documentElement.style.setProperty('--scroll-y', `${window.scrollY}px`)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
}

/**
 * Returns a ref — when that element is visible, calls the callback once.
 */
export function useOnVisible(callback, threshold = 0.3) {
  const ref = useRef(null)
  const called = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !called.current) {
          called.current = true
          callback()
        }
      },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [callback, threshold])

  return ref
}
