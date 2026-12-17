"use client";

import { useEffect, type ReactNode } from "react";

const ACTION_LABEL = /\b(new chat|ask|chat|send|message|generate|create|start|run|build|write|design|compose|summarize|translate|save|submit|launch|publish|connect|execute|analy[sz]e|continue|upload|apply|export|delete|update|invite|schedule|edit|my learning|try now|use tool)\b/i;
const ACTION_ROUTE = /\/(new|create|edit|run|generate|workspace|my-learning)(\/|$)/i;
const AUTH_ROUTES = ["/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/auth/callback"];

export function AuthGateProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const originalFetch = window.fetch.bind(window);
    let sessionReady = false;
    let authenticated = false;

    const isAuthRoute = () => AUTH_ROUTES.some((path) => window.location.pathname === path || window.location.pathname.startsWith(path + "/"));
    const sendToSignup = (intendedPath?: string) => {
      const next = intendedPath && intendedPath.startsWith("/") && !intendedPath.startsWith("//")
        ? intendedPath
        : window.location.pathname + window.location.search;
      window.location.assign("/sign-up?next=" + encodeURIComponent(next));
    };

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

    const onClick = (event: MouseEvent) => {
      if (!sessionReady || authenticated || isAuthRoute()) return;
      const origin = event.target;
      if (!(origin instanceof Element)) return;
      const control = origin.closest("button, [role='button'], a");
      if (!(control instanceof HTMLElement)) return;

      const label = (control.innerText || control.getAttribute("aria-label") || control.getAttribute("title") || "").trim();
      const href = control instanceof HTMLAnchorElement ? control.getAttribute("href") : null;
      const isActionLink = Boolean(href && (ACTION_LABEL.test(label) || ACTION_ROUTE.test(href)));
      const isActionButton = control.tagName === "BUTTON" || control.getAttribute("role") === "button";
      if (!isActionLink && !(isActionButton && ACTION_LABEL.test(label))) return;

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      const destination = href && href.startsWith("/") && !href.startsWith("//") ? href : undefined;
      sendToSignup(destination);
    };

    void originalFetch("/api/v1/auth/me", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        authenticated = payload?.authenticated === true;
        sessionReady = true;
      })
      .catch(() => { sessionReady = true; });

    const onSubmit = (event: SubmitEvent) => {
      if (!sessionReady || authenticated || isAuthRoute()) return;
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      const submitter = event.submitter;
      const label = submitter instanceof HTMLElement ? (submitter.innerText || submitter.getAttribute("aria-label") || "").trim() : "";
      if (!ACTION_LABEL.test(label)) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      sendToSignup();
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      window.fetch = originalFetch;
    };
  }, []);

  return <>{children}</>;
}
