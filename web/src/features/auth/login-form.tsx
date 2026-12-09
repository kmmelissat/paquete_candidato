"use client";

import { useId, useState, type FormEvent } from "react";
import { Reveal } from "@/components/reveal";

type FieldErrors = { username?: string; password?: string };

/** Lo que devuelve quien procesa el login cuando falla: un error por campo o un aviso general. */
export type LoginFailure = { field?: FieldErrors; general?: string };

type LoginFormProps = {
  /** Procesa las credenciales. Devuelve el fallo a mostrar, o nada si el login fue exitoso. */
  onSubmit: (username: string, password: string) => Promise<LoginFailure | void>;
};

const inputBase =
  "h-11 w-full rounded-md border bg-surface px-3 text-body text-fg transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-fg-muted focus:outline-none focus:ring-1";

function inputClass(hasError: boolean) {
  return `${inputBase} ${hasError ? "border-danger focus:border-danger focus:ring-danger" : "border-line focus:border-brand focus:ring-brand"}`;
}

/** Formulario de login: solo presentación, validación de campos vacíos y estados de carga y error. */
export function LoginForm({ onSubmit }: LoginFormProps) {
  const id = useId();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setGeneral(null);

    const next: FieldErrors = {};
    if (!username.trim()) next.username = "Ingresa tu usuario";
    if (!password) next.password = "Ingresa tu contraseña";
    setErrors(next);
    if (next.username || next.password) return;

    setLoading(true);
    const failure = await onSubmit(username.trim(), password);
    // Si hubo éxito, quien llama navega y el formulario se desmonta, así que el botón sigue en "Entrando...".
    if (failure) {
      setErrors(failure.field ?? {});
      setGeneral(failure.general ?? null);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-[380px] space-y-6">
      <header className="space-y-2">
        <h1 className="text-h1 text-fg">Bienvenida de vuelta</h1>
        <p className="text-body text-fg-muted">Inicia sesión para ver y administrar el catálogo</p>
      </header>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor={`${id}-username`} className="text-label text-fg">
            Usuario
          </label>
          <input
            id={`${id}-username`}
            type="email"
            autoComplete="username"
            placeholder="correo@empresa.com"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            aria-invalid={!!errors.username}
            aria-describedby={errors.username ? `${id}-username-error` : undefined}
            className={inputClass(!!errors.username)}
          />
          {errors.username && (
            <Reveal>
              <p id={`${id}-username-error`} role="alert" className="text-caption text-danger">
                {errors.username}
              </p>
            </Reveal>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${id}-password`} className="text-label text-fg">
            Contraseña
          </label>
          <div className="relative">
            <input
              id={`${id}-password`}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? `${id}-password-error` : undefined}
              className={`${inputClass(!!errors.password)} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-brand"
            >
              <EyeIcon off={showPassword} />
            </button>
          </div>
          {errors.password && (
            <Reveal>
              <p id={`${id}-password-error`} role="alert" className="text-caption text-danger">
                {errors.password}
              </p>
            </Reveal>
          )}
        </div>
      </div>

      {general && (
        <Reveal>
          <p role="alert" className="rounded-md bg-subtle px-3 py-2.5 text-body text-danger">
            {general}
          </p>
        </Reveal>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-brand text-body font-semibold text-on-brand hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading && <Spinner />}
        {loading ? "Entrando..." : "Iniciar sesión"}
      </button>
    </form>
  );
}

function Spinner() {
  return (
    <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="m3 3 18 18" />}
    </svg>
  );
}
