import { useEffect, useRef } from "react";

/* Tiny cross-page signal, so the command palette can say "open the New goal dialog" on any page. */
const listeners = new Set<(name: string) => void>();
let pending: string | null = null;

export function fireIntent(name: string) {
  pending = name;
  listeners.forEach((l) => l(name));
}

export function useIntent(name: string, run: () => void) {
  const ref = useRef(run);
  ref.current = run;
  useEffect(() => {
    const listener = (n: string) => {
      if (n === name) {
        pending = null;
        ref.current();
      }
    };
    listeners.add(listener);
    if (pending === name) {
      pending = null;
      ref.current();
    }
    return () => {
      listeners.delete(listener);
    };
  }, [name]);
}
