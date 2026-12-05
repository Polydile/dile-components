/**
 * Scroll behavior to use for "smooth" scrolls: `"smooth"`, or `"auto"` (instant)
 * when the user has asked the system to reduce motion.
 * @returns {"smooth" | "auto"}
 */
export function smoothScrollBehavior() {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return prefersReducedMotion ? "auto" : "smooth";
}
