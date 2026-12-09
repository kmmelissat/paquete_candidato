"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/lib/session";

/** La sesión vive en localStorage: se redirige desde el cliente según haya token o no. */
export default function Home() {
  const { session, ready } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (ready) router.replace(session ? "/products" : "/login");
  }, [ready, session, router]);

  return <p className="p-8 text-sm text-zinc-500">Cargando…</p>;
}
