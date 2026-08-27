import React from "react";
import {
  Code,
  Lightbulb,
  BookOpen,
  Globe,
  ArrowUpRight,
  Stethoscope,
  GraduationCap,
  Scale,
  TrendingUp,
  Microscope,
  Feather,
  Sparkles,
  Bot,
} from "lucide-react";
import { PersonaType } from "../types";
import { PERSONAS } from "../data/personas";

interface WelcomeScreenProps {
  onSelectSuggestion: (prompt: string, enableSearch?: boolean) => void;
  currentPersona: PersonaType;
  onSelectPersona: (persona: PersonaType) => void;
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

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onSelectSuggestion,
  currentPersona,
  onSelectPersona,
}) => {
  const activePersonaObj = PERSONAS.find((p) => p.id === currentPersona) || PERSONAS[0];

  const suggestionCards = [
    {
      title: "Medical & Healthcare",
      prompt: "Explain the pathophysiology of type 2 diabetes mellitus and key clinical diagnostic criteria.",
      icon: Stethoscope,
      persona: "medical" as PersonaType,
    },
    {
      title: "Student & Academic",
      prompt: "Help me prepare a study guide and mnemonic tricks to memorize the steps of cellular respiration.",
      icon: GraduationCap,
      persona: "student" as PersonaType,
    },
    {
      title: "Software & Tech Engineering",
      prompt: "Design a clean RESTful API schema and microservices architecture for a real-time order processing system.",
      icon: Code,
      persona: "coder" as PersonaType,
    },
    {
      title: "Legal & Regulatory Compliance",
      prompt: "Draft standard non-disclosure agreement (NDA) clauses regarding intellectual property and confidentiality terms.",
      icon: Scale,
      persona: "legal" as PersonaType,
    },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 text-center max-w-4xl mx-auto my-auto animate-fade-in">
      {/* Eyebrow Label */}
      <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-[#a3907e] font-bold mb-3">
        Gemee Intelligence Protocol
      </span>

      {/* Main Serif Headline */}
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif italic text-white tracking-tight leading-tight mb-4">
        Tailored AI for Every Field
      </h1>

      {/* Subtitle */}
      <p className="text-xs sm:text-sm md:text-base text-[#a1a1aa] font-sans leading-relaxed max-w-xl mx-auto mb-8">
        Configured specifically for professionals, students, educators, engineers, doctors, and creators. Select your domain mode or ask a inquiry.
      </p>

      {/* Profession Badges selector bar */}
      <div className="w-full mb-10 overflow-x-auto pb-2">
        <div className="flex items-center justify-start sm:justify-center gap-2 min-w-max px-2">
          {PERSONAS.map((p) => {
            const Icon = PERSONA_ICONS[p.icon] || Bot;
            const isSelected = currentPersona === p.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectPersona(p.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 border text-xs tracking-wider uppercase transition-all ${
                  isSelected
                    ? "border-[#a3907e] text-white bg-[#1a1a1a] shadow-sm"
                    : "border-[#262626] text-[#71717a] hover:text-white hover:border-[#404040] bg-[#0d0d0d]"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-[#a3907e]" : "text-[#52525b]"}`} />
                <span>{p.name.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Persona Banner */}
      <div className="w-full max-w-2xl bg-[#0d0d0d] border border-[#262626] p-4 mb-6 text-left flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#1a1a1a] border border-[#333] text-[#a3907e]">
            {React.createElement(PERSONA_ICONS[activePersonaObj.icon] || Bot, { className: "w-5 h-5" })}
          </div>
          <div>
            <div className="text-xs uppercase tracking-widest text-[#a3907e] font-bold">
              Active Mode: {activePersonaObj.name}
            </div>
            <p className="text-xs text-[#a1a1aa] font-sans line-clamp-1 mt-0.5">
              {activePersonaObj.description}
            </p>
          </div>
        </div>
      </div>

      {/* Suggestion Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-w-2xl mx-auto w-full text-left">
        {suggestionCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <button
              key={idx}
              onClick={() => {
                onSelectPersona(card.persona);
                onSelectSuggestion(card.prompt);
              }}
              className="p-4 sm:p-5 bg-[#0d0d0d] border border-[#262626] hover:border-[#a3907e] transition-all group flex flex-col justify-between gap-3 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest text-[#52525b] font-semibold flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-[#a3907e]" />
                  <span>{card.title}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#52525b] group-hover:text-[#a3907e] transition-colors" />
              </div>

              <p className="text-xs text-[#a1a1aa] font-serif italic group-hover:text-white transition-colors line-clamp-2">
                "{card.prompt}"
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
