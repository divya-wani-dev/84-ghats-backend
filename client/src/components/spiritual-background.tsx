import { useEffect, useState } from "react";

export default function SpiritualBackground() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const timer = setInterval(() => setTime(new Date()), 1000);

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Divine gradient layers */}
      <div className="absolute inset-0 sacred-pattern"></div>
      
      {/* Floating sacred symbols with harmonious colors */}
      <div className="absolute inset-0">
        {[...Array(15)].map((_, i) => {
          const colors = ['#22c55e', '#3b82f6', '#a855f7', '#f43f5e', '#fb923c'];
          const shadowColors = ['rgba(34, 197, 94, 0.6)', 'rgba(59, 130, 246, 0.6)', 'rgba(168, 85, 247, 0.6)', 'rgba(244, 63, 94, 0.6)', 'rgba(251, 146, 60, 0.6)'];
          
          return (
            <div
              key={i}
              className="absolute text-4xl opacity-10 animate-pulse"
              style={{
                left: `${5 + (i * 6)}%`,
                top: `${8 + (i * 5.5)}%`,
                color: colors[i % colors.length],
                animationDelay: `${i * 0.7}s`,
                animationDuration: `${4 + (i * 0.3)}s`,
                transform: `rotate(${Math.sin(time.getTime() / 10000 + i) * 15}deg)`,
                textShadow: `0 0 25px ${shadowColors[i % shadowColors.length]}`,
                filter: `hue-rotate(${Math.sin(time.getTime() / 20000 + i) * 30}deg)`,
              }}
            >
            </div>
          );
        })}
      </div>
    </div>
  );
}