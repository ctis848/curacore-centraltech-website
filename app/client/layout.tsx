"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import ClientSidebar from "@/components/client/ClientSidebar";

export default function ClientLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() ?? "/client";
  const supabase = supabaseBrowser();

  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;

      if (!session?.user) {
        setAuthenticated(false);
        setAuthChecking(false);
        router.replace(`/auth/client/login?next=${encodeURIComponent(pathname)}`);
        return;
      }

      setAuthenticated(true);
      setAuthChecking(false);
    }

    verifySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      if (!session?.user) {
        setAuthenticated(false);
        setAuthChecking(false);
        router.replace(`/auth/client/login?next=${encodeURIComponent(pathname)}`);
      } else {
        setAuthenticated(true);
        setAuthChecking(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, router, pathname]);

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-[#0A1628]">
        <div className="px-6 py-4 rounded-2xl bg-white border border-slate-200 shadow-2xs text-sm font-bold">
          Verifying client session...
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-[#0A1628]">
      <ClientSidebar />

      {/* FIXED MAIN WRAPPER */}
      <main className="flex-1 min-w-0 overflow-y-auto pb-20">
        {children}
      </main>
    </div>
  );
}