import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./AppShell.module.css";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/dashboard", label: "Tablero" },
  { href: "/agenda", label: "Agenda" },
  { href: "/reservar", label: "Reservar" },
  { href: "/duenos", label: "Dueños" },
  { href: "/duenos/nuevo", label: "Alta dueño" },
  { href: "/veterinarios", label: "Veterinarios" },
  { href: "/servicios", label: "Servicios" },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/dashboard" className={styles.brand}>
            VetLab
          </Link>
          <nav className={styles.nav}>
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className={styles.meta}>
            <span className={styles.staff}>Recepción</span>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
