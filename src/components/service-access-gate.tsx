"use client";

/**
 * Public preview policy:
 * Browsing service pages and viewing product information must not require
 * registration. Authentication belongs at the point a user starts a protected
 * action (for example saving settings, connecting an ad account or launching
 * a campaign), not as a full-screen overlay on page navigation.
 *
 * Keep this component mounted from the root layout so a future action-level
 * gate can be introduced without changing the application shell.
 */
export function ServiceAccessGate() {
  return null;
}
