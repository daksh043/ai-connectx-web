import { createContext, useContext } from "react";
export const SmoothScrollContext = createContext({ lenis: null });
export function useLenis() {
    return useContext(SmoothScrollContext);
}
