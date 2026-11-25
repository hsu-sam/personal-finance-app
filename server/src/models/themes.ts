// Palette from the design system. Budgets and pots both pick a theme from it.
export const THEMES = {
  Green: "#277C78",
  Yellow: "#F2CDAC",
  Cyan: "#82C9D7",
  Navy: "#626070",
  Red: "#C94736",
  Purple: "#826CB0",
  Pink: "#AF81BA",
  Turquoise: "#597C7C",
  Brown: "#93674F",
  Magenta: "#934F6F",
  Blue: "#3F82B2",
  "Navy Grey": "#97A0AC",
  "Army Green": "#7F9161",
  Gold: "#CAB361",
  Orange: "#BE6C49",
} as const;

export type ThemeColor = (typeof THEMES)[keyof typeof THEMES];

export const THEME_COLORS = Object.values(THEMES);
