import { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  Send,
  Bot,
  User,
  X,
  Minimize2,
  Maximize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest } from "@/lib/queryClient";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AIChatbotProps {
  currentGhat?: any;
  userLocation?: { latitude: number; longitude: number } | null;
}

export default function AIChatbot({
  currentGhat,
  userLocation,
}: AIChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Namaste! I am your spiritual guide for the sacred ghats of Varanasi. Ask me about ghat history, rituals, best visiting times, or anything about your spiritual journey. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const API_URL = "/api/chat";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateContext = () => {
    let context = "You are an AI spiritual guide for the 84 Ghats of Varanasi. ";

    if (currentGhat) {
      context += `The user is currently at or viewing ${currentGhat.name} (${currentGhat.hindiName}). `;
      context += `This ghat is known for: ${currentGhat.description}. `;
      context += `Category: ${currentGhat.category}. `;
      context += `Significance: ${currentGhat.significance}. `;
    }

    if (userLocation) {
      context += `The user's GPS location is approximately ${userLocation.latitude}, ${userLocation.longitude}. `;
    }

    context +=
      "Provide helpful, culturally sensitive information about Varanasi ghats, Hindu traditions, spiritual practices, and practical travel advice. Keep responses concise but informative.";

    return context;
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await apiRequest("POST", API_URL, {
        message: inputMessage,
        context: generateContext(),
        currentGhat: currentGhat?.name,
        userLocation,
      });
      const data = await response.json(); 
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          data?.reply || "🙏 I’m here to guide you.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat API error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "⚠️ Sorry, I’m having trouble connecting right now. Please try again later.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="bg-gradient-to-r from-sacred-coral to-sacred-saffron hover:from-sacred-saffron hover:to-sacred-coral rounded-full p-4 text-white shadow-2xl transition-all duration-300 hover:scale-110 glow-effect"
          data-testid="button-open-chatbot"
        >
          <MessageSquare className="h-6 w-6" />
        </Button>
      </div>
    );
  }

  return (
    <div
      className={`fixed ${isMinimized
          ? "bottom-6 right-6 w-80 h-16"
          : "bottom-6 right-6 w-96 h-[500px]"
        } z-50 transition-all duration-300`}
    >
      <div className="glass-effect rounded-2xl overflow-hidden border border-white/20 shadow-2xl h-full flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-sacred-blue to-sacred-purple p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-semibold">Spiritual Guide</h3>
              <p className="text-blue-100 text-xs">AI Assistant for Varanasi</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsMinimized(!isMinimized)}
              className="text-black hover:bg-white/20 p-1"
              data-testid="button-minimize-chatbot"
            >
              {isMinimized ? (
                <Maximize2 className="h-4 w-4" />
              ) : (
                <Minimize2 className="h-4 w-4" />
              )}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsOpen(false)}
              className="text-black hover:bg-white/20 p-1"
              data-testid="button-close-chatbot"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start gap-3 ${message.role === "user" ? "flex-row-reverse" : ""
                      }`}
                    data-testid={`message-${message.role}-${message.id}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${message.role === "user"
                          ? "bg-sacred-coral"
                          : "bg-gradient-to-r from-sacred-turquoise to-blue-500"
                        }`}
                    >
                      {message.role === "user" ? (
                        <User className="h-4 w-4 text-black" />
                      ) : (
                        <Bot className="h-4 w-4 text-black" />
                      )}
                    </div>
                    <div
                      className={`flex-1 max-w-[280px] ${message.role === "user" ? "text-right" : ""
                        }`}
                    >
                      <div
                        className={`p-3 rounded-2xl ${message.role === "user"
                            ? "bg-sacred-coral text-black ml-auto"
                            : "bg-white/10 text-black"
                          }`}
                      >
                        <p className="text-sm leading-relaxed">
                          {message.content}
                        </p>
                      </div>
                      <p className="text-xs text-blue-200 mt-1">
                        {formatTime(message.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-r from-sacred-turquoise to-blue-500">
                      <Bot className="h-4 w-4 text-black" />
                    </div>
                    <div className="bg-white/10 p-3 rounded-2xl">
                      <div className="flex gap-1">
                        <div
                          className="w-2 h-2 bg-white rounded-full animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <div
                          className="w-2 h-2 bg-white rounded-full animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <div
                          className="w-2 h-2 bg-white rounded-full animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div ref={messagesEndRef} />
            </ScrollArea>

            {/* Input */}
            <div className="p-4 border-t border-white/10">
              <div className="flex gap-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask about ghats, rituals, or your journey..."
                  className="bg-gray/10 border border-gray/20 text-black placeholder-blue-300 focus:ring-sacred-turquoise"
                  disabled={isLoading}
                  data-testid="input-chat-message"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="bg-gradient-to-r rounded-xl from-sacred-turquoise to-blue-500 hover:from-blue-500 hover:to-sacred-turquoise"
                  data-testid="button-send-message"
                >
                  <Send className="h-4 w-4 " />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
