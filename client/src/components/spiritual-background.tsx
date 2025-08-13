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
      
      {/* Floating sacred symbols with time-based positioning */}
      <div className="absolute inset-0">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute text-6xl opacity-20 animate-pulse"
            style={{
              left: `${5 + (i * 6)}%`,
              top: `${8 + (i * 5.5)}%`,
              color: i % 2 === 0 ? '#FFD700' : '#FF4500',
              animationDelay: `${i * 0.7}s`,
              animationDuration: `${4 + (i * 0.3)}s`,
              transform: `rotate(${Math.sin(time.getTime() / 10000 + i) * 15}deg)`,
              textShadow: '0 0 20px rgba(255, 215, 0, 0.5)',
            }}
          >
            {sacredSymbols[i % sacredSymbols.length]}
          </div>
        ))}
      </div>

      {/* Time-based divine aura effects */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-3xl transition-all duration-[3000ms] ease-out"
        style={{
          left: mousePosition.x - 300,
          top: mousePosition.y - 300,
          background: hour < 6 || hour > 18 
            ? 'radial-gradient(circle, rgba(138, 43, 226, 0.3) 0%, rgba(25, 25, 112, 0.2) 40%, transparent 70%)'
            : 'radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, rgba(255, 69, 0, 0.2) 40%, transparent 70%)',
        }}
      />

      {/* Smaller following divine light */}
      <div
        className="absolute w-[300px] h-[300px] rounded-full opacity-30 blur-2xl transition-all duration-1000 ease-out"
        style={{
          left: mousePosition.x - 150,
          top: mousePosition.y - 150,
          background: 'radial-gradient(circle, rgba(255, 215, 0, 0.4) 0%, rgba(255, 105, 180, 0.2) 50%, transparent 70%)',
        }}
      />

      {/* Spiritual energy particles */}
      <div className="absolute inset-0">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: ['#FFD700', '#FF4500', '#8A2BE2', '#FF69B4', '#00BFFF'][i % 5],
              boxShadow: `0 0 10px ${['#FFD700', '#FF4500', '#8A2BE2', '#FF69B4', '#00BFFF'][i % 5]}`,
              animation: `divineFloat ${4 + Math.random() * 6}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Sacred geometry patterns */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="sacredGeometry" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="8" fill="none" stroke="#FFD700" strokeWidth="0.5" opacity="0.3"/>
              <circle cx="10" cy="10" r="4" fill="none" stroke="#FF4500" strokeWidth="0.3" opacity="0.4"/>
              <polygon points="10,2 18,18 2,18" fill="none" stroke="#8A2BE2" strokeWidth="0.2" opacity="0.3"/>
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#sacredGeometry)">
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 50 50; 360 50 50"
              dur="120s"
              repeatCount="indefinite"
            />
          </rect>
        </svg>
      </div>

      {/* Divine Ganga flow at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-blue-900/30 via-blue-800/20 to-transparent">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent animate-pulse" />
        <svg
          className="absolute bottom-0 w-full h-full"
          viewBox="0 0 100 25"
          preserveAspectRatio="none"
        >
          <path
            d="M0,15 Q25,8 50,15 T100,15 V25 H0 Z"
            fill="rgba(59, 130, 246, 0.2)"
          >
            <animate
              attributeName="d"
              values="M0,15 Q25,8 50,15 T100,15 V25 H0 Z; M0,15 Q25,18 50,15 T100,15 V25 H0 Z; M0,15 Q25,8 50,15 T100,15 V25 H0 Z"
              dur="8s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,18 Q20,12 40,18 T80,18 Q90,20 100,18 V25 H0 Z"
            fill="rgba(255, 215, 0, 0.1)"
          >
            <animate
              attributeName="d"
              values="M0,18 Q20,12 40,18 T80,18 Q90,20 100,18 V25 H0 Z; M0,18 Q20,22 40,18 T80,18 Q90,16 100,18 V25 H0 Z; M0,18 Q20,12 40,18 T80,18 Q90,20 100,18 V25 H0 Z"
              dur="6s"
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