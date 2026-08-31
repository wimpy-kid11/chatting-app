"use client";

import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import Link from "next/link";
import { MessageCircle, UserPlus, Search, ArrowRight } from "lucide-react";

export default function Home() {
  const mounted = useMounted();
  const currentUser = useStore((s) => s.currentUser);

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-20 sm:py-28 text-center">
          <span className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm font-medium backdrop-blur mb-6">
            <MessageCircle className="w-4 h-4" /> Connect with people who matter
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
            Chat with anyone, once you follow them
          </h1>
          <p className="mt-6 text-lg text-indigo-100 max-w-2xl mx-auto">
            Create an account, follow the people you care about, and start real
            conversations in a clean, distraction-free space.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            {mounted && currentUser ? (
              <Link
                href="/messages"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-white text-indigo-700 font-semibold text-lg hover:bg-indigo-50 transition"
              >
                Go to your messages <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth?mode=register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-white text-indigo-700 font-semibold text-lg hover:bg-indigo-50 transition"
                >
                  Create an account <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/auth?mode=login"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl border-2 border-white/40 text-white font-semibold text-lg hover:bg-white/10 transition"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16 sm:py-20">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <span className="inline-flex w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 items-center justify-center mb-4">
              <UserPlus className="w-6 h-6" />
            </span>
            <h3 className="text-xl font-bold text-gray-900">Create your account</h3>
            <p className="mt-2 text-gray-500">
              Sign up with your email and username so people can find and follow you.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <span className="inline-flex w-12 h-12 rounded-xl bg-purple-100 text-purple-600 items-center justify-center mb-4">
              <Search className="w-6 h-6" />
            </span>
            <h3 className="text-xl font-bold text-gray-900">Follow people</h3>
            <p className="mt-2 text-gray-500">
              Search for people on the platform and follow them to enable messaging.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <span className="inline-flex w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6" />
            </span>
            <h3 className="text-xl font-bold text-gray-900">Start chatting</h3>
            <p className="mt-2 text-gray-500">
              Message anyone you follow in real time with a simple, clean interface.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
