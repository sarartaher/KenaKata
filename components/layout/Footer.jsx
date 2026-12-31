import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <p className="font-medium text-foreground">
          KenaKata <span className="font-normal text-muted-foreground">&copy; {new Date().getFullYear()}</span>
        </p>
        <nav className="flex items-center gap-6" aria-label="Footer navigation">
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <Link href="/products" className="transition-colors hover:text-primary">
            Products
          </Link>
          <Link href="/dashboard" className="transition-colors hover:text-primary">
            Manage
          </Link>
        </nav>
      </div>
    </footer>
  );
}
