import "./globals.css";
import SiteShell from "@/components/layout/SiteShell";

export const metadata = {
  title: "KrishiHaat — Farm-to-Home Harvest Pre-Order",
  description:
    "Pre-order seasonal harvests directly from verified Bangladeshi farmer cooperatives.",
};

const themeScript = `try {
  var theme = localStorage.getItem("theme");
  if (theme === "dark" || (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }
} catch (e) {}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/fonts/font.css" />
      </head>
      <body
        className="flex min-h-screen flex-col bg-background text-foreground"
        suppressHydrationWarning
      >
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
