import React from "react";

// The Santa Swap gift mark (see public/brand/santa-swap-icon.svg)
export default function BrandMark({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="8" y="24" width="48" height="34" rx="6" fill="#e8503f" />
      <rect x="8" y="18" width="48" height="14" rx="6" fill="#f2695a" />
      <rect x="28" y="18" width="8" height="40" fill="#ffe9c9" />
      <circle cx="24" cy="12" r="7" fill="none" stroke="#ffe9c9" strokeWidth="5" />
      <circle cx="40" cy="12" r="7" fill="none" stroke="#ffe9c9" strokeWidth="5" />
    </svg>
  );
}
