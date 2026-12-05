"use client"

import * as React from "react"
import { useServerInsertedHTML } from "next/navigation"
import {
  DEFAULT_THEME_MODE,
  DEFAULT_THEME_PALETTE,
  THEME_MODE_STORAGE_KEY,
  THEME_PALETTE_OPTIONS,
  THEME_PALETTE_STORAGE_KEY,
  isThemePalette,
  type ThemeMode,
  type ThemePalette,
} from "@/lib/themes"

const PALETTE_IDS = THEME_PALETTE_OPTIONS.map((option) => option.id)
const THEME_INIT_SCRIPT = `(function(){var P=${JSON.stringify(PALETTE_IDS)};try{var t=localStorage.getItem(${JSON.stringify(THEME_MODE_STORAGE_KEY)});var d=t==='light'?false:true;if(t!=='light'&&t!=='dark'){d=window.matchMedia('(prefers-color-scheme: light)').matches?false:true;}document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';var p=localStorage.getItem(${JSON.stringify(THEME_PALETTE_STORAGE_KEY)});document.documentElement.setAttribute('data-theme',P.indexOf(p)!==-1?p:${JSON.stringify(DEFAULT_THEME_PALETTE)});}catch(e){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';document.documentElement.setAttribute('data-theme',${JSON.stringify(DEFAULT_THEME_PALETTE)});}})();`

export type { ThemeMode, ThemePalette }

type ThemeContextValue = {
  theme: ThemeMode
  palette: ThemePalette
  setTheme: (next: ThemeMode) => void
  toggleTheme: () => void
  setPalette: (next: ThemePalette) => void
}

const THEME_EVENT = "ashepashe-theme-change"

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

function getModeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return DEFAULT_THEME_MODE
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

function getServerModeSnapshot(): ThemeMode {
  return DEFAULT_THEME_MODE
}

function getPaletteSnapshot(): ThemePalette {
  if (typeof document === "undefined") return DEFAULT_THEME_PALETTE
  const attr = document.documentElement.getAttribute("data-theme")
  return isThemePalette(attr) ? attr : DEFAULT_THEME_PALETTE
}

function getServerPaletteSnapshot(): ThemePalette {
  return DEFAULT_THEME_PALETTE
}

function triggerThemeTransition(root: HTMLElement) {
  root.classList.add("theme-transition")
  window.setTimeout(() => {
    root.classList.remove("theme-transition")
  }, 260)
}

function applyModeToDocument(theme: ThemeMode, animate: boolean) {
  const root = document.documentElement
  if (animate) triggerThemeTransition(root)
  root.classList.toggle("dark", theme === "dark")
  root.style.colorScheme = theme
}

function applyPaletteToDocument(palette: ThemePalette, animate: boolean) {
  const root = document.documentElement
  if (animate) triggerThemeTransition(root)
  root.setAttribute("data-theme", palette)
}

function subscribe(onStoreChange: () => void): () => void {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === THEME_MODE_STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
      applyModeToDocument(e.newValue, true)
      onStoreChange()
    }
    if (e.key === THEME_PALETTE_STORAGE_KEY && isThemePalette(e.newValue)) {
      applyPaletteToDocument(e.newValue, true)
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

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Inject theme bootstrap only into the SSR <head> stream so React never renders <script> on the client
  const isServerInserted = React.useRef(false)
  useServerInsertedHTML(() => {
    if (isServerInserted.current) return null
    isServerInserted.current = true
    return (
      <script
        id="theme-init"
        dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
      />
    )
  })

  // Sync theme if navigating client-side from a root page without the SSR head script (e.g. root 404)
  React.useEffect(() => {
    if (document.documentElement.hasAttribute("data-theme")) return
    try {
      const storedMode = localStorage.getItem(THEME_MODE_STORAGE_KEY)
      const isDark =
        storedMode === "light"
          ? false
          : storedMode === "dark"
            ? true
            : !window.matchMedia("(prefers-color-scheme: light)").matches
      applyModeToDocument(isDark ? "dark" : "light", false)
      const storedPalette = localStorage.getItem(THEME_PALETTE_STORAGE_KEY)
      applyPaletteToDocument(
        isThemePalette(storedPalette) ? storedPalette : DEFAULT_THEME_PALETTE,
        false,
      )
    } catch {
      applyModeToDocument(DEFAULT_THEME_MODE, false)
      applyPaletteToDocument(DEFAULT_THEME_PALETTE, false)
    }
    window.dispatchEvent(new Event(THEME_EVENT))
  }, [])

  const theme = React.useSyncExternalStore(subscribe, getModeSnapshot, getServerModeSnapshot)
  const palette = React.useSyncExternalStore(
    subscribe,
    getPaletteSnapshot,
    getServerPaletteSnapshot,
  )

  const setTheme = React.useCallback((next: ThemeMode) => {
    applyModeToDocument(next, true)
    try {
      localStorage.setItem(THEME_MODE_STORAGE_KEY, next)
    } catch {
      // Ignore storage quota or privacy mode errors
    }
    window.dispatchEvent(new Event(THEME_EVENT))
  }, [])

  const toggleTheme = React.useCallback(() => {
    const next: ThemeMode = getModeSnapshot() === "dark" ? "light" : "dark"
    setTheme(next)
  }, [setTheme])

  const setPalette = React.useCallback((next: ThemePalette) => {
    applyPaletteToDocument(next, true)
    try {
      localStorage.setItem(THEME_PALETTE_STORAGE_KEY, next)
    } catch {
      // Ignore storage quota or privacy mode errors
    }
    window.dispatchEvent(new Event(THEME_EVENT))
  }, [])

  const value = React.useMemo(
    () => ({ theme, palette, setTheme, toggleTheme, setPalette }),
    [theme, palette, setTheme, toggleTheme, setPalette],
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
