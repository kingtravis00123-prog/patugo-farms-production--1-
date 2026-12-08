import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { cn } from '@/lib/utils'

/** Aceternity-style 3D tilt card. Tilts toward the pointer, content lifts forward. Touch devices stay flat. */
export default function ThreeDCard({ children, className }) {
  const ref = useRef(null)
  const x = useMotionValue(0), y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [9, -9]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-9, 9]), { stiffness: 200, damping: 20 })
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { x.set(0); y.set(0) }
  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div ref={ref} onPointerMove={(e) => e.pointerType === 'mouse' && move(e)} onPointerLeave={leave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className={cn('h-full', className)}>
        {children}
      </motion.div>
    </div>
  )
}
