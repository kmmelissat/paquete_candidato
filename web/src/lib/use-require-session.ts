"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import { useSession } from "./session";

/** Pantallas protegidas: sin sesión se va al login. `endSession` sirve para cerrar sesión y ante un 401. */
export function useRequireSession() {
  const { session, ready, signOut } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (ready && !session) router.replace("/login");
  }, [ready, session, router]);

  const endSession = useCallback(() => {
    signOut();
    router.replace("/login");
  }, [signOut, router]);

  return { session, ready, endSession };
}
