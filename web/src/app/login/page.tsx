"use client";

import { BrandPanel } from "@/features/auth/brand-panel";
import { LoginForm, type LoginFailure } from "@/features/auth/login-form";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

/** Maqueta: el formulario todavía no se conecta a la API (eso llega en el commit funcional). */
async function handleLogin(): Promise<LoginFailure> {
  return { general: "Maqueta: el inicio de sesión se conecta a la API en el siguiente commit." };
}

export default function LoginPage() {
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
