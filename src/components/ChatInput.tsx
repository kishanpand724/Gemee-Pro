import React, { useState, useRef, useEffect } from "react";
import { Send, Globe, Mic, MicOff, Square } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  onStopGeneration?: () => void;
  webSearchEnabled: boolean;
  setWebSearchEnabled: (enabled: boolean | ((prev: boolean) => boolean)) => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  onStopGeneration,
  webSearchEnabled,
  setWebSearchEnabled,
}) => {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    onSendMessage(input.trim());
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Web Speech recognition handler
  const toggleSpeechRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported by your current browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join("");
        setInput(transcript);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pb-6 pt-2">
      <form
        onSubmit={handleSubmit}
        className="relative bg-[#0d0d0d] border border-[#262626] focus-within:border-[#a3907e] transition-colors overflow-hidden"
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Inquire with Gemee..."
          rows={1}
          className="w-full px-5 pt-4 pb-12 text-sm md:text-base font-serif italic bg-transparent text-white placeholder-[#52525b] focus:outline-none resize-none leading-relaxed"
        />

        {/* Action bar inside input bottom */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Search Grounding Pill */}
            <button
              type="button"
              onClick={() => setWebSearchEnabled((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1 text-[10px] uppercase tracking-widest transition-colors ${
                webSearchEnabled
                  ? "bg-[#1f1a16] border border-[#a3907e] text-[#a3907e]"
                  : "bg-[#141414] border border-[#262626] text-[#71717a] hover:text-white"
              }`}
              title={webSearchEnabled ? "Search Grounding Active" : "Enable Web Search"}
            >
              <Globe className="w-3 h-3" />
              <span>{webSearchEnabled ? "Search On" : "Search Off"}</span>
            </button>

            {/* Mic button */}
            <button
              type="button"
              onClick={toggleSpeechRecognition}
              className={`p-1.5 transition-colors ${
                isListening
                  ? "text-rose-400 animate-pulse"
                  : "text-[#52525b] hover:text-white"
              }`}
              title="Voice Input"
            >
              {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {isLoading ? (
              <button
                type="button"
                onClick={onStopGeneration}
                className="p-2 border border-[#333] bg-[#1a1a1a] text-white hover:border-[#555] transition-all"
                title="Stop generation"
              >
                <Square className="w-3.5 h-3.5 fill-white" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className={`p-2 transition-all flex items-center justify-center border ${
                  input.trim()
                    ? "border-[#a3907e] text-white bg-[#1a1a1a] hover:bg-[#262626]"
                    : "border-[#1c1c1c] text-[#3f3f46] bg-[#0d0d0d] cursor-not-allowed"
                }`}
                title="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </form>

      <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-center text-[#52525b]">
        Gemee Artificial Intelligence Protocol &bull; Universal Inquiries
      </p>
    </div>
  );
};
