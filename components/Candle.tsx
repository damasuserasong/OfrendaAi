export function Candle({ lit = true }: { lit?: boolean }) {
  return (
    <svg viewBox="0 0 24 48" width="24" height="48" aria-hidden="true">
      <rect x="7" y="18" width="10" height="28" rx="2" fill="#f4ead8" />
      <rect x="11.5" y="13" width="1" height="6" fill="#3b2a1a" />
      {lit && (
        <g className="flame">
          <ellipse cx="12" cy="9" rx="4.5" ry="7" fill="#ffd27f" opacity="0.35" />
          <path d="M12 2c3 3.5 4 6 0 11c-4-5-3-7.5 0-11z" fill="#f5a623" />
          <path d="M12 6c1.5 2 2 3.5 0 6c-2-2.5-1.5-4 0-6z" fill="#fff3c4" />
        </g>
      )}
    </svg>
  );
}
