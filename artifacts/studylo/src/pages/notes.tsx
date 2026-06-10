import { useState } from 'react';
import { Notebook, Loader2, ChevronLeft, ChevronRight, RotateCcw, Sparkles, BookOpen, FileText } from 'lucide-react';
import { useCreateFlashcards, useSummarizeNotes } from '@workspace/api-client-react';

interface Flashcard { id: string; front: string; back: string; }
interface SummaryResult { summary: string; bulletPoints: string[]; keyTerms: string[]; }

function FlashcardDeck({ cards }: { cards: Flashcard[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = cards[index];

  const prev = () => { setIndex(i => (i - 1 + cards.length) % cards.length); setFlipped(false); };
  const next = () => { setIndex(i => (i + 1) % cards.length); setFlipped(false); };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Counter */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground/50 font-mono">{index + 1} of {cards.length}</span>
        <div className="flex gap-1">
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => { setIndex(i); setFlipped(false); }}
              className={`h-1 rounded-full transition-all duration-200 ${i === index ? 'w-5 bg-violet-400' : 'w-1.5 bg-white/[0.12] hover:bg-white/20'}`}
            />
          ))}
        </div>
      </div>

      {/* Flip card */}
      <div
        className="relative w-full max-w-md h-52 cursor-pointer select-none"
        style={{ perspective: '1000px' }}
        onClick={() => setFlipped(f => !f)}
      >
        <div
          className="relative w-full h-full transition-transform duration-500 ease-out"
          style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 clay-card flex flex-col items-center justify-center p-6 text-center gap-3"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-violet-400/70 bg-violet-500/10 px-2 py-0.5 rounded-full">Question</span>
            <p className="text-foreground font-medium text-sm leading-relaxed">{card.front}</p>
            <p className="text-[10px] text-muted-foreground/40 flex items-center gap-1 mt-1">
              <RotateCcw className="w-2.5 h-2.5" /> tap to reveal answer
            </p>
          </div>
          {/* Back */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-3 rounded-[20px]"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              background: 'linear-gradient(145deg, #1E1630, #251940)',
              border: '1px solid rgba(167,139,250,0.18)',
              boxShadow: '0 1px 0 rgba(255,255,255,0.06) inset, 0 8px 24px rgba(0,0,0,0.35)',
            }}
          >
            <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-emerald-400/70 bg-emerald-500/10 px-2 py-0.5 rounded-full">Answer</span>
            <p className="text-foreground text-sm leading-relaxed">{card.back}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={prev} className="clay-ghost p-2.5 rounded-xl" title="Previous card">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button onClick={() => setFlipped(false)} className="clay-ghost p-2.5 rounded-xl" title="Reset card">
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button onClick={next} className="clay-ghost p-2.5 rounded-xl" title="Next card">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function Notes() {
  const [notes, setNotes] = useState('');
  const [flashcards, setFlashcards] = useState<Flashcard[] | null>(null);
  const [summary, setSummary] = useState<SummaryResult | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'flashcards'>('summary');

  const flashcardsMutation = useCreateFlashcards();
  const summarizeMutation = useSummarizeNotes();

  const handleSummarize = async () => {
    if (!notes.trim()) return;
    setSummary(null);
    setActiveTab('summary');
    const result = await summarizeMutation.mutateAsync({ data: { notes: notes.trim() } });
    setSummary(result as unknown as SummaryResult);
  };

  const handleFlashcards = async () => {
    if (!notes.trim()) return;
    setFlashcards(null);
    setActiveTab('flashcards');
    const result = await flashcardsMutation.mutateAsync({ data: { notes: notes.trim(), count: 8 } });
    const r = result as unknown as { flashcards: Flashcard[] };
    setFlashcards(r.flashcards);
  };

  const loading = summarizeMutation.isPending || flashcardsMutation.isPending;

  return (
    <div className="min-h-full p-5 max-w-3xl mx-auto dark">

      {/* Header */}
      <div className="mb-7 pt-1">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/20 flex items-center justify-center">
            <Notebook className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-foreground leading-none">Smart Notes</h1>
            <p className="text-xs text-muted-foreground/60 mt-0.5">Paste notes → get summaries, key terms, and flip-card flashcards</p>
          </div>
        </div>
      </div>

      {/* Notes input */}
      <div className="glass-panel rounded-2xl p-4 mb-4">
        <div className="flex items-center justify-between mb-2.5">
          <label className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-[0.12em]">
            Your Notes
          </label>
          <span className="text-[10px] text-muted-foreground/40 font-mono">{notes.length} chars</span>
        </div>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Paste your notes, lecture text, or any study material here… the AI will extract the key ideas and create flashcards."
          rows={8}
          className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/30 resize-none outline-none text-sm leading-relaxed"
        />
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={handleSummarize}
          disabled={!notes.trim() || loading}
          className="clay-btn px-5 py-2.5 rounded-xl text-sm flex-1 sm:flex-none justify-center"
          title="Generate a summary with key points and terms"
        >
          {summarizeMutation.isPending
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Summarizing…</>
            : <><FileText className="w-4 h-4" /> Summarize Notes</>
          }
        </button>
        <button
          onClick={handleFlashcards}
          disabled={!notes.trim() || loading}
          className="clay-ghost px-5 py-2.5 rounded-xl text-sm flex-1 sm:flex-none justify-center"
          title="Generate 8 flip-card flashcards from your notes"
        >
          {flashcardsMutation.isPending
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</>
            : <><BookOpen className="w-4 h-4" /> Make Flashcards</>
          }
        </button>
      </div>

      {/* Results */}
      {(summary || flashcards) && (
        <div className="glass-panel rounded-2xl overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-white/[0.06]">
            {summary !== null && (
              <button
                onClick={() => setActiveTab('summary')}
                className={`flex items-center gap-1.5 px-5 py-3 text-xs font-medium transition-colors ${
                  activeTab === 'summary'
                    ? 'text-violet-300 border-b-2 border-violet-400/60'
                    : 'text-muted-foreground/60 hover:text-foreground'
                }`}
              >
                <Sparkles className="w-3 h-3" /> Summary
              </button>
            )}
            {flashcards !== null && (
              <button
                onClick={() => setActiveTab('flashcards')}
                className={`flex items-center gap-1.5 px-5 py-3 text-xs font-medium transition-colors ${
                  activeTab === 'flashcards'
                    ? 'text-violet-300 border-b-2 border-violet-400/60'
                    : 'text-muted-foreground/60 hover:text-foreground'
                }`}
              >
                <BookOpen className="w-3 h-3" /> Flashcards ({flashcards.length})
              </button>
            )}
          </div>

          <div className="p-5">
            {loading && (
              <div className="flex flex-col gap-3">
                {[75, 55, 85, 60, 70].map((w, i) => (
                  <div key={i} className="h-2.5 rounded-full bg-white/[0.05] animate-pulse" style={{ width: `${w}%` }} />
                ))}
              </div>
            )}

            {/* Summary tab */}
            {activeTab === 'summary' && summary && !loading && (
              <div className="space-y-5">
                <div>
                  <h3 className="font-serif font-semibold text-sm text-foreground mb-2">Summary</h3>
                  <p className="text-sm text-muted-foreground/80 leading-relaxed">{summary.summary}</p>
                </div>
                {summary.bulletPoints?.length > 0 && (
                  <div>
                    <h3 className="font-serif font-semibold text-sm text-foreground mb-2">Key Points</h3>
                    <ul className="space-y-2">
                      {summary.bulletPoints.map((point, i) => (
                        <li key={i} className="flex gap-2.5 text-sm text-muted-foreground/80">
                          <span className="text-violet-400 mt-0.5 flex-shrink-0">·</span>
                          <span className="leading-relaxed">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {summary.keyTerms?.length > 0 && (
                  <div>
                    <h3 className="font-serif font-semibold text-sm text-foreground mb-2">Key Terms</h3>
                    <div className="flex flex-wrap gap-2">
                      {summary.keyTerms.map(term => (
                        <span key={term} className="px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-mono">
                          {term}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Flashcards tab */}
            {activeTab === 'flashcards' && flashcards && !loading && (
              <FlashcardDeck cards={flashcards} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
