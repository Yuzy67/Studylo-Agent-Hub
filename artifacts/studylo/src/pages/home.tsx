import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useChatStore } from '@/lib/store';
import { useUser } from '@clerk/react';
import { ArrowRight, BookOpen, Code2, Notebook, Zap, Globe } from 'lucide-react';
import { StudyloLogo } from '@/components/StudyloLogo';

const MODES = [
  {
    id: 'study',
    label: 'Study',
    icon: BookOpen,
    desc: 'Step-by-step tutor',
    detail: 'Deep explanations with LaTeX math support',
    color: 'from-violet-500/20 to-purple-500/10',
    border: 'border-violet-500/20',
    iconColor: 'text-violet-400',
  },
  {
    id: 'research',
    label: 'Research',
    icon: Globe,
    desc: 'Live web search',
    detail: 'Wikipedia + DuckDuckGo, cited sources',
    color: 'from-sky-500/15 to-blue-500/10',
    border: 'border-sky-500/15',
    iconColor: 'text-sky-400',
    badge: 'LIVE',
  },
  {
    id: 'devtools',
    label: 'Dev Tools',
    icon: Code2,
    desc: 'Dev Co-Pilot',
    detail: 'PRDs, TRDs, sitemaps, starter code',
    color: 'from-emerald-500/15 to-teal-500/10',
    border: 'border-emerald-500/15',
    iconColor: 'text-emerald-400',
  },
  {
    id: 'vibe-coder',
    label: 'Vibe Coder',
    icon: Zap,
    desc: 'Ship ideas fast',
    detail: 'Cursor/v0/Bolt prompts + instant spec',
    color: 'from-amber-500/15 to-orange-500/10',
    border: 'border-amber-500/15',
    iconColor: 'text-amber-400',
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: Notebook,
    desc: 'Smart summaries',
    detail: 'Key terms, bullet points, flashcards',
    color: 'from-rose-500/15 to-pink-500/10',
    border: 'border-rose-500/15',
    iconColor: 'text-rose-400',
  },
] as const;

const PLACEHOLDERS = [
  'Explain quantum entanglement in simple terms...',
  'Help me build a SaaS landing page...',
  'What is Big O notation?',
  'Generate a PRD for a recipe app...',
  'Summarize the French Revolution...',
  'Debug my React useEffect hook...',
];

type ModeId = typeof MODES[number]['id'];

