import { motion } from 'framer-motion';
import { useMemo } from 'react';
import type { MoodType } from './magicWordsConfig';

interface MoodVfxLayerProps {
  mood: MoodType | null;
  remainingMs: number;
}

export function MoodVfxLayer({ mood, remainingMs }: MoodVfxLayerProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, idx) => ({
        id: idx,
        x: ((idx * 37) % 100) + '%',
        delay: (idx % 6) * 0.22,
      })),
    [],
  );

  if (!mood) {
    return null;
  }

  return (
    <div className={`mood-vfx mood-vfx-${mood}`} aria-hidden="true">
      <motion.div
        className="mood-vfx-aura"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
      />

      <div className="mood-vfx-particles">
        {particles.map((particle) => (
          <motion.span
            key={particle.id}
            className="mood-particle"
            style={{ left: particle.x }}
            animate={{
              y: mood === 'storm' ? [0, 24, 0] : [0, -24, 0],
              opacity: [0.15, 0.8, 0.15],
              scale: mood === 'dream' ? [0.8, 1.25, 0.8] : [0.7, 1, 0.7],
            }}
            transition={{
              duration: mood === 'storm' ? 1.1 : 2.6,
              repeat: Number.POSITIVE_INFINITY,
              delay: particle.delay,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <motion.div
        className="mood-vfx-ring"
        animate={{ rotate: 360, opacity: [0.2, 0.55, 0.2] }}
        transition={{
          duration: mood === 'storm' ? 3.5 : 5.5,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'linear',
        }}
      />

      <div className="mood-vfx-timer">{Math.ceil(remainingMs / 1000)}s</div>
    </div>
  );
}
