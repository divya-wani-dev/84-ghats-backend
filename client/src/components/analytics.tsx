import { useQuery } from "@tanstack/react-query";
import { TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

interface AnalyticsProps {
  userId: string;

}

export default function Analytics({ userId}: AnalyticsProps) {
    const [listeningTime, setListeningTime] = useState(0);
  const [sessions, setSessions] = useState(0);

  // ⏳ Read from sessionStorage whenever component mounts or updates
  useEffect(() => {
    const storedTime = parseFloat(sessionStorage.getItem("totalListeningTime") || "0");
    const storedSessions = parseInt(sessionStorage.getItem("sessions") || "0", 10);

    setListeningTime(storedTime);
    setSessions(storedSessions);

    // 🔄 Keep updating if sessionStorage changes
    const interval = setInterval(() => {
      const updatedTime = parseFloat(sessionStorage.getItem("totalListeningTime") || "0");
      const updatedSessions = parseInt(sessionStorage.getItem("sessions") || "0", 10);

      setListeningTime(updatedTime);
      setSessions(updatedSessions);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  // Mock weekly data for visualization
  const weeklyData = [40, 60, 30, 80, 50, 70, 90];

  return (
    <div className="glass-effect rounded-xl p-6" data-testid="analytics-panel">
      <h2 className="text-xl font-semibold text-black mb-6 flex items-center">
        <TrendingUp className="mr-3" />
        Journey Analytics
      </h2>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-sacred-coral to-red-500 rounded-xl p-4 text-black text-center">
          <div className="text-3xl font-bold mb-2" data-testid="text-total-time">
            {formatTime(listeningTime)}
          </div>
          <div className="text-red-100 text-sm">Total Listen Time</div>
        </div>
        
        <div className="bg-gradient-to-br from-sacred-turquoise to-teal-500 rounded-xl p-4 text-black text-center">
          <div className="text-3xl font-bold mb-2" data-testid="text-distance-walked">
            {} km
          </div>
          <div className="text-teal-100 text-sm">Distance Walked</div>
        </div>
        
        <div className="bg-gradient-to-br from-sacred-gold to-yellow-500 rounded-xl p-4 text-black text-center">
          <div className="text-3xl font-bold mb-2" data-testid="text-total-sessions">
            {sessions}
          </div>
          <div className="text-yellow-100 text-sm">Sessions</div>
        </div>
        
        <div className="bg-gradient-to-br from-sacred-purple to-indigo-500 rounded-xl p-4 text-black text-center">
          <div className="text-3xl font-bold mb-2" data-testid="text-journey-progress">
            {}%
          </div>
          <div className="text-indigo-100 text-sm">Journey Progress</div>
        </div>
      </div>
      
      {/* Progress visualization */}
      <div className="bg-white/10 rounded-xl p-4">
        <h3 className="text-black font-medium mb-3">Weekly Progress</h3>
        <div className="flex items-end justify-between h-20 gap-2">
          {weeklyData.map((height, index) => (
            <div
              key={index}
              className="bg-sacred-coral flex-1 rounded-t transition-all duration-300 hover:opacity-80"
              style={{ height: `${height}%` }}
              data-testid={`chart-bar-${index}`}
            />
          ))}
        </div>
        <div className="flex justify-between text-blue-200 text-xs mt-2">
          <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
        </div>
      </div>
    </div>
  );
}
