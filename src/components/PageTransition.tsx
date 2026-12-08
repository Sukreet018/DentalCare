import { gsap } from "gsap";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Observer } from "tailwindcss-intersect/observer";
import { PageTransitionContext } from "../lib/pageTransition";

const BLOCK_COUNT = 20;
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function PageTransition({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const blocksRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const covered = useRef(true);
  const busy = useRef(false);
  const current = useRef(pathname);

  // Runs on mount and after every route change: lift the columns off the page.
  useLayoutEffect(() => {
    const blocks = blocksRef.current?.children;
    const logo = logoRef.current;

    if (!blocks || !logo) return;

    const wasCovered = covered.current;
    current.current = pathname;
    window.scrollTo(0, 0);

    if (!wasCovered) {
      Observer.restart();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          covered.current = false;
          busy.current = false;
          gsap.set(blocksRef.current, { pointerEvents: "none" });
        },
      });

      tl.set(blocks, { scaleX: 1, transformOrigin: "right" })
        .to(logo, { opacity: 0, duration: 0.25, ease: "power2.out" }, 0.1)
        .to(
          blocks,
          {
            scaleX: 0,
            duration: 0.5,
            ease: "power3.inOut",
            stagger: 0.02,
          },
          0.15,
        )
        .call(() => Observer.restart(), [], 0.3);

      timeline.current = tl;
    });

    return () => ctx.revert();
  }, [pathname]);

  const go = (to: string, state?: unknown) => {
    if (busy.current) return;

    const blocks = blocksRef.current?.children;
    const logo = logoRef.current;
    const path = pathRef.current;

    if (!blocks || !logo || !path || reducedMotion()) {
      navigate(to, { state });
      return;
    }

    busy.current = true;
    timeline.current?.kill();

    const length = path.getTotalLength();

    gsap
      .timeline({
        onComplete: () => {
          covered.current = true;
          navigate(to, { state });
        },
      })
      .set(blocks, { transformOrigin: "left" })
      .set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
        fillOpacity: 0,
      })
      .set(blocksRef.current, { pointerEvents: "auto" })
      .to(blocks, {
        scaleX: 1,
        duration: 0.4,
        ease: "power3.inOut",
        stagger: 0.02,
      })
      .to(logo, { opacity: 1, duration: 0.2, ease: "power2.out" }, "-=0.25")
      .to(
        path,
        { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" },
        "<",
      )
      .to(
        path,
        { fillOpacity: 1, duration: 0.25, ease: "power1.out" },
        "-=0.2",
      );
  };

  // Always call the latest `go` from the one document-level listener.
  const goRef = useRef(go);
  goRef.current = go;

  // Catch every internal link click once, in the capture phase, so plain
  // <Link>s get the transition without being wrapped individually.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element).closest("a");

      if (
        !anchor ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      const url = new URL(anchor.href, window.location.href);

      if (url.origin !== window.location.origin) return;
      if (url.pathname !== BASE && !url.pathname.startsWith(`${BASE}/`)) return;

      const to = url.pathname.slice(BASE.length) || "/";

      if (to === current.current) return;

      event.preventDefault();
      event.stopPropagation();
      goRef.current(to + url.search + url.hash);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <PageTransitionContext.Provider value={go}>
      {children}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-100 overflow-hidden"
      >
        <div
          ref={blocksRef}
          className="pointer-events-none flex h-full w-[calc(100%+1px)]"
        >
          {Array.from({ length: BLOCK_COUNT }, (_, index) => (
            <div
              key={index}
              className="-mr-px h-full flex-1 bg-clinic-navy will-change-transform"
            />
          ))}
        </div>

        <div
          ref={logoRef}
          className="absolute inset-0 grid place-items-center opacity-0"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-28 fill-amber-400 stroke-clinic-cream"
            fill="none"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              ref={pathRef}
              d="M7.5 3C4.9 3 3.2 5 3.2 7.6c0 2 .8 3.4 1.4 5.2.6 1.9.6 4.3 1.2 6.3.3 1 .9 1.6 1.7 1.6 1 0 1.3-1.1 1.7-2.4.4-1.5.8-3.1 2.8-3.1s2.4 1.6 2.8 3.1c.4 1.3.7 2.4 1.7 2.4.8 0 1.4-.6 1.7-1.6.6-2 .6-4.4 1.2-6.3.6-1.8 1.4-3.2 1.4-5.2C20.8 5 19.1 3 16.5 3c-1.6 0-2.7.9-4.5.9S9.1 3 7.5 3Z"
            />
          </svg>
        </div>
      </div>
    </PageTransitionContext.Provider>
  );
}

export default PageTransition;
