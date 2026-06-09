import { useState, useRef } from 'react';
import { BookOpen, Send, Loader2 } from 'lucide-react';
import { marked } from 'marked';

marked.setOptions({ breaks: true });

const SUBJECTS = [
  { id: 'math', label: 'Math' },
  { id: 'physics', label: 'Physics' },
  { id: 'chemistry', label: 'Chemistry' },
  { id: 'biology', label: 'Biology' },
  { id: 'cs', label: 'CS' },
  { id: 'history', label: 'History' },
  { id: 'languages', label: 'Languages' },
  { id: 'business', label: 'Business' },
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

      if (!response.ok || !response.body) {
        setOutput('Error getting response. Please try again.');
        return;
      }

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
      if ((err as Error).name !== 'AbortError') {
        setOutput('Error getting response. Please try again.');
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleSubmit = () => {
    sendToAPI(problem);
    setProblem('');
  };

  const handleFollowUp = () => {
    sendToAPI(followUp);
    setFollowUp('');
  };

  const htmlOutput = output ? marked.parse(output) as string : '';

  return (
    <div className="min-h-full p-6 max-w-3xl mx-auto dark">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-primary" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Study Assistant</h1>
        </div>
        <p className="text-muted-foreground text-sm">Step-by-step solutions, explanations, and concept breakdowns.</p>
      </div>

      {/* Subject selector */}
      <div className="mb-5">
        <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Subject</label>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map(s => (
            <button
              key={s.id}
              onClick={() => setSubject(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border ${
                subject === s.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-[0_0_12px_rgba(124,58,237,0.3)]'
                  : 'bg-card/60 text-muted-foreground border-primary/10 hover:border-primary/30 hover:text-foreground'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Problem input */}
      <div className="glass-panel rounded-2xl p-5 mb-5">
        <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Your Question or Problem</label>
        <textarea
          value={problem}
          onChange={e => setProblem(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && e.ctrlKey) handleSubmit();
          }}
          placeholder={`Ask a ${SUBJECTS.find(s => s.id === subject)?.label} question... (Ctrl+Enter to submit)`}
          rows={4}
          className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/40 resize-none outline-none text-sm leading-relaxed"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!problem.trim() || loading}
        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm disabled:opacity-40 hover:bg-[#6D28D9] transition-all duration-150 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(124,58,237,0.3)] mb-6"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Thinking...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Get Explanation
          </>
        )}
      </button>

      {/* Output */}
      {(output || loading) && (
        <div className="glass-panel rounded-2xl overflow-hidden mb-5">
          <div className="px-5 py-3 border-b border-primary/10 flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
              <span className="text-primary text-xs font-mono font-bold">S</span>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              Studylo · {SUBJECTS.find(s => s.id === subject)?.label} Tutor
              {loading && <span className="ml-2 inline-block w-1.5 h-3.5 bg-primary animate-pulse rounded-sm" />}
            </span>
          </div>
          <div className="p-5">
            {loading && !output && (
              <div className="flex flex-col gap-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-3 rounded-full bg-primary/10 animate-pulse" style={{ width: `${60 + Math.random() * 35}%` }} />
                ))}
              </div>
            )}
            {output && (
              <div
                className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-black/40 prose-pre:rounded-lg prose-pre:border prose-pre:border-primary/10 prose-code:text-primary prose-code:font-mono prose-code:text-xs prose-headings:font-serif"
                dangerouslySetInnerHTML={{ __html: htmlOutput }}
              />
            )}
          </div>
        </div>
      )}

      {/* Follow-up */}
      {output && !loading && (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="flex items-center px-4 py-2.5 gap-3">
            <input
              value={followUp}
              onChange={e => setFollowUp(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleFollowUp();
              }}
              placeholder="Ask a follow-up question..."
              className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground/40 outline-none text-sm"
            />
            <button
              onClick={handleFollowUp}
              disabled={!followUp.trim() || loading}
              className="p-1.5 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
