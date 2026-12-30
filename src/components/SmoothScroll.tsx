import { useEffect, useRef } from 'react'
import Lenis from 'lenis'

declare global {
  interface Window {
    __nerveLenis?: Lenis | null
  }
}

export function SmoothScroll({ pathname }: { pathname: string }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) return

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.15,
      prevent: (node) => Boolean(node.closest('dialog')),
    })
    lenisRef.current = lenis
    window.__nerveLenis = lenis

    let rafId = 0
    const frame = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(frame)
    }
    rafId = window.requestAnimationFrame(frame)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
      if (window.__nerveLenis === lenis) window.__nerveLenis = null
    }
  }, [])

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    }
  }, [pathname])

  return null
}
