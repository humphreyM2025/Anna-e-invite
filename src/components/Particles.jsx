import { useMemo } from "react";

function seededRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

export default function Particles() {
  const particles = useMemo(() => {
    const random = seededRandom(17);

    return Array.from({ length: 26 }, (_, index) => ({
      id: index,
      left: `${random() * 100}%`,
      top: `${random() * 100}%`,
      size: `${0.9 + random() * 2.6}px`,
      duration: `${10 + random() * 16}s`,
      delay: `${random() * -22}s`,
      drift: `${-18 + random() * 36}px`,
      opacity: 0.18 + random() * 0.45,
    }));
  }, []);

  return (
    <div className="particles" aria-hidden="true">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="particle"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            "--particle-duration": particle.duration,
            "--particle-delay": particle.delay,
            "--particle-drift": particle.drift,
            "--particle-opacity": particle.opacity,
          }}
        />
      ))}
    </div>
  );
}
