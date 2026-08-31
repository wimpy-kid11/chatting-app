"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { initials } from "@/lib/utils";
import { LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const { currentUser, logout } = useStore();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const links = [
    { href: "/search", label: "Find People" },
    { href: "/messages", label: "Messages" },
    { href: "/profile", label: "Profile" },
  ];

  const linkClass = (href: string) =>
    pathname === href
      ? "px-3 py-2 rounded-md text-sm font-medium bg-indigo-50 text-indigo-700"
      : "px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-100";

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </span>
              <span className="text-xl font-bold text-gray-900">Chatter</span>
            </Link>
          </div>

          {currentUser ? (
            <>
              <div className="hidden md:flex items-center gap-2">
                {links.map((l) => (
                  <Link key={l.href} href={l.href} className={linkClass(l.href)}>
                    {l.label}
                  </Link>
                ))}
                <div className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200">
                  <Link href="/profile" className="flex items-center gap-2">
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: currentUser.avatarColor }}
                    >
                      {initials(currentUser.displayName || currentUser.username)}
                    </span>
                    <span className="text-sm font-medium text-gray-700 hidden lg:block">
                      {currentUser.displayName || currentUser.username}
                    </span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="md:hidden">
                <MobileMenu key={pathname} onLogout={handleLogout} />
              </div>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>

    </nav>
  );
}

function MobileMenu({ onLogout }: { onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: "/search", label: "Find People" },
    { href: "/messages", label: "Messages" },
    { href: "/profile", label: "Profile" },
  ];

  const linkClass = (href: string) =>
    pathname === href
      ? "px-3 py-2 rounded-md text-sm font-medium bg-indigo-50 text-indigo-700"
      : "px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-100";

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-md text-gray-500 hover:bg-gray-100"
      >
        <Menu className="w-6 h-6" />
      </button>
      {open && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 space-y-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
          <button
            onClick={onLogout}
            className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      )}
    </>
  );
}
