import React, { useState, useEffect } from "react";
import { Key, X, Check, Shield, ExternalLink } from "lucide-react";

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const current = localStorage.getItem("GEMINI_USER_API_KEY") || "";
      setApiKey(current);
      setSaved(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      localStorage.setItem("GEMINI_USER_API_KEY", apiKey.trim());
    } else {
      localStorage.removeItem("GEMINI_USER_API_KEY");
    }
    setSaved(true);
    setTimeout(() => {
      onClose();
    }, 800);
  };

  const handleClear = () => {
    localStorage.removeItem("GEMINI_USER_API_KEY");
    setApiKey("");
    setSaved(true);
    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-[#0d0d0d] border border-[#262626] shadow-2xl p-6 relative flex flex-col gap-5">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-[#71717a] hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#1a1a1a] border border-[#333] flex items-center justify-center text-[#a3907e]">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif italic text-white">Gemini API Configuration</h3>
            <p className="text-xs text-[#71717a]">Custom API key setting for high quota requests</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-[#a3907e] font-semibold mb-2">
              Gemini API Key
            </label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] text-white placeholder-[#404040] focus:outline-none focus:border-[#a3907e] font-mono"
            />
            <p className="text-[11px] text-[#52525b] mt-1.5 leading-relaxed">
              Your key is saved locally in your browser session and sent securely to backend requests.
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#1f1f1f]">
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-[#a3907e] hover:underline flex items-center gap-1"
            >
              Get Gemini API Key <ExternalLink className="w-3 h-3" />
            </a>

            <div className="flex items-center gap-2">
              {localStorage.getItem("GEMINI_USER_API_KEY") && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-3 py-1.5 text-xs text-rose-400 hover:text-rose-300 transition-colors"
                >
                  Clear Key
                </button>
              )}
              <button
                type="submit"
                className="px-4 py-1.5 text-xs uppercase tracking-wider bg-[#a3907e] text-black font-semibold hover:bg-[#b8a593] transition-colors flex items-center gap-1.5"
              >
                {saved ? <Check className="w-3.5 h-3.5" /> : null}
                <span>{saved ? "Saved" : "Save Key"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
