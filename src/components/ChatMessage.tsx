import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Copy,
  Check,
  Volume2,
  VolumeX,
  ExternalLink,
  Globe,
  AlertTriangle,
} from "lucide-react";
import { Message } from "../types";

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isStreaming }) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const isModel = message.role === "model";

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleSpeech = () => {
    if (!("speechSynthesis" in window)) return;

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(message.content);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      setIsPlayingAudio(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className={`py-6 px-6 md:px-10 transition-colors ${isModel ? "bg-[#0a0a0a]" : "bg-[#080808]"}`}>
      <div className="max-w-4xl mx-auto">
        {!isModel ? (
          /* User Message Alignment */
          <div className="flex justify-end">
            <div className="max-w-[85%] md:max-w-[70%]">
              <div className="flex items-center justify-end gap-3 mb-2">
                <span className="text-[11px] uppercase tracking-widest text-[#52525b]">
                  {new Date(message.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <p className="text-[11px] uppercase tracking-widest text-[#52525b] font-medium">
                  Inquirer
                </p>
              </div>
              <div className="bg-[#1a1a1a] p-5 rounded-sm border-l-2 border-[#a3907e]">
                <p className="text-sm leading-relaxed text-[#e4e4e7] whitespace-pre-wrap">
                  {message.content}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Gemee Response Alignment */
          <div className="flex justify-start">
            <div className="max-w-full md:max-w-[90%] w-full">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] uppercase tracking-widest text-[#a3907e] font-bold">
                  Gemee Response
                </p>
                <div className="flex items-center gap-2">
                  {"speechSynthesis" in window && message.content && (
                    <button
                      onClick={handleToggleSpeech}
                      className="text-[#52525b] hover:text-white transition-colors p-1"
                      title={isPlayingAudio ? "Stop Audio" : "Read Aloud"}
                    >
                      {isPlayingAudio ? (
                        <VolumeX className="w-3.5 h-3.5 text-[#a3907e]" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                  {message.content && (
                    <button
                      onClick={handleCopy}
                      className="text-[#52525b] hover:text-white transition-colors p-1"
                      title="Copy response"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Error state */}
              {message.isError && (
                <div className="p-4 bg-[#1a0f0f] border border-rose-900/60 text-rose-300 text-xs flex items-center gap-3">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{message.content}</span>
                </div>
              )}

              {/* Model Markdown Response */}
              {!message.isError && (
                <div className="space-y-4 text-sm leading-relaxed text-[#d4d4d8] font-sans">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p({ children }) {
                        return <p className="mb-3 leading-relaxed text-[#d4d4d8]">{children}</p>;
                      },
                      h1({ children }) {
                        return <h1 className="text-xl font-serif italic text-white my-3 border-b border-[#262626] pb-1">{children}</h1>;
                      },
                      h2({ children }) {
                        return <h2 className="text-lg font-serif italic text-white my-2">{children}</h2>;
                      },
                      code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || "");
                        const lang = match ? match[1] : "";

                        if (inline) {
                          return (
                            <code
                              className="px-1.5 py-0.5 bg-[#171717] border border-[#262626] text-[#a3907e] font-mono text-xs rounded-xs"
                              {...props}
                            >
                              {children}
                            </code>
                          );
                        }

                        return (
                          <div className="my-4 border border-[#262626] bg-[#0d0d0d] overflow-hidden">
                            <div className="px-4 py-2 bg-[#141414] border-b border-[#262626] flex items-center justify-between text-[10px] uppercase tracking-widest font-mono text-[#71717a]">
                              <span>{lang || "Code"}</span>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(String(children).replace(/\n$/, ""));
                                }}
                                className="hover:text-white flex items-center gap-1 transition-colors"
                              >
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </button>
                            </div>
                            <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed text-[#e4e4e7] bg-[#080808]">
                              <code>{children}</code>
                            </pre>
                          </div>
                        );
                      },
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>

                  {isStreaming && (
                    <span className="inline-block w-1.5 h-4 ml-1 bg-[#a3907e] animate-pulse" />
                  )}
                </div>
              )}

              {/* Grounding Sources */}
              {message.sources && message.sources.length > 0 && (
                <div className="mt-5 pt-4 border-t border-[#1a1a1a]">
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#52525b] mb-2 font-bold">
                    <Globe className="w-3.5 h-3.5 text-[#a3907e]" />
                    <span>Reference Material</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {message.sources.map((src, idx) => (
                      <a
                        key={idx}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0d0d0d] border border-[#262626] hover:border-[#a3907e] text-[11px] italic text-[#a3907e] transition-colors"
                      >
                        <span className="truncate max-w-[200px]">{src.title || src.uri}</span>
                        <ExternalLink className="w-3 h-3 text-[#52525b]" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
