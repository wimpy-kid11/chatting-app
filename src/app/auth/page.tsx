"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import Link from "next/link";
import { Mail, Lock, User as UserIcon, AtSign } from "lucide-react";

function AuthForm() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") === "login" ? "login" : "register";
  const router = useRouter();
  const { register, login } = useStore();

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    displayName: "",
    username: "",
    email: "",
    password: "",
    confirm: "",
  });

  const isLogin = mode === "login";

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isLogin) {
      if (!form.displayName || !form.username || !form.email || !form.password) {
        setError("Please fill in all fields.");
        return;
      }
      if (form.password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (form.password !== form.confirm) {
        setError("Passwords do not match.");
        return;
      }
      setSubmitting(true);
      const err = register(form.username.trim(), form.email.trim(), form.password, form.displayName.trim());
      setSubmitting(false);
      if (err) {
        setError(err);
        return;
      }
    } else {
      if (!form.email || !form.password) {
        setError("Please fill in all fields.");
        return;
      }
      setSubmitting(true);
      const err = login(form.email.trim(), form.password);
      setSubmitting(false);
      if (err) {
        setError(err);
        return;
      }
    }

    router.push("/messages");
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white pl-11 pr-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="inline-flex w-14 h-14 rounded-2xl bg-indigo-600 items-center justify-center mb-4">
            <span className="text-white font-bold text-2xl">C</span>
          </span>
          <h1 className="text-3xl font-bold text-gray-900">Chatter</h1>
          <p className="text-gray-500 mt-1">
            {isLogin ? "Welcome back! Log in to your account." : "Create an account to start chatting."}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            <Link
              href="/auth?mode=register"
              className={`flex-1 py-2 text-center text-sm font-medium rounded-md transition ${
                !isLogin ? "bg-white shadow text-gray-900" : "text-gray-500"
              }`}
            >
              Sign up
            </Link>
            <Link
              href="/auth?mode=login"
              className={`flex-1 py-2 text-center text-sm font-medium rounded-md transition ${
                isLogin ? "bg-white shadow text-gray-900" : "text-gray-500"
              }`}
            >
              Log in
            </Link>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Display name"
                  value={form.displayName}
                  onChange={set("displayName")}
                  className={inputClass}
                />
              </div>
            )}

            {!isLogin && (
              <div className="relative">
                <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Username"
                  value={form.username}
                  onChange={set("username")}
                  className={inputClass}
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={set("email")}
                className={inputClass}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={set("password")}
                className={inputClass}
              />
            </div>

            {!isLogin && (
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={form.confirm}
                  onChange={set("confirm")}
                  className={inputClass}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {isLogin ? "Log in" : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthForm />
    </Suspense>
  );
}
