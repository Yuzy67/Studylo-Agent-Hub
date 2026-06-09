import { create } from 'zustand';
import { persist } from 'zustand/middleware';
type ChatMessageRole = 'user' | 'assistant';
type ChatInputMode = 'study' | 'research' | 'devtools' | 'vibe-coder' | 'notes';

export interface Message {
  id: string;
  role: ChatMessageRole;
  content: string;
  mode?: ChatInputMode;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

interface ChatState {
  sessions: ChatSession[];
  activeSessionId: string | null;
  addMessage: (sessionId: string, message: Message) => void;
  updateMessage: (sessionId: string, messageId: string, content: string) => void;
  createSession: (title: string, initialMessage?: Message) => string;
  setActiveSession: (id: string) => void;
  clearSessions: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  sessions: [],
  activeSessionId: null,
  addMessage: (sessionId, message) => set((state) => {
    const session = state.sessions.find(s => s.id === sessionId);
    if (!session) return state;
    
    return {
      sessions: state.sessions.map(s => 
        s.id === sessionId 
          ? { ...s, messages: [...s.messages, message], updatedAt: Date.now(), title: s.messages.length === 0 ? message.content.slice(0, 30) : s.title } 
          : s
      )
    };
  }),
  updateMessage: (sessionId, messageId, content) => set((state) => ({
    sessions: state.sessions.map(s => 
      s.id === sessionId 
        ? {
            ...s, 
            messages: s.messages.map(m => m.id === messageId ? { ...m, content } : m),
            updatedAt: Date.now()
          }
        : s
    )
  })),
  createSession: (title, initialMessage) => {
    const id = crypto.randomUUID();
    set((state) => ({
      sessions: [{ 
        id, 
        title, 
        messages: initialMessage ? [initialMessage] : [], 
        updatedAt: Date.now() 
      }, ...state.sessions],
      activeSessionId: id
    }));
    return id;
  },
  setActiveSession: (id) => set({ activeSessionId: id }),
  clearSessions: () => set({ sessions: [], activeSessionId: null })
}));

interface UserProfile {
  name: string;
  defaultMode: ChatInputMode;
}

interface ProfileState {
  profile: UserProfile;
  updateProfile: (profile: Partial<UserProfile>) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: {
        name: 'Student',
        defaultMode: 'study'
      },
      updateProfile: (update) => set((state) => ({
        profile: { ...state.profile, ...update }
      }))
    }),
    { name: 'studylo-profile' }
  )
);
