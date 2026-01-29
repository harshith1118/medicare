"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

const publicPaths = ['/login', '/signup', '/forgot-password'];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      const pathIsPublic = publicPaths.some(p => pathname.startsWith(p));
      
      if (!user && !pathIsPublic) {
        router.push("/login");
      } else if (user && pathIsPublic) {
        router.push("/dashboard");
      }
    }
  }, [user, loading, router, pathname]);

  const pathIsPublic = publicPaths.some(p => pathname.startsWith(p));
  
  if (loading || (!user && !pathIsPublic) || (user && pathIsPublic)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
