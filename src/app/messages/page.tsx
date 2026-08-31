"use client";

import { useState, useRef, useEffect, useMemo, Suspense } from "react";
import { useStore } from "@/lib/store";
import { initials, formatTime, formatDay } from "@/lib/utils";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Send, MessageCircle, Users, ArrowLeft } from "lucide-react";

function MessagesInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [requestedChatId, setRequestedChatId] = useState<string | null>(
    searchParams.get("chat")
  );
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    currentUser,
    users,
    getOrCreateChat,
    sendMessage,
    getChatsForUser,
    getMessagesForChat,
  } = useStore();

  const following = useMemo(
    () => currentUser?.following ?? [],
    [currentUser]
  );

  const myChats = getChatsForUser();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  });

  const activeChatId = requestedChatId ?? myChats[0]?.id ?? null;
  const activeChat = myChats.find((c) => c.id === activeChatId) ?? null;

  const activeMessages = activeChat ? getMessagesForChat(activeChat.id) : [];

  const getUser = (id: string) => users.find((u) => u.id === id);

  const otherUser = (chatId: string) => {
    const chat = myChats.find((c) => c.id === chatId);
    if (!chat || !currentUser) return null;
    const otherId = chat.participants.find((p) => p !== currentUser.id);
    return otherId ? getUser(otherId) : null;
  };

  const activeOther = activeChat
    ? getUser(activeChat.participants.find((p) => p !== currentUser!.id)!)
    : null;

  const startNewChat = (userId: string) => {
    const chatId = getOrCreateChat(userId);
    setRequestedChatId(chatId);
    router.replace(`/messages?chat=${chatId}`);
  };

  const followingUsers = useMemo(() => {
    if (!currentUser) return [];
    return following
      .map((id) => users.find((u) => u.id === id))
      .filter(Boolean);
  }, [following, users, currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold text-gray-900">Not logged in</h2>
        <p className="text-gray-500 mt-2">Log in or create an account to start messaging.</p>
        <Link
          href="/auth?mode=login"
          className="mt-6 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          Log in
        </Link>
      </div>
    );
  }

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !input.trim()) return;
    sendMessage(activeChat.id, input.trim());
    setInput("");
  };

  const isUserFollowing = (id: string) => following.includes(id);

  return (
    <div className="flex h-[calc(100vh-4rem)] max-w-6xl mx-auto">
      <aside
        className={`${
          activeOther ? "hidden md:flex" : "flex"
        } w-full md:w-80 md:shrink-0 flex-col border-r border-gray-200 bg-white`}
      >
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-indigo-600" /> Messages
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {myChats.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 text-gray-400">
              <Users className="w-10 h-10 mb-3" />
              <p className="font-medium text-gray-500">No conversations yet</p>
              <p className="text-sm mt-1">
                Follow someone on the{" "}
                <Link href="/search" className="text-indigo-600 hover:underline">
                  search page
                </Link>{" "}
                to start chatting.
              </p>
            </div>
          ) : (
            <ul>
              {myChats.map((chat) => {
                const other = otherUser(chat.id);
                if (!other) return null;
                const isActive = chat.id === activeChat?.id;
                return (
                  <li key={chat.id}>
                    <button
                      onClick={() => setRequestedChatId(chat.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition text-left ${
                        isActive ? "bg-indigo-50" : ""
                      }`}
                    >
                      <span
                        className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                        style={{ backgroundColor: other.avatarColor }}
                      >
                        {initials(other.displayName || other.username)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline gap-2">
                          <p className="font-medium text-gray-900 text-sm truncate">
                            {other.displayName || other.username}
                          </p>
                          {chat.lastMessage && (
                            <span className="text-xs text-gray-400 shrink-0">
                              {formatTime(chat.lastMessage.createdAt)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 truncate">
                          {chat.lastMessage ? (
                            <>
                              {chat.lastMessage.senderId === currentUser.id && "You: "}
                              {chat.lastMessage.text}
                            </>
                          ) : (
                            <span className="text-gray-400">Say hi!</span>
                          )}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            People you follow
          </p>
          {followingUsers.length === 0 ? (
            <p className="text-sm text-gray-400">Follow people to start chatting.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {followingUsers.map((u) => {
                const inChats = myChats.some((c) => c.participants.includes(u!.id));
                return (
                  <button
                    key={u!.id}
                    onClick={() => (inChats ? null : startNewChat(u!.id))}
                    disabled={inChats}
                    title={`Chat with ${u!.displayName || u!.username}`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                      inChats ? "opacity-50 cursor-default" : "hover:ring-2 hover:ring-indigo-400"
                    }`}
                    style={{ backgroundColor: u!.avatarColor }}
                  >
                    {initials(u!.displayName || u!.username)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </aside>

      <main className={`flex-1 flex-col bg-gray-50 ${activeOther ? "flex" : "hidden md:flex"}`}>
        {activeOther ? (
          <>
            <header className="bg-white border-b border-gray-200 px-5 py-3 flex items-center gap-3">
              <button
                onClick={() => router.push("/messages")}
                className="md:hidden p-1 rounded-md hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5 text-gray-500" />
              </button>
              <Link
                href="/profile"
                className="flex items-center gap-3"
              >
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: activeOther.avatarColor }}
                >
                  {initials(activeOther.displayName || activeOther.username)}
                </span>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">
                    {activeOther.displayName || activeOther.username}
                  </p>
                  <p className="text-xs text-gray-500">
                    {isUserFollowing(activeOther.id)
                      ? "Following · you can chat"
                      : "Not following"}
                  </p>
                </div>
              </Link>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
              {activeMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
                  <MessageCircle className="w-10 h-10 mb-3" />
                  <p className="font-medium text-gray-500">No messages yet</p>
                  <p className="text-sm">Say hello to {activeOther.displayName || activeOther.username}!</p>
                </div>
              ) : (
                activeMessages.map((m, idx) => {
                  const mine = m.senderId === currentUser.id;
                  const sender = getUser(m.senderId);
                  const prev = idx > 0 ? activeMessages[idx - 1] : null;
                  const showDay =
                    !prev || formatDay(prev.createdAt) !== formatDay(m.createdAt);
                  return (
                    <div key={m.id} className="space-y-1">
                      {showDay && (
                        <div className="flex justify-center">
                          <span className="text-xs text-gray-400 bg-white px-3 py-1 rounded-full border border-gray-200">
                            {formatDay(m.createdAt)}
                          </span>
                        </div>
                      )}
                      <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className={`flex gap-2 max-w-[75%] ${mine ? "flex-row-reverse" : ""}`}>
                          <span
                            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold mt-1 shrink-0"
                            style={{ backgroundColor: sender?.avatarColor || "#999" }}
                          >
                            {initials(sender?.displayName || sender?.username || "?")}
                          </span>
                          <div
                            className={`rounded-2xl px-4 py-2 text-sm break-words ${
                              mine
                                ? "bg-indigo-600 text-white rounded-br-sm"
                                : "bg-white text-gray-900 rounded-bl-sm border border-gray-200"
                            }`}
                          >
                            <p>{m.text}</p>
                            <p
                              className={`text-[10px] mt-1 ${
                                mine ? "text-indigo-200" : "text-gray-400"
                              }`}
                            >
                              {formatTime(m.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={send}
              className="bg-white border-t border-gray-200 px-4 py-3 flex items-center gap-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-full border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="p-2.5 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 text-gray-400">
            <MessageCircle className="w-14 h-14 mb-4" />
            <p className="text-lg font-semibold text-gray-500">Select a conversation</p>
            <p className="text-sm mt-1 max-w-xs">
              Choose a chat from the list, or follow people to start new conversations.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense>
      <MessagesInner />
    </Suspense>
  );
}
