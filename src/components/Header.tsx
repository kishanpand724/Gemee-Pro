import React, { useState, useRef, useEffect } from "react";
import {
  Globe,
  Plus,
  PanelLeft,
  Bot,
  RefreshCw,
  Key,
  ChevronDown,
  Sparkles,
  Stethoscope,
  GraduationCap,
  BookOpen,
  Code,
  Scale,
  TrendingUp,
  Microscope,
  Feather,
  Check,
  X,
} from "lucide-react";
import { PersonaType } from "../types";
import { PERSONAS } from "../data/personas";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  currentPersona: PersonaType;
  onSelectPersona: (persona: PersonaType) => void;
  webSearchEnabled: boolean;
  setWebSearchEnabled: (enabled: boolean | ((prev: boolean) => boolean)) => void;
  onNewChat: () => void;
  onClearCurrentChat: () => void;
  onOpenKeyModal: () => void;
}

const PERSONA_ICONS: Record<string, React.ElementType> = {
  Sparkles,
  Stethoscope,
  GraduationCap,
  BookOpen,
  Code,
  Scale,
  TrendingUp,
  Microscope,
  Feather,
};

export const Header: React.FC<HeaderProps> = ({
  sidebarOpen,
  setSidebarOpen,
  currentPersona,
  onSelectPersona,
  webSearchEnabled,
  setWebSearchEnabled,
  onNewChat,
  onClearCurrentChat,
  onOpenKeyModal,
}) => {
  const [isPersonaOpen, setIsPersonaOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activePersonaObj = PERSONAS.find((p) => p.id === currentPersona) || PERSONAS[0];
  const ActiveIcon = PERSONA_ICONS[activePersonaObj.icon] || Bot;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsPersonaOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="min-h-[4rem] sm:h-20 border-b border-[#1a1a1a] bg-[#0a0a0a] px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 gap-2 py-2 sm:py-0">
      {/* Left side: Sidebar Toggle & Title */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1 pr-2">
        <button
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="p-2 border border-[#262626] hover:border-[#555] text-[#a1a1aa] hover:text-white transition-colors shrink-0"
          title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-label="Toggle Sidebar"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <div className="flex flex-col min-w-0">
          <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.15em] sm:tracking-[0.3em] text-[#a3907e] font-bold truncate block">
            Current Thread
          </span>
          <h2 className="text-xs sm:text-base md:text-lg font-serif italic text-white tracking-wide truncate block">
            Gemee Intelligence
          </h2>
        </div>
      </div>

      {/* Right side: Field/Profession selector & Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Profession / Field Mode selector */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsPersonaOpen((prev) => !prev)}
            className={`flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 border transition-all text-xs tracking-wider uppercase bg-[#0d0d0d] ${
              isPersonaOpen
                ? "border-[#a3907e] text-white"
                : "border-[#262626] hover:border-[#555] text-[#d4d4d8]"
            }`}
            title="Select Profession / Field Mode"
          >
            <ActiveIcon className="w-3.5 h-3.5 text-[#a3907e] shrink-0" />
            <span className="max-w-[80px] xs:max-w-[120px] sm:max-w-[160px] truncate hidden xs:inline text-[11px] sm:text-xs">
              {activePersonaObj.name}
            </span>
            <ChevronDown className={`w-3 h-3 text-[#71717a] transition-transform ${isPersonaOpen ? "rotate-180" : ""}`} />
          </button>

          {/* Modal / Dropdown overlay for touch & desktop */}
          {isPersonaOpen && (
            <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-full mt-1 w-auto sm:w-80 max-h-[80vh] overflow-y-auto bg-[#0a0a0a] border border-[#262626] shadow-2xl py-2 z-50 animate-fade-in divide-y divide-[#1a1a1a]">
              <div className="px-4 py-2 flex items-center justify-between bg-[#121212]">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#a3907e] font-bold">
                  Select Profession / Field Mode
                </span>
                <button
                  onClick={() => setIsPersonaOpen(false)}
                  className="text-[#71717a] hover:text-white p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="py-1">
                {PERSONAS.map((p) => {
                  const Icon = PERSONA_ICONS[p.icon] || Bot;
                  const isSelected = currentPersona === p.id;

                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        onSelectPersona(p.id);
                        setIsPersonaOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-xs flex items-start gap-3 transition-colors ${
                        isSelected
                          ? "bg-[#1a1a1a] text-white border-l-2 border-[#a3907e]"
                          : "text-[#a1a1aa] hover:bg-[#121212] hover:text-white"
                      }`}
                    >
                      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${isSelected ? "text-[#a3907e]" : "text-[#71717a]"}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-serif italic text-sm text-white font-medium">{p.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#a3907e]" />}
                        </div>
                        <p className="text-[11px] text-[#71717a] leading-tight line-clamp-1 mt-0.5">
                          {p.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* API Key button */}
        <button
          onClick={onOpenKeyModal}
          className="flex items-center gap-1.5 px-2.5 py-1.5 border border-[#262626] hover:border-[#a3907e] text-xs tracking-wider uppercase text-[#a3907e] bg-[#0d0d0d] transition-all"
          title="Configure Custom Gemini API Key"
        >
          <Key className="w-3.5 h-3.5 text-[#a3907e]" />
          <span className="hidden lg:inline text-[11px]">API Key</span>
        </button>

        {/* Web search toggle */}
        <button
          onClick={() => setWebSearchEnabled((prev) => !prev)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 border text-xs tracking-wider uppercase transition-all ${
            webSearchEnabled
              ? "border-[#a3907e] text-[#a3907e] bg-[#1a1a1a]"
              : "border-[#262626] text-[#71717a] hover:text-white hover:border-[#404040]"
          }`}
          title={webSearchEnabled ? "Search Grounding Active" : "Enable Web Search"}
        >
          <Globe className={`w-3.5 h-3.5 ${webSearchEnabled ? "text-[#a3907e]" : ""}`} />
          <span className="hidden lg:inline text-[11px]">{webSearchEnabled ? "Search On" : "Search Off"}</span>
        </button>

        {/* Clear chat button */}
        <button
          onClick={onClearCurrentChat}
          className="p-2 border border-[#262626] text-[#71717a] hover:text-white hover:border-[#555] transition-colors"
          title="Clear messages in current thread"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        {/* New chat button */}
        <button
          onClick={onNewChat}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 border border-[#333] hover:border-[#a3907e] text-xs tracking-widest uppercase text-white bg-[#141414] hover:bg-[#1f1f1f] transition-all"
          title="New Dialogue"
        >
          <Plus className="w-3.5 h-3.5 text-[#a3907e]" />
          <span className="hidden md:inline text-[11px]">Dialogue</span>
        </button>
      </div>
    </header>
  );
};
