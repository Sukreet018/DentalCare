import { createContext, useContext } from "react";

type Go = (to: string, state?: unknown) => void;

export const PageTransitionContext = createContext<Go | null>(null);

export function usePageTransition(): Go {
  const go = useContext(PageTransitionContext);

  if (!go) {
    throw new Error("usePageTransition must be used inside <PageTransition>.");
  }

  return go;
}
