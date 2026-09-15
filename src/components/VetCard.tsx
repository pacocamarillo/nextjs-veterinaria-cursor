import Link from "next/link";
import type { VetClient } from "@/lib/models/vet";
import { Card } from "./Card";
import styles from "./VetCard.module.css";

export function VetCard({ vet, editHref }: { vet: VetClient; editHref?: string }) {
  const initials = vet.nombre
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const bio = vet.bio ? (vet.bio.length > 140 ? `${vet.bio.slice(0, 140)}…` : vet.bio) : "";
  return (
    <Card>
      <div className={styles.card}>
        {vet.fotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.photo} src={vet.fotoUrl} alt="" />
        ) : (
          <div className={styles.initials}>{initials}</div>
        )}
        <h3 className={styles.name}>{vet.nombre}</h3>
        <p className={styles.spec}>{vet.especialidad}</p>
        {bio ? <p className={styles.bio}>{bio}</p> : null}
        {editHref ? (
          <Link href={editHref}>Editar</Link>
        ) : null}
      </div>
    </Card>
  );
}
