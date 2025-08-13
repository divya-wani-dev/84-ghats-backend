import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAudio } from "@/hooks/use-audio";
import { Music, SkipBack, Rewind, Play, Pause, FastForward, SkipForward, Volume2, Gauge } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AudioPlayerProps {
  ghatId: number | null;
  language: string;
  userId: string;
}

export default function AudioPlayer({ ghatId, language, userId }: AudioPlayerProps) {
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  
  const { data: currentGhat } = useQuery({
    queryKey: ["/api/ghats", ghatId],
    enabled: !!ghatId,
  });

  const { data: audioContent } = useQuery({
    queryKey: ["/api/audio", ghatId, language],
    enabled: !!ghatId,
  });

  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    progress,
    play,
    pause,
    seek,
    setVolume: updateVolume,
    setPlaybackRate,
  } = useAudio(audioContent?.audioUrl);

  const togglePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSpeedChange = (speed: string) => {
    const speedValue = parseFloat(speed);
    setPlaybackSpeed(speedValue);
    setPlaybackRate(speedValue);
  };

  if (!ghatId || !currentGhat) {
    return (
      <div className="glass-effect rounded-3xl p-6">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
          <Music className="mr-3 text-sacred-gold" />
          Audio Guide Player
        </h2>
        <div className="bg-gradient-to-r from-sacred-coral to-sacred-saffron rounded-2xl p-6 text-white text-center">
          <h3 className="text-xl font-bold mb-2">Select a ghat to begin</h3>
          <p className="text-white/80">घाट चुनने के लिए मैप पर क्लिक करें</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-effect rounded-3xl p-6" data-testid="audio-player">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
        <Music className="mr-3 text-sacred-gold" />
        Audio Guide Player
      </h2>
      
      {/* Current Ghat Info */}
      <div className="bg-gradient-to-r from-sacred-coral to-sacred-saffron rounded-2xl p-6 mb-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold" data-testid="text-current-ghat-name">
              {currentGhat.name}
            </h3>
            <p className="text-white/80" data-testid="text-current-ghat-hindi">
              {currentGhat.hindiName}
            </p>
          </div>
          <div className="relative w-16 h-16">
            <svg className="progress-ring w-16 h-16" viewBox="0 0 84 84">
              <circle 
                className="stroke-white/30" 
                strokeWidth="4" 
                fill="transparent" 
                r="40" 
                cx="42" 
                cy="42"
              />
              <circle 
                className="progress-ring-circle stroke-white" 
                strokeWidth="4" 
                fill="transparent" 
                r="40" 
                cx="42" 
                cy="42" 
                style={{ 
                  strokeDashoffset: 251 - (progress * 251 / 100)
                }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white text-xs font-bold" data-testid="text-progress-percent">
                {Math.round(progress)}%
              </span>
            </div>
          </div>
        </div>
        <p className="text-white/90 text-sm line-clamp-3" data-testid="text-ghat-description">
          {currentGhat.description}
        </p>
      </div>
      
      {/* Audio Waveform Visualization */}
      <div className="bg-white/10 rounded-xl p-4 mb-4 flex items-center justify-center">
        <div className="audio-waveform">
          {Array.from({ length: 12 }, (_, i) => (
            <div 
              key={i} 
              className={`wave-bar ${isPlaying ? '' : 'opacity-50'}`}
              style={{ 
                animationPlayState: isPlaying ? 'running' : 'paused',
                height: `${20 + (i % 4) * 20}%`
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Audio Controls */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <Button
          size="sm"
          className="bg-white/20 hover:bg-white/30 rounded-full text-white"
          data-testid="button-previous-ghat"
        >
          <SkipBack className="h-5 w-5" />
        </Button>
        <Button
          size="sm"
          className="bg-white/20 hover:bg-white/30 rounded-full text-white"
          data-testid="button-rewind"
        >
          <Rewind className="h-5 w-5" />
        </Button>
        <Button
          size="lg"
          onClick={togglePlayPause}
          className="bg-gradient-to-r from-sacred-turquoise to-blue-500 hover:from-blue-500 hover:to-sacred-turquoise rounded-full glow-effect"
          data-testid="button-play-pause"
        >
          {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
        </Button>
        <Button
          size="sm"
          className="bg-white/20 hover:bg-white/30 rounded-full text-white"
          data-testid="button-fast-forward"
        >
          <FastForward className="h-5 w-5" />
        </Button>
        <Button
          size="sm"
          className="bg-white/20 hover:bg-white/30 rounded-full text-white"
          data-testid="button-next-ghat"
        >
          <SkipForward className="h-5 w-5" />
        </Button>
      </div>
      
      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-blue-200 text-sm mb-2">
          <span data-testid="text-current-time">{formatTime(currentTime)}</span>
          <span data-testid="text-total-time">{formatTime(duration)}</span>
        </div>
        <div className="bg-white/20 rounded-full h-2 overflow-hidden cursor-pointer">
          <div 
            className="bg-gradient-to-r from-sacred-turquoise to-sacred-coral h-full rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      
      {/* Volume and Speed Controls */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <Volume2 className="text-blue-200 h-4 w-4" />
          <Slider
            value={[volume]}
            onValueChange={(value) => updateVolume(value[0])}
            max={100}
            step={1}
            className="flex-1"
            data-testid="slider-volume"
          />
          <span className="text-blue-200 text-sm min-w-[3ch]" data-testid="text-volume-value">
            {volume}%
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Gauge className="text-blue-200 h-4 w-4" />
          <Select value={playbackSpeed.toString()} onValueChange={handleSpeedChange}>
            <SelectTrigger 
              className="bg-white/10 border border-white/20 text-white text-sm flex-1"
              data-testid="select-playback-speed"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0.5">0.5x</SelectItem>
              <SelectItem value="0.75">0.75x</SelectItem>
              <SelectItem value="1">1x</SelectItem>
              <SelectItem value="1.25">1.25x</SelectItem>
              <SelectItem value="1.5">1.5x</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