export default function Home() {
  const [_, setLocation] = useLocation();
  const [input, setInput] = useState('');
  const [selectedMode, setSelectedMode] = useState<ModeId>('study');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const { createSession, addMessage } = useChatStore();
  const { user } = useUser();

  const firstName = user?.firstName ?? user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] ?? 'there';

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIdx(i => (i + 1) % PLACEHOLDERS.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    const sessionId = createSession(text.slice(0, 40) + (text.length > 40 ? '…' : ''));
    addMessage(sessionId, {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      mode: selectedMode,
    });
    setLocation(`/chat?id=${sessionId}&mode=${selectedMode}`);
  };

  const selected = MODES.find(m => m.id === selectedMode)!;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden dark">
      {/* Ambient */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-60 -left-40 w-[500px] h-[500px] rounded-full bg-purple-900/20 blur-[140px]" />
        <div className="absolute -bottom-40 right-0 w-[350px] h-[350px] rounded-full bg-violet-900/15 blur-[120px]" />
      </div>

      <div className="w-full max-w-2xl mx-auto relative z-10 flex flex-col items-center">

        {/* Logo + brand */}
        <div className="flex items-center gap-3 mb-8">
          <StudyloLogo size={36} />
          <div>
            <h1 className="font-serif font-bold text-xl text-foreground leading-none">Studylo</h1>
            <p className="text-xs text-muted-foreground/60 font-mono mt-0.5">AI Study & Dev Companion</p>
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mb-2">
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-foreground mb-3">
            Learn deeper.{' '}
            <span className="text-purple-400">Build smarter.</span>
          </h2>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto leading-relaxed">
            Pick a mode, ask anything — your AI companion for studying, research, and building ideas.
          </p>
        </div>

        {/* Mode selector — 3 cols on mobile, 5 on sm+ */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 w-full mb-5 mt-7">
          {MODES.map(mode => (
            <button
              key={mode.id}
              onClick={() => setSelectedMode(mode.id)}
              className={`relative flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl border transition-all duration-200 text-center ${
                selectedMode === mode.id
                  ? `bg-gradient-to-b ${mode.color} ${mode.border} shadow-[0_4px_0_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.08)] -translate-y-0.5`
                  : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/10'
              }`}
              title={mode.detail}
            >
              <mode.icon className={`w-4 h-4 ${selectedMode === mode.id ? mode.iconColor : 'text-muted-foreground/50'}`} />
              <span className={`text-[10px] sm:text-[11px] font-semibold leading-none ${selectedMode === mode.id ? 'text-foreground' : 'text-muted-foreground/60'}`}>
                {mode.label}
              </span>
              {'badge' in mode && mode.badge && (
                <span className="absolute -top-1.5 -right-1 text-[7px] sm:text-[8px] font-bold px-1 py-0.5 rounded bg-sky-500/80 text-white leading-none">
                  {mode.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Selected mode description */}
        <div className="flex items-center gap-2 mb-4 text-xs text-muted-foreground/60">
          <selected.icon className={`w-3.5 h-3.5 flex-shrink-0 ${selected.iconColor}`} />
          <span className="font-medium text-muted-foreground/80">{selected.label} mode</span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">{selected.detail}</span>
        </div>

        {/* Chat input — properly uses absolute positioning for the button */}
        <form onSubmit={handleSubmit} className="w-full">
          <div className="glass-panel rounded-2xl overflow-hidden transition-all duration-300 focus-within:border-purple-500/30 relative">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
              }}
              placeholder={PLACEHOLDERS[placeholderIdx]}
              rows={3}
              className="w-full bg-transparent px-4 pt-4 pb-14 text-foreground placeholder:text-muted-foreground/35 resize-none outline-none text-sm leading-relaxed"
            />
            <div className="absolute bottom-3 left-4 right-3 flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground/40 hidden sm:block truncate">{selected.desc}</span>
              <button
                type="submit"
                disabled={!input.trim()}
                className="clay-btn px-4 py-2 rounded-xl text-sm ml-auto flex-shrink-0"
              >
                Ask <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>

        {/* Feature triptych */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mt-10">
          {[
            {
              icon: BookOpen,
              title: 'Academic Tutor',
              desc: 'Math, science, history — step-by-step with LaTeX formula support',
              color: 'text-violet-400',
              bg: 'bg-violet-500/10',
            },
            {
              icon: Code2,
              title: 'Dev Co-Pilot',
              desc: 'PRDs, TRDs, sitemaps, starter code, and Vercel deploy guides',
              color: 'text-emerald-400',
              bg: 'bg-emerald-500/10',
            },
            {
              icon: Notebook,
              title: 'Smart Notes',
              desc: 'Paste notes → get summaries, key terms, and flip-card flashcards',
              color: 'text-rose-400',
              bg: 'bg-rose-500/10',
            },
          ].map(card => (
            <div key={card.title} className="clay-card p-4 flex flex-col gap-3 hover:-translate-y-1 transition-transform duration-200 cursor-default">
              <div className={`w-8 h-8 rounded-xl ${card.bg} flex items-center justify-center flex-shrink-0`}>
                <card.icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <div>
                <h3 className="font-serif font-semibold text-sm text-foreground mb-1">{card.title}</h3>
                <p className="text-[11px] text-muted-foreground/70 leading-relaxed">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-[11px] text-muted-foreground/30 font-mono">
          Hello, {firstName} — ready to learn?
        </p>
      </div>
    </div>
  );
}
