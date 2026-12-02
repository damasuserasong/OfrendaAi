const COUNT = 14;

const PETALS = Array.from({ length: COUNT }, (_, i) => ({
  left: ((i * 100) / COUNT + ((i * 7) % 5) * 0.8).toFixed(2),
  duration: (14 + ((i * 11) % 13)).toFixed(1),
  delay: (-((i * 17) % 20)).toFixed(1),
  scale: (0.7 + ((i * 5) % 9) * 0.1).toFixed(2),
}));

export function Marigolds() {
  return (
    <div aria-hidden="true">
      {PETALS.map((p, i) => (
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
