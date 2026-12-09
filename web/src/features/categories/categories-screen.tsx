"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";

type CategoryRow = { code: string; subCategories: string[] };

const th = "px-5 py-3 text-left text-[12px] font-semibold text-fg-muted";

/** Consulta de solo lectura de categorías y subcategorías (admin y manager). */
export function CategoriesScreen() {
  const { session, ready, signOut } = useSession();
  const router = useRouter();
  const [rows, setRows] = useState<CategoryRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const token = session?.token;

  const handleSignOut = useCallback(() => {
    signOut();
    router.replace("/login");
  }, [signOut, router]);

  useEffect(() => {
    if (ready && !session) router.replace("/login");
  }, [ready, session, router]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    async function load(currentToken: string) {
      const categories = await api.listCategories(currentToken);
      return Promise.all(
        categories.map(async ({ code }) => ({
          code,
          subCategories: (await api.listSubCategories(currentToken, code)).map((s) => s.code),
        })),
      );
    }
    load(token)
      .then((result) => !cancelled && setRows(result))
      .catch((e) => {
        if (cancelled) return;
        if (e instanceof ApiError && e.status === 401) return handleSignOut();
        setError(e instanceof Error ? e.message : "No se pudieron cargar las categorías.");
      });
    return () => {
      cancelled = true;
    };
  }, [token, handleSignOut]);

  if (!ready || !session) return <p className="p-8 text-sm text-fg-muted">Cargando…</p>;

  const term = search.trim().toLowerCase();
  const filtered = (rows ?? []).filter(
    (row) => !term || [row.code, ...row.subCategories].some((code) => code.toLowerCase().includes(term)),
  );
  const message = error ? null : rows === null ? "Cargando…" : filtered.length === 0 ? "No hay categorías que mostrar." : null;

  return (
    <AppShell
      activeHref="/categories"
      section="Categorías"
      user={{ username: session.username, role: session.role }}
      onSignOut={handleSignOut}
      search={search}
      onSearchChange={setSearch}
      searchLabel="Buscar categorías"
    >
      <main className="mx-auto w-full max-w-[1200px] space-y-6 p-5 lg:p-10">
        <div className="space-y-1">
          <h1 className="text-h1 text-fg">Categorías</h1>
          <p className="text-[14px] text-fg-muted">Categorías del catálogo y sus subcategorías (solo lectura).</p>
        </div>

        {error && (
          <p role="alert" className="rounded-[12px] border border-line bg-surface px-4 py-3 text-[14px] text-danger">
            {error}
          </p>
        )}

        <div className="overflow-x-auto rounded-[16px] border border-line bg-surface">
          <table className="w-full table-fixed">
            <caption className="sr-only">Categorías y sus subcategorías</caption>
            <thead className="bg-page">
              <tr>
                <th scope="col" className={`${th} w-[30%]`}>
                  Categoría
                </th>
                <th scope="col" className={th}>
                  Subcategorías
                </th>
              </tr>
            </thead>
            <tbody>
              {message && (
                <tr className="border-t border-subtle">
                  <td colSpan={2} className="px-5 py-10 text-center text-[14px] text-fg-muted">
                    {message}
                  </td>
                </tr>
              )}
              {filtered.map((row) => (
                <tr key={row.code} className="border-t border-subtle hover:bg-page">
                  <td className="px-5 py-4 text-[14px] font-semibold text-fg">{row.code}</td>
                  <td className="px-5 py-4">
                    <ul className="flex flex-wrap gap-2">
                      {row.subCategories.map((code) => (
                        <li
                          key={code}
                          className="rounded-full bg-brand-subtle px-2.5 py-1 text-[12px] font-semibold text-brand-on-subtle"
                        >
                          {code}
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </AppShell>
  );
}
