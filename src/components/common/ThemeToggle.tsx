"use client"

import * as React from "react"
import { Popover } from "@base-ui/react/popover"
import { Check, Moon, Sun } from "lucide-react"
import { useTheme } from "@/components/common/ThemeProvider"
import { THEME_PALETTE_OPTIONS, type ThemePaletteOption } from "@/lib/themes"
import { cn } from "@/lib/utils"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type ThemeToggleProps = {
  dict?: Dictionary
  compact?: boolean
  className?: string
}

function getPaletteName(option: ThemePaletteOption, dict?: Dictionary): string {
  return dict?.nav?.palettes?.[option.id]?.name ?? option.name
}

export function ThemeToggle({ dict, compact = false, className }: ThemeToggleProps) {
  const { theme, palette, setTheme, setPalette } = useTheme()
  const isDark = theme === "dark"

  const triggerLabel = dict?.nav?.customizeTheme ?? "Customize theme"

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={triggerLabel}
        title={triggerLabel}
        className={cn(
          "flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer",
          compact
            ? "min-h-11 rounded-full border border-border bg-card px-3 text-foreground hover:bg-accent"
            : "rounded-md px-2 py-1 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
          className,
        )}
      >
        <span className="size-2.5 rounded-full bg-primary ring-1 ring-border shrink-0" />
        <Sun className="size-3.5 hidden dark:block text-highlight shrink-0" />
        <Moon className="size-3.5 block dark:hidden text-primary shrink-0" />
        {!compact && (
          <>
            <span className="hidden dark:inline">{dict?.nav?.darkMode ?? "Dark"}</span>
            <span className="inline dark:hidden">{dict?.nav?.lightMode ?? "Light"}</span>
          </>
        )}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner
          side={compact ? "bottom" : "top"}
          align="end"
          sideOffset={8}
          className="z-50 outline-none"
        >
          <Popover.Popup className="w-56 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg ring-1 ring-foreground/5 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <div
              role="group"
              aria-label={dict?.nav?.appearance ?? "Appearance"}
              className="grid grid-cols-2 gap-1 rounded-lg bg-muted/70 p-1"
            >
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-pressed={!isDark}
                className={cn(
                  "flex min-h-11 md:min-h-8 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition-all cursor-pointer",
                  !isDark
                    ? "bg-card text-foreground shadow-xs ring-1 ring-border"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Sun className="size-3.5 text-highlight shrink-0" />
                <span>{dict?.nav?.lightMode ?? "Light"}</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-pressed={isDark}
                className={cn(
                  "flex min-h-11 md:min-h-8 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition-all cursor-pointer",
                  isDark
                    ? "bg-card text-foreground shadow-xs ring-1 ring-border"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Moon className="size-3.5 text-primary shrink-0" />
                <span>{dict?.nav?.darkMode ?? "Dark"}</span>
              </button>
            </div>

            <div className="my-2 border-t border-border/70" />

            <div
              role="radiogroup"
              aria-label={dict?.nav?.colorPalette ?? "Color Palette"}
              className="space-y-1"
            >
              {THEME_PALETTE_OPTIONS.map((option) => {
                const name = getPaletteName(option, dict)
                const isSelected = palette === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setPalette(option.id)}
                    className={cn(
                      "flex min-h-11 md:min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer",
                      isSelected
                        ? "bg-accent text-accent-foreground font-semibold"
                        : "text-foreground hover:bg-accent/50 font-medium",
                    )}
                  >
                    <span
                      data-theme={option.id}
                      aria-hidden="true"
                      className="flex size-4 shrink-0 overflow-hidden rounded-full ring-1 ring-border shadow-xs"
                    >
                      <span className="h-full w-1/2 bg-primary" />
                      <span className="h-full w-1/2 bg-background" />
                    </span>
                    <span className="flex-1 truncate">{name}</span>
                    {isSelected && <Check className="size-3.5 shrink-0 text-primary" />}
                  </button>
                )
              })}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
