import React, { useCallback, useEffect, useRef, useState } from 'react';

interface Interactive3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number; // Maximum tilt angle in degrees (default: 8)
  glareOpacity?: number; // Max glare opacity (default: 0.18)
  scaleOnHover?: number; // Scale factor on hover (default: 1.02)
  depth?: boolean; // Enable preserve-3d for children
  onClick?: () => void;
}

export const Interactive3DCard: React.FC<Interactive3DCardProps> = ({
  children,
  className = '',
  maxTilt = 8,
  glareOpacity = 0.18,
  scaleOnHover = 1.02,
  depth = true,
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const pressTimerRef = useRef<number | null>(null);
  const waveTimerRef = useRef<number | null>(null);

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hovered: false });
  const [glareStyle, setGlareStyle] = useState<React.CSSProperties>({ opacity: 0 });
  const [isPressed, setIsPressed] = useState(false);
  const [clickWave, setClickWave] = useState<{ id: number; xPct: number; yPct: number } | null>(
    null
  );

  useEffect(() => {
    return () => {
      if (pressTimerRef.current) window.clearTimeout(pressTimerRef.current);
      if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current);
    };
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -maxTilt;
      const rotateY = ((x - centerX) / centerX) * maxTilt;

      const glareX = (x / rect.width) * 100;
      const glareY = (y / rect.height) * 100;

      setTilt({ rx: rotateX, ry: rotateY, hovered: true });
      setGlareStyle({
        opacity: glareOpacity,
        background: `radial-gradient(circle 280px at ${glareX}% ${glareY}%, rgba(255, 255, 255, ${glareOpacity * 1.5}) 0%, rgba(255, 255, 255, 0) 70%)`,
        transition: 'opacity 0.2s ease-out',
      });
    },
    [maxTilt, glareOpacity]
  );

  const handleMouseEnter = () => {
    setTilt((prev) => ({ ...prev, hovered: true }));
  };

  const handleMouseLeave = () => {
    setIsPressed(false);
    setTilt({ rx: 0, ry: 0, hovered: false });
    setGlareStyle({
      opacity: 0,
      transition: 'opacity 0.45s cubic-bezier(0.23, 1, 0.32, 1)',
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

    setIsPressed(true);
    setClickWave({ id: Date.now(), xPct, yPct });

    if (pressTimerRef.current) window.clearTimeout(pressTimerRef.current);
    pressTimerRef.current = window.setTimeout(() => {
      setIsPressed(false);
    }, 150);

    if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current);
    waveTimerRef.current = window.setTimeout(() => {
      setClickWave(null);
    }, 620);
  };

  const activeScale = isPressed ? 0.975 : tilt.hovered ? scaleOnHover : 1;
  const computedTransform = `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(${activeScale}, ${activeScale}, ${activeScale})`;

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerDown}
      onClick={onClick}
      style={{
        transform: computedTransform,
        transition: isPressed
          ? 'transform 0.1s cubic-bezier(0.2, 0.9, 0.4, 1)'
          : tilt.hovered
          ? 'transform 0.08s ease-out'
          : 'transform 0.52s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
      className={`relative overflow-hidden ${depth ? 'preserve-3d' : ''} ${
        tilt.hovered ? 'card-orbital-glow' : ''
      } ${className}`}
    >
      {/* Dynamic Specular Holographic Glare Layer */}
      <div
        className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300 rounded-[inherit]"
        style={glareStyle}
      />

      {/* Internal Specular Click Shockwave Origin */}
      {clickWave && (
        <span
          key={clickWave.id}
          aria-hidden="true"
          style={{ left: `${clickWave.xPct}%`, top: `${clickWave.yPct}%` }}
          className="card-click-shockwave pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
      )}

      {/* Card Content with 3D Depth */}
      {children}
    </div>
  );
};
