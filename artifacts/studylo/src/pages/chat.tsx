import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useSearch } from 'wouter';
import { useChatStore, useProfileStore, type Message } from '@/lib/store';
import { Copy, Send, Plus, BookOpen, Code2, Search, Zap, Notebook, ExternalLink, Globe, CheckCheck, RotateCcw } from 'lucide-react';
import { marked } from 'marked';

marked.setOptions({ breaks: true });

const SOURCES_START = '<!--studylo-sources:';
const SOURCES_END = ':studylo-sources-->';

interface WebSource { title: string; url: string; snippet: string; }

function parseSources(text: string): { clean: string; sources: WebSource[] } {
  const idx = text.indexOf(SOURCES_START);
  if (idx === -1) return { clean: text, sources: [] };
  const endIdx = text.indexOf(SOURCES_END, idx);
  if (endIdx === -1) return { clean: text.slice(0, idx), sources: [] };
  const jsonStr = text.slice(idx + SOURCES_START.length, endIdx);
  try {
    return { clean: text.slice(0, idx).trimEnd(), sources: JSON.parse(jsonStr) as WebSource[] };
  } catch {
    return { clean: text.slice(0, idx), sources: [] };
  }
}

function domainOf(url: string): string {
  try { return new URL(url).hostname.replace('www.', ''); } catch { return url; }
}

const MODES = [
  { id: 'study',      label: 'Study',      icon: BookOpen, sub: 'Step-by-step explanations',   color: 'text-violet-400' },
  { id: 'research',   label: 'Research',   icon: Globe,    sub: 'Live web search + citations',  color: 'text-sky-400',    badge: 'LIVE' },
  { id: 'devtools',   label: 'Dev Tools',  icon: Code2,    sub: 'PRDs, TRDs, starter code',    color: 'text-emerald-400' },
  { id: 'vibe-coder', label: 'Vibe Coder', icon: Zap,      sub: 'Ship ideas fast with AI',     color: 'text-amber-400' },
  { id: 'notes',      label: 'Notes',      icon: Notebook, sub: 'Summarize & study notes',     color: 'text-rose-400' },
] as const;

type ModeId = typeof MODES[number]['id'];

