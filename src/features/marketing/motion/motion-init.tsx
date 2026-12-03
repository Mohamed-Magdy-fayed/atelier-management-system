"use client";

import { useLayoutEffect } from "react";

/**
 * Scroll entrances for the marketing pages. Mount once per page.
 *
 * Elements marked `data-reveal` (or the children of `data-reveal-group`) fade
 * and rise a short way when they first scroll into view, then stay put.
 *
 * Nothing is hidden until this runs, so the page is fully readable with no
 * JavaScript and in the server HTML. What is already on screen is marked as
 * shown first, so there is no flash and no animation on first paint.
 * Reduced-motion users never get the hidden state (see motion.css).
 *
 * Idea borrowed from gateling.com: a plain IntersectionObserver with a safety
 * net, because a decorative reveal must never strand real content hidden.
 */
export function MotionInit() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-reveal],[data-reveal-group]",
      ),
    );
    if (targets.length === 0) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      for (const el of targets) el.classList.add("is-seen");
      return;
    }

    // Already on screen: show without animating, before the hidden state turns on.
    for (const el of targets) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        el.classList.add("is-seen");
      }
    }
    root.dataset.motion = "on";

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    for (const el of targets) {
      if (!el.classList.contains("is-seen")) observer.observe(el);
    }

    // Safety net: never leave content invisible if the observer misses one.
    const fallback = window.setTimeout(() => {
      for (const el of targets) el.classList.add("is-seen");
    }, 8000);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
      delete root.dataset.motion;
    };
  }, []);

  return null;
}
