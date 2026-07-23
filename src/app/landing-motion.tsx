"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

export function LandingMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    async function enhance() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || !scope.current) return;

      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        gsap.fromTo(
          "[data-landing-reveal]",
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.09,
            ease: "power3.out",
          },
        );
        gsap.fromTo(
          "[data-hero-visual]",
          { autoAlpha: 0, scale: 0.96 },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.95,
            ease: "power3.out",
            delay: 0.12,
          },
        );

        gsap.utils
          .toArray<HTMLElement>("[data-landing-section]")
          .forEach((element) => {
            gsap.fromTo(
              element,
              { autoAlpha: 0, y: 30 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.62,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: element,
                  start: "top 84%",
                  once: true,
                },
              },
            );
          });

        const steps = gsap.utils.toArray<HTMLElement>("[data-lifecycle-step]");
        steps.forEach((step) => {
          gsap.fromTo(
            step,
            { autoAlpha: 0.45 },
            {
              autoAlpha: 1,
              duration: 0.35,
              scrollTrigger: {
                trigger: step,
                start: "top 68%",
                end: "bottom 48%",
                toggleActions: "play none none reverse",
              },
            },
          );
        });
        gsap.fromTo(
          "[data-lifecycle-line]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-lifecycle-line]",
              start: "top 70%",
              end: "bottom 58%",
              scrub: 0.35,
            },
          },
        );
      }, scope);

      cleanup = () => context.revert();
    }

    void enhance();
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return <div ref={scope}>{children}</div>;
}
