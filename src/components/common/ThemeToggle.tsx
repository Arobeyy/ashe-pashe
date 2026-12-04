"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "@/components/common/ThemeProvider"
import { cn } from "@/lib/utils"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type ThemeToggleProps = {
  dict?: Dictionary
  compact?: boolean
  className?: string
}

export function ThemeToggle({ dict, compact = false, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === "dark"
  const switchLabel = isDark
    ? (dict?.nav?.switchToLight ?? "Switch to light mode")
    : (dict?.nav?.switchToDark ?? "Switch to dark mode")

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={switchLabel}
      title={switchLabel}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors cursor-pointer",
        compact
          ? "size-8 rounded-full border border-border hover:bg-accent hover:text-foreground"
          : "px-2 py-1",
        className,
      )}
    >
      <Sun className="size-3.5 hidden dark:block text-highlight transition-transform duration-200" />
      <Moon className="size-3.5 block dark:hidden text-primary transition-transform duration-200" />
      {!compact && (
        <>
          <span className="hidden dark:inline">{dict?.nav?.darkMode ?? "Dark"}</span>
          <span className="inline dark:hidden">{dict?.nav?.lightMode ?? "Light"}</span>
        </>
      )}
    </button>
  )
}
