
import { motion, useReducedMotion } from 'motion/react'

export default function FogBackground() {
  const reduceMotion = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute
        inset-0 overflow-hidden"
    >
      <motion.div
        className="absolute -left-32 top-10
          h-80 w-80 rounded-full
          bg-cyan-500/15 blur-[100px]"
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, 80, 0],
                y: [0, 40, 0],
              }
        }
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className="absolute -right-20 top-40
          h-96 w-96 rounded-full
          bg-blue-600/10 blur-[120px]"
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, -70, 0],
                y: [0, -40, 0],
              }
        }
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
    </div>
  )
}
