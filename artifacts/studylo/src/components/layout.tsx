import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useChatStore, useProfileStore } from '@/lib/store';
import { useUser, useClerk } from '@clerk/react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { StudyloLogo } from '@/components/StudyloLogo';
import {
  MessageSquare, BookOpen, Code2, Notebook,
  Settings, Plus, Menu, X, Home, Trash2, ChevronRight, LogOut
} from 'lucide-react';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const NAV_ITEMS = [
  { icon: Home,          label: 'Home',      sub: 'Dashboard & quick start', href: '/home' },
  { icon: MessageSquare, label: 'Chat',      sub: 'AI conversation modes',   href: '/chat' },
  { icon: Code2,         label: 'Dev Tools', sub: 'Blueprints & code gen',   href: '/dev-tools' },
  { icon: BookOpen,      label: 'Study',     sub: 'Step-by-step tutor',      href: '/study' },
  { icon: Notebook,      label: 'Notes',     sub: 'Smart summaries',         href: '/notes' },
] as const;

function SettingsDialog() {
  const { profile, updateProfile } = useProfileStore();
  const { user } = useUser();
  const { signOut } = useClerk();

  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`
    : user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] ?? profile.name;
  const initials = displayName.substring(0, 2).toUpperCase();
  const avatarUrl = user?.imageUrl;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04] transition-all duration-150 group text-left border border-transparent hover:border-white/[0.06]">
          <Avatar className="w-8 h-8 border border-purple-500/30 bg-purple-900/30 flex-shrink-0">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
            <AvatarFallback className="bg-transparent text-purple-300 text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{displayName}</p>
            <p className="text-xs text-muted-foreground truncate">Manage settings</p>
          </div>
          <Settings className="w-3.5 h-3.5 text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
        </button>
      </DialogTrigger>
      <DialogContent className="bg-[#120E1E] border border-purple-500/15 shadow-[0_24px_60px_rgba(0,0,0,0.5)] sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-base flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Settings className="w-3.5 h-3.5 text-purple-400" />
            </div>
            Settings
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-1">
          {/* User profile info */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-purple-500/[0.06] border border-purple-500/15">
            <Avatar className="w-10 h-10 border border-purple-500/30">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
              <AvatarFallback className="bg-purple-900/40 text-purple-300 text-sm font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground/60 truncate">
                {user?.emailAddresses?.[0]?.emailAddress ?? 'Signed in'}
              </p>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="default-mode" className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Default Chat Mode</Label>
            <Select value={profile.defaultMode} onValueChange={(v: string) => updateProfile({ defaultMode: v as any })}>
              <SelectTrigger className="bg-white/[0.03] border-white/10 h-9 text-sm">
                <SelectValue placeholder="Select mode" />
              </SelectTrigger>
              <SelectContent className="bg-[#120E1E] border-white/10">
                <SelectItem value="study">📚 Study — Academic tutor</SelectItem>
                <SelectItem value="research">🔎 Research — Live web search</SelectItem>
                <SelectItem value="devtools">💻 Dev Tools — Senior engineer</SelectItem>
                <SelectItem value="vibe-coder">⚡ Vibe Coder — Ship fast</SelectItem>
                <SelectItem value="notes">📝 Notes — Summarize</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between py-3 px-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
            <div>
              <p className="text-sm font-medium text-foreground">Dark Mode</p>
              <p className="text-xs text-muted-foreground">Always on — Studylo is dark-only</p>
            </div>
            <Switch checked disabled className="opacity-60" />
          </div>

          {/* Sign out */}
          <button
            onClick={() => signOut({ redirectUrl: basePath || "/" })}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-red-500/[0.06] border border-red-500/15 text-red-400/80 hover:bg-red-500/10 hover:text-red-400 transition-all text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>

          <div className="text-center">
            <p className="text-[11px] text-muted-foreground/40 font-mono">Studylo v1.0 · AI Study & Dev Companion</p>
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

      {/* ── Logo ── */}
      <div className="px-4 py-5 flex items-center gap-3">
        <StudyloLogo size={30} />
        <div>
          <span className="font-serif font-bold text-[15px] text-foreground tracking-tight">Studylo</span>
          <p className="text-[10px] text-muted-foreground/60 font-mono leading-none mt-0.5">AI Companion</p>
        </div>
      </div>

      {/* ── New Chat CTA ── */}
      <div className="px-3 pb-4">
        <Link href="/chat" onClick={onNav}>
          <button className="clay-btn w-full px-3 py-2.5 rounded-xl text-sm">
            <Plus className="w-4 h-4 flex-shrink-0" />
            <span>New Chat</span>
          </button>
        </Link>
      </div>

      {/* ── Main nav ── */}
      <nav className="px-3 space-y-0.5">
        <p className="px-2 text-[9px] font-semibold text-muted-foreground/40 uppercase tracking-[0.12em] mb-2">Navigation</p>
        {NAV_ITEMS.map(item => (
          <Link key={item.href} href={item.href} onClick={onNav}>
            <div className={`nav-item text-sm ${isActive(item.href) ? 'active' : ''}`}>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                isActive(item.href) ? 'bg-purple-500/20' : 'bg-white/[0.04]'
              }`}>
                <item.icon className={`w-3.5 h-3.5 ${isActive(item.href) ? 'text-purple-400' : 'text-muted-foreground/70'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium leading-none mb-0.5 ${isActive(item.href) ? 'text-purple-300' : 'text-foreground/80'}`}>
                  {item.label}
                </p>
                <p className="text-[10px] text-muted-foreground/50 truncate leading-none">{item.sub}</p>
              </div>
              {isActive(item.href) && (
                <ChevronRight className="w-3 h-3 text-purple-400/60 flex-shrink-0" />
              )}
            </div>
          </Link>
        ))}
      </nav>

      {/* ── Chat History ── */}
      <div className="flex-1 overflow-y-auto mt-5 px-3 min-h-0">
        {sessions.length > 0 ? (
          <>
            <div className="flex items-center justify-between px-2 mb-2">
              <p className="text-[9px] font-semibold text-muted-foreground/40 uppercase tracking-[0.12em]">Recent Chats</p>
              <button
                onClick={() => clearSessions()}
                className="text-muted-foreground/30 hover:text-red-400/70 transition-colors p-0.5 rounded"
                title="Clear all chat history"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-0.5">
              {sessions.slice(0, 20).map(session => (
                <Link key={session.id} href={`/chat?id=${session.id}`} onClick={onNav}>
                  <div
                    onClick={() => setActiveSession(session.id)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer text-xs transition-all duration-150 group ${
                      activeSessionId === session.id
                        ? 'bg-purple-500/10 text-purple-300 border border-purple-500/15'
                        : 'text-muted-foreground/60 hover:text-foreground hover:bg-white/[0.03]'
                    }`}
                  >
                    <MessageSquare className="w-3 h-3 flex-shrink-0 opacity-50" />
                    <span className="truncate">{session.title || 'Untitled chat'}</span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="px-3 py-6 text-center">
            <div className="w-8 h-8 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center mx-auto mb-2">
              <MessageSquare className="w-3.5 h-3.5 text-muted-foreground/30" />
            </div>
            <p className="text-xs text-muted-foreground/40">No chats yet</p>
            <p className="text-[10px] text-muted-foreground/25 mt-0.5">Start a conversation above</p>
          </div>
        )}
      </div>

      {/* ── Profile / Settings ── */}
      <div className="border-t border-white/[0.05] p-3 mt-auto">
        <SettingsDialog />
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground dark">

      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex w-[248px] flex-col flex-shrink-0 border-r border-white/[0.05] bg-[#0E0A18]">
        <SidebarContent />
      </aside>

      {/* ── Mobile header ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-[#0E0A18]/90 backdrop-blur-md border-b border-white/[0.05]">
        <Link href="/" className="flex items-center gap-2.5">
          <StudyloLogo size={24} />
          <span className="font-serif font-bold text-[15px]">Studylo</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-xl hover:bg-white/[0.05] text-muted-foreground border border-white/[0.06]"
        >
          <Menu className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-[260px] bg-[#0E0A18] border-r border-white/[0.05] h-full flex flex-col">
            <div className="flex justify-end p-3">
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-white/[0.05] text-muted-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden flex flex-col -mt-2">
              <SidebarContent onNav={() => setMobileOpen(false)} />
            </div>
          </div>
          <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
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
