"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import styles from "./Modal.module.css";

export function Modal({ children }: { children: ReactNode }) {
  const router = useRouter();
  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={styles.panel}>
        <button type="button" onClick={() => router.back()}>
          Cerrar
        </button>
        {children}
      </div>
    </div>
  );
}
