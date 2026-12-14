import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Reusable GSAP ScrollTrigger reveal hook.
 * Animates `.gsap-hero-item` / `.gsap-hero` on mount and `.gsap-reveal` / `.gsap-stagger-grid`
 * elements smoothly as they scroll into view.
 */
export function usePageScrollAnimations(scopeRef: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      if (!scopeRef.current) return;

      const heroItems = scopeRef.current.querySelectorAll('.gsap-hero-item, .gsap-hero');
      if (heroItems.length > 0) {
        gsap.fromTo(
          heroItems,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }

      const revealEls = scopeRef.current.querySelectorAll('.gsap-reveal');
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      const grids = scopeRef.current.querySelectorAll('.gsap-stagger-grid');
      grids.forEach((grid) => {
        const cards = grid.children;
        if (!cards.length) return;
        gsap.fromTo(
          cards,
          { y: 24, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: grid,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    },
    { scope: scopeRef }
  );
}

export const useGsapScrollPage = usePageScrollAnimations;
export { gsap, ScrollTrigger, useGSAP };