function SourceCards({ sources }: { sources: WebSource[] }) {
  if (!sources.length) return null;
  return (
    <div className="mt-4 pt-3 border-t border-white/[0.06]">
      <div className="flex items-center gap-1.5 mb-2.5">
        <Globe className="w-3 h-3 text-sky-400/60" />
        <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground/50">Sources</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {sources.map((src, i) => (
          <a
            key={i}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            title={src.snippet}
            className="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/8 border border-sky-500/15 hover:border-sky-500/35 hover:bg-sky-500/12 transition-all duration-150 text-xs max-w-[180px]"
          >
            <span className="w-4 h-4 rounded flex-shrink-0 bg-sky-500/20 text-sky-300 text-[9px] font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <span className="truncate text-muted-foreground/70 group-hover:text-sky-300 transition-colors">
              {domainOf(src.url)}
            </span>
            <ExternalLink className="w-2.5 h-2.5 text-muted-foreground/30 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({ msg, onCopy }: { msg: Message & { sources?: WebSource[] }; onCopy: (t: string) => void }) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === 'user';
  const { clean, sources } = msg.role === 'assistant' ? parseSources(msg.content) : { clean: msg.content, sources: [] };
  const html = !isUser ? marked.parse(clean) as string : null;

  const handleCopy = () => {
    onCopy(clean);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={`flex gap-3 group ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-violet-500/20 border border-violet-500/25 flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-violet-300 text-[10px] font-bold font-mono">S</span>
        </div>
      )}
      <div className={`max-w-[82%] flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-violet-600/70 text-white rounded-br-sm border border-violet-500/30 shadow-[0_4px_12px_rgba(124,58,237,0.12)]'
            : 'glass-panel rounded-bl-sm text-foreground'
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap text-[13px] leading-relaxed">{msg.content}</p>
          ) : (
            <>
              <div
                className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-p:text-foreground/85 prose-pre:bg-black/30 prose-pre:rounded-xl prose-pre:border prose-pre:border-white/[0.06] prose-code:text-violet-300 prose-code:font-mono prose-code:text-xs prose-headings:font-serif prose-headings:text-foreground prose-strong:text-foreground/90 prose-li:text-foreground/80"
                dangerouslySetInnerHTML={{ __html: html || '' }}
              />
              <SourceCards sources={sources} />
            </>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="opacity-0 group-hover:opacity-100 transition-all duration-150 text-muted-foreground/50 hover:text-foreground p-1 rounded-lg hover:bg-white/[0.04] flex items-center gap-1"
          title="Copy message"
        >
          {copied ? <CheckCheck className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span className="text-[10px]">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      {isUser && (
        <div className="w-7 h-7 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-foreground/70 text-[10px] font-medium">U</span>
        </div>
      )}
    </div>
  );
}

function TypingIndicator({ searching }: { searching?: boolean }) {
  return (
    <div className="flex gap-3 justify-start">
      <div className="w-7 h-7 rounded-full bg-violet-500/20 border border-violet-500/25 flex items-center justify-center flex-shrink-0">
        <span className="text-violet-300 text-[10px] font-bold font-mono">S</span>
      </div>
      <div className="glass-panel rounded-2xl rounded-bl-sm px-4 py-3">
        {searching ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground/60">
            <Globe className="w-3 h-3 text-sky-400 animate-pulse" />
            <span className="animate-pulse">Searching the web…</span>
          </div>
        ) : (
          <div className="flex gap-1 items-center h-4">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400/70 animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400/70 animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400/70 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const search = useSearch();
  const [_, setLocation] = useLocation();
  const params = new URLSearchParams(search);
  const sessionIdFromUrl = params.get('id');
  const modeFromUrl = (params.get('mode') || 'study') as ModeId;

  const { sessions, activeSessionId, createSession, addMessage, updateMessage, setActiveSession } = useChatStore();
  const { profile } = useProfileStore();

  const [mode, setMode] = useState<ModeId>(modeFromUrl);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [searching, setSearching] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const activeSession = sessions.find(s => s.id === (sessionIdFromUrl || activeSessionId));
  const messages = activeSession?.messages || [];

  useEffect(() => {
    if (sessionIdFromUrl && sessionIdFromUrl !== activeSessionId) {
      setActiveSession(sessionIdFromUrl);
    }
  }, [sessionIdFromUrl]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  const SEARCH_KEYWORDS = ['current','latest','today','recent','now','news','2024','2025','2026','trending','live','price','weather','who is','what is happening'];
  const mightSearch = mode === 'research' || SEARCH_KEYWORDS.some(k => input.toLowerCase().includes(k));

  const sendMessage = useCallback(async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || streaming) return;

    let sessionId = sessionIdFromUrl || activeSessionId;
    if (!sessionId) {
      sessionId = createSession(content.slice(0, 40));
      setLocation(`/chat?id=${sessionId}&mode=${mode}`);
    }

    const userMsgId = crypto.randomUUID();
    addMessage(sessionId, { id: userMsgId, role: 'user', content, mode });
    setInput('');

    const assistantMsgId = crypto.randomUUID();
    addMessage(sessionId, { id: assistantMsgId, role: 'assistant', content: '', mode });
    setStreaming(true);

    const willSearch = mode === 'research' || SEARCH_KEYWORDS.some(k => content.toLowerCase().includes(k));
    if (willSearch) setSearching(true);

    const currentSession = sessions.find(s => s.id === sessionId);
    const historyMessages = (currentSession?.messages || [])
      .filter(m => m.id !== assistantMsgId)
      .map(m => ({ role: m.role, content: parseSources(m.content).clean }));
    historyMessages.push({ role: 'user', content });

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: historyMessages, mode }),
        signal: controller.signal,
      });

      setSearching(false);

      if (!response.ok || !response.body) {
        updateMessage(sessionId, assistantMsgId, 'Something went wrong. Please try again.');
        setStreaming(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        updateMessage(sessionId, assistantMsgId, accumulated);
      }
    } catch (err: unknown) {
      setSearching(false);
      if ((err as Error).name !== 'AbortError') {
        updateMessage(sessionId, assistantMsgId, 'Something went wrong. Please try again.');
      }
    } finally {
      setStreaming(false);
      setSearching(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }, [input, streaming, sessionIdFromUrl, activeSessionId, sessions, mode, createSession, addMessage, updateMessage, setLocation, setActiveSession]);

  const handleNewChat = () => {
    const id = createSession('New Chat');
    setLocation(`/chat?id=${id}&mode=${mode}`);
  };

  const currentMode = MODES.find(m => m.id === mode)!;

  return (
    <div className="flex h-full dark">
      <div className="flex-1 flex flex-col min-w-0">

        {/* ── Mode bar ── */}
        <div className="flex items-center gap-1 px-4 py-2.5 border-b border-white/[0.05] bg-[#0E0A18]/60 backdrop-blur-md flex-wrap">
          <button
            onClick={handleNewChat}
            className="clay-ghost flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs mr-2"
            title="Start a fresh conversation"
          >
            <Plus className="w-3 h-3" /> New Chat
          </button>
          {MODES.map(m => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              title={m.sub}
              className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 border ${
                mode === m.id
                  ? 'bg-violet-500/15 text-violet-300 border-violet-500/25 shadow-[0_3px_0_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.06)] -translate-y-px'
                  : 'text-muted-foreground/60 hover:text-foreground hover:bg-white/[0.04] border-transparent hover:border-white/[0.06]'
              }`}
            >
              <m.icon className={`w-3 h-3 ${mode === m.id ? m.color : ''}`} />
              {m.label}
              {m.badge && (
                <span className="text-[8px] font-bold px-1 py-0.5 rounded bg-sky-500/70 text-white leading-none ml-0.5">
                  {m.badge}
                </span>
              )}
            </button>
          ))}
          <span className="ml-auto text-[10px] text-muted-foreground/30 hidden lg:block font-mono">{currentMode.sub}</span>
        </div>

        {/* ── Messages ── */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-5 text-center py-20">
              <div className={`w-14 h-14 rounded-2xl bg-violet-500/12 border border-violet-500/20 flex items-center justify-center`}>
                <currentMode.icon className={`w-6 h-6 ${currentMode.color}`} />
              </div>
              <div className="max-w-xs">
                <h2 className="font-serif text-lg font-semibold text-foreground mb-1.5">{currentMode.label} mode</h2>
                <p className="text-sm text-muted-foreground/60 leading-relaxed">{currentMode.sub}</p>
                {mode === 'research' && (
                  <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground/40">
                    <Globe className="w-3 h-3 text-sky-400/50" />
                    <span>Wikipedia + DuckDuckGo search enabled</span>
                  </div>
                )}
              </div>
            </div>
          )}
          {messages.map(msg => (
            <MessageBubble key={msg.id} msg={msg as any} onCopy={handleCopy} />
          ))}
          {streaming && (searching ? <TypingIndicator searching /> : messages[messages.length - 1]?.content === '' && <TypingIndicator />)}
          <div ref={bottomRef} />
        </div>

        {/* ── Input area ── */}
        <div className="px-4 pb-4 pt-2 border-t border-white/[0.05] bg-[#0E0A18]/60 backdrop-blur-md">
          <div className="glass-panel rounded-2xl overflow-hidden focus-within:border-violet-500/30 transition-all duration-200">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
              }}
              placeholder={`Ask in ${currentMode.label} mode… ${mode === 'research' ? '(searches web live)' : ''}  Shift+Enter for new line`}
              rows={3}
              disabled={streaming}
              className="w-full bg-transparent px-4 pt-3 pb-12 text-foreground placeholder:text-muted-foreground/30 resize-none outline-none text-sm disabled:opacity-50 leading-relaxed"
            />
            <div className="flex items-center justify-between px-3 pb-3 -mt-2">
              <div className="flex items-center gap-2">
                {mightSearch && input.trim() && (
                  <span className="hidden sm:flex items-center gap-1 text-[10px] text-sky-400/60 font-mono">
                    <Globe className="w-2.5 h-2.5" /> will search web
                  </span>
                )}
              </div>
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || streaming}
                className="clay-btn px-3.5 py-1.5 rounded-xl text-xs"
              >
                {streaming ? (
                  <span className="flex gap-1 items-center">
                    <span className="w-1 h-1 rounded-full bg-white animate-bounce" />
                    <span className="w-1 h-1 rounded-full bg-white animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1 h-1 rounded-full bg-white animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                ) : (
                  <><Send className="w-3.5 h-3.5" /> Send</>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
