"use client";

import { useEffect, type ReactNode } from "react";

export function AuthGateProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (...args: Parameters<typeof fetch>) => {
      const response = await originalFetch(...args);
      if (response.status === 401) {
        const payload = await response.clone().json().catch(() => null);
        if (payload?.code === "AUTH_REQUIRED" && typeof payload.loginUrl === "string" && payload.loginUrl.startsWith("/sign-in")) {
          window.location.assign(payload.loginUrl);
        }
      }
      return response;
    };
    return () => { window.fetch = originalFetch; };
  }, []);

  return <>{children}</>;
}
