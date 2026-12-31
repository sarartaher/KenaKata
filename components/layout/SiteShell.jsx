"use client";

import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Chatbot from "@/components/chatbot/chatbot";

export default function SiteShell({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  return (
    <>
      <Toaster richColors position="top-right" />
      {!isDashboard && <Navbar />}
      <div className="flex-1">{children}</div>
      {!isDashboard && <Footer />}
      <Chatbot />
    </>
  );
}
