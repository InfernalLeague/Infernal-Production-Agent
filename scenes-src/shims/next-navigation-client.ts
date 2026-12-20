/**
 * Shim `next/navigation` pro komponenty studia v Agentovi.
 *
 * Komponenty po akci volají `router.refresh()`, aby server znovu načetl data
 * stránky. Tady to studio udělá samo: událost `studio:refresh` mu řekne, ať
 * si znovu stáhne `/api/studio/…`.
 */
export function useRouter() {
  return {
    refresh: () => window.dispatchEvent(new Event("studio:refresh")),
    push: (href: string) => window.location.assign(href),
    replace: (href: string) => window.location.replace(href),
    back: () => window.history.back(),
    forward: () => window.history.forward(),
    prefetch: () => undefined,
  };
}

export function usePathname(): string {
  return window.location.pathname;
}

export function useSearchParams(): URLSearchParams {
  return new URLSearchParams(window.location.search);
}

export function redirect(href: string): never {
  window.location.assign(href);
  throw new Error("redirect");
}

export function notFound(): never {
  throw new Error("Nenalezeno.");
}
