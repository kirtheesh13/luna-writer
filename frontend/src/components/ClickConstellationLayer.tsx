import React, { useEffect, useRef, useState } from 'react';

interface ClickBurst {
  id: number;
  x: number;
  y: number;
  variant: 'primary' | 'standard';
  rotationOffset: number;
}

const MAX_ACTIVE_BURSTS = 5;
const BURST_LIFETIME_MS = 680;
const SPARK_ANGLES_PRIMARY = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];
const SPARK_ANGLES_STANDARD = [0, 60, 120, 180, 240, 300];

function detectClickVariant(target: EventTarget | null): 'primary' | 'standard' {
  if (!(target instanceof Element)) return 'standard';
  const richEl = target.closest(
    '.btn-tactile-3d, .btn-3d-primary, [role="tab"], .milestone-badge-trigger, .word-interactive-chip'
  );
  return richEl ? 'primary' : 'standard';
}

export const ClickConstellationLayer: React.FC = () => {
  const [bursts, setBursts] = useState<ClickBurst[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (reducedMotionQuery?.matches) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (reducedMotionQuery?.matches) return;

      const id = nextIdRef.current;
      nextIdRef.current += 1;
      const variant = detectClickVariant(e.target);
      const burst: ClickBurst = {
        id,
        x: e.clientX,
        y: e.clientY,
        variant,
        rotationOffset: (id * 29) % 360,
      };

      setBursts((prev) => [...prev.slice(-(MAX_ACTIVE_BURSTS - 1)), burst]);

      const timeoutId = window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== id));
      }, BURST_LIFETIME_MS);
      timersRef.current.push(timeoutId);
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      timersRef.current.forEach((tid) => window.clearTimeout(tid));
      timersRef.current = [];
    };
  }, []);

  if (bursts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[999] overflow-hidden"
    >
      {bursts.map((burst) => {
        const angles = burst.variant === 'primary' ? SPARK_ANGLES_PRIMARY : SPARK_ANGLES_STANDARD;
        const sizeClass = burst.variant === 'primary' ? 'h-24 w-24' : 'h-16 w-16';
        return (
          <div
            key={burst.id}
            style={{ left: burst.x, top: burst.y }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            {/* Expanding Core Shockwave Halo */}
            <div
              className={`click-fx-shockwave rounded-full ${sizeClass}`}
            />

            {/* Secondary Counter-Rotating Dotted Orbit Reticle */}
            {burst.variant === 'primary' && (
              <svg
                viewBox="0 0 64 64"
                className="click-fx-reticle absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="24"
                  fill="none"
                  stroke="hsl(var(--accent))"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
              </svg>
            )}

            {/* Inner Elastic Flash Core */}
            <div className="click-fx-core absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full" />

            {/* Directional Radial Photon Filaments */}
            {angles.map((angle, idx) => (
              <span
                key={angle}
                style={
                  {
                    '--fx-angle': `${angle + burst.rotationOffset}deg`,
                    '--fx-dist': `${burst.variant === 'primary' ? 38 + (idx % 2) * 14 : 26}px`,
                  } as React.CSSProperties
                }
                className={`click-fx-spark absolute left-1/2 top-1/2 ${
                  idx % 2 === 0 ? 'bg-primary' : 'bg-accent'
                }`}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
};
