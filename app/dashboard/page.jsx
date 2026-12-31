"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardHome } from "@/lib/api";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(getDashboardHome(session.user.role));
    }
  }, [isPending, session, router]);

  return <p className="text-sm text-muted-foreground">Redirecting to your dashboard...</p>;
}
