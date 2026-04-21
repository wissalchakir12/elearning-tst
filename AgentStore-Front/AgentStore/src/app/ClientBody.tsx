"use client";

import { useEffect } from "react";

export function ClientBody({
  children,
}: {
  children: React.ReactNode;
}) {
  // Add any client-side effects or analytics here
  useEffect(() => {
    // Example: Analytics initialization or other client-side effects
  }, []);

  return <>{children}</>;
}
