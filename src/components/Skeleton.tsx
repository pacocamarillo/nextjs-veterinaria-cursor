import styles from "./Skeleton.module.css";

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className={styles.stack}>
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className={`${styles.block} ${i === 0 ? styles.lineTitle : styles.line}`}
        />
      ))}
    </div>
  );
}
