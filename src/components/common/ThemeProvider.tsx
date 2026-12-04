"use client"

import * as React from "react"

export type ThemeMode = "light" | "dark"

type ThemeContextValue = {
  theme: ThemeMode
  setTheme: (next: ThemeMode) => void
  toggleTheme: () => void
}

const STORAGE_KEY = "ashepashe-theme"
const THEME_EVENT = "ashepashe-theme-change"

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

function getSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "dark"
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

function getServerSnapshot(): ThemeMode {
  return "dark"
}

function subscribe(onStoreChange: () => void): () => void {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
      applyThemeToDocument(e.newValue, true)
      onStoreChange()
    }
  }
  const handleCustom = () => onStoreChange()
  window.addEventListener("storage", handleStorage)
  window.addEventListener(THEME_EVENT, handleCustom)
  return () => {
    window.removeEventListener("storage", handleStorage)
    window.removeEventListener(THEME_EVENT, handleCustom)
  }
}

function applyThemeToDocument(theme: ThemeMode, animate: boolean) {
  const root = document.documentElement
  if (animate) {
    root.classList.add("theme-transition")
    window.setTimeout(() => {
      root.classList.remove("theme-transition")
    }, 260)
  }
  root.classList.toggle("dark", theme === "dark")
  root.style.colorScheme = theme
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const setTheme = React.useCallback((next: ThemeMode) => {
    applyThemeToDocument(next, true)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore storage quota or privacy mode errors
    }
    window.dispatchEvent(new Event(THEME_EVENT))
  }, [])

  const toggleTheme = React.useCallback(() => {
    const next: ThemeMode = getSnapshot() === "dark" ? "light" : "dark"
    setTheme(next)
  }, [setTheme])

  const value = React.useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext)
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return ctx
}
