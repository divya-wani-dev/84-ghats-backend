import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface VoiceSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export default function VoiceSearch({ onSearch, placeholder = "Search ghats..." }: VoiceSearchProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Check if browser supports Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'hi-IN'; // Hindi for Indian context, can be made configurable
      
      recognition.onstart = () => {
        setIsListening(true);
      };
      
      recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        const currentTranscript = finalTranscript || interimTranscript;
        setTranscript(currentTranscript);
        setSearchQuery(currentTranscript);
        
        if (finalTranscript) {
          onSearch(finalTranscript.trim());
          toast({
            title: "Voice search completed",
            description: `Searching for: "${finalTranscript.trim()}"`,
          });
        }
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        
        let errorMessage = "Voice search failed";
        switch (event.error) {
          case 'no-speech':
            errorMessage = "No speech detected. Please try again.";
            break;
          case 'network':
            errorMessage = "Network error. Please check your connection.";
            break;
          case 'not-allowed':
            errorMessage = "Microphone access denied. Please enable microphone permissions.";
            break;
          default:
            errorMessage = `Voice search error: ${event.error}`;
        }
        
        toast({
          title: "Voice Search Error",
          description: errorMessage,
          variant: "destructive",
        });
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current = recognition;
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [onSearch, toast]);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setTranscript("");
      setSearchQuery("");
      recognitionRef.current.start();
      
      toast({
        title: "Voice search started",
        description: "Speak now to search for ghats...",
      });
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  const handleManualSearch = () => {
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleManualSearch();
    }
  };

  return (
    <div className="flex items-center gap-3 w-full max-w-md">
      <div className="relative flex-1">
        <Input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          className="pr-10 glass-effect border-emerald-500/30 focus:border-emerald-400 bg-white/10 text-white placeholder:text-white/70"
          data-testid="input-voice-search"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={handleManualSearch}
          className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-emerald-500/20"
          data-testid="button-manual-search"
        >
          <Search className="h-4 w-4 text-emerald-400" />
        </Button>
      </div>
      
      {isSupported && (
        <Button
          variant="ghost"
          size="sm"
          onClick={isListening ? stopListening : startListening}
          disabled={!isSupported}
          className={`relative glass-effect transition-all duration-300 ${
            isListening 
              ? 'bg-red-500/20 border-red-400/50 hover:bg-red-500/30' 
              : 'hover:bg-emerald-500/20 border-emerald-500/30'
          }`}
          data-testid="button-voice-search"
          aria-label={isListening ? "Stop voice search" : "Start voice search"}
        >
          {isListening ? (
            <>
              <MicOff className="h-5 w-5 text-red-400" />
              <div className="absolute inset-0 bg-red-400/20 rounded-lg animate-pulse" />
            </>
          ) : (
            <Mic className="h-5 w-5 text-emerald-400" />
          )}
        </Button>
      )}
      
      {isListening && transcript && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 glass-effect rounded-lg border border-emerald-500/30">
          <p className="text-sm text-white/90">
            <span className="text-emerald-400">Listening:</span> {transcript}
          </p>
        </div>
      )}
    </div>
  );
}