import { useEffect } from "react";

/** Adds `.is-playing` to the element while it is on screen, so CSS loops
 *  (elements with `.loop`) inside it only animate when someone can see them. */
export function usePlayWhenVisible(ref, rootMargin = "120px") {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => el.classList.toggle("is-playing", entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
}
