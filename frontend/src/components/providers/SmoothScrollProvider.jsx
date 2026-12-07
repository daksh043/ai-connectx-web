import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SmoothScrollContext } from "./lenis-context";
import "lenis/dist/lenis.css";
export { useLenis } from "./lenis-context";
export default function SmoothScrollProvider({ children }) {
    const lenisRef = useRef(null);
    const location = useLocation();
    useEffect(() => {
        // Register GSAP ScrollTrigger
        gsap.registerPlugin(ScrollTrigger);
        const prefersReducedMotion = typeof window !== "undefined" &&
            window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        // Initialize Lenis tuned for Mac trackpads and smooth wheel scrolling; native touch stays fluid on iOS/Android
        const lenis = new Lenis({
            lerp: prefersReducedMotion ? 1 : 0.095,
            smoothWheel: !prefersReducedMotion,
            wheelMultiplier: 0.85,
            touchMultiplier: 1.0,
            autoRaf: false, // GSAP ticker drives the RAF loop
        });
        lenisRef.current = lenis;
        window.lenis = lenis;
        // 1. Sync Lenis scroll events to ScrollTrigger
        lenis.on("scroll", ScrollTrigger.update);
        // 2. Drive Lenis updates directly from GSAP's ticker (seconds * 1000 -> ms)
        const tickerCallback = (time) => {
            lenis.raf(time * 1000);
        };
        gsap.ticker.add(tickerCallback);
        // 3. Prevent sudden jumps on lag/tab focus
        gsap.ticker.lagSmoothing(0);
        // 4. Smooth Up / Down / PageUp / PageDown / Home / End keyboard navigation across all sections
        const handleKeyDown = (e) => {
            if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey)
                return;
            const target = e.target;
            if (target &&
                (target.tagName === "INPUT" ||
                    target.tagName === "TEXTAREA" ||
                    target.tagName === "SELECT" ||
                    target.isContentEditable)) {
                return;
            }
            if (document.querySelector('[data-media-modal="true"]'))
                return;
            const vh = window.innerHeight || 800;
            let delta = 0;
            if (e.key === "ArrowDown") {
                delta = Math.round(vh * 0.35);
            }
            else if (e.key === "ArrowUp") {
                delta = -Math.round(vh * 0.35);
            }
            else if (e.key === "PageDown" || (e.key === " " && !e.shiftKey)) {
                delta = Math.round(vh * 0.85);
            }
            else if (e.key === "PageUp" || (e.key === " " && e.shiftKey)) {
                delta = -Math.round(vh * 0.85);
            }
            else if (e.key === "Home") {
                e.preventDefault();
                lenis.scrollTo(0, { immediate: Boolean(prefersReducedMotion) });
                return;
            }
            else if (e.key === "End") {
                e.preventDefault();
                lenis.scrollTo(document.documentElement.scrollHeight, {
                    immediate: Boolean(prefersReducedMotion),
                });
                return;
            }
            else {
                return;
            }
            e.preventDefault();
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
            const baseScroll = typeof lenis.targetScroll === "number" ? lenis.targetScroll : window.scrollY;
            const nextY = Math.min(maxScroll, Math.max(0, baseScroll + delta));
            lenis.scrollTo(nextY, {
                immediate: Boolean(prefersReducedMotion),
                duration: prefersReducedMotion ? 0 : 0.45,
            });
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            gsap.ticker.remove(tickerCallback);
            lenis.destroy();
            lenisRef.current = null;
            if (window.lenis === lenis) {
                delete window.lenis;
            }
        };
    }, []);
    // Handle route and hash changes with smooth scroll
    useEffect(() => {
        const lenis = lenisRef.current;
        if (!lenis)
            return;
        if (location.hash) {
            const target = document.querySelector(location.hash);
            if (target) {
                const prefersReducedMotion = typeof window !== "undefined" &&
                    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
                const timeout = setTimeout(() => {
                    lenis.scrollTo(target, {
                        offset: -70,
                        immediate: Boolean(prefersReducedMotion),
                        duration: prefersReducedMotion ? 0 : 1.2,
                    });
                }, 120);
                return () => clearTimeout(timeout);
            }
        }
        else {
            lenis.scrollTo(0, { immediate: true });
        }
        // Refresh ScrollTrigger calculations after DOM updates
        ScrollTrigger.refresh();
    }, [location.pathname, location.hash]);
    return (<SmoothScrollContext.Provider value={{ lenis: lenisRef.current }}>
      {children}
    </SmoothScrollContext.Provider>);
}
