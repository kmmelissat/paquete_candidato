import { ApiError } from "@/lib/api";
import type { LoginFailure } from "./login-form";

/** Traduce el 401 de la API al campo que hay que corregir. Lo demás va en un aviso general. */
export function mapLoginError(e: unknown): LoginFailure {
  if (!(e instanceof ApiError)) return { general: "No se pudo iniciar sesión. Inténtalo de nuevo." };
  if (e.status === 401 && /no existe/i.test(e.message)) return { field: { username: "El usuario no existe" } };
  if (e.status === 401 && /contraseña/i.test(e.message)) return { field: { password: "La contraseña es incorrecta" } };
  return { general: e.message };
}
