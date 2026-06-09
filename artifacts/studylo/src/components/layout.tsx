import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useChatStore, useProfileStore } from '@/lib/store';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  MessageSquare, BookOpen, Code2, Sparkles, Notebook,
  Settings, Plus, Menu, X, Home, Zap, Search, Trash2
} from 'lucide-react';

const NAV_ITEMS = [
  { icon: Home,         label: 'Home',      href: '/' },
  { icon: MessageSquare,label: 'Chat',      href: '/chat' },
  { icon: Code2,        label: 'Dev Tools', href: '/dev-tools' },
  { icon: BookOpen,     label: 'Study',     href: '/study' },
  { icon: Notebook,     label: 'Notes',     href: '/notes' },
] as const;

const MODE_LABELS: Record<string, string> = {
  study: 'Study',
  research: 'Research',
  devtools: 'Dev Tools',
  'vibe-coder': 'Vibe Coder',
  notes: 'Notes',
};

function SettingsDialog() {
  const { profile, updateProfile } = useProfileStore();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors group text-left">
          <Avatar className="w-8 h-8 border border-primary/30 bg-primary/10 flex-shrink-0">
            <AvatarFallback className="bg-transparent text-primary text-xs font-semibold">
              {profile.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{profile.name}</p>
            <p className="text-xs text-muted-foreground truncate">View settings</p>
          </div>
          <Settings className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
        </button>
      </DialogTrigger>
      <DialogContent className="bg-[#111118] border border-primary/20 shadow-[0_0_40px_rgba(124,58,237,0.15)] sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Settings
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-5 py-2">
          <div className="grid gap-2">
            <Label htmlFor="display-name" className="text-sm text-muted-foreground">Display Name</Label>
            <Input
              id="display-name"
              value={profile.name}
              onChange={e => updateProfile({ name: e.target.value })}
              className="bg-background border-primary/20 focus:border-primary/40"
              placeholder="Your name"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="default-mode" className="text-sm text-muted-foreground">Default Chat Mode</Label>
            <Select value={profile.defaultMode} onValueChange={(v: string) => updateProfile({ defaultMode: v as any })}>
              <SelectTrigger className="bg-background border-primary/20">
                <SelectValue placeholder="Select mode" />
              </SelectTrigger>
              <SelectContent className="bg-[#111118] border-primary/20">
                <SelectItem value="study">Study — Academic tutor</SelectItem>
                <SelectItem value="research">Research — Evidence-based</SelectItem>
                <SelectItem value="devtools">Dev Tools — Senior engineer</SelectItem>
                <SelectItem value="vibe-coder">Vibe Coder — Ship fast</SelectItem>
                <SelectItem value="notes">Notes — Summarize</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between py-2 border-t border-primary/10">
            <div>
              <p className="text-sm font-medium">Dark Mode</p>
              <p className="text-xs text-muted-foreground">Always on — Studylo is dark-only</p>
            </div>
            <Switch checked disabled />
          </div>
          <div className="text-center pt-2 border-t border-primary/10">
            <p className="text-xs text-muted-foreground font-mono">Studylo v1.0.0 · AI Companion</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { sessions, activeSessionId, setActiveSession, clearSessions } = useChatStore();

  const isActive = (href: string) => {
    if (href === '/') return location === '/';
    return location.startsWith(href);
  };

  const SidebarContent = ({ onNav }: { onNav?: () => void }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-4 h-4 text-primary" />
        </div>
        <span className="font-serif font-bold text-lg text-foreground tracking-tight">Studylo</span>
      </div>

      {/* New Chat CTA */}
      <div className="px-3 pb-3">
        <Link href="/chat" onClick={onNav}>
          <button className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-medium hover:bg-primary/20 hover:border-primary/40 transition-all duration-150 group">
            <Plus className="w-4 h-4 flex-shrink-0 group-hover:rotate-90 transition-transform duration-200" />
            New Chat
          </button>
        </Link>
      </div>

      {/* Main nav */}
      <nav className="px-3 space-y-0.5">
        <p className="px-2 text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-widest mb-2 mt-1">Tools</p>
        {NAV_ITEMS.map(item => (
          <Link key={item.href} href={item.href} onClick={onNav}>
            <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 text-sm ${
              isActive(item.href)
                ? 'bg-primary/15 text-primary font-medium border border-primary/20'
                : 'text-muted-foreground hover:text-foreground hover:bg-white/[0.04]'
            }`}>
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.label}</span>
              {isActive(item.href) && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
              )}
            </div>
          </Link>
        ))}
      </nav>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto mt-4 px-3 min-h-0">
        {sessions.length > 0 && (
          <>
            <div className="flex items-center justify-between px-2 mb-2">
              <p className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-widest">Recent Chats</p>
              <button
                onClick={() => clearSessions()}
                className="text-muted-foreground/40 hover:text-destructive transition-colors p-0.5 rounded"
                title="Clear all chats"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-0.5">
              {sessions.slice(0, 20).map(session => (
                <Link key={session.id} href={`/chat?id=${session.id}`} onClick={onNav}>
                  <div
                    onClick={() => setActiveSession(session.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-xs transition-all duration-150 group ${
                      activeSessionId === session.id
                        ? 'bg-secondary text-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-white/[0.04]'
                    }`}
                  >
                    <MessageSquare className="w-3 h-3 flex-shrink-0 opacity-50" />
                    <span className="truncate">{session.title || 'Empty chat'}</span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        {sessions.length === 0 && (
          <div className="px-3 py-4 text-center">
            <p className="text-xs text-muted-foreground/50">No chats yet</p>
            <p className="text-[11px] text-muted-foreground/30 mt-1">Start a conversation above</p>
          </div>
        )}
      </div>

      {/* Profile / Settings — always at bottom */}
      <div className="border-t border-white/[0.06] p-3 mt-auto">
        <SettingsDialog />
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground dark">

      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex w-[240px] flex-col flex-shrink-0 border-r border-white/[0.06] bg-[#0d0d14]">
        <SidebarContent />
      </aside>

      {/* ── Mobile header + overlay ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-background/90 backdrop-blur-md border-b border-white/[0.06]">
        <Link href="/" className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="font-serif font-bold text-base">Studylo</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg hover:bg-white/[0.05] text-muted-foreground"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-[260px] bg-[#0d0d14] border-r border-white/[0.06] h-full flex flex-col">
            <div className="flex justify-end p-3">
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/[0.05] text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden flex flex-col -mt-2">
              <SidebarContent onNav={() => setMobileOpen(false)} />
            </div>
          </div>
          <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* ── Main content ── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden md:pt-0 pt-[53px]">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>

    </div>
  );
}
