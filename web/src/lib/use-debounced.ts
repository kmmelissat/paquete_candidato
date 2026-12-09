"use client";

import { useEffect, useState } from "react";

/** Devuelve el valor cuando deja de cambiar, para no consultar la API en cada tecla. */
export function useDebounced<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
