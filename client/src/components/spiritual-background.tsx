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

  const sacredSymbols = ['🕉️', '🏛️', '🌸', '🪔', '🙏', '🕯️', '⭐', '🌙', '🔱', '📿'];
  const hour = time.getHours();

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
              className="absolute text-6xl opacity-25 animate-pulse"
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
              {sacredSymbols[i % sacredSymbols.length]}
            </div>
          );
        })}
      </div>

      {/* Time-based serene aura effects */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full opacity-25 blur-3xl transition-all duration-3000 ease-out"
        style={{
          left: mousePosition.x - 300,
          top: mousePosition.y - 300,
          background: hour < 6 || hour > 18 
            ? 'radial-gradient(circle, rgba(168, 85, 247, 0.25) 0%, rgba(59, 130, 246, 0.15) 40%, transparent 70%)'
            : 'radial-gradient(circle, rgba(34, 197, 94, 0.25) 0%, rgba(251, 146, 60, 0.15) 40%, transparent 70%)',
        }}
      />

      {/* Smaller following harmonious light */}
      <div
        className="absolute w-[300px] h-[300px] rounded-full opacity-35 blur-2xl transition-all duration-1000 ease-out"
        style={{
          left: mousePosition.x - 150,
          top: mousePosition.y - 150,
          background: 'radial-gradient(circle, rgba(34, 197, 94, 0.3) 0%, rgba(168, 85, 247, 0.2) 50%, rgba(59, 130, 246, 0.1) 70%, transparent 80%)',
        }}
      />

      {/* Harmonious energy particles */}
      <div className="absolute inset-0">
        {[...Array(25)].map((_, i) => {
          const particleColors = ['#22c55e', '#3b82f6', '#a855f7', '#f43f5e', '#fb923c'];
          const color = particleColors[i % particleColors.length];
          
          return (
            <div
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full opacity-70"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                background: color,
                boxShadow: `0 0 12px ${color}`,
                animation: `divineFloat ${5 + Math.random() * 8}s ease-in-out infinite`,
                animationDelay: `${Math.random() * 4}s`,
              }}
            />
          );
        })}
      </div>

      {/* Modern sacred geometry patterns */}
      <div className="absolute inset-0 opacity-12">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="harmoniousGeometry" x="0" y="0" width="25" height="25" patternUnits="userSpaceOnUse">
              <circle cx="12.5" cy="12.5" r="10" fill="none" stroke="#22c55e" strokeWidth="0.4" opacity="0.4"/>
              <circle cx="12.5" cy="12.5" r="6" fill="none" stroke="#3b82f6" strokeWidth="0.3" opacity="0.5"/>
              <circle cx="12.5" cy="12.5" r="3" fill="none" stroke="#a855f7" strokeWidth="0.2" opacity="0.6"/>
              <polygon points="12.5,3 22,22 3,22" fill="none" stroke="#f43f5e" strokeWidth="0.2" opacity="0.4"/>
              <path d="M5,5 L20,20 M20,5 L5,20" stroke="#fb923c" strokeWidth="0.15" opacity="0.3"/>
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#harmoniousGeometry)">
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 50 50; 360 50 50"
              dur="150s"
              repeatCount="indefinite"
            />
          </rect>
        </svg>
      </div>

      {/* Serene Ganga flow at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-slate-900/30 via-blue-900/20 to-transparent">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-400/15 to-transparent animate-pulse" />
        <svg
          className="absolute bottom-0 w-full h-full"
          viewBox="0 0 100 25"
          preserveAspectRatio="none"
        >
          <path
            d="M0,15 Q25,8 50,15 T100,15 V25 H0 Z"
            fill="rgba(34, 197, 94, 0.18)"
          >
            <animate
              attributeName="d"
              values="M0,15 Q25,8 50,15 T100,15 V25 H0 Z; M0,15 Q25,18 50,15 T100,15 V25 H0 Z; M0,15 Q25,8 50,15 T100,15 V25 H0 Z"
              dur="10s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,18 Q20,12 40,18 T80,18 Q90,20 100,18 V25 H0 Z"
            fill="rgba(59, 130, 246, 0.12)"
          >
            <animate
              attributeName="d"
              values="M0,18 Q20,12 40,18 T80,18 Q90,20 100,18 V25 H0 Z; M0,18 Q20,22 40,18 T80,18 Q90,16 100,18 V25 H0 Z; M0,18 Q20,12 40,18 T80,18 Q90,20 100,18 V25 H0 Z"
              dur="7s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,20 Q30,15 60,20 T100,20 V25 H0 Z"
            fill="rgba(168, 85, 247, 0.08)"
          >
            <animate
              attributeName="d"
              values="M0,20 Q30,15 60,20 T100,20 V25 H0 Z; M0,20 Q30,23 60,20 T100,20 V25 H0 Z; M0,20 Q30,15 60,20 T100,20 V25 H0 Z"
              dur="9s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
      </div>

      {/* Lotus petals floating effect */}
      <div className="absolute inset-0">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute opacity-20"
            style={{
              left: `${20 + (i * 10)}%`,
              top: `${30 + Math.sin(time.getTime() / 3000 + i) * 20}%`,
              animation: `floatUpDown ${8 + i}s ease-in-out infinite`,
              animationDelay: `${i * 2}s`,
            }}
          >
            <div 
              className="text-4xl text-pink-300"
              style={{
                transform: `rotate(${Math.sin(time.getTime() / 5000 + i) * 30}deg)`,
                filter: 'drop-shadow(0 0 10px rgba(255, 105, 180, 0.6))',
              }}
            >
              🌸
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}