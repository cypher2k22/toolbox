"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { SessionProvider, useSession } from "next-auth/react";

// DEF-03: login/logout run as server actions, so the client session cache
// was never refreshed and the header kept showing "Log In" until a reload.
function SessionSync() {
  const pathname = usePathname();
  const { update } = useSession();
  useEffect(() => {
    update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SessionSync />
      {children}
    </SessionProvider>
  );
}
