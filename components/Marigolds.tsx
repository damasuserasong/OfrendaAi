"use client";

import { useEffect, useState } from "react";

const COUNT = 14;

export function Marigolds() {
  const [petals, setPetals] = useState<
    { left: number; duration: number; delay: number; scale: number }[]
  >([]);

  useEffect(() => {
    setPetals(
      Array.from({ length: COUNT }, (_, i) => ({
        left: (i * 100) / COUNT + Math.random() * 4,
        duration: 14 + Math.random() * 12,
        delay: -Math.random() * 20,
        scale: 0.7 + Math.random() * 0.8,
      })),
    );
  }, []);

  return (
    <div aria-hidden="true">
      {petals.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={{
            left: `${p.left}%`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            scale: p.scale,
          }}
        />
      ))}
    </div>
  );
}
