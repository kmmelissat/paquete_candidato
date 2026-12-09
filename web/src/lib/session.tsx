'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { TOKEN_STORAGE_KEY } from './config';
import type { Role } from './types';

interface Session {
  token: string;
  username: string;
  role: Role;
}

interface SessionContextValue {
  session: Session | null;
  /** false hasta leer localStorage, para no mostrar el login un instante a quien ya inició sesión. */
  ready: boolean;
  signIn: (token: string) => void;
  signOut: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

/** Solo para mostrar usuario y rol en la interfaz; la autorización real la hace la API. */
function readSession(token: string | null): Session | null {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/'))) as {
      username?: string;
      role?: Role;
    };
    if (!payload.username || !payload.role) return null;
    return { token, username: payload.username, role: payload.role };
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // localStorage solo existe en el navegador: se lee después de montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSession(readSession(localStorage.getItem(TOKEN_STORAGE_KEY)));
    setReady(true);
  }, []);

  const signIn = useCallback((token: string) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setSession(readSession(token));
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setSession(null);
  }, []);

  const value = useMemo(() => ({ session, ready, signIn, signOut }), [session, ready, signIn, signOut]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession debe usarse dentro de <SessionProvider>');
  return context;
}
