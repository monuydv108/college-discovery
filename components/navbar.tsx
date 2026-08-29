"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type User = {
  id: string;
  name: string;
  email: string;
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function checkAuth() {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setUser(result.data);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkAuth();
  }, [pathname]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      setUser(null);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-md">
      <nav className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          href="/"
          className="group flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-black text-xl font-extrabold text-white shadow-lg transition-transform group-hover:scale-105">
            C
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-gray-950 sm:text-2xl">
              College<span className="text-blue-600">Discover</span>
            </h1>

            <p className="hidden text-xs font-medium text-gray-500 sm:block">
              Find • Compare • Decide
            </p>
          </div>
        </Link>

        {/* Navigation */}
        <div className="hidden items-center gap-2 md:flex">

          <Link
            href="/"
            className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              pathname === "/"
                ? "bg-black text-white shadow-sm"
                : "text-gray-700 hover:bg-gray-100 hover:text-black"
            }`}
          >
            🏠 Colleges
          </Link>

          <Link
            href="/saved-colleges"
            className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              pathname === "/saved-colleges"
                ? "bg-black text-white shadow-sm"
                : "text-gray-700 hover:bg-gray-100 hover:text-black"
            }`}
          >
            ❤️ Saved Colleges
          </Link>

          <Link
            href="/compare"
            className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              pathname === "/compare"
                ? "bg-black text-white shadow-sm"
                : "text-gray-700 hover:bg-gray-100 hover:text-black"
            }`}
          >
            ⚖️ Compare
          </Link>

        </div>

        {/* User Section */}
        <div className="flex items-center gap-3">

          {loading ? (
            <div className="h-10 w-24 animate-pulse rounded-lg bg-gray-200" />
          ) : user ? (
            <>
              {/* User */}
              <div className="hidden items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>

                <div className="max-w-[130px]">
                  <p className="truncate text-sm font-bold text-gray-900">
                    {user.name}
                  </p>

                  <p className="truncate text-xs text-gray-500">
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-bold text-gray-800 transition hover:bg-gray-100"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}

        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="border-t border-gray-100 bg-gray-50 md:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2">

          <Link
            href="/"
            className="rounded-lg px-3 py-2 text-sm font-bold text-gray-700 hover:bg-white"
          >
            🏠 Colleges
          </Link>

          <Link
            href="/saved-colleges"
            className="rounded-lg px-3 py-2 text-sm font-bold text-gray-700 hover:bg-white"
          >
            ❤️ Saved
          </Link>

          <Link
            href="/compare"
            className="rounded-lg px-3 py-2 text-sm font-bold text-gray-700 hover:bg-white"
          >
            ⚖️ Compare
          </Link>

        </div>
      </div>
    </header>
  );
}