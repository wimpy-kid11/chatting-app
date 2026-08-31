"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { initials } from "@/lib/utils";
import Link from "next/link";
import { UserPlus, UserCheck, MessageCircle, Users, Pencil } from "lucide-react";

export default function ProfilePage() {
  const { currentUser, users, toggleFollow, updateProfile, getOrCreateChat } = useStore();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(currentUser?.displayName || "");
  const [bio, setBio] = useState(currentUser?.bio || "");

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold text-gray-900">Not logged in</h2>
        <p className="text-gray-500 mt-2">Log in or create an account to view your profile.</p>
        <div className="flex gap-3 mt-6">
          <Link href="/auth?mode=login" className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
            Log in
          </Link>
          <Link href="/auth?mode=register" className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">
            Sign up
          </Link>
        </div>
      </div>
    );
  }

  const following = currentUser?.following ?? [];
  const followingUsers = following
    .map((id) => users.find((u) => u.id === id))
    .filter(Boolean);

  const followedBy = users.filter((u) => u.following?.includes(currentUser.id) || false);

  const startChat = (userId: string) => {
    getOrCreateChat(userId);
  };

  const saveProfile = () => {
    updateProfile({ displayName, bio });
    setEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-500" />

        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10">
            <span
              className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold border-4 border-white"
              style={{ backgroundColor: currentUser.avatarColor }}
            >
              {initials(currentUser.displayName || currentUser.username)}
            </span>
            <div className="flex-1 sm:pb-1">
              <h1 className="text-2xl font-bold text-gray-900">
                {currentUser.displayName || currentUser.username}
              </h1>
              <p className="text-gray-500 text-sm">@{currentUser.username}</p>
            </div>
            <button
              onClick={() => setEditing(!editing)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50 sm:mb-1"
            >
              <Pencil className="w-4 h-4" /> Edit
            </button>
          </div>

          {editing ? (
            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Display name</label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full sm:w-96 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={saveProfile}
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setDisplayName(currentUser.displayName);
                    setBio(currentUser.bio);
                    setEditing(false);
                  }}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-gray-600">{currentUser.bio || "No bio yet."}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-gray-900">Following ({followingUsers.length})</h2>
          </div>
          {followingUsers.length === 0 ? (
            <p className="text-gray-500 text-sm">
              You are not following anyone yet.{" "}
              <Link href="/search" className="text-indigo-600 hover:underline">
                Find people
              </Link>{" "}
              to follow and chat with.
            </p>
          ) : (
            <ul className="space-y-3">
              {followingUsers.map((u) => (
                <li key={u!.id} className="flex items-center gap-3">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: u!.avatarColor }}
                  >
                    {initials(u!.displayName || u!.username)}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{u!.displayName || u!.username}</p>
                    <p className="text-xs text-gray-500">@{u!.username}</p>
                  </div>
                  <button
                    onClick={() => startChat(u!.id)}
                    className="p-2 rounded-full text-indigo-600 hover:bg-indigo-50"
                    title="Message"
                  >
                    <MessageCircle className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => toggleFollow(u!.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-medium hover:bg-gray-50"
                  >
                    <UserCheck className="w-3.5 h-3.5" /> Unfollow
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-900">People who started following you</h2>
          </div>
          {followedBy.length === 0 ? (
            <p className="text-gray-500 text-sm">No one is following you yet.</p>
          ) : (
            <ul className="space-y-3">
              {followedBy.map((u) => (
                <li key={u.id} className="flex items-center gap-3">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: u.avatarColor }}
                  >
                    {initials(u.displayName || u.username)}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{u.displayName || u.username}</p>
                    <p className="text-xs text-gray-500">@{u.username}</p>
                  </div>
                  <span className="text-xs text-gray-400">Follows you</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
