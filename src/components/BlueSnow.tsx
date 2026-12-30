import { useEffect, useRef } from 'react'

type Flake = {
  x: number
  y: number
  speedY: number
  drift: number
  phase: number
  size: number
  kind: 'pixel' | 'cross' | 'flake'
  color: string
  alpha: number
  fillStyle: string
}

const BLUE_SHADES = [
  '111, 163, 245', // soft sky blue
  '148, 188, 250', // icy periwinkle
  '78, 134, 232',  // vibrant winter blue
  '198, 222, 255', // pale frost blue (pops on midnight navy)
]

function makeFlake(width: number, height: number, randomY: boolean): Flake {
  const roll = Math.random()
  const kind: Flake['kind'] = roll < 0.22 ? 'flake' : roll < 0.56 ? 'cross' : 'pixel'
  const size =
    kind === 'flake'
      ? Math.random() < 0.45
        ? 2
        : 3
      : kind === 'cross'
        ? Math.random() < 0.5
          ? 2
          : 3
        : Math.random() < 0.45
          ? 3
          : 4
  const depth = kind === 'flake' ? 0.65 + Math.random() * 0.45 : 0.7 + Math.random() * 0.7
  const rgb = BLUE_SHADES[Math.floor(Math.random() * BLUE_SHADES.length)]
  const alpha =
    kind === 'flake'
      ? 0.52 + Math.random() * 0.3
      : kind === 'cross'
        ? 0.48 + Math.random() * 0.32
        : 0.42 + Math.random() * 0.36
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -24 - Math.random() * 80,
    speedY: (0.34 + Math.random() * 0.58) * depth,
    drift: (0.12 + Math.random() * 0.24) * depth,
    phase: Math.random() * Math.PI * 2,
    size,
    kind,
    color: rgb,
    alpha,
    fillStyle: `rgba(${rgb}, ${alpha.toFixed(2)})`,
  }
}

export function BlueSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = 0
    let paused = document.hidden

    const syncSize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = width + 'px'
      canvas.style.height = height + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    syncSize()
    const targetCount = width < 740 ? 34 : 62
    const flakes: Flake[] = Array.from({ length: targetCount }, () =>
      makeFlake(width, height, true),
    )

    const onResize = () => {
      syncSize()
      const desired = width < 740 ? 34 : 62
      while (flakes.length < desired) flakes.push(makeFlake(width, height, true))
      if (flakes.length > desired) flakes.length = desired
    }

    let lastTime = performance.now()
    const onVisibility = () => {
      paused = document.hidden
      if (!paused) lastTime = performance.now()
    }

    let time = 0
    const draw = (now: number) => {
      rafId = window.requestAnimationFrame(draw)
      if (paused) return
      const dt = Math.min((now - lastTime) / 16.667, 2.5)
      lastTime = now
      time += 0.012 * dt
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]
        f.y += f.speedY * dt
        f.x += Math.sin(time + f.phase) * f.drift * dt

        if (f.y > height + 28) {
          flakes[i] = makeFlake(width, height, false)
          continue
        }
        if (f.x < -24) f.x = width + 20
        if (f.x > width + 24) f.x = -20

        const px = Math.round(f.x * dpr) / dpr
        const py = Math.round(f.y * dpr) / dpr
        const s = f.size
        ctx.fillStyle = f.fillStyle

        if (f.kind === 'pixel') {
          ctx.fillRect(px, py, s, s)
        } else if (f.kind === 'cross') {
          ctx.fillRect(px, py - s, s, s * 3)
          ctx.fillRect(px - s, py, s * 3, s)
        } else {
          // Crisp 8-arm pixel snowflake
          ctx.fillRect(px, py - s * 2, s, s * 5)
          ctx.fillRect(px - s * 2, py, s * 5, s)
          ctx.fillRect(px - s, py - s, s, s)
          ctx.fillRect(px + s, py - s, s, s)
          ctx.fillRect(px - s, py + s, s, s)
          ctx.fillRect(px + s, py + s, s, s)
        }
      }
    }

    rafId = window.requestAnimationFrame(draw)
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} className="blue-snow" aria-hidden="true" />
}
