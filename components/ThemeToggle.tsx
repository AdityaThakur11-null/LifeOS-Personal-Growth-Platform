"use client";

import { useTheme } from "./Providers";
import Icon from "./Icon";

export default function ThemeToggle() {
  const { theme, cycle } = useTheme();
  const next = theme === "dark" ? "light" : theme === "light" ? "system" : "dark";
  return (
    <button type="button" className="icon-btn" onClick={cycle} aria-label={`Theme: ${theme}. Switch to ${next}`} title={`Theme: ${theme}`}>
      <Icon name={theme === "dark" ? "moon" : theme === "light" ? "sun" : "monitor"} />
    </button>
  );
}
