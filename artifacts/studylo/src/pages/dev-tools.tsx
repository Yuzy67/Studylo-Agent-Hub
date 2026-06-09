import { useState, useRef } from 'react';
import { Code2, Zap, Download, Copy, Loader2 } from 'lucide-react';
import { marked } from 'marked';

marked.setOptions({ breaks: true });

const OUTPUT_TYPES = [
  { id: 'prd', label: 'PRD' },
  { id: 'trd', label: 'TRD' },
  { id: 'prompt', label: 'AI Prompt' },
  { id: 'sitemap', label: 'Sitemap' },
  { id: 'component-map', label: 'Component Map' },
  { id: 'starter-code', label: 'Starter Code' },
  { id: 'deploy-guide', label: 'Deploy Guide' },
  { id: 'all', label: 'All' },
] as const;

const FRAMEWORKS = [
  { id: 'nextjs', label: 'Next.js' },
  { id: 'react', label: 'React' },
  { id: 'vue', label: 'Vue' },
  { id: 'vanilla', label: 'Vanilla JS' },
] as const;

type OutputTypeId = typeof OUTPUT_TYPES[number]['id'];
type FrameworkId = typeof FRAMEWORKS[number]['id'];

export default function DevTools() {
  const [idea, setIdea] = useState('');
  const [outputType, setOutputType] = useState<OutputTypeId>('prd');
  const [framework, setFramework] = useState<FrameworkId>('nextjs');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = async () => {
    if (!idea.trim() || loading) return;
    setOutput('');
    setLoading(true);

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectIdea: idea.trim(), outputType, framework }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        setOutput('Error generating output. Please try again.');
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
    } catch (err: unknown) {
      if ((err as Error).name !== 'AbortError') {
        setOutput('Error generating output. Please try again.');
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studylo-${outputType}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const htmlOutput = output ? marked.parse(output) as string : '';

  return (
    <div className="min-h-full p-6 max-w-4xl mx-auto dark">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Code2 className="w-5 h-5 text-primary" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Dev Co-Pilot</h1>
        </div>
        <p className="text-muted-foreground text-sm">Describe your project idea — get a full development blueprint.</p>
      </div>

      {/* Input */}
      <div className="glass-panel rounded-2xl p-5 mb-5">
        <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Project Idea</label>
        <textarea
          value={idea}
          onChange={e => setIdea(e.target.value)}
          placeholder="A SaaS tool for freelancers to track time and invoices, with AI-powered billing summaries..."
          rows={4}
          className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/40 resize-none outline-none text-sm leading-relaxed"
        />
      </div>

      {/* Output type selector */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Output Type</label>
        <div className="flex flex-wrap gap-2">
          {OUTPUT_TYPES.map(type => (
            <button
              key={type.id}
              onClick={() => setOutputType(type.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border ${
                outputType === type.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-[0_0_12px_rgba(124,58,237,0.3)]'
                  : 'bg-card/60 text-muted-foreground border-primary/10 hover:border-primary/30 hover:text-foreground'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Framework selector */}
      <div className="mb-6">
        <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Framework</label>
        <div className="flex flex-wrap gap-2">
          {FRAMEWORKS.map(fw => (
            <button
              key={fw.id}
              onClick={() => setFramework(fw.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 border font-mono ${
                framework === fw.id
                  ? 'bg-primary/20 text-primary border-primary/40'
                  : 'bg-card/60 text-muted-foreground border-primary/10 hover:border-primary/30'
              }`}
            >
              {fw.label}
            </button>
          ))}
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={!idea.trim() || loading}
        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm disabled:opacity-40 hover:bg-[#6D28D9] transition-all duration-150 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(124,58,237,0.3)] mb-6"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Zap className="w-4 h-4" />
            Generate {outputType === 'all' ? 'Full Blueprint' : OUTPUT_TYPES.find(t => t.id === outputType)?.label}
          </>
        )}
      </button>

      {/* Output panel */}
      {(output || loading) && (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-primary/10">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {OUTPUT_TYPES.find(t => t.id === outputType)?.label} Output
              {loading && <span className="ml-2 inline-block w-1.5 h-3.5 bg-primary animate-pulse rounded-sm" />}
            </span>
            {output && !loading && (
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                >
                  <Copy className="w-3 h-3" />
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                >
                  <Download className="w-3 h-3" />
                  .md
                </button>
              </div>
            )}
          </div>
          <div className="p-5 max-h-[600px] overflow-y-auto">
            {loading && !output && (
              <div className="flex flex-col gap-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-3 rounded-full bg-primary/10 animate-pulse" style={{ width: `${70 + Math.random() * 25}%` }} />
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
    </div>
  );
}
