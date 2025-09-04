"use client";
import { useEffect, useState, useRef } from "react";
import {
  Music,
  Play,
  Pause,
  Volume2,
  Gauge,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

interface Ghat {
  imageUrl: string | undefined;
  id: number;
  name: string;
  hindiName: string;
  description: string;
}

interface CloudAudio {
  public_id: string;
  url: string;
  format: string;
  fileName: string;
}

interface AudioPlayerProps {
  ghat?: Ghat | null;
  language: string;
  tourMode: string;
  onEnded?: () => void;
  shouldGenerateAudio?: boolean;
  autoPlayEnabled?: boolean;
  forcePlay?: boolean;
  onProgress?: (time: number) => void;
}

export default function AudioPlayer({
  ghat,
  language,
  tourMode,
  onEnded,
  autoPlayEnabled = false,
  forcePlay = false,
  onProgress
}: AudioPlayerProps) {
  const [audioFiles, setAudioFiles] = useState<CloudAudio[]>([]);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(50);
  const [playbackSpeed, setPlaybackSpeed] = useState("1");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pendingForcePlay, setPendingForcePlay] = useState(false);
  const [images, setImages] = useState<{ url: string; fileName: string }[]>([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 🎧 listening trackers
  const [latestListeningTime, setLatestListeningTime] = useState<number>(() => {
    return parseFloat(sessionStorage.getItem("latestListeningTime") || "0");
  });

  const [totalListeningTime, setTotalListeningTime] = useState<number>(() => {
    return parseFloat(sessionStorage.getItem("totalListeningTime") || "0");
  });

  const languageMap: Record<string, string> = {
    marathi: "mr",
    english: "en",
    hindi: "hi",
    gujarati: "gu",
    tamil: "ta",
    telugu: "te",
    kannada: "kn",
    malayalam: "ml",
    odia: "or",
    urdu: "ur",
    french: "fr",
    german: "de",
    spanish: "es",
    japanese: "ja",
    korean: "ko",
  };

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (onProgress) {
      onProgress(currentTime);
    }
  }, [currentTime, onProgress]);

  // Fetch audios
  useEffect(() => {
    const fetchAudios = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/fetch-audios");
        const data = await res.json();
        if (data.success && Array.isArray(data.files)) {
          setAudioFiles(data.files);
        } else {
          setAudioFiles([]);
        }
      } catch (err) {
        setAudioFiles([]);
        console.error("Failed to fetch audios:", err);
      }
    };
    fetchAudios();
  }, []);

  // Fetch images
  useEffect(() => {
    const fetchImages = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/fetch-images");
        const data = await res.json();
        if (data.success && Array.isArray(data.files)) {
          setImages(data.files);
        } else {
          setImages([]);
        }
      } catch (err) {
        setImages([]);
        console.error("Failed to fetch images:", err);
      }
    };

    fetchImages();
  }, []);

  const normalize = (str: string) =>
    str.toLowerCase().replace(/[_\s]+/g, " ").trim();

  const matchedImages = ghat
    ? images.filter((img) => normalize(img.fileName).includes(normalize(ghat.name)))
    : [];

  const [emblaRef] = useEmblaCarousel(
    { loop: true },
    [Autoplay({ delay: 3000 })]
  );

  useEffect(() => {
    if (forcePlay) setPendingForcePlay(true);
  }, [forcePlay]);

  // Update audio source
  useEffect(() => {
    if (!ghat || audioFiles.length === 0) {
      if (audioRef.current) audioRef.current.pause();
      setAudioSrc(null);
      setIsPlaying(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    const langCode = languageMap[language.toLowerCase()];
    if (!langCode) {
      setLoading(false);
      return;
    }

    const ghatPattern = ghat.name.trim().replace(/\s+/g, "[-_\\s]");
    const regex = new RegExp(`^${ghatPattern}[-_\\s]${langCode}(_.*)?\\.wav$`, "i");
    const match = audioFiles.find((f) => regex.test(f.fileName));

    if (!match) {
      if (audioRef.current) audioRef.current.pause();
      setAudioSrc(null);
      setIsPlaying(false);
      setLoading(false);
      return;
    }

    setAudioSrc(match.url);
    setLoading(false);

    if (audioRef.current) {
      audioRef.current.load();
      // 🎯 always start new ghat at 0:00
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
    }

    // 🎯 Do NOT reset latestListeningTime here — keep it from sessionStorage
    const savedLatest = parseFloat(sessionStorage.getItem("latestListeningTime") || "0");
    setLatestListeningTime(savedLatest);

  }, [ghat, language, audioFiles]);

  // Autoplay logic
  useEffect(() => {
    if (!audioSrc || !audioRef.current) return;

    if (autoPlayEnabled || pendingForcePlay) {
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          setPendingForcePlay(false);
        })
        .catch((err) => {
          console.warn("Autoplay blocked:", err);
          if (pendingForcePlay) {
            audioRef.current.muted = true;
            audioRef.current.play().then(() => {
              audioRef.current!.muted = false;
              setIsPlaying(true);
              setPendingForcePlay(false);
            });
          }
        });
    }
  }, [audioSrc, autoPlayEnabled, pendingForcePlay]);

  const togglePlayPause = () => {
    if (!audioRef.current || !audioSrc) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true));
    }
  };

  // Volume & speed
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = parseFloat(playbackSpeed);
  }, [playbackSpeed]);

  // Seek
  const forward5Sec = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(
        audioRef.current.currentTime + 5,
        audioRef.current.duration || 0
      );
    }
  };

  const backward5Sec = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(audioRef.current.currentTime - 5, 0);
    }
  };

  const formatTime = (time: number) =>
    `${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, "0")}`;

  // 🎯 update latestListeningTime without resetting
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setLatestListeningTime((prev) => {
        const newTime = prev + 1;
        sessionStorage.setItem("latestListeningTime", newTime.toString());
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  // 🎯 global listening time accumulator
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setTotalListeningTime((prev) => {
        const newTotal = prev + 5;
        sessionStorage.setItem("totalListeningTime", newTotal.toString());
        return newTotal;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  if (!ghat) {
    return (
      <div className="glass-effect rounded-xl p-6">
        <h2 className="text-xl font-semibold text-black mb-6 flex items-center">
          <Music className="mr-3" /> Audio Guide Player
        </h2>
        <div className="bg-gradient-to-r from-sacred-coral to-sacred-saffron rounded-2xl p-6 text-center">
          <h3 className="text-xl font-bold mb-2 text-white">Select a ghat to begin</h3>
          <p className="text-white/80">घाट चुनने के लिए मैप पर क्लिक करें</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded p-6 bg-gray">
      <h2 className="text-xl font-semibold text-black mb-6 flex items-center">
        <Music className="mr-3" /> Audio Guide Player
      </h2>

      {/* Audio element */}
      <audio
        ref={audioRef}
        src={audioSrc || undefined}
        preload="auto"
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onEnded={async () => {
          setIsPlaying(false);
          const totalTime = audioRef.current?.duration || 0;
          if (ghat) {
            const visited = JSON.parse(localStorage.getItem("visitedGhats") || "[]");
            if (!visited.includes(ghat.id)) {
              visited.push(ghat.id);
              localStorage.setItem("visitedGhats", JSON.stringify(visited));
            }
            const sessions = parseInt(sessionStorage.getItem("sessions") || "0", 10) + 1;
            sessionStorage.setItem("sessions", sessions.toString());
          }
          onEnded?.();
        }}
      />

      {/* Images carousel */}
      <div className="overflow-hidden rounded-xl shadow-md mb-4" ref={emblaRef}>
        <div className="flex">
          {matchedImages.length > 0 ? (
            matchedImages.map((img) => (
              <div key={img.fileName} className="min-w-full flex justify-center items-center">
                <img src={img.url} alt={ghat.name} className="w-full max-h-64 object-cover rounded-xl" />
              </div>
            ))
          ) : (
            <div className="min-w-full flex justify-center items-center">
              <img src={ghat.imageUrl} alt={ghat.name} className="w-full max-h-64 object-cover rounded-xl" />
            </div>
          )}
        </div>
      </div>

      {/* Ghat Info */}
      <div className="bg-gradient-to-r from-sacred-coral to-sacred-saffron rounded-2xl p-6 mb-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold">{ghat.name}</h3>
            <p className="text-white/80">{ghat.hindiName}</p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold
             ${loading
                ? "bg-yellow-500 text-white"
                : audioSrc
                  ? "bg-green-600 text-white"
                  : "bg-red-500 text-white"
              }`}
          >
            {loading ? "Loading..." : audioSrc ? "Ready" : "No Audio"}
          </span>
        </div>
        <p className="text-white/90 text-sm line-clamp-3">{ghat.description}</p>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <Button
          size="lg"
          onClick={backward5Sec}
          disabled={!audioSrc}
          className="rounded-full bg-black/20 text-black hover:bg-black/20"
        >
          <SkipBack className="h-6 w-6" />
        </Button>
        <Button
          size="lg"
          onClick={togglePlayPause}
          disabled={!audioSrc}
          className={`rounded-full ${audioSrc ? " bg-black " : "bg-black/20 text-white cursor-not-allowed"
            }`}
        >
          {isPlaying ? (
            <Pause className="h-6 w-6 text-white" />
          ) : (
            <Play className="h-6 w-6 text-white" />
          )}
        </Button>
        <Button
          size="lg"
          onClick={forward5Sec}
          disabled={!audioSrc}
          className="rounded-full bg-black/20 text-black hover:bg-black/20"
        >
          <SkipForward className="h-6 w-6" />
        </Button>
      </div>

      {/* Progress Slider */}
      {audioSrc && (
        <div className="flex items-center gap-3 mb-6 bg-gray">
          <span className="text-gray-700 text-sm w-10 text-right">
            {formatTime(currentTime)}
          </span>
          <Slider
            value={[currentTime]}
            max={duration || 0}
            step={0.1}
            onValueChange={(v) => {
              if (audioRef.current) {
                audioRef.current.currentTime = v[0];
              }
              setCurrentTime(v[0]);
            }}
            className="w-full cursor-pointer
                [&_[role=slider]]:bg-blue-600 [&_[role=slider]]:border-blue-600
                [&_[role=slider]]:w-4 [&_[role=slider]]:h-4 [&_[role=slider]]:rounded-full
                [&_[data-orientation=horizontal]]:bg-gray-300 
                [&_[data-orientation=horizontal]]:h-1
                [&_[data-orientation=horizontal]_[data-state=on]]:bg-blue-600"
          />
          <span className="text-gray text-sm w-10">{formatTime(duration)}</span>
        </div>
      )}

      {/* Volume + Speed */}
      {audioSrc && (
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Volume2 className="text-blue-200 h-4 w-4" />
            <Slider
              value={[volume]}
              onValueChange={(v) => setVolume(v[0])}
              max={100}
              step={1}
              className="w-24 cursor-pointer
                [&_[role=slider]]:bg-blue-600 [&_[role=slider]]:border-blue-600
                [&_[role=slider]]:w-4 [&_[role=slider]]:h-4 [&_[role=slider]]:rounded-full
                [&_[data-orientation=horizontal]]:bg-gray-300 
                [&_[data-orientation=horizontal]]:h-1
                [&_[data-orientation=horizontal]_[data-state=on]]:bg-blue-600"
            />
            <span className="text-blue-200 text-sm">{volume}%</span>
          </div>
          <div className="flex items-center gap-3">
            <Gauge className="text-blue-200 h-4 w-8" />
            {mounted && (
              <Select value={playbackSpeed} onValueChange={setPlaybackSpeed}>
                <SelectTrigger className="w-40 bg-white border border-gray-300 text-gray-800 text-sm rounded-md shadow-sm">
                  <SelectValue placeholder={`${playbackSpeed}x`} />
                </SelectTrigger>
                <SelectContent className="bg-white border border-gray-200 shadow-lg rounded-md">
                  {["0.5", "0.75", "1", "1.25", "1.5", "2"].map((speed) => (
                    <SelectItem
                      key={speed}
                      value={speed}
                      className="cursor-pointer px-8 py-1.5 text-sm text-gray-700"
                    >
                      {speed}x
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
