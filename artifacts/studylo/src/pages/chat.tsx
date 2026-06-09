import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useSearch } from 'wouter';
import { useChatStore, useProfileStore, type Message } from '@/lib/store';
import { Copy, Send, Plus, BookOpen, Code2, Search, Zap, Notebook, ExternalLink, Globe } from 'lucide-react';
import { marked } from 'marked';

marked.setOptions({ breaks: true });

// Sentinel for sources injected at end of stream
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
  { id: 'study',      label: 'Study',      icon: BookOpen },
  { id: 'research',   label: 'Research',   icon: Search   },
  { id: 'devtools',   label: 'Dev Tools',  icon: Code2    },
  { id: 'vibe-coder', label: 'Vibe Coder', icon: Zap      },
  { id: 'notes',      label: 'Notes',      icon: Notebook },
] as const;

type ModeId = typeof MODES[number]['id'];

function SourceCards({ sources }: { sources: WebSource[] }) {
  if (!sources.length) return null;
  return (
    <div className="mt-3 space-y-1">
      <div className="flex items-center gap-1.5 mb-2">
        <Globe className="w-3 h-3 text-primary/60" />
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Sources</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {sources.map((src, i) => (
          <a
            key={i}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary/5 border border-primary/15 hover:border-primary/40 hover:bg-primary/10 transition-all duration-150 text-xs max-w-[200px]"
            title={src.snippet}
          >
            <span className="w-4 h-4 rounded flex-shrink-0 bg-primary/20 text-primary text-[9px] font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <span className="truncate text-muted-foreground group-hover:text-foreground transition-colors">
              {domainOf(src.url)}
            </span>
            <ExternalLink className="w-2.5 h-2.5 text-muted-foreground/40 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({ msg, onCopy }: { msg: Message & { sources?: WebSource[] }; onCopy: (t: string) => void }) {
  const isUser = msg.role === 'user';
  const { clean, sources } = msg.role === 'assistant' ? parseSources(msg.content) : { clean: msg.content, sources: msg.sources ?? [] };
  const html = !isUser ? marked.parse(clean) as string : null;

  return (
    <div className={`flex gap-3 group ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-primary text-xs font-mono font-bold">S</span>
        </div>
      )}
      <div className={`max-w-[82%] flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-sm shadow-[0_0_20px_rgba(124,58,237,0.2)]'
            : 'glass-panel border-l-2 border-l-primary rounded-bl-sm text-foreground'
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{msg.content}</p>
          ) : (
            <>
              <div
                className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-black/40 prose-pre:rounded-lg prose-pre:border prose-pre:border-primary/10 prose-code:text-primary prose-code:font-mono prose-code:text-xs prose-headings:font-serif"
                dangerouslySetInnerHTML={{ __html: html || '' }}
              />
              <SourceCards sources={sources} />
            </>
          )}
        </div>
        <button
          onClick={() => onCopy(clean)}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground p-1"
          title="Copy"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
      </div>
      {isUser && (
        <div className="w-7 h-7 rounded-full bg-secondary border border-border flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-foreground text-xs font-medium">U</span>
        </div>
      )}
    </div>
  );
}

function TypingIndicator({ searching }: { searching?: boolean }) {
  return (
    <div className="flex gap-3 justify-start">
      <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
        <span className="text-primary text-xs font-mono font-bold">S</span>
      </div>
      <div className="glass-panel border-l-2 border-l-primary rounded-2xl rounded-bl-sm px-4 py-3">
        {searching ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Globe className="w-3 h-3 text-primary animate-pulse" />
            <span className="animate-pulse">Searching the web…</span>
          </div>
        ) : (
          <div className="flex gap-1 items-center h-4">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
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

    // Show "searching" state for research mode or keyword hits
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
        updateMessage(sessionId, assistantMsgId, 'Sorry, something went wrong. Please try again.');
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
        updateMessage(sessionId, assistantMsgId, 'Sorry, something went wrong. Please try again.');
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

  const modeDesc: Record<ModeId, string> = {
    study: 'Step-by-step academic help',
    research: 'Live web search + evidence-based answers',
    devtools: 'PRDs, TRDs, and production code',
    'vibe-coder': 'Ship your idea fast',
    notes: 'Summarize and study notes',
  };

  return (
    <div className="flex h-full dark">
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mode bar */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-primary/10 bg-background/80 backdrop-blur-md flex-wrap">
          <button
            onClick={handleNewChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors mr-2 border border-primary/20"
          >
            <Plus className="w-3 h-3" /> New Chat
          </button>
          {MODES.map(m => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                mode === m.id
                  ? 'bg-primary text-primary-foreground shadow-[0_0_12px_rgba(124,58,237,0.3)]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              {m.id === 'research' && <Globe className="w-3 h-3" />}
              {m.id !== 'research' && <m.icon className="w-3 h-3" />}
              {m.label}
              {m.id === 'research' && (
                <span className="ml-0.5 text-[9px] font-mono text-primary/70 bg-primary/10 px-1 rounded">LIVE</span>
              )}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center py-20">
              <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                <span className="text-primary font-mono font-bold text-xl">S</span>
              </div>
              <div>
                <h2 className="font-serif text-lg font-semibold text-foreground mb-1">Ask Studylo anything</h2>
                <p className="text-sm text-muted-foreground max-w-xs">
                  Mode: <span className="text-primary font-medium">{MODES.find(m => m.id === mode)?.label}</span>
                  {' — '}{modeDesc[mode]}
                </p>
                {mode === 'research' && (
                  <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground/60">
                    <Globe className="w-3 h-3 text-primary/50" />
                    <span>Wikipedia + DuckDuckGo search enabled</span>
                  </div>
                )}
              </div>
            </div>
          )}
          {messages.map(msg => (
            <MessageBubble key={msg.id} msg={msg as any} onCopy={handleCopy} />
          ))}
          {streaming && (searching ? <TypingIndicator searching /> : messages[messages.length-1]?.content === '' && <TypingIndicator />)}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 pb-4 pt-2 border-t border-primary/10 bg-background/80 backdrop-blur-md">
          <div className="relative glass-panel rounded-2xl overflow-hidden focus-within:border-primary/40 focus-within:shadow-[0_0_20px_rgba(124,58,237,0.1)] transition-all duration-200">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
              }}
              placeholder={`Ask in ${MODES.find(m => m.id === mode)?.label} mode…${mode === 'research' ? ' (searches web live)' : ''} Shift+Enter for new line`}
              rows={3}
              disabled={streaming}
              className="w-full bg-transparent px-4 pt-3 pb-12 text-foreground placeholder:text-muted-foreground/50 resize-none outline-none text-sm disabled:opacity-60"
            />
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              {mightSearch && input.trim() && (
                <span className="hidden sm:flex items-center gap-1 text-[10px] text-primary/60 font-mono">
                  <Globe className="w-2.5 h-2.5" /> will search
                </span>
              )}
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || streaming}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-40 hover:bg-[#6D28D9] transition-all duration-150 hover:scale-105 active:scale-95"
              >
                {streaming ? (
                  <span className="flex gap-1 items-center">
                    <span className="w-1 h-1 rounded-full bg-white animate-bounce" />
                    <span className="w-1 h-1 rounded-full bg-white animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1 h-1 rounded-full bg-white animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
