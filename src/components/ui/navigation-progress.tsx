"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState, useTransition, type ComponentProps, type ReactNode } from "react";

const NavigationContext = createContext<{
  startNavigation: (navigate: () => void) => void;
  startDocumentNavigation: () => void;
} | null>(null);

export function NavigationProgress({ children, label }: { children: ReactNode; label: string }) {
  const [pending, startNavigation] = useTransition();
  const [leaving, setLeaving] = useState(false);
  const busy = pending || leaving;
  const navigation = useMemo(() => ({
    startNavigation,
    startDocumentNavigation: () => setLeaving(true),
  }), [startNavigation]);

  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setLeaving(false);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  return <NavigationContext.Provider value={navigation}>
    <div role="status" className="visually-hidden">{busy ? label : ""}</div>
    {busy && <div className="navigation-progress" aria-hidden="true" />}
    {children}
  </NavigationContext.Provider>;
}

export function useNavigationProgress() {
  const navigation = useContext(NavigationContext);
  if (!navigation) throw new Error("NavigationProgress must wrap navigation controls.");
  return navigation;
}

type NavigationLinkProps = Omit<ComponentProps<typeof NextLink>, "href" | "onNavigate" | "transitionTypes"> & { href: string };

export function NavigationLink({ href, replace, scroll, ...props }: NavigationLinkProps) {
  const router = useRouter();
  const { startNavigation } = useNavigationProgress();

  return <NextLink {...props} href={href} replace={replace} scroll={scroll} onNavigate={(event) => {
    event.preventDefault();
    // Track navigation above the layouts that can unmount the clicked link.
    startNavigation(() => {
      if (replace) router.replace(href, { scroll });
      else router.push(href, { scroll });
    });
  }} />;
}
