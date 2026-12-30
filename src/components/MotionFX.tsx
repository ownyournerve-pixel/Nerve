import { useRef, type ReactNode } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion'

export const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.35,
    restDelta: 0.0005,
  })
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
}

export function PageTransition({
  children,
}: {
  children: ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  )
}

export function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.68, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  )
}

export function HeroParallax({
  background,
  children,
  className = '',
  ariaLabel,
  dataHeaderTone,
}: {
  background: ReactNode
  children: ReactNode
  className?: string
  ariaLabel: string
  dataHeaderTone?: 'dark' | 'light'
}) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.35,
    restDelta: 0.0005,
  })
  const mediaY = useTransform(smoothProgress, [0, 1], ['0%', '14%'])
  const mediaScale = useTransform(smoothProgress, [0, 1], [1, 1.07])
  const contentY = useTransform(smoothProgress, [0, 1], ['0%', '-10%'])
  const contentOpacity = useTransform(smoothProgress, [0, 0.85], [1, 0.25])

  return (
    <section ref={ref} className={className} aria-label={ariaLabel} data-header-tone={dataHeaderTone}>
      <motion.div
        className="hero-parallax-media"
        style={{ y: mediaY, scale: mediaScale }}
      >
        {background}
      </motion.div>
      <div className="hero-scrim" aria-hidden="true" />
      <motion.div
        className="hero-inner"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        {children}
      </motion.div>
    </section>
  )
}

export type ToastState = {
  id: number
  message: string
  actionLabel?: string
  onAction?: () => void
} | null

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: ToastState
  onDismiss: () => void
}) {
  return (
    <div className="toast-host" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.26, ease: EASE_EDITORIAL }}
          >
            <span>{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                className="toast-action"
                onClick={() => {
                  toast.onAction?.()
                  onDismiss()
                }}
              >
                {toast.actionLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
