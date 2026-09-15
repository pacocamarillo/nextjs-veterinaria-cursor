"use client";

import { useState } from "react";
import type { AppointmentViewClient } from "@/lib/models/appointment";
import type { OwnerClient } from "@/lib/models/owner";
import type { PetClient } from "@/lib/models/pet";
import type { ServiceClient } from "@/lib/models/service";
import type { VetClient } from "@/lib/models/vet";
import { AgendaCalendar } from "./AgendaCalendar";
import { AppointmentForm } from "./AppointmentForm";
import { Card } from "./Card";

export function AgendaBoard({
  vets,
  appointments,
  owners,
  pets,
  services,
}: {
  vets: VetClient[];
  appointments: AppointmentViewClient[];
  owners: OwnerClient[];
  pets: PetClient[];
  services: ServiceClient[];
}) {
  const [pick, setPick] = useState<{ vetId: string; fechaHora: string } | null>(null);
  return (
    <div>
      <AgendaCalendar
        vets={vets}
        appointments={appointments}
        onPickSlot={(vetId, inicioIso) => setPick({ vetId, fechaHora: inicioIso })}
      />
      {pick ? (
        <Card>
          <h2>Agendar en hueco seleccionado</h2>
          <AppointmentForm
            owners={owners}
            pets={pets}
            vets={vets}
            services={services}
            defaultVetId={pick.vetId}
            defaultFechaHora={pick.fechaHora}
          />
        </Card>
      ) : null}
    </div>
  );
}
