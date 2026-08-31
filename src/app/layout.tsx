"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import "@/app/globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/auth";

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-gray-50">
        {!isAuthPage && <Navbar />}
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
