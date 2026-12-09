"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BrandPanel } from "@/features/auth/brand-panel";
import { LoginForm, type LoginFailure } from "@/features/auth/login-form";
import { mapLoginError } from "@/features/auth/map-login-error";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function LoginPage() {
  const { session, ready, signIn } = useSession();
  const router = useRouter();

  // Si ya hay un token guardado, se va directo al listado.
  useEffect(() => {
    if (ready && session) router.replace("/products");
  }, [ready, session, router]);

  async function handleLogin(username: string, password: string): Promise<LoginFailure | void> {
    try {
      const { accessToken } = await api.login(username, password);
      signIn(accessToken);
      router.replace("/products");
    } catch (e) {
      return mapLoginError(e);
    }
  }

  return (
    <div className="flex min-h-screen bg-page">
      <main className="flex min-h-screen flex-1 flex-col px-6 py-6 lg:px-10 lg:py-8">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <LoginForm onSubmit={handleLogin} />
        </div>
        <p className="text-caption text-fg-muted">© 2026 Catálogo UPC</p>
      </main>
      <BrandPanel />
    </div>
  );
}
