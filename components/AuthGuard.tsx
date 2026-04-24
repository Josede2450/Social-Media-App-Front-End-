"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  const publicPages = ["/signin", "/auth"];

  useEffect(() => {
    const isPublicPage = publicPages.some((page) => pathname.startsWith(page));

    if (isPublicPage) {
      setChecking(false);
      return;
    }

    const checkAuth = async () => {
      try {
        const res = await fetch("http://localhost:8080/api/users/me", {
          credentials: "include",
        });

        if (!res.ok || res.redirected) {
          router.replace("/signin");
          return;
        }

        setChecking(false);
      } catch {
        router.replace("/signin");
      }
    };

    checkAuth();
  }, [pathname, router]);

  if (checking) return null;

  return <>{children}</>;
}
