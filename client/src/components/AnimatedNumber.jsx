import { useEffect, useState } from "react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lightweight count-up display for finite numeric KPIs.
 * Preserves exact formatting and immediately renders final values
 * when prefers-reduced-motion is active or when value is non-numeric.
 */
function AnimatedNumber({
  value,
  formatter = (num) => num.toLocaleString(),
  durationMs = 420,
}) {
  const isFiniteNum = typeof value === "number" && Number.isFinite(value);
  const shouldAnimate = isFiniteNum && value !== 0 && !prefersReducedMotion();

  const [animatedState, setAnimatedState] = useState(() => ({
    target: value,
    current: shouldAnimate ? 0 : value,
  }));

  useEffect(() => {
    if (!shouldAnimate) {
      return undefined;
    }

    let rafId = null;
    const startTime = performance.now();
    const isInteger = Number.isInteger(value);

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = value * eased;
      const rounded = isInteger ? Math.round(next) : Number(next.toFixed(1));

      setAnimatedState({ target: value, current: rounded });

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setAnimatedState({ target: value, current: value });
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [value, shouldAnimate, durationMs]);

  if (!isFiniteNum) {
    return <>{value}</>;
  }

  if (!shouldAnimate) {
    return <>{formatter(value)}</>;
  }

  const displayed =
    animatedState.target === value ? animatedState.current : 0;

  return <>{formatter(displayed)}</>;
}

export default AnimatedNumber;
