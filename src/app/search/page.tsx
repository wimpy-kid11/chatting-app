"use client";

import { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import { initials } from "@/lib/utils";
import Link from "next/link";
import { Search, UserPlus, UserCheck, MessageCircle, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SearchPage() {
  const { currentUser, users, toggleFollow, getOrCreateChat } = useStore();
  const [query, setQuery] = useState("");
  const router = useRouter();

  const following = currentUser?.following ?? [];

  const others = useMemo(
    () => users.filter((u) => u.id !== currentUser?.id),
    [users, currentUser]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return others;
    return others.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        (u.displayName || "").toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [others, query]);

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold text-gray-900">Not logged in</h2>
        <p className="text-gray-500 mt-2">Log in or create an account to find people to chat with.</p>
        <Link
          href="/auth?mode=register"
          className="mt-6 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          Get started
        </Link>
      </div>
    );
  }

  const startChat = (userId: string) => {
    const chatId = getOrCreateChat(userId);
    router.push(`/messages?chat=${chatId}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Find people</h1>
      <p className="text-gray-500 mt-1">
        Follow someone to start a conversation. You can only message people you follow.
      </p>

      <div className="relative mt-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, username, or email..."
          className="w-full rounded-xl border border-gray-300 pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="mt-6 space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <ShieldCheck className="w-12 h-12 mx-auto mb-3" />
            <p className="font-medium text-gray-500">No users found</p>
            <p className="text-sm">Try a different search, or invite someone to join.</p>
          </div>
        ) : (
          filtered.map((u) => {
            const isFollowing = following.includes(u.id);
            return (
              <div
                key={u.id}
                className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4"
              >
                <span
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                  style={{ backgroundColor: u.avatarColor }}
                >
                  {initials(u.displayName || u.username)}
                </span>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">
                    {u.displayName || u.username}
                  </p>
                  <p className="text-sm text-gray-500 truncate">@{u.username}</p>
                  {u.bio && <p className="text-sm text-gray-400 truncate">{u.bio}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isFollowing ? (
                    <>
                      <button
                        onClick={() => startChat(u.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
                      >
                        <MessageCircle className="w-4 h-4" /> Message
                      </button>
                      <button
                        onClick={() => toggleFollow(u.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50"
                      >
                        <UserCheck className="w-4 h-4" /> Following
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => toggleFollow(u.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-indigo-200 text-indigo-600 text-sm font-medium bg-indigo-50 hover:bg-indigo-100"
                    >
                      <UserPlus className="w-4 h-4" /> Follow
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
