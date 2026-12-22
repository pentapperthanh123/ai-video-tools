import { useEffect, useState } from "react";
import { THEME_MODE, THEME_MODE_STORAGE_KEY, type ThemeMode } from "../constants/studio";

export function useThemeMode() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_MODE_STORAGE_KEY);
    return saved === THEME_MODE.LIGHT ? THEME_MODE.LIGHT : THEME_MODE.DARK;
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", themeMode);
    localStorage.setItem(THEME_MODE_STORAGE_KEY, themeMode);
  }, [themeMode]);

  const toggleTheme = () => setThemeMode((m) => (m === THEME_MODE.DARK ? THEME_MODE.LIGHT : THEME_MODE.DARK));

  return { themeMode, setThemeMode, toggleTheme };
}
