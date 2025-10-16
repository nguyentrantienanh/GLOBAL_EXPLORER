// constants/theme.ts
export const themeColors = {
  light: {
    background: "#F8FAFC",  // slate-50
    card:       "#FFFFFF",
    chipBg:     "#F1F5F9",  // slate-100
    border:     "#E2E8F0",  // slate-200
    text:       "#0F172A",  // slate-900
    subtitle:   "#64748B",  // slate-500
    primary:    "#6366F1",  // indigo-500
    secondary:  "#8B5CF6",  // violet-500
    success:    "#10B981",  // emerald-500
    warning:    "#F59E0B",  // amber-500
    danger:     "#EF4444",  // red-500
    dangerBg:   "#FEF2F2",  // red-50
    mapBg:      "#F8FAFC",
    shadow:     "rgba(2,6,23,0.15)" // subtle shadow
  },
  dark: {
    background: "#05060A",  // darker background for reduced eye strain
    card:       "#0B1220",  // slightly lighter than background for card surfaces
    chipBg:     "#0E1724",  // subtle elevated surface
    border:     "#16202B",  // thin separators
    text:       "#E6EDF3",  // near-white text for good contrast
    subtitle:   "#9FB3C8",  // muted but readable subtitle
    primary:    "#8B9CFF",  // indigo-300, a bit brighter for emphasis
    secondary:  "#B99CFF",  // violet-300
    mapBg:      "#061122",  // background used for map container

    warning:    "#FBBF24",  // amber-400
    danger:     "#F87171",  // red-400
    dangerBg:   "#2B1A1A",  // red-900/opacity
    shadow:     "rgba(0,0,0,0.6)"
  }
} as const;
