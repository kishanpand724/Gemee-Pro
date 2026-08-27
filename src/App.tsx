import React, { useState, useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { ChatMessage } from "./components/ChatMessage";
import { ChatInput } from "./components/ChatInput";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { ApiKeyModal } from "./components/ApiKeyModal";
import { ChatSession, Message, PersonaType, GroundingSource } from "./types";
import { PERSONAS } from "./data/personas";

const STORAGE_KEY_SESSIONS = "gemee_chat_sessions";
const STORAGE_KEY_ACTIVE_ID = "gemee_active_session_id";
const STORAGE_KEY_PERSONA = "gemee_active_persona";
const STORAGE_KEY_SEARCH = "gemee_web_search";

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SESSIONS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load sessions from storage:", e);
    }
    const initialId = Date.now().toString();
    return [
      {
        id: initialId,
        title: "New Conversation",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVE_ID);
      if (saved && sessions.some((s) => s.id === saved)) return saved;
    } catch (e) {
      console.error("Failed to load active session ID:", e);
    }
    return sessions[0]?.id || Date.now().toString();
  });

  const [currentPersona, setCurrentPersona] = useState<PersonaType>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PERSONA);
      if (saved && PERSONAS.some((p) => p.id === saved)) return saved as PersonaType;
    } catch (e) {}
    return "assistant";
  });

  const [webSearchEnabled, setWebSearchEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SEARCH);
      if (saved !== null) return JSON.parse(saved);
    } catch (e) {}
    return false;
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Save state updates to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ACTIVE_ID, activeSessionId);
  }, [activeSessionId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PERSONA, currentPersona);
  }, [currentPersona]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SEARCH, JSON.stringify(webSearchEnabled));
  }, [webSearchEnabled]);

  // Auto scroll bottom when messages update
  const scrollToBottom = () => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages?.length, streamingMessageId]);

  // Create new session
  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: "New Conversation",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      systemPersona: currentPersona,
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  // Delete chat session
  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (filtered.length === 0) {
        const fallback: ChatSession = {
          id: Date.now().toString(),
          title: "New Conversation",
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setActiveSessionId(fallback.id);
        return [fallback];
      }
      if (id === activeSessionId) {
        setActiveSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  // Rename session
  const handleRenameSession = (id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle, updatedAt: Date.now() } : s))
    );
  };

  // Clear current active session messages
  const handleClearCurrentChat = () => {
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSessionId ? { ...s, messages: [], updatedAt: Date.now() } : s))
    );
  };

  // Stop generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setStreamingMessageId(null);
  };

  // Send message handler
  const handleSendMessage = async (text: string, overrideSearch?: boolean) => {
    const useSearch = overrideSearch !== undefined ? overrideSearch : webSearchEnabled;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    const modelMsgId = (Date.now() + 1).toString();
    const initialModelMsg: Message = {
      id: modelMsgId,
      role: "model",
      content: "",
      timestamp: Date.now(),
    };

    // Auto title if first message
    const shouldAutoTitle = activeSession.messages.length === 0;
    const autoTitle = text.slice(0, 30) + (text.length > 30 ? "..." : "");

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            title: shouldAutoTitle ? autoTitle : s.title,
            messages: [...s.messages, userMsg, initialModelMsg],
            updatedAt: Date.now(),
          };
        }
        return s;
      })
    );

    setIsLoading(true);
    setStreamingMessageId(modelMsgId);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const currentPersonaObj = PERSONAS.find((p) => p.id === currentPersona);

    // Build payload messages
    const existingMessages = activeSession.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const fullConversationPayload = [...existingMessages, { role: "user", content: text }];

    try {
      const storedApiKey = localStorage.getItem("GEMINI_USER_API_KEY") || "";
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (storedApiKey.trim()) {
        headers["x-gemini-api-key"] = storedApiKey.trim();
      }

      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers,
        body: JSON.stringify({
          messages: fullConversationPayload,
          enableWebSearch: useSearch,
          personaInstruction: currentPersonaObj?.systemInstruction,
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("No response body stream reader available.");
      }

      const decoder = new TextDecoder();
      let done = false;
      let accumulatedText = "";
      let accumulatedSources: GroundingSource[] = [];

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunkString = decoder.decode(value, { stream: true });
          const lines = chunkString.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.replace("data: ", "").trim();
              if (dataStr === "[DONE]") {
                done = true;
                break;
              }

              try {
                const parsed = JSON.parse(dataStr);

                if (parsed.error) {
                  setSessions((prev) =>
                    prev.map((s) => {
                      if (s.id === activeSessionId) {
                        return {
                          ...s,
                          messages: s.messages.map((m) =>
                            m.id === modelMsgId
                              ? { ...m, content: parsed.error, isError: true }
                              : m
                          ),
                        };
                      }
                      return s;
                    })
                  );
                } else {
                  if (parsed.text) {
                    accumulatedText += parsed.text;
                  }
                  if (parsed.sources && Array.isArray(parsed.sources)) {
                    accumulatedSources = parsed.sources;
                  }

                  setSessions((prev) =>
                    prev.map((s) => {
                      if (s.id === activeSessionId) {
                        return {
                          ...s,
                          messages: s.messages.map((m) =>
                            m.id === modelMsgId
                              ? {
                                  ...m,
                                  content: accumulatedText,
                                  sources:
                                    accumulatedSources.length > 0
                                      ? accumulatedSources
                                      : m.sources,
                                }
                              : m
                          ),
                        };
                      }
                      return s;
                    })
                  );
                }
              } catch (e) {
                // Ignore partial JSON parse errors
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== "AbortError") {
        console.error("Chat error:", err);
        setSessions((prev) =>
          prev.map((s) => {
            if (s.id === activeSessionId) {
              return {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === modelMsgId
                    ? {
                        ...m,
                        content:
                          err.message ||
                          "Could not connect to Gemini API. Please check your API key in Settings > Secrets.",
                        isError: true,
                      }
                    : m
                ),
              };
            }
            return s;
          })
        );
      }
    } finally {
      setIsLoading(false);
      setStreamingMessageId(null);
      abortControllerRef.current = null;
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-[#d4d4d8] overflow-hidden font-sans">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        currentPersona={currentPersona}
        onSelectPersona={setCurrentPersona}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Header */}
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          currentPersona={currentPersona}
          onSelectPersona={setCurrentPersona}
          webSearchEnabled={webSearchEnabled}
          setWebSearchEnabled={setWebSearchEnabled}
          onNewChat={handleNewChat}
          onClearCurrentChat={handleClearCurrentChat}
          onOpenKeyModal={() => setIsKeyModalOpen(true)}
        />

        {/* Chat Feed */}
        <main className="flex-1 overflow-y-auto flex flex-col">
          {activeSession.messages.length === 0 ? (
            <WelcomeScreen
              onSelectSuggestion={(prompt, enableSearch) => handleSendMessage(prompt, enableSearch)}
              currentPersona={currentPersona}
              onSelectPersona={setCurrentPersona}
            />
          ) : (
            <div className="divide-y divide-[#121212] pb-4">
              {activeSession.messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  isStreaming={msg.id === streamingMessageId}
                />
              ))}
              <div ref={chatBottomRef} />
            </div>
          )}
        </main>

        {/* Footer Input */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          onStopGeneration={handleStopGeneration}
          webSearchEnabled={webSearchEnabled}
          setWebSearchEnabled={setWebSearchEnabled}
        />
      </div>

      <ApiKeyModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
      />
    </div>
  );
}
