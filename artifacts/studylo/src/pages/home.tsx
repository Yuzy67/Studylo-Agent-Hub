import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useChatStore, useProfileStore } from '@/lib/store';
import { ArrowRight, Sparkles, BookOpen, Code2, Search, Notebook, Zap } from 'lucide-react';

const MODES = [
  { id: 'study', label: 'Study', icon: BookOpen, desc: 'Step-by-step academic help' },
  { id: 'research', label: 'Research', icon: Search, desc: 'Evidence-based deep dives' },
  { id: 'devtools', label: 'Dev Tools', icon: Code2, desc: 'PRD, TRD, starter code' },
  { id: 'vibe-coder', label: 'Vibe Coder', icon: Zap, desc: 'Ship ideas fast' },
  { id: 'notes', label: 'Notes', icon: Notebook, desc: 'Summarize and study' },
] as const;

const PLACEHOLDERS = [
  'Explain quantum entanglement in simple terms...',
  'Help me build a SaaS landing page...',
  'What is Big O notation?',
  'Generate a PRD for a recipe app...',
  'Summarize the French Revolution...',
  'Debug my React useEffect...',
];

type ModeId = typeof MODES[number]['id'];

export default function Home() {
  const [_, setLocation] = useLocation();
  const [input, setInput] = useState('');
  const [selectedMode, setSelectedMode] = useState<ModeId>('study');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const { createSession, addMessage } = useChatStore();
  const { profile } = useProfileStore();

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIdx(i => (i + 1) % PLACEHOLDERS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    const sessionId = createSession(text.slice(0, 40) + (text.length > 40 ? '...' : ''));
    addMessage(sessionId, {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      mode: selectedMode,
    });
    setLocation(`/chat?id=${sessionId}&mode=${selectedMode}`);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16 relative overflow-hidden dark">
      {/* Ambient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-[#6D28D9]/10 blur-[120px]" />
        <div className="absolute -bottom-20 -right-20 w-[400px] h-[400px] rounded-full bg-[#7C3AED]/8 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-[#A78BFA]/5 blur-[80px]" />
      </div>

      <div className="w-full max-w-2xl mx-auto relative z-10 flex flex-col items-center">
        {/* Badge */}
        <div className="mb-8 flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-medium text-primary tracking-widest uppercase font-mono">Studylo AI</span>
        </div>

        {/* Headline */}
        <h1 className="font-serif text-5xl md:text-6xl font-extrabold text-center leading-[1.08] mb-4">
          <span className="text-foreground">Study Smarter.</span>
          <br />
          <span className="bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] bg-clip-text text-transparent">
            Build Faster.
          </span>
        </h1>

        <p className="text-muted-foreground text-center text-base md:text-lg max-w-md mb-10 leading-relaxed">
          Your AI companion for deep learning, research, dev docs, and building ideas — all in one place.
        </p>

        {/* Mode chips */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {MODES.map(mode => (
            <button
              key={mode.id}
              onClick={() => setSelectedMode(mode.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
                selectedMode === mode.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-[0_0_16px_rgba(124,58,237,0.4)] scale-105'
                  : 'bg-card/60 text-muted-foreground border-primary/10 hover:border-primary/30 hover:text-foreground hover:scale-105'
              }`}
            >
              <mode.icon className="w-3.5 h-3.5" />
              {mode.label}
            </button>
          ))}
        </div>

        {/* Search / Chat input */}
        <form onSubmit={handleSubmit} className="w-full">
          <div className="relative glass-panel rounded-2xl overflow-hidden group focus-within:border-primary/50 focus-within:shadow-[0_0_30px_rgba(124,58,237,0.15)] transition-all duration-300">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={PLACEHOLDERS[placeholderIdx]}
              rows={3}
              className="w-full bg-transparent px-5 pt-4 pb-14 text-foreground placeholder:text-muted-foreground/50 resize-none outline-none text-base"
            />
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden sm:block">
                {selectedMode === 'devtools' ? 'Dev Co-Pilot' : selectedMode === 'vibe-coder' ? 'Vibe Coder' : MODES.find(m => m.id === selectedMode)?.desc}
              </span>
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-40 hover:bg-[#6D28D9] transition-all duration-200 hover:scale-105 active:scale-95 shadow-[0_0_16px_rgba(124,58,237,0.3)]"
              >
                Ask <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mt-12">
          {[
            { icon: BookOpen, title: 'Academic Tutor', desc: 'Math, science, humanities — step-by-step explanations with LaTeX support' },
            { icon: Code2, title: 'Dev Co-Pilot', desc: 'PRDs, TRDs, sitemaps, starter code and Vercel deploy guides in seconds' },
            { icon: Notebook, title: 'Smart Notes', desc: 'Paste your notes, get summaries, key terms, and flip-card flashcards' },
          ].map(card => (
            <div key={card.title} className="clay-card p-5 flex flex-col gap-3 hover:-translate-y-1 transition-transform duration-200">
              <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center">
                <card.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-serif font-semibold text-sm text-foreground">{card.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 text-xs text-muted-foreground/50 font-mono">
          Used by students & builders worldwide
        </p>
      </div>
    </div>
  );
}
