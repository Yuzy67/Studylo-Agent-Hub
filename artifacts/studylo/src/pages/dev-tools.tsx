import { useState, useRef } from 'react';
import { Code2, Zap, Download, Copy, Loader2, FileText, Globe, Map, Layers, Terminal, Package, CheckCircle2 } from 'lucide-react';
import { marked } from 'marked';

marked.setOptions({ breaks: true });

const OUTPUT_TYPES = [
  { id: 'prd',           label: 'PRD',           icon: FileText, desc: 'Product Requirements Doc' },
  { id: 'trd',           label: 'TRD',           icon: Code2,    desc: 'Technical Requirements Doc' },
  { id: 'prompt',        label: 'AI Prompts',    icon: Zap,      desc: 'Cursor, v0, Bolt, Lovable' },
  { id: 'sitemap',       label: 'Sitemap',       icon: Globe,    desc: 'Pages, routes & API list' },
  { id: 'component-map', label: 'Components',    icon: Layers,   desc: 'UI component breakdown' },
  { id: 'starter-code',  label: 'Starter Code',  icon: Terminal, desc: 'Boilerplate codebase' },
  { id: 'deploy-guide',  label: 'Deploy Guide',  icon: Package,  desc: 'Vercel step-by-step' },
  { id: 'all',           label: 'Full Blueprint', icon: Map,     desc: 'All docs in one go' },
] as const;

const FRAMEWORKS = [
  { id: 'nextjs',   label: 'Next.js 14', sub: 'App Router' },
  { id: 'react',    label: 'React',      sub: 'Vite' },
  { id: 'vue',      label: 'Vue 3',      sub: 'Vite' },
  { id: 'vanilla',  label: 'Vanilla JS', sub: 'No framework' },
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

      if (!response.ok || !response.body) { setOutput('Error generating output. Please try again.'); return; }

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
      if ((err as Error).name !== 'AbortError') setOutput('Error generating output. Please try again.');
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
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
  const selectedOutput = OUTPUT_TYPES.find(t => t.id === outputType)!;

  return (
    <div className="min-h-full p-5 max-w-4xl mx-auto dark">

      {/* Header */}
      <div className="mb-7 pt-1">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center">
            <Code2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-foreground leading-none">Dev Co-Pilot</h1>
            <p className="text-xs text-muted-foreground/60 mt-0.5">Describe your project — get a full development blueprint in seconds</p>
          </div>
        </div>
      </div>

      {/* Project idea input */}
      <div className="glass-panel rounded-2xl p-4 mb-5">
        <label className="block text-[10px] font-semibold text-muted-foreground/50 mb-2.5 uppercase tracking-[0.12em]">
          Project Idea
        </label>
        <textarea
          value={idea}
          onChange={e => setIdea(e.target.value)}
          placeholder="A SaaS tool for freelancers to track time and invoices, with AI-powered billing summaries and client portals…"
          rows={4}
          className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/30 resize-none outline-none text-sm leading-relaxed"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        {/* Output type */}
        <div>
          <label className="block text-[10px] font-semibold text-muted-foreground/50 mb-2.5 uppercase tracking-[0.12em]">
            What to generate
          </label>
          <div className="flex flex-wrap gap-2">
            {OUTPUT_TYPES.map(type => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setOutputType(type.id)}
                  title={type.desc}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 border ${
                    outputType === type.id
                      ? 'bg-emerald-500/12 text-emerald-300 border-emerald-500/28 shadow-[0_3px_0_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.05)] -translate-y-px'
                      : 'bg-white/[0.03] text-muted-foreground/70 border-white/[0.06] hover:bg-white/[0.05] hover:border-white/10 hover:text-foreground'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {type.label}
                </button>
              );
            })}
          </div>
          {selectedOutput && (
            <p className="text-[10px] text-muted-foreground/40 mt-2 flex items-center gap-1">
              <selectedOutput.icon className="w-3 h-3 text-emerald-400/60" />
              {selectedOutput.desc}
            </p>
          )}
        </div>

        {/* Framework */}
        <div>
          <label className="block text-[10px] font-semibold text-muted-foreground/50 mb-2.5 uppercase tracking-[0.12em]">
            Framework
          </label>
          <div className="flex flex-wrap gap-2">
            {FRAMEWORKS.map(fw => (
              <button
                key={fw.id}
                onClick={() => setFramework(fw.id)}
                title={fw.sub}
                className={`flex flex-col items-start px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 border font-mono min-w-[80px] ${
                  framework === fw.id
                    ? 'bg-violet-500/12 text-violet-300 border-violet-500/28 shadow-[0_3px_0_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.05)] -translate-y-px'
                    : 'bg-white/[0.03] text-muted-foreground/70 border-white/[0.06] hover:bg-white/[0.05] hover:border-white/10 hover:text-foreground'
                }`}
              >
                <span className="font-semibold">{fw.label}</span>
                <span className="text-[9px] opacity-50 font-sans">{fw.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={!idea.trim() || loading}
        className="clay-btn px-6 py-2.5 rounded-xl text-sm mb-6"
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Generating {selectedOutput.label}…</>
        ) : (
          <><Zap className="w-4 h-4" /> Generate {outputType === 'all' ? 'Full Blueprint' : selectedOutput.label}</>
        )}
      </button>

      {/* Output panel */}
      {(output || loading) && (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <selectedOutput.icon className="w-3.5 h-3.5 text-emerald-400/70" />
              <span className="text-xs font-medium text-muted-foreground/70">
                {selectedOutput.label} Output
              </span>
              {loading && (
                <div className="flex gap-1 ml-2">
                  <span className="w-1 h-1 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 h-1 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1 h-1 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              )}
              {!loading && output && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400/60 ml-1" />}
            </div>
            {output && !loading && (
              <div className="flex gap-1.5">
                <button
                  onClick={handleCopy}
                  className="clay-ghost flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs"
                >
                  <Copy className="w-3 h-3" />
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button
                  onClick={handleDownload}
                  className="clay-ghost flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs"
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
                {[80, 60, 90, 55, 75].map((w, i) => (
                  <div key={i} className="h-2.5 rounded-full bg-white/[0.05] animate-pulse" style={{ width: `${w}%` }} />
                ))}
              </div>
            )}
            {output && (
              <div
                className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-black/30 prose-pre:rounded-xl prose-pre:border prose-pre:border-white/[0.06] prose-code:text-emerald-300 prose-code:font-mono prose-code:text-xs prose-headings:font-serif prose-headings:text-foreground prose-strong:text-foreground/90"
                dangerouslySetInnerHTML={{ __html: htmlOutput }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
