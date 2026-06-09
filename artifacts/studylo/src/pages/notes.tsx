import { useState } from 'react';
import { Notebook, Loader2, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useCreateFlashcards, useSummarizeNotes } from '@workspace/api-client-react';

interface Flashcard {
  id: string;
  front: string;
  back: string;
}

interface SummaryResult {
  summary: string;
  bulletPoints: string[];
  keyTerms: string[];
}

function FlashcardDeck({ cards }: { cards: Flashcard[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = cards[index];

  const prev = () => { setIndex(i => (i - 1 + cards.length) % cards.length); setFlipped(false); };
  const next = () => { setIndex(i => (i + 1) % cards.length); setFlipped(false); };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-xs text-muted-foreground font-mono">{index + 1} / {cards.length}</p>

      {/* Flip card */}
      <div
        className="relative w-full max-w-md h-48 cursor-pointer"
        style={{ perspective: '1000px' }}
        onClick={() => setFlipped(f => !f)}
      >
        <div
          className="relative w-full h-full transition-transform duration-500"
          style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 clay-card flex flex-col items-center justify-center p-6 text-center gap-3"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className="text-xs text-primary font-mono uppercase tracking-wider">Question</span>
            <p className="text-foreground font-medium text-sm leading-relaxed">{card.front}</p>
            <span className="text-xs text-muted-foreground">Click to reveal</span>
          </div>
          {/* Back */}
          <div
            className="absolute inset-0 clay-card flex flex-col items-center justify-center p-6 text-center gap-3 bg-primary/10"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <span className="text-xs text-primary font-mono uppercase tracking-wider">Answer</span>
            <p className="text-foreground text-sm leading-relaxed">{card.back}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button onClick={prev} className="p-2 rounded-xl bg-card/60 border border-primary/10 hover:border-primary/30 text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button onClick={() => setFlipped(false)} className="p-2 rounded-xl bg-card/60 border border-primary/10 hover:border-primary/30 text-muted-foreground hover:text-foreground transition-colors">
          <RotateCcw className="w-4 h-4" />
        </button>
        <button onClick={next} className="p-2 rounded-xl bg-card/60 border border-primary/10 hover:border-primary/30 text-muted-foreground hover:text-foreground transition-colors">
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
    <div className="min-h-full p-6 max-w-3xl mx-auto dark">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Notebook className="w-5 h-5 text-primary" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Smart Notes</h1>
        </div>
        <p className="text-muted-foreground text-sm">Paste your notes — get summaries, key terms, and flashcards.</p>
      </div>

      {/* Notes input */}
      <div className="glass-panel rounded-2xl p-5 mb-5">
        <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Your Notes</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Paste your notes, lecture text, or any study material here..."
          rows={8}
          className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/40 resize-none outline-none text-sm leading-relaxed"
        />
        <div className="text-xs text-muted-foreground text-right mt-1 font-mono">{notes.length} chars</div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={handleSummarize}
          disabled={!notes.trim() || loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm disabled:opacity-40 hover:bg-[#6D28D9] transition-all duration-150 hover:scale-105 active:scale-95 shadow-[0_0_16px_rgba(124,58,237,0.3)]"
        >
          {summarizeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Summarize
        </button>
        <button
          onClick={handleFlashcards}
          disabled={!notes.trim() || loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-foreground font-medium text-sm border border-primary/20 disabled:opacity-40 hover:border-primary/40 transition-all duration-150 hover:scale-105 active:scale-95"
        >
          {flashcardsMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Generate Flashcards
        </button>
      </div>

      {/* Results */}
      {(summary || flashcards) && (
        <div className="glass-panel rounded-2xl overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-primary/10">
            {summary !== null && (
              <button
                onClick={() => setActiveTab('summary')}
                className={`px-5 py-3 text-xs font-medium transition-colors ${activeTab === 'summary' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Summary
              </button>
            )}
            {flashcards !== null && (
              <button
                onClick={() => setActiveTab('flashcards')}
                className={`px-5 py-3 text-xs font-medium transition-colors ${activeTab === 'flashcards' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Flashcards ({flashcards.length})
              </button>
            )}
          </div>

          <div className="p-5">
            {/* Loading skeleton */}
            {loading && (
              <div className="flex flex-col gap-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-3 rounded-full bg-primary/10 animate-pulse" style={{ width: `${60 + Math.random() * 35}%` }} />
                ))}
              </div>
            )}

            {/* Summary tab */}
            {activeTab === 'summary' && summary && !loading && (
              <div className="space-y-5">
                <div>
                  <h3 className="font-serif font-semibold text-sm text-foreground mb-2">Summary</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{summary.summary}</p>
                </div>
                {summary.bulletPoints?.length > 0 && (
                  <div>
                    <h3 className="font-serif font-semibold text-sm text-foreground mb-2">Key Points</h3>
                    <ul className="space-y-1.5">
                      {summary.bulletPoints.map((point, i) => (
                        <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                          <span className="text-primary mt-0.5 flex-shrink-0">•</span>
                          <span>{point}</span>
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
                        <span key={term} className="px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-mono">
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
