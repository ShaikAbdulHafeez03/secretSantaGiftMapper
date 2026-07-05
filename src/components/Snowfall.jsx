import React, { useMemo } from "react";

// Lightweight decorative CSS snow. Hidden automatically for
// prefers-reduced-motion users (see index.css).
export default function Snowfall({ count = 24 }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${(i * 97) % 100}%`,
        size: 8 + ((i * 31) % 10),
        duration: 9 + ((i * 53) % 9),
        delay: -((i * 71) % 12),
        drift: ((i % 2 ? 1 : -1) * ((i * 13) % 60)) + "px",
        opacity: 0.35 + ((i * 17) % 50) / 100,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: f.left,
            fontSize: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            "--flake-drift": f.drift,
            "--flake-opacity": f.opacity,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}
