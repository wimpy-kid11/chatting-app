import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import type { User, Message, Chat } from "./types";

const AVATAR_COLORS = [
  "#6366f1", "#8b5cf6", "#a855f7", "#d946ef",
  "#ec4899", "#f43f5e", "#ef4444", "#f97316",
  "#eab308", "#22c55e", "#14b8a6", "#06b6d4",
  "#3b82f6", "#6366f1",
];

interface AppState {
  currentUser: User | null;
  users: User[];
  messages: Message[];
  chats: Chat[];

  register: (username: string, email: string, password: string, displayName: string) => string | null;
  login: (email: string, password: string) => string | null;
  logout: () => void;
  updateProfile: (data: Partial<Pick<User, "displayName" | "bio">>) => void;

  toggleFollow: (userId: string) => void;
  isFollowing: (userId: string) => boolean;

  sendMessage: (chatId: string, text: string) => void;
  getOrCreateChat: (otherUserId: string) => string;
  getChatsForUser: () => Chat[];
  getMessagesForChat: (chatId: string) => Message[];
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: [],
      messages: [],
      chats: [],
      following: [],

      register: (username, email, password, displayName) => {
        const { users } = get();
        if (users.find((u) => u.email === email)) return "Email already in use";
        if (users.find((u) => u.username === username)) return "Username already taken";

        const newUser: User = {
          id: uuidv4(),
          username,
          email,
          password,
          displayName,
          bio: "",
          avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
          createdAt: new Date().toISOString(),
          following: [],
        };

        set((state) => ({
          users: [...state.users, newUser],
          currentUser: newUser,
        }));
        return null;
      },

      login: (email, password) => {
        const user = get().users.find((u) => u.email === email && u.password === password);
        if (!user) return "Invalid email or password";
        set({ currentUser: user });
        return null;
      },

      logout: () => set({ currentUser: null }),

      updateProfile: (data) => {
        set((state) => {
          if (!state.currentUser) return state;
          const updated = { ...state.currentUser, ...data };
          return {
            currentUser: updated,
            users: state.users.map((u) => (u.id === updated.id ? updated : u)),
          };
        });
      },

      toggleFollow: (userId) => {
        set((state) => {
          if (!state.currentUser) return state;
          const isFollowing = state.currentUser.following.includes(userId);
          const newFollowing = isFollowing
            ? state.currentUser.following.filter((id) => id !== userId)
            : [...state.currentUser.following, userId];

          const updatedCurrentUser = { ...state.currentUser, following: newFollowing };
          return {
            currentUser: updatedCurrentUser,
            users: state.users.map((u) => (u.id === updatedCurrentUser.id ? updatedCurrentUser : u)),
          };
        });
      },

      isFollowing: (userId) => {
        const u = get().currentUser;
        return u ? u.following.includes(userId) : false;
      },

      sendMessage: (chatId, text) => {
        const { currentUser } = get();
        if (!currentUser) return;

        const msg: Message = {
          id: uuidv4(),
          chatId,
          senderId: currentUser.id,
          text,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          messages: [...state.messages, msg],
          chats: state.chats.map((c) =>
            c.id === chatId ? { ...c, lastMessage: msg } : c
          ),
        }));
      },

      getOrCreateChat: (otherUserId) => {
        const { currentUser, chats } = get();
        if (!currentUser) return "";

        const existing = chats.find(
          (c) =>
            c.participants.includes(currentUser.id) &&
            c.participants.includes(otherUserId)
        );
        if (existing) return existing.id;

        const newChat: Chat = {
          id: uuidv4(),
          participants: [currentUser.id, otherUserId],
          createdAt: new Date().toISOString(),
        };

        set((state) => ({ chats: [...state.chats, newChat] }));
        return newChat.id;
      },

      getChatsForUser: () => {
        const { currentUser, chats } = get();
        if (!currentUser) return [];
        return chats
          .filter((c) => c.participants.includes(currentUser.id))
          .sort((a, b) => {
            const aTime = a.lastMessage?.createdAt || a.createdAt;
            const bTime = b.lastMessage?.createdAt || b.createdAt;
            return new Date(bTime).getTime() - new Date(aTime).getTime();
          });
      },

      getMessagesForChat: (chatId) => {
        return get().messages.filter((m) => m.chatId === chatId);
      },
    }),
    { name: "chatting-app-storage" }
  )
);
