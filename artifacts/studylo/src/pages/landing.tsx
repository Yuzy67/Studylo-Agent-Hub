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

export default function Landing() {
  const [_, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-[#0A0714] text-foreground dark overflow-x-hidden">

      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-purple-900/25 blur-[140px]" />
        <div className="absolute top-1/2 -left-40 w-[350px] h-[350px] rounded-full bg-violet-900/15 blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-indigo-900/15 blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: 'linear-gradient(rgba(139,92,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* ── Navbar ── */}
      <nav className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2.5">
          <StudyloLogo size={28} />
          <span className="font-serif font-bold text-base sm:text-lg text-foreground">Studylo</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLocation('/sign-in')}
            className="clay-ghost px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm"
          >
            Sign In
          </button>
          <button
            onClick={() => setLocation('/sign-up')}
            className="clay-btn px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm"
          >
            <span className="hidden sm:inline">Get Started</span>
            <span className="sm:hidden">Start</span>
            <ArrowRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative z-10 flex flex-col items-center text-center px-4 pt-10 sm:pt-16 pb-16 sm:pb-24">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full border border-purple-500/25 bg-purple-500/10 mb-6 sm:mb-8">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
          <span className="text-[10px] sm:text-xs font-medium text-purple-300 tracking-wider font-mono">AI-Powered · Free to Start</span>
        </div>

        <h1 className="font-serif font-extrabold text-4xl sm:text-5xl md:text-7xl leading-[1.05] max-w-4xl mb-5 sm:mb-6">
          <span className="text-foreground">Study smarter.</span>
          <br />
          <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
            Build faster.
          </span>
        </h1>

        <p className="text-muted-foreground text-base sm:text-lg max-w-sm sm:max-w-xl leading-relaxed mb-4">
          Your AI companion for deep learning, live research, dev blueprints, and building ideas — all in one beautiful place.
        </p>

        {/* Quote */}
        <blockquote className="mb-8 sm:mb-10 max-w-sm">
          <p className="text-sm text-muted-foreground/60 italic">"The more that you read, the more things you will know."</p>
          <footer className="text-xs text-muted-foreground/40 mt-1 font-mono">— Dr. Seuss</footer>
        </blockquote>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mb-5 w-full max-w-sm sm:max-w-none">
          <button
            onClick={() => setLocation('/sign-up')}
            className="clay-btn px-6 sm:px-7 py-3.5 rounded-2xl text-sm sm:text-base font-semibold w-full sm:w-auto justify-center"
          >
            Get Started Free <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLocation('/sign-in')}
            className="clay-ghost px-6 sm:px-7 py-3.5 rounded-2xl text-sm sm:text-base w-full sm:w-auto justify-center"
          >
            Sign In
          </button>
        </div>

        <p className="text-xs text-muted-foreground/40 font-mono mb-6">
          No credit card required · Sign in with Google or email
        </p>

        {/* Social proof pills */}
        <div className="flex flex-wrap justify-center gap-2">
          {['5 AI modes', 'Live web search', 'Smart flashcards', 'Dev blueprints', 'Free forever'].map(tag => (
            <span key={tag} className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] text-[10px] sm:text-xs text-muted-foreground/70">
              <CheckCircle2 className="w-3 h-3 text-emerald-400/70 flex-shrink-0" /> {tag}
            </span>
          ))}
        </div>
      </section>

      {/* ── App preview mockup ── */}
      <section className="relative z-10 px-4 max-w-5xl mx-auto mb-16 sm:mb-24">
        <div className="glass-panel rounded-2xl sm:rounded-3xl overflow-hidden border border-purple-500/15 shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
          {/* Fake browser bar */}
          <div className="flex items-center gap-2 px-4 py-2.5 sm:py-3 border-b border-white/[0.06] bg-white/[0.02]">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-500/50" />
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-yellow-500/50" />
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500/50" />
            <div className="flex-1 mx-2 sm:mx-4 h-5 sm:h-6 rounded-lg bg-white/[0.05] border border-white/[0.06] flex items-center justify-center">
              <span className="text-[9px] sm:text-[10px] text-muted-foreground/40 font-mono">studylo.app</span>
            </div>
          </div>
          {/* App screenshot mockup */}
          <div className="flex h-56 sm:h-72 md:h-96">
            {/* Sidebar — hidden on small mobile */}
            <div className="hidden sm:flex w-40 md:w-48 flex-col border-r border-white/[0.06] bg-[#0E0A18] p-3 gap-2 flex-shrink-0">
              <div className="flex items-center gap-2 p-2">
                <div className="w-5 h-5 rounded-lg bg-violet-500/20 flex-shrink-0" />
                <div className="h-3 rounded bg-white/10 flex-1" />
              </div>
              {['Home', 'Chat', 'Dev Tools', 'Study', 'Notes'].map((item, i) => (
                <div key={item} className={`h-8 rounded-xl flex items-center px-3 gap-2 ${i === 1 ? 'bg-violet-500/15 border border-violet-500/20' : ''}`}>
                  <div className={`w-3 h-3 rounded flex-shrink-0 ${i === 1 ? 'bg-violet-400/60' : 'bg-white/10'}`} />
                  <div className={`h-2 rounded flex-1 ${i === 1 ? 'bg-violet-300/50' : 'bg-white/8'}`} />
                </div>
              ))}
            </div>
            {/* Main area */}
            <div className="flex-1 flex flex-col min-w-0">
              {/* Mode bar */}
              <div className="flex items-center gap-1.5 px-3 sm:px-4 py-2 border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none]">
                {['Study', 'Research', 'Dev Tools', 'Vibe Coder'].map((mode, i) => (
                  <div key={mode} className={`h-6 rounded-lg px-2 flex items-center flex-shrink-0 ${i === 0 ? 'bg-violet-500/25 border border-violet-500/30' : 'bg-white/[0.04]'}`}>
                    <span className={`text-[9px] font-medium whitespace-nowrap ${i === 0 ? 'text-violet-300' : 'text-muted-foreground/50'}`}>{mode}</span>
                  </div>
                ))}
              </div>
              {/* Chat area */}
              <div className="flex-1 p-3 sm:p-4 space-y-3 overflow-hidden">
                <div className="flex gap-2 justify-end">
                  <div className="bg-violet-600/60 rounded-2xl rounded-br-sm px-3 sm:px-4 py-2 max-w-[70%]">
                    <div className="h-2 rounded bg-white/50 mb-1" style={{ width: '85%' }} />
                    <div className="h-2 rounded bg-white/30" style={{ width: '60%' }} />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-violet-500/20 border border-violet-500/30 flex-shrink-0 mt-1" />
                  <div className="glass-panel rounded-2xl rounded-bl-sm px-3 sm:px-4 py-2.5 max-w-[75%]">
                    {[90, 75, 85, 50].map((w, i) => (
                      <div key={i} className="h-1.5 rounded bg-white/15 mb-1.5 last:mb-0" style={{ width: `${w}%` }} />
                    ))}
                    <div className="flex gap-1.5 mt-2">
                      {['wikipedia.org', 'arxiv.org'].map(s => (
                        <div key={s} className="h-4 rounded-lg bg-sky-500/15 border border-sky-500/20 px-1.5 flex items-center">
                          <span className="text-[7px] sm:text-[8px] text-sky-400/70 whitespace-nowrap">{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              {/* Input */}
              <div className="px-3 sm:px-4 pb-3 sm:pb-4">
                <div className="glass-panel rounded-xl h-9 sm:h-10 flex items-center px-3 sm:px-4">
                  <div className="h-2 rounded bg-white/10 flex-1" />
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-violet-500/30 ml-2 sm:ml-3 flex-shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features grid ── */}
      <section className="relative z-10 px-4 max-w-5xl mx-auto mb-16 sm:mb-24">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground mb-3">Everything you need to learn and build</h2>
          <p className="text-muted-foreground/70 text-sm sm:text-base">Five powerful AI modes, beautifully designed for students and builders.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {FEATURES.map(f => (
            <div key={f.label} className="clay-card p-4 sm:p-5 flex flex-col gap-3 hover:-translate-y-1 transition-all duration-200 cursor-default">
              <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl ${f.bg} border ${f.border} flex items-center justify-center flex-shrink-0`}>
                <f.icon className={`w-4 h-4 ${f.color}`} />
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
      <section className="relative z-10 px-4 max-w-2xl mx-auto mb-16 sm:mb-20 text-center">
        <div className="clay-card p-7 sm:p-10 flex flex-col items-center gap-4 sm:gap-5">
          <StudyloLogo size={44} />
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">Start learning for free today</h2>
          <p className="text-muted-foreground/70 text-sm max-w-sm leading-relaxed">
            Join thousands of students and builders using Studylo. Sign up with Google or your email — it takes 10 seconds.
          </p>
          <button
            onClick={() => setLocation('/sign-up')}
            className="clay-btn px-7 sm:px-8 py-3.5 rounded-2xl text-sm sm:text-base font-semibold w-full sm:w-auto justify-center"
          >
            Create Free Account <ArrowRight className="w-4 h-4" />
          </button>
          <button onClick={() => setLocation('/sign-in')} className="text-sm text-muted-foreground/50 hover:text-muted-foreground transition-colors">
            Already have an account? <span className="text-purple-400">Sign in →</span>
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-white/[0.05] py-6 sm:py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <StudyloLogo size={16} />
          <span className="font-serif font-semibold text-sm text-foreground">Studylo</span>
        </div>
        <p className="text-xs text-muted-foreground/35 font-mono">AI Study & Dev Companion · Built with ❤️</p>
      </footer>

    </div>
  );
}
