import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useLayoutEffect,
    useMemo,
    useState,
} from "react";

import {
    applyTheme,
    type ResolvedTheme,
    readThemePref,
    resolveTheme,
    saveThemePref,
    systemPrefersDark,
    type ThemePref,
    watchSystemTheme,
} from "@/lib/theme";

interface ThemeContextValue {
    /** O que a pessoa escolheu: sistema, claro ou escuro. */
    pref: ThemePref;
    /** O tema em vigor depois de resolver "sistema". */
    resolved: ResolvedTheme;
    setPref: (pref: ThemePref) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [pref, setPrefState] = useState<ThemePref>(readThemePref);
    const [prefersDark, setPrefersDark] = useState(systemPrefersDark);

    useEffect(() => watchSystemTheme(setPrefersDark), []);

    const resolved = resolveTheme(pref, prefersDark);

    useLayoutEffect(() => {
        applyTheme(resolved);
    }, [resolved]);

    const setPref = useCallback((next: ThemePref) => {
        saveThemePref(next);
        setPrefState(next);
    }, []);

    const value = useMemo(
        () => ({ pref, resolved, setPref }),
        [pref, resolved, setPref],
    );

    return (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextValue {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error("useTheme precisa do <ThemeProvider>");
    return ctx;
}
