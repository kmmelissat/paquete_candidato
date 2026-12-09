import { api } from "./api";

export type CategoryNode = { code: string; subCategories: string[] };

/** Categorías (filtradas por la API si hay búsqueda) con sus subcategorías. */
export async function loadCategoryTree(token: string, search = ""): Promise<CategoryNode[]> {
  const categories = await api.listCategories(token, search);
  return Promise.all(
    categories.map(async ({ code }) => ({
      code,
      subCategories: (await api.listSubCategories(token, code)).map((s) => s.code),
    })),
  );
}
