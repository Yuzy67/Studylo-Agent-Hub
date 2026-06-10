import { useLocation } from 'wouter';
import { StudyloLogo } from '@/components/StudyloLogo';
import { ArrowRight, BookOpen, Code2, Globe, Notebook, Sparkles, Zap, CheckCircle2 } from 'lucide-react';

const FEATURES = [
  { icon: BookOpen, label: 'Academic Tutor', desc: 'Step-by-step explanations with LaTeX math support across any subject.', color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/15' },
  { icon: Globe, label: 'Live Research', desc: 'Real-time web search with Wikipedia citations — like Perplexity, but yours.', color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/15' },
  { icon: Code2, label: 'Dev Co-Pilot', desc: 'Generate PRDs, TRDs, sitemaps, and production-ready starter code instantly.', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/15' },
  { icon: Zap, label: 'Vibe Coder', desc: 'Ship ideas fast. Cursor prompts, 1-page specs, and boilerplate in seconds.', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/15' },
  { icon: Notebook, label: 'Smart Notes', desc: 'Paste notes and get instant summaries, key terms, and flip-card flashcards.', color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/15' },
  { icon: Sparkles, label: 'All in One Place', desc: 'Five AI modes, one beautiful interface. No tab-switching, no friction.', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/15' },
];

const QUOTES = [
  { text: "The more that you read, the more things you will know.", author: "Dr. Seuss" },
];

export default function Landing() {
  const [_, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-[#0A0714] text-foreground dark overflow-x-hidden">

      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full bg-purple-900/25 blur-[160px]" />
        <div className="absolute top-1/2 -left-40 w-[400px] h-[400px] rounded-full bg-violet-900/15 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[350px] h-[350px] rounded-full bg-indigo-900/15 blur-[120px]" />
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: 'linear-gradient(rgba(139,92,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* ── Navbar ── */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <StudyloLogo size={32} />
          <span className="font-serif font-bold text-lg text-foreground">Studylo</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setLocation('/sign-in')}
            className="clay-ghost px-4 py-2 rounded-xl text-sm"
          >
            Sign In
          </button>
          <button
            onClick={() => setLocation('/sign-up')}
            className="clay-btn px-4 py-2 rounded-xl text-sm"
          >
            Get Started <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative z-10 flex flex-col items-center text-center px-4 pt-16 pb-24">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-500/25 bg-purple-500/10 mb-8">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-medium text-purple-300 tracking-wider font-mono">AI-Powered · Free to Start</span>
        </div>

        <h1 className="font-serif font-extrabold text-5xl sm:text-6xl md:text-7xl leading-[1.05] max-w-4xl mb-6">
          <span className="text-foreground">Study smarter.</span>
          <br />
          <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
            Build faster.
          </span>
        </h1>

        <p className="text-muted-foreground text-lg md:text-xl max-w-xl leading-relaxed mb-4">
          Your AI companion for deep learning, live research, dev blueprints, and building ideas — all in one beautiful place.
        </p>

        {/* Quote */}
        <blockquote className="mb-10 max-w-md">
          <p className="text-sm text-muted-foreground/60 italic">"{QUOTES[0].text}"</p>
          <footer className="text-xs text-muted-foreground/40 mt-1 font-mono">— {QUOTES[0].author}</footer>
        </blockquote>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mb-6">
          <button
            onClick={() => setLocation('/sign-up')}
            className="clay-btn px-7 py-3.5 rounded-2xl text-base font-semibold min-w-[200px] justify-center"
          >
            Get Started Free <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLocation('/sign-in')}
            className="clay-ghost px-7 py-3.5 rounded-2xl text-base min-w-[160px] justify-center"
          >
            Sign In
          </button>
        </div>

        <p className="text-xs text-muted-foreground/40 font-mono">
          No credit card required · Sign in with Google or email
        </p>

        {/* Social proof pills */}
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          {['5 AI modes', 'Live web search', 'Smart flashcards', 'Dev blueprints', 'Free forever'].map(tag => (
            <span key={tag} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] text-xs text-muted-foreground/70">
              <CheckCircle2 className="w-3 h-3 text-emerald-400/70" /> {tag}
            </span>
          ))}
        </div>
      </section>

      {/* ── App preview mockup ── */}
      <section className="relative z-10 px-4 max-w-5xl mx-auto mb-24">
        <div className="glass-panel rounded-3xl overflow-hidden border border-purple-500/15 shadow-[0_32px_80px_rgba(0,0,0,0.5)]">
          {/* Fake browser bar */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-white/[0.02]">
            <div className="w-3 h-3 rounded-full bg-red-500/50" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
            <div className="flex-1 mx-4 h-6 rounded-lg bg-white/[0.05] border border-white/[0.06] flex items-center justify-center">
              <span className="text-[10px] text-muted-foreground/40 font-mono">studylo.app</span>
            </div>
          </div>
          {/* App screenshot mockup */}
          <div className="flex h-72 md:h-96">
            {/* Sidebar */}
            <div className="hidden sm:flex w-48 flex-col border-r border-white/[0.06] bg-[#0E0A18] p-3 gap-2">
              <div className="flex items-center gap-2 p-2">
                <div className="w-6 h-6 rounded-lg bg-violet-500/20 flex-shrink-0" />
                <div className="h-3 rounded bg-white/10 flex-1" />
              </div>
              <div className="h-8 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center px-3 gap-2">
                <div className="w-3 h-3 rounded bg-violet-400/50" />
                <div className="h-2 rounded bg-violet-300/40 flex-1" />
              </div>
              {['Home', 'Chat', 'Dev Tools', 'Study', 'Notes'].map((item, i) => (
                <div key={item} className={`h-9 rounded-xl flex items-center px-3 gap-2 ${i === 1 ? 'bg-violet-500/15 border border-violet-500/20' : ''}`}>
                  <div className={`w-3 h-3 rounded ${i === 1 ? 'bg-violet-400/60' : 'bg-white/10'}`} />
                  <div className={`h-2 rounded flex-1 ${i === 1 ? 'bg-violet-300/50' : 'bg-white/8'}`} />
                </div>
              ))}
            </div>
            {/* Main area */}
            <div className="flex-1 flex flex-col">
              {/* Mode bar */}
              <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.06]">
                {['Study', 'Research LIVE', 'Dev Tools', 'Vibe Coder'].map((mode, i) => (
                  <div key={mode} className={`h-6 rounded-lg px-2 flex items-center ${i === 0 ? 'bg-violet-500/25 border border-violet-500/30' : 'bg-white/[0.04]'}`}>
                    <span className={`text-[9px] font-medium ${i === 0 ? 'text-violet-300' : 'text-muted-foreground/50'}`}>{mode}</span>
                  </div>
                ))}
              </div>
              {/* Chat area */}
              <div className="flex-1 p-4 space-y-3 overflow-hidden">
                <div className="flex gap-2 justify-end">
                  <div className="bg-violet-600/60 rounded-2xl rounded-br-sm px-4 py-2.5 max-w-xs">
                    <div className="h-2 rounded bg-white/50 mb-1" style={{ width: '85%' }} />
                    <div className="h-2 rounded bg-white/30" style={{ width: '60%' }} />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-violet-500/20 border border-violet-500/30 flex-shrink-0 mt-1" />
                  <div className="glass-panel rounded-2xl rounded-bl-sm px-4 py-3 max-w-sm">
                    {[90, 75, 85, 50, 70].map((w, i) => (
                      <div key={i} className="h-1.5 rounded bg-white/15 mb-1.5 last:mb-0" style={{ width: `${w}%` }} />
                    ))}
                    <div className="flex gap-2 mt-3">
                      {['wikipedia.org', 'arxiv.org'].map(s => (
                        <div key={s} className="h-5 rounded-lg bg-sky-500/15 border border-sky-500/20 px-2 flex items-center">
                          <span className="text-[8px] text-sky-400/70">{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              {/* Input */}
              <div className="px-4 pb-4">
                <div className="glass-panel rounded-xl h-10 flex items-center px-4">
                  <div className="h-2 rounded bg-white/10 flex-1" />
                  <div className="w-7 h-7 rounded-lg bg-violet-500/30 ml-3 flex-shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features grid ── */}
      <section className="relative z-10 px-4 max-w-5xl mx-auto mb-24">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl font-bold text-foreground mb-3">Everything you need to learn and build</h2>
          <p className="text-muted-foreground/70 text-base">Five powerful AI modes, beautifully designed for students and builders.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(f => (
            <div key={f.label} className="clay-card p-5 flex flex-col gap-3 hover:-translate-y-1 transition-all duration-200 cursor-default">
              <div className={`w-9 h-9 rounded-xl ${f.bg} border ${f.border} flex items-center justify-center`}>
                <f.icon className={`w-4.5 h-4.5 ${f.color}`} />
              </div>
              <div>
                <h3 className="font-serif font-semibold text-sm text-foreground mb-1">{f.label}</h3>
                <p className="text-xs text-muted-foreground/65 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="relative z-10 px-4 max-w-2xl mx-auto mb-20 text-center">
        <div className="clay-card p-10 flex flex-col items-center gap-5">
          <StudyloLogo size={48} />
          <h2 className="font-serif text-3xl font-bold text-foreground">Start learning for free today</h2>
          <p className="text-muted-foreground/70 text-sm max-w-sm leading-relaxed">
            Join thousands of students and builders using Studylo. Sign up with Google or your email — it takes 10 seconds.
          </p>
          <button
            onClick={() => setLocation('/sign-up')}
            className="clay-btn px-8 py-3.5 rounded-2xl text-base font-semibold"
          >
            Create Free Account <ArrowRight className="w-4 h-4" />
          </button>
          <button onClick={() => setLocation('/sign-in')} className="text-sm text-muted-foreground/50 hover:text-muted-foreground transition-colors">
            Already have an account? <span className="text-purple-400">Sign in →</span>
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-white/[0.05] py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <StudyloLogo size={18} />
          <span className="font-serif font-semibold text-sm text-foreground">Studylo</span>
        </div>
        <p className="text-xs text-muted-foreground/35 font-mono">AI Study & Dev Companion · Built with ❤️</p>
      </footer>

    </div>
  );
}
