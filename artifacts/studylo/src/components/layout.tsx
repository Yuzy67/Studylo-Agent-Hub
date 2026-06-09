import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useChatStore, useProfileStore } from '@/lib/store';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { 
  MessageSquare, BookOpen, Code2, Sparkles, Notebook, 
  Settings, Plus, Menu, X, ChevronRight, PanelLeftClose, PanelLeft
} from 'lucide-react';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const { sessions, activeSessionId, createSession, setActiveSession } = useChatStore();
  const { profile, updateProfile } = useProfileStore();

  const handleNewChat = () => {
    createSession('New Chat');
  };

  const navItems = [
    { icon: MessageSquare, label: 'Chat', href: '/chat' },
    { icon: Code2, label: 'Dev Tools', href: '/dev-tools' },
    { icon: BookOpen, label: 'Study', href: '/study' },
    { icon: Notebook, label: 'Notes', href: '/notes' },
  ];

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground dark">
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col border-r border-primary/10 bg-sidebar/50 backdrop-blur-xl transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-[70px]'}`}>
        <div className="p-4 flex items-center justify-between">
          {sidebarOpen && (
            <Link href="/" className="font-serif font-bold text-xl text-primary flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <span>Studylo</span>
            </Link>
          )}
          {!sidebarOpen && (
            <Link href="/" className="mx-auto text-primary">
              <Sparkles className="w-6 h-6" />
            </Link>
          )}
        </div>

        <div className="px-3 pb-4">
          <Button 
            onClick={handleNewChat} 
            className={`w-full justify-start ${!sidebarOpen && 'px-0 justify-center'}`}
            variant="default"
          >
            <Plus className="w-4 h-4" />
            {sidebarOpen && <span className="ml-2">New Chat</span>}
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2 px-3 space-y-1">
          <div className="mb-6 space-y-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <div className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${location.startsWith(item.href) ? 'bg-primary/20 text-primary font-medium' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && <span>{item.label}</span>}
                </div>
              </Link>
            ))}
          </div>

          {sidebarOpen && sessions.length > 0 && (
            <div>
              <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Recent Chats</h3>
              <div className="space-y-1">
                {sessions.map(session => (
                  <Link key={session.id} href={`/chat?id=${session.id}`}>
                    <div 
                      onClick={() => setActiveSession(session.id)}
                      className={`px-3 py-2 rounded-lg cursor-pointer text-sm truncate transition-colors ${activeSessionId === session.id ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'}`}
                    >
                      {session.title || 'Empty chat'}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </nav>

        <div className="p-3 border-t border-primary/10">
          <Dialog>
            <DialogTrigger asChild>
              <div className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors hover:bg-secondary group`}>
                <Avatar className="w-8 h-8 border border-primary/20 bg-card">
                  <AvatarFallback className="bg-transparent text-primary text-xs">{profile.name.substring(0,2).toUpperCase()}</AvatarFallback>
                </Avatar>
                {sidebarOpen && (
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium truncate">{profile.name}</p>
                    <p className="text-xs text-muted-foreground truncate">Settings</p>
                  </div>
                )}
                {sidebarOpen && <Settings className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />}
              </div>
            </DialogTrigger>
            <DialogContent className="glass-panel border-primary/20 sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="font-serif">Settings</DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Display Name</Label>
                  <Input 
                    id="name" 
                    value={profile.name} 
                    onChange={e => updateProfile({ name: e.target.value })} 
                    className="bg-background"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="mode">Default Mode</Label>
                  <Select value={profile.defaultMode} onValueChange={(v: any) => updateProfile({ defaultMode: v })}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Select mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="study">Study</SelectItem>
                      <SelectItem value="research">Research</SelectItem>
                      <SelectItem value="devtools">Dev Tools</SelectItem>
                      <SelectItem value="vibe-coder">Vibe Coder</SelectItem>
                      <SelectItem value="notes">Notes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="theme" className="flex flex-col gap-1">
                    <span>Dark Mode</span>
                    <span className="text-xs text-muted-foreground font-normal">Always enabled in Studylo</span>
                  </Label>
                  <Switch id="theme" checked={true} disabled />
                </div>
                <div className="pt-4 border-t border-border mt-2">
                  <p className="text-xs text-muted-foreground text-center">Studylo v1.0.0 • AI Companion</p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-10">
          <Link href="/" className="font-serif font-bold text-lg text-primary flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Studylo
          </Link>
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="absolute top-4 left-4 z-10 hidden md:block">
           <Button variant="outline" size="icon" className="h-8 w-8 rounded-full bg-background/50 backdrop-blur" onClick={toggleSidebar}>
             {sidebarOpen ? <PanelLeftClose className="h-4 w-4"/> : <PanelLeft className="h-4 w-4"/>}
           </Button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:hidden flex">
          <div className="w-3/4 max-w-sm bg-card border-r border-border h-full flex flex-col">
            <div className="p-4 flex justify-between items-center border-b border-border">
              <span className="font-serif font-bold text-lg text-primary">Studylo</span>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <nav className="p-4 space-y-2 flex-1">
               {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <div onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-3 px-3 py-3 rounded-lg ${location.startsWith(item.href) ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}>
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}
    </div>
  );
}
