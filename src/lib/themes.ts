export type ThemeMode = "light" | "dark";

export type ThemePalette = "terracotta" | "teal";

export type ThemePaletteOption = {
  id: ThemePalette;
  name: string;
  description: string;
};

export const DEFAULT_THEME_MODE: ThemeMode = "dark";
export const DEFAULT_THEME_PALETTE: ThemePalette = "terracotta";

export const THEME_MODE_STORAGE_KEY = "ashepashe-theme";
export const THEME_PALETTE_STORAGE_KEY = "ashepashe-palette";

export const THEME_PALETTE_OPTIONS: readonly ThemePaletteOption[] = [
  {
    id: "terracotta",
    name: "Warm Terracotta",
    description: "Sunlit clay & warm linen",
  },
  {
    id: "teal",
    name: "Colorblind Compatible",
    description: "Refreshing teal-green, colorblind-safe",
  },
] as const;

/** Type guard verifying whether a stored string matches a supported palette ID. */
export function isThemePalette(value: unknown): value is ThemePalette {
  return value === "terracotta" || value === "teal";
}
