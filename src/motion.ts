import { useLayoutEffect, type RefObject } from 'react'
import { animate, stagger, type AnimationPlaybackControls } from 'framer-motion'

const ease = [0.2, 0.75, 0.18, 1] as const
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

let introStarted = false

export function useStorefrontMotion(path: string) {
  useLayoutEffect(() => {
    const intro = document.getElementById('intro')
    if (!intro || !intro.isConnected || introStarted) return

    if (reduced.matches || new URLSearchParams(window.location.search).get('autostart') === '1') {
      introStarted = true
      intro.remove()
      return
    }

    introStarted = true
    intro.dataset.controlled = '1'

    const cleanup = () => {
      if (intro.isConnected) intro.remove()
    }

    const onEnd = (e: Event) => {
      if ((e as AnimationEvent).animationName === 'nerve-backdrop-out') cleanup()
    }

    intro.addEventListener('animationend', onEnd)
    const fallback = window.setTimeout(cleanup, 2500)

    return () => {
      intro.removeEventListener('animationend', onEnd)
      window.clearTimeout(fallback)
    }
  }, [path])
}

export function useDrawerMotion(
  ref: RefObject<HTMLDialogElement | null>,
  placement: 'right' | 'top' | 'center' = 'right',
) {
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog || reduced.matches) return
    const isRtl = document.documentElement.dir === 'rtl'
    const keyframes =
      placement === 'top'
        ? { transform: ['translateY(-100%)', 'translateY(0%)'] }
        : placement === 'center'
          ? { opacity: [0, 1], transform: ['translateY(14px) scale(0.98)', 'translateY(0px) scale(1)'] }
          : { transform: [isRtl ? 'translateX(-100%)' : 'translateX(100%)', 'translateX(0%)'] }
    const slide = animate(dialog, keyframes, { duration: 0.28, ease })
    const items = dialog.querySelectorAll(
      '.drawer-title, .menu a, .drawer > input, .bag-lines .line, .subtotal > *',
    )
    const contentAnim: AnimationPlaybackControls | undefined = items.length
      ? animate(
          Array.from(items).slice(0, 8),
          { opacity: [0, 1], transform: ['translateY(6px)', 'translateY(0px)'] },
          { duration: 0.24, delay: stagger(0.025, { startDelay: 0.04 }), ease },
        )
      : undefined
    return () => {
      slide.cancel()
      contentAnim?.cancel()
    }
  }, [ref, placement])
}
