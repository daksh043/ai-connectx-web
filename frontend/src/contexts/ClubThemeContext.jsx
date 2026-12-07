import { createContext, useContext, useEffect, useState } from "react";
const ClubThemeContext = createContext(undefined);
export function ClubThemeProvider({ children }) {
    const [theme, setThemeState] = useState(() => {
        if (typeof window !== "undefined") {
            const urlParams = new URLSearchParams(window.location.search);
            const urlTheme = urlParams.get("theme");
            if (urlTheme === "dark" || urlTheme === "light") {
                return urlTheme;
            }
        }
        const saved = localStorage.getItem("club_theme");
        return saved === "dark" ? "dark" : "light"; // default to light theme
    });
    useEffect(() => {
        localStorage.setItem("club_theme", theme);
    }, [theme]);
    const toggleTheme = () => {
        setThemeState((prev) => (prev === "light" ? "dark" : "light"));
    };
    const setTheme = (newTheme) => {
        setThemeState(newTheme);
    };
    const isDark = theme === "dark";
    return (<ClubThemeContext.Provider value={{ theme, isDark, toggleTheme, setTheme }}>
      {children}
    </ClubThemeContext.Provider>);
}
export function useClubTheme() {
    const context = useContext(ClubThemeContext);
    if (!context) {
        throw new Error("useClubTheme must be used within a ClubThemeProvider");
    }
    return context;
}
