import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

type Variant = "primary" | "accent" | "ghost" | "danger";

export function Button({
  children,
  variant = "primary",
  size,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: Variant;
  size?: "sm";
}) {
  return (
    <button
      className={clsx(styles.button, styles[variant], size === "sm" && styles.sm, className)}
      {...rest}
    >
      {children}
    </button>
  );
}
