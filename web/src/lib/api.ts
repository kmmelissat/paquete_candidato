import { API_URL, JWT_SECRET } from './config';
import type { Category, LoadSummary, Product, ProductPage, ProductPayload, ProductQuery, RejectedRow, SubCategory } from './types';

/** Error de la API con su código HTTP y los mensajes que devolvió (uno por campo en validaciones 400). */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly messages: string[],
  ) {
    super(messages.join(' · '));
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  token?: string | null;
  /** En crear/editar/eliminar el token va en el body (campo `token`), como pide el enunciado. */
  body?: Record<string, unknown>;
}

/** Todas las peticiones llevan X-Jwt-Secret. En GET el token va en Authorization: Bearer. */
async function request<T>(path: string, { method = 'GET', token, body }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { 'X-Jwt-Secret': JWT_SECRET };
  if (method === 'GET' && token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(token ? { ...body, token } : body) : undefined,
    });
  } catch {
    throw new ApiError(0, ['No se pudo conectar con la API. Verifica que esté en ejecución.']);
  }

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (data as { message?: string | string[] } | null)?.message;
    const messages = Array.isArray(message) ? message : [message ?? `Error ${response.status}`];
    throw new ApiError(response.status, messages);
  }
  return data as T;
}

/** Query string sin los parámetros vacíos. */
const toQuery = (params: object) => {
  const entries = Object.entries(params).filter(([, value]) => value !== '' && value !== undefined);
  return entries.length ? `?${new URLSearchParams(entries.map(([key, value]) => [key, String(value)]))}` : '';
};

export const api = {
  login: (username: string, password: string) =>
    request<{ accessToken: string }>(
      `/auth/login?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
    ),
  listProducts: (token: string) => request<Product[]>('/products', { token }),
  searchProducts: (token: string, query: ProductQuery) => request<ProductPage>(`/products${toQuery(query)}`, { token }),
  createProduct: (token: string, payload: ProductPayload) =>
    request<Product>('/products', { method: 'POST', token, body: { ...payload } }),
  updateProduct: (token: string, id: number, payload: ProductPayload) =>
    request<Product>(`/products/${id}`, { method: 'PUT', token, body: { ...payload } }),
  /** DELETE para que el token viaje en el body; un GET (/products/:id/delete, que la API también expone) no puede. */
  deleteProduct: (token: string, id: number) =>
    request<{ id: number; deleted: true }>(`/products/${id}`, { method: 'DELETE', token, body: {} }),
  /** Carga inicial desde el CSV del servidor. El enunciado la deja sin token; es idempotente. */
  loadCsv: () => request<LoadSummary>('/load', { method: 'POST' }),
  listRejectedRows: (token: string) => request<RejectedRow[]>('/load/rejected', { token }),
  resolveRejectedRow: (token: string, line: number, resolution: 'fixed' | 'discarded') =>
    request<{ line: number }>(`/load/rejected/${line}`, { method: 'PATCH', token, body: { resolution } }),
  listCategories: (token: string, search = '') => request<Category[]>(`/categories${toQuery({ search })}`, { token }),
  listSubCategories: (token: string, categoryCode: string) =>
    request<SubCategory[]>(`/categories/${encodeURIComponent(categoryCode)}/subcategories`, { token }),
};
