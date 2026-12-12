import { useRef, useState } from 'react';

export default function Tilt3DCard({ maxTilt = 5, className = '', children }) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState(
    'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)'
  );
  const [glare, setGlare] = useState({ x: 50, y: 50, active: false });

  function handlePointerMove(event) {
    if (
      event.pointerType === 'touch' ||
      (typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(hover: none)').matches)
    ) {
      return;
    }
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);

    setTransform(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(4px)`
    );
    setGlare({
      x: Math.round(px * 100),
      y: Math.round(py * 100),
      active: true
    });
  }

  function handlePointerLeave() {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
    setGlare((prev) => ({ ...prev, active: false }));
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform,
        willChange: glare.active ? 'transform' : 'auto'
      }}
      className={`tilt-card-surface relative overflow-hidden transition-[transform,box-shadow] duration-300 ease-out hover:shadow-[0_20px_40px_-15px_rgba(3,46,38,0.12)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: glare.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${glare.x}% ${glare.y}%, rgba(0, 200, 158, 0.10), transparent 62%)`
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
