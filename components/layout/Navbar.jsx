"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSignOut() {
    setMenuOpen(false);
    await authClient.signOut();
    router.refresh();
  }

  function linkClass(href) {
    const isActive = pathname === href;
    return isActive
      ? "rounded-lg px-3 py-2 text-sm font-semibold text-primary bg-accent-soft"
      : "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg text-base font-bold tracking-tight text-foreground"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span>KenaKata</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <Link href="/" className={linkClass("/")}>
              Home
            </Link>
            <Link href="/products" className={linkClass("/products")}>
              Products
            </Link>
            <Link href="/dashboard" className={linkClass("/dashboard")}>
              Manage
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          <div className="hidden items-center gap-2 md:flex">
            {!isPending && session?.user ? (
              <>
                <span className="max-w-44 truncate text-sm text-muted-foreground">
                  {session.user.name || session.user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex h-9 items-center rounded-lg border border-input bg-card px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-input bg-card text-foreground transition-colors hover:bg-muted md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <Link href="/" onClick={() => setMenuOpen(false)} className={linkClass("/")}>
              Home
            </Link>
            <Link href="/products" onClick={() => setMenuOpen(false)} className={linkClass("/products")}>
              Products
            </Link>
            <Link href="/dashboard" onClick={() => setMenuOpen(false)} className={linkClass("/dashboard")}>
              Manage
            </Link>
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            {!isPending && session?.user ? (
              <>
                <p className="truncate px-3 text-sm text-muted-foreground">
                  {session.user.name || session.user.email}
                </p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-input bg-background text-sm font-medium text-foreground hover:bg-muted"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-input bg-background text-sm font-medium text-foreground hover:bg-muted"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
