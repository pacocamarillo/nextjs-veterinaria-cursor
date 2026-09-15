"use client";

import styles from "./ThemeToggle.module.css";

export function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      try {
        localStorage.setItem("vetlab-theme", "light");
      } catch {
        /* ignore */
      }
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      try {
        localStorage.setItem("vetlab-theme", "dark");
      } catch {
        /* ignore */
      }
    }
  }

  return (
    <button type="button" className={styles.btn} onClick={toggle} aria-label="Cambiar tema">
      Tema
    </button>
  );
}
