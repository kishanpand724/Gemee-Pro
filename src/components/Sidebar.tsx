import React, { useState } from "react";
import {
  Plus,
  Trash2,
  Bot,
  Search,
  Check,
  Edit2,
  X,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  GraduationCap,
  BookOpen,
  Code,
  Scale,
  TrendingUp,
  Microscope,
  Feather,
} from "lucide-react";
import { ChatSession, PersonaType } from "../types";
import { PERSONAS } from "../data/personas";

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

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  currentPersona: PersonaType;
  onSelectPersona: (persona: PersonaType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onCloseMobile,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  currentPersona,
  onSelectPersona,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startRename = (session: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(session.id);
    setEditingTitle(session.title);
  };

  const saveRename = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (editingTitle.trim()) {
      onRenameSession(id, editingTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-72 bg-[#050505] border-r border-[#262626] flex flex-col transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand & Action */}
        <div className="p-8 pb-4">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-serif italic text-white tracking-tight">
              Gemee
            </h1>
            <button
              onClick={onCloseMobile}
              className="lg:hidden text-[#71717a] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="w-full border border-[#333] hover:border-[#a3907e] bg-[#0d0d0d] hover:bg-[#171717] py-3 text-xs tracking-widest uppercase text-white font-medium transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-3.5 h-3.5 text-[#a3907e]" />
            <span>New Dialogue</span>
          </button>
        </div>

        {/* Search */}
        <div className="px-8 pb-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#52525b]" />
            <input
              type="text"
              placeholder="Search dialogues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#0d0d0d] border border-[#262626] text-[#d4d4d8] placeholder-[#52525b] focus:outline-none focus:border-[#a3907e] font-serif italic"
            />
          </div>
        </div>

        {/* Recent Reflections List */}
        <div className="flex-1 overflow-y-auto px-8 py-4 space-y-6">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#52525b] font-semibold">
              Recent Reflections ({filteredSessions.length})
            </p>

            {filteredSessions.length === 0 ? (
              <p className="text-xs italic text-[#52525b]">No threads found.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {filteredSessions.map((s) => {
                  const isActive = s.id === activeSessionId;
                  const isEditing = s.id === editingId;

                  return (
                    <li
                      key={s.id}
                      onClick={() => {
                        onSelectSession(s.id);
                        onCloseMobile();
                      }}
                      className={`group relative flex items-center justify-between cursor-pointer text-xs py-1 transition-colors ${
                        isActive
                          ? "text-white border-l-2 border-[#a3907e] pl-3 font-medium"
                          : "text-[#71717a] hover:text-white pl-3 border-l border-transparent hover:border-[#333]"
                      }`}
                    >
                      <div className="min-w-0 pr-6 flex-1">
                        {isEditing ? (
                          <form onSubmit={(e) => saveRename(s.id, e)} onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onBlur={(e) => saveRename(s.id, e)}
                              autoFocus
                              className="w-full text-xs bg-transparent border-b border-[#a3907e] text-white focus:outline-none"
                            />
                          </form>
                        ) : (
                          <span className="truncate block font-sans">{s.title}</span>
                        )}
                      </div>

                      {!isEditing && (
                        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 transition-opacity">
                          <button
                            onClick={(e) => startRename(s, e)}
                            className="text-[#52525b] hover:text-white"
                            title="Rename"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteSession(s.id);
                            }}
                            className="text-[#52525b] hover:text-rose-400"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Personas Selector */}
        <div className="px-6 py-4 border-t border-[#262626] max-h-56 overflow-y-auto">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#52525b] font-semibold mb-3 flex items-center gap-1.5 sticky top-0 bg-[#050505] py-1">
            <Bot className="w-3.5 h-3.5 text-[#a3907e]" />
            <span>Field / Profession Mode</span>
          </p>

          <div className="space-y-1">
            {PERSONAS.map((p) => {
              const Icon = PERSONA_ICONS[p.icon] || Bot;
              const isSelected = currentPersona === p.id;

              return (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectPersona(p.id);
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                    isSelected
                      ? "bg-[#1a1a1a] text-white font-medium border-l-2 border-[#a3907e]"
                      : "text-[#71717a] hover:text-white hover:bg-[#0d0d0d]"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-[#a3907e]" : "text-[#52525b]"}`} />
                    <span className="truncate font-serif italic text-xs">{p.name}</span>
                  </div>
                  {isSelected && <Check className="w-3 h-3 text-[#a3907e] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer profile card */}
        <div className="p-8 border-t border-[#262626]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#1a1a1a] border border-[#333] flex items-center justify-center text-xs font-serif italic text-[#a3907e]">
              G
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-medium tracking-wide text-white">Gemee AI User</span>
              <span className="text-[10px] text-[#52525b] uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-500 inline" />
                Gemini Secured
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
