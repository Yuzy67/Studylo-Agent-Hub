import { useState, useRef } from 'react';
import { BookOpen, Send, Loader2, CheckCircle2, RotateCcw } from 'lucide-react';
import { marked } from 'marked';

marked.setOptions({ breaks: true });

const SUBJECTS = [
  { id: 'math',      label: 'Math',      emoji: '∑',  desc: 'Algebra, calculus, stats' },
  { id: 'physics',   label: 'Physics',   emoji: '⚛',  desc: 'Mechanics, waves, quantum' },
  { id: 'chemistry', label: 'Chemistry', emoji: '⚗',  desc: 'Reactions, bonding, organic' },
  { id: 'biology',   label: 'Biology',   emoji: '🧬', desc: 'Cells, genetics, ecology' },
  { id: 'cs',        label: 'CS',        emoji: '</>', desc: 'Algorithms, data structures' },
  { id: 'history',   label: 'History',   emoji: '📜', desc: 'Events, empires, revolutions' },
  { id: 'languages', label: 'Languages', emoji: '🌍', desc: 'Grammar, vocab, translation' },
  { id: 'business',  label: 'Business',  emoji: '📈', desc: 'Finance, marketing, strategy' },
] as const;

type SubjectId = typeof SUBJECTS[number]['id'];

export default function Study() {
  const [subject, setSubject] = useState<SubjectId>('math');
  const [problem, setProblem] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const abortRef = useRef<AbortController | null>(null);

  const sendToAPI = async (text: string) => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setOutput('');

    const newMessages = [...messages, { role: 'user' as const, content: text.trim() }];
    setMessages(newMessages);

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, mode: 'study' }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) { setOutput('Error getting response. Please try again.'); return; }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setOutput(accumulated);
      }

      setMessages(prev => [...prev, { role: 'assistant', content: accumulated }]);
    } catch (err: unknown) {
      if ((err as Error).name !== 'AbortError') setOutput('Error getting response. Please try again.');
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleSubmit = () => { sendToAPI(problem); setProblem(''); };
  const handleFollowUp = () => { sendToAPI(followUp); setFollowUp(''); };
  const handleReset = () => { setMessages([]); setOutput(''); setProblem(''); setFollowUp(''); };

  const htmlOutput = output ? marked.parse(output) as string : '';
  const currentSubject = SUBJECTS.find(s => s.id === subject)!;

  return (
    <div className="min-h-full p-4 sm:p-5 max-w-3xl mx-auto dark">

      {/* Header — stacks properly on mobile */}
      <div className="mb-6 pt-1">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-violet-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h1 className="font-serif text-lg sm:text-xl font-bold text-foreground leading-none">Study Assistant</h1>
              {messages.length > 0 && (
                <button onClick={handleReset} className="clay-ghost px-2.5 py-1.5 rounded-xl text-xs flex-shrink-0" title="Start a new session">
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
            </div>
            <p className="text-xs text-muted-foreground/60 mt-0.5 leading-relaxed">
              Step-by-step explanations · concept breakdowns · practice problems
            </p>
          </div>
        </div>
      </div>

      {/* Subject selector */}
      <div className="mb-5">
        <label className="block text-[10px] font-semibold text-muted-foreground/50 mb-2.5 uppercase tracking-[0.12em]">
          Choose a subject
        </label>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map(s => (
            <button
              key={s.id}
              onClick={() => setSubject(s.id)}
              title={s.desc}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-medium transition-all duration-150 border ${
                subject === s.id
                  ? 'bg-violet-500/15 text-violet-300 border-violet-500/30 shadow-[0_3px_0_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.06)] -translate-y-px'
                  : 'bg-white/[0.03] text-muted-foreground/70 border-white/[0.06] hover:bg-white/[0.05] hover:border-white/10 hover:text-foreground'
              }`}
            >
              <span className="text-sm leading-none">{s.emoji}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>
        <p className="text-[10px] text-muted-foreground/40 mt-2 flex items-center gap-1">
          <span className="font-mono">{currentSubject.emoji}</span>
          {currentSubject.label} · {currentSubject.desc}
        </p>
      </div>

      {/* Problem input */}
      <div className="glass-panel rounded-2xl p-4 mb-4">
        <label className="block text-[10px] font-semibold text-muted-foreground/50 mb-2.5 uppercase tracking-[0.12em]">
          Your question or problem
        </label>
        <textarea
          value={problem}
          onChange={e => setProblem(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleSubmit(); }}
          placeholder={`Ask a ${currentSubject.label} question… (Ctrl+Enter to submit)`}
          rows={4}
          className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/30 resize-none outline-none text-sm leading-relaxed"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!problem.trim() || loading}
        className="clay-btn px-5 sm:px-6 py-2.5 rounded-xl text-sm mb-6 w-full sm:w-auto justify-center"
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Thinking…</>
        ) : (
          <><Send className="w-4 h-4" /> Get Explanation</>
        )}
      </button>

      {/* Output */}
      {(output || loading) && (
        <div className="glass-panel rounded-2xl overflow-hidden mb-4">
          <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-full bg-violet-500/20 border border-violet-500/25 flex items-center justify-center flex-shrink-0">
              <span className="text-violet-300 text-[10px] font-bold font-mono">S</span>
            </div>
            <span className="text-xs font-medium text-muted-foreground/70 truncate">
              Studylo · {currentSubject.label} Tutor
            </span>
            {loading && (
              <div className="ml-auto flex gap-1 flex-shrink-0">
                <span className="w-1 h-1 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            )}
            {!loading && output && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400/70 ml-auto flex-shrink-0" />}
          </div>
          <div className="p-4 sm:p-5">
            {loading && !output && (
              <div className="flex flex-col gap-3">
                {[80, 65, 90, 55].map((w, i) => (
                  <div key={i} className="h-2.5 rounded-full bg-white/[0.05] animate-pulse" style={{ width: `${w}%` }} />
                ))}
              </div>
            )}
            {output && (
              <div
                className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-black/30 prose-pre:rounded-xl prose-pre:border prose-pre:border-white/[0.06] prose-pre:overflow-x-auto prose-code:text-violet-300 prose-code:font-mono prose-code:text-xs prose-headings:font-serif prose-headings:text-foreground prose-strong:text-foreground/90"
                dangerouslySetInnerHTML={{ __html: htmlOutput }}
              />
            )}
          </div>
        </div>
      )}

      {/* Follow-up */}
      {output && !loading && (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="flex items-center px-3 sm:px-4 py-3 gap-3">
            <input
              value={followUp}
              onChange={e => setFollowUp(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleFollowUp(); }}
              placeholder="Ask a follow-up question…"
              className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground/35 outline-none text-sm min-w-0"
            />
            <button
              onClick={handleFollowUp}
              disabled={!followUp.trim() || loading}
              className="clay-btn p-2 rounded-xl flex-shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
