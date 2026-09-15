# Feature Specification: Consola operativa VetLab

**Feature Branch**: `001-vetlab-agenda`

**Created**: 2026-09-14

**Status**: Draft

**Input**: User description: "Lab de consola operativa interna para clínica veterinaria (dueños, mascotas, citas) con estrategias de frescura de datos por pantalla, a partir del documento `lab-nextjs-veterinaria 1.md`."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Operar las citas del día (Priority: P1)

El staff de recepción abre la consola al comenzar el turno y ve las citas de **hoy**: dueño, mascota, veterinario, servicio, hora y estado. Puede filtrar por fecha y por estado, ver contadores por estado, y confirmar, completar o cancelar una cita en el momento (teléfono, mostrador o walk-in). El listado debe coincidir con la agenda real en el instante en que se abre o se refresca.

**Why this priority**: Es el journey diario de la clínica. Sin una vista fiable del día, el resto de la consola no sirve para operar.

**Independent Test**: Con citas de muestra en varias fechas y estados, el staff abre el tablero del día, cambia fecha/estado, y cambia el estado de una cita. Se verifica el listado, los contadores y que un fallo al guardar revierte lo que se vio en pantalla.

**Acceptance Scenarios**:

1. **Given** hay citas para hoy en distintos estados, **When** el staff abre el tablero sin parámetros, **Then** ve solo las citas de hoy, con contadores coherentes por estado.
2. **Given** el tablero está abierto, **When** el staff elige otra fecha, **Then** el listado y los contadores corresponden a esa fecha, sin quedar datos de un día anterior.
3. **Given** una cita pendiente, **When** el staff la confirma, **Then** la interfaz muestra el nuevo estado de inmediato y, si el guardado falla, vuelve al estado anterior.
4. **Given** una cita activa, **When** el staff la cancela, **Then** deja de ocupar el horario de ese veterinario.

---

### User Story 2 - Agendar un turno sin superposiciones (Priority: P1)

El staff reserva un turno eligiendo dueño, mascota, veterinario, servicio, fecha/hora y motivo opcional. Antes de confirmar, ve la disponibilidad de ese veterinario ese día (horarios de atención menos turnos activos). El sistema vuelve a comprobar que el hueco siga libre al confirmar y rechaza solapes, sin confiar solo en lo que se vio en pantalla. Tras crear el turno, el tablero del día y la disponibilidad lo reflejan.

**Why this priority**: Coordinar el encuentro mascota–dueño–veterinario sin choques de agenda es el objetivo central del producto.

**Independent Test**: Con un veterinario con horarios definidos y al menos un turno activo, el staff agenda en un hueco libre (éxito) y en un tramo ocupado o fuera de horario (rechazo con error visible). Tras el éxito, tablero y disponibilidad incluyen el nuevo turno.

**Acceptance Scenarios**:

1. **Given** un veterinario con huecos libres, **When** el staff completa el formulario con un slot libre y confirma, **Then** el turno queda en estado pendiente y aparece en el tablero de esa fecha.
2. **Given** un veterinario con un turno activo que cubre un tramo, **When** el staff intenta agendar otro turno que se solapa, **Then** el sistema rechaza la reserva y muestra el error en el formulario, sin crear la cita.
3. **Given** el staff está eligiendo horario, **When** cambia de veterinario o de día, **Then** ve la disponibilidad actualizada, con indicador de carga y de error si la consulta falla.
4. **Given** un día ya consultado, **When** el staff vuelve a ese día/veterinario sin que haya habido una reserva nueva, **Then** no necesita esperar una recarga completa innecesaria.

---

### User Story 3 - Registrar dueño y primera mascota (Priority: P1)

El staff da de alta un dueño nuevo (nombre, apellido, email único, teléfono, dirección opcional) junto con su primera mascota (nombre, especie, y datos opcionales de raza, nacimiento, peso y notas). Al terminar, entra al perfil de ese dueño.

**Why this priority**: Sin dueño y mascota no se puede agendar. Es el onboarding mínimo de un paciente nuevo (walk-in o teléfono).

**Independent Test**: Alta válida redirige al perfil con dueño y mascota ligados. Email duplicado o campos obligatorios vacíos se rechazan con error visible. No queda dueño sin mascota ni mascota sin dueño en un alta exitosa.

**Acceptance Scenarios**:

1. **Given** un email que aún no existe, **When** el staff envía dueño y primera mascota válidos, **Then** ambos quedan persistidos, la mascota pertenece a ese dueño, y el staff llega al perfil.
2. **Given** un email ya registrado, **When** el staff intenta crear otro dueño con ese email, **Then** el sistema rechaza el alta y no crea mascota huérfana.
3. **Given** datos incompletos del dueño o de la mascota, **When** el staff envía el formulario, **Then** ve errores de validación y no se crea ningún registro.

---

### User Story 4 - Buscar dueños y abrir su perfil (Priority: P2)

El staff busca dueños por nombre, apellido, email o teléfono. La búsqueda y la página viven en una dirección compartible: pegarla en otra pestaña reproduce la misma vista. Al abrir un dueño, ve de inmediato su identidad de contacto; las mascotas y el historial de citas pueden llegar después, cada uno por su lado, con un placeholder mientras cargan.

**Why this priority**: En mostrador y teléfono hay que localizar al dueño rápido y ver contexto clínico/operativo sin esperar a que todo el perfil esté listo.

**Independent Test**: Buscar, paginar, copiar la dirección y reproducir resultados. Abrir un perfil y comprobar que la cabecera aparece antes que mascotas e historial, y que una sección lenta no bloquea a la otra.

**Acceptance Scenarios**:

1. **Given** varios dueños en el padrón, **When** el staff busca por un fragmento de nombre, email o teléfono, **Then** ve coincidencias paginadas cuya consulta y página están reflejadas en la dirección.
2. **Given** una búsqueda con resultados, **When** el staff pega esa dirección en otra pestaña, **Then** obtiene la misma vista.
3. **Given** un dueño con mascotas e historial, **When** el staff abre el perfil, **Then** la cabecera (identidad) se ve primero, y las secciones de mascotas e historial aparecen de forma independiente, cada una con su estado de espera.
4. **Given** un dueño existente, **When** se abre su perfil, **Then** el título o descripción de la vista identifica a esa persona o a su contexto (p. ej. historia asociada), no un texto genérico idéntico para todos.

---

### User Story 5 - Consultar el directorio de veterinarios (Priority: P2)

El staff (y quien mantiene el catálogo) recorre un directorio de veterinarios: foto, nombre, especialidad y bio corta. El catálogo cambia rara vez, así que no hace falta ir a la fuente en cada visita; sí debe refrescarse solo al cabo de una ventana de tiempo acordada. Si un admin edita un veterinario o un servicio, el directorio muestra el cambio en la **próxima** visita, sin esperar esa ventana.

**Why this priority**: El catálogo es insumo de la reserva. Debe ser estable y barato de servir, pero no quedar obsoleto tras una edición.

**Independent Test**: Ver el directorio cacheado dentro de la ventana; comprobar regeneración tras expirar la ventana; editar un veterinario y verificar el cambio en la siguiente carga del directorio.

**Acceptance Scenarios**:

1. **Given** veterinarios en el catálogo, **When** el staff abre el directorio, **Then** ve una grilla con foto, nombre, especialidad y bio corta.
2. **Given** el directorio se sirvió hace menos de la ventana de frescura y nadie editó, **When** otro staff lo abre, **Then** recibe la misma versión preparada (no una consulta viva obligatoria en cada visita).
3. **Given** un admin acaba de editar un veterinario, **When** cualquiera abre el directorio, **Then** ve los datos nuevos sin esperar a que expire la ventana de tiempo.

---

### User Story 6 - Recorrer la agenda interactiva (Priority: P2)

El staff usa un calendario (día/semana) para navegar fechas, filtrar por veterinario y por estado, y elegir un hueco libre para disparar el alta de turno. Cambiar vista, fecha o filtros no recarga toda la consola. Al pulsar una cita existente, puede ver el detalle sin perder el contexto de la agenda (y, si entra por enlace directo o recarga, ve el detalle a página completa).

**Why this priority**: Complementa el tablero del día con una vista temporal para armar la jornada y detectar huecos.

**Independent Test**: Navegar vistas y filtros sin recarga completa; abrir detalle en contexto y, en recarga directa, ver página completa; un hueco libre inicia el flujo de reserva.

**Acceptance Scenarios**:

1. **Given** el staff está en la agenda, **When** cambia de día, de vista o de filtros, **Then** la interfaz responde sin recargar la página entera.
2. **Given** hay un hueco libre, **When** el staff lo selecciona, **Then** se inicia el flujo de agendar sobre ese veterinario, fecha y hora.
3. **Given** hay una cita en la agenda, **When** el staff la abre desde la agenda, **Then** ve el detalle encima o junto al calendario, sin perder el contexto.
4. **Given** una dirección directa al detalle de una cita, **When** el staff la abre o recarga, **Then** ve la página completa de esa cita.

---

### User Story 7 - Mantener veterinarios y servicios (Priority: P3)

Un admin o veterinario edita el catálogo (datos de un profesional, incluyendo horarios de atención, o un servicio con duración y precio de referencia). El cambio persiste y se refleja de inmediato en las vistas internas que dependen de ese catálogo.

**Why this priority**: El catálogo cambia poco, pero cuando cambia debe ser cierto. Es mantenimiento, no operación diaria.

**Independent Test**: Editar un veterinario y un servicio; verificar persistencia y que el directorio y la reserva usen los valores nuevos.

**Acceptance Scenarios**:

1. **Given** un veterinario existente, **When** el admin cambia especialidad, bio u horarios y guarda, **Then** las vistas internas usan esos valores en la siguiente consulta.
2. **Given** un servicio existente, **When** el admin cambia duración o precio de referencia y guarda, **Then** el alta de turnos usa la nueva duración para ocupar agenda.

---

### User Story 8 - Personalizar apariencia y reserva con shell inmediato (Priority: P3)

El staff puede conmutar tema claro/oscuro en toda la consola sin que cada pantalla tenga colores propios sueltos. En el flujo de reservar, el marco de la página (identidad de la clínica, encabezados) aparece de inmediato y el hueco de disponibilidad llega después. Quien evalúa el lab recibe un mapa escrito de qué frescura aplica a cada pantalla, con al menos un caso reproducible de dato preparado vs dato vivo.

**Why this priority**: Mejora de usabilidad y evidencia de aprendizaje del lab; no bloquea operar la clínica.

**Independent Test**: Toggle de tema en varias pantallas; abrir reservar y observar marco vs disponibilidad; leer el mapa de frescura y reproducir un caso cacheado vs fresco.

**Acceptance Scenarios**:

1. **Given** la consola en tema claro, **When** el staff activa el tema oscuro, **Then** fondos, textos y superficies cambian en toda la app sin estilos sueltos por pantalla que ignoren el tema.
2. **Given** el flujo de reservar, **When** el staff abre la página, **Then** el marco estático se ve de inmediato y la disponibilidad llega a continuación.
3. **Given** el entregable de frescura de datos, **When** un evaluador sigue el caso documentado, **Then** puede distinguir una vista servida desde copia reciente de una vista siempre viva.

---

### Edge Cases

- Dos altas simultáneas del mismo veterinario en el mismo tramo: solo una cita activa puede quedar; la otra se rechaza.
- Una cita cancelada libera el hueco; una completada sigue ocupando historia pero no se reutiliza como slot vivo.
- Envío doble del formulario de alta: no se crean dos citas iguales.
- Búsqueda con caracteres especiales o vacía: no rompe la consola ni expone registros de más; vacío muestra un listado paginado por defecto.
- Veterinarios sin franja ese día de la semana: disponibilidad vacía, no error genérico.
- Un servicio largo que empieza en un hueco corto: se rechaza porque el tramo `[inicio, inicio + duración)` se solapa o se sale del horario.
- Mascota sin dueño: el sistema no permite crearla ni agendarla.
- Fecha/hora se interpretan en America/Montevideo y se conservan de forma inequívoca (almacenadas de modo que al mostrarlas coincidan con la hora local de la clínica).
- Día sin citas: tablero vacío con contadores en cero, no un error.
- Dueño sin historial o sin más mascotas que la primera: las secciones del perfil lo indican con estado vacío, no con fallo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST permitir al staff listar las citas de una fecha (por defecto hoy), filtrar por estado y ver contadores por estado.
- **FR-002**: El listado de citas del día MUST reflejar el estado real de la agenda en el momento de cada visita a esa vista (sin mostrar turnos ya cambiados como si siguieran iguales).
- **FR-003**: El staff MUST poder confirmar, completar o cancelar una cita; la interfaz MUST actualizarse de inmediato y MUST revertir si la persistencia falla.
- **FR-004**: El staff MUST poder crear una cita con dueño, mascota, veterinario, servicio, fecha/hora de inicio y motivo opcional.
- **FR-005**: El sistema MUST validar el alta de cita de forma independiente de la pantalla (campos obligatorios, mascota perteneciente al dueño, hueco dentro del horario del veterinario, sin solape con citas activas).
- **FR-006**: Una cita activa MUST ocupar el intervalo `[fechaHora, fechaHora + duración del servicio)` en la agenda de ese veterinario. Activa = estado distinto de cancelada.
- **FR-007**: El sistema MUST rechazar dos citas activas del mismo veterinario cuyos intervalos se solapen.
- **FR-008**: El sistema MUST calcular la disponibilidad de un veterinario en un día como sus franjas de atención menos los tramos ocupados por citas activas, y exponerla al staff al agendar.
- **FR-009**: Tras crear una cita, el tablero de esa fecha y la disponibilidad MUST incluir el nuevo turno.
- **FR-010**: El staff MUST poder registrar un dueño y su primera mascota en un mismo flujo, con validación de ambos, y terminar en el perfil del dueño.
- **FR-011**: El email del dueño MUST ser único. El sistema MUST identificar dueños por email y teléfono.
- **FR-012**: Toda mascota MUST pertenecer a un dueño.
- **FR-013**: El staff MUST poder buscar dueños por nombre, apellido, email o teléfono, con paginación, usando la dirección de la vista como única fuente de verdad de la búsqueda.
- **FR-014**: El perfil de un dueño MUST mostrar primero la identidad de contacto y, de forma independiente, la lista de mascotas y el historial de citas, cada una con espera propia.
- **FR-015**: El sistema MUST mostrar un directorio de veterinarios (foto, nombre, especialidad, bio corta) que puede servirse desde una copia con ventana de frescura temporal explícita (por defecto 1 hora).
- **FR-016**: Tras editar un veterinario o un servicio, la próxima visita al directorio (y a las vistas internas que dependen del catálogo) MUST mostrar el cambio sin esperar a que expire la ventana de FR-015.
- **FR-017**: El staff MUST poder usar una agenda interactiva (vista día/semana, navegación de fechas, filtros por veterinario y estado) sin recargar la consola entera.
- **FR-018**: Al cambiar de día o veterinario en la agenda, el sistema MUST pedir de nuevo la disponibilidad, mostrar carga y error, y reutilizar una consulta reciente del mismo día/veterinario si no hubo alta posterior.
- **FR-019**: El ciclo de vida de la cita MUST ser `pendiente` (alta) → `confirmada` → `completada`, o `cancelada` en cualquier punto previo a completada.
- **FR-020**: El catálogo de servicios MUST incluir identificador legible, nombre, descripción, duración en minutos y precio de referencia interno (el sistema no procesa pagos).
- **FR-021**: El sistema MUST incluir un conjunto inicial de datos de clínica de barrio: al menos 4 servicios, 3 veterinarios con horarios, 6 dueños, 8 mascotas y 20 citas repartidas en fechas, con varias en el día actual.
- **FR-022**: La consola MUST ser de uso interno; no hay portal ni acceso para dueños. No se exige autenticación real en este alcance (se puede asumir un staff ya presente).
- **FR-023**: El staff MUST poder conmutar tema claro/oscuro a nivel de toda la consola redefiniendo la paleta compartida, no colores sueltos por pantalla.
- **FR-024**: El flujo de reservar MUST mostrar de inmediato el marco de la página (identidad de clínica y encabezados) y rellenar después el hueco de disponibilidad.
- **FR-025**: El detalle de una cita MUST poder verse en contexto sobre la agenda al navegar desde ella, y como página completa al entrar por dirección directa o recarga.
- **FR-026**: Las vistas de detalle con dato real MUST identificar en su encabezado visible a la persona o contexto concreto, no un título genérico único para todos.
- **FR-027**: Debe existir un mapa escrito, por pantalla, de qué frescura aplica (copia reciente vs dato siempre vivo vs espera por secciones) y al menos un caso reproducible de dato preparado vs dato fresco.
- **FR-028**: Especies de mascota MUST restringirse a perro, gato, ave, roedor, reptil u otro.
- **FR-029**: Los horarios de cada veterinario MUST definirse por día de la semana en franjas locales `HH:mm`.
- **FR-030**: La raíz de la consola MUST llevar al staff al tablero operativo (no hay home pública para dueños).

### Key Entities *(include if feature involves data)*

- **Dueño (Owner)**: Persona responsable de una o más mascotas. Nombre, apellido, email único, teléfono, dirección opcional, fecha de alta.
- **Mascota (Pet)**: Animal ligado de forma obligatoria a un dueño. Nombre, especie, raza opcional, nacimiento, peso, notas.
- **Veterinario (Vet)**: Profesional de la clínica. Nombre, especialidad, bio, foto, horarios de atención por día. Cambia rara vez.
- **Servicio (Service)**: Prestación de referencia interna (consulta, vacunación, etc.). Identificador legible, nombre, descripción, duración, precio informativo, indicador de activo. Cambia rara vez.
- **Cita (Appointment)**: Encuentro entre dueño, mascota, veterinario y servicio en una fecha/hora de inicio, con motivo, estado y notas. Cambia constantemente.
- **Hueco (Slot)**: Tramo calculado de agenda de un veterinario en un día (`inicio`, `fin`, `disponible`).
- **Cita visible (AppointmentView)**: Cita con nombres de dueño, mascota, veterinario y servicio para tablero y perfil.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un staff puede completar el alta de un turno (dueño ya existente, mascota, veterinario, servicio y hueco libre) en menos de 3 minutos.
- **SC-002**: El 100% de los intentos de solapar dos citas activas del mismo veterinario son rechazados; no queda ningún solape persistido.
- **SC-003**: Pegar la dirección de una búsqueda de dueños en otra sesión reproduce la misma página de resultados en el 100% de los casos de prueba.
- **SC-004**: En el perfil del dueño, la identidad de contacto es visible antes de que terminen mascotas e historial; cada una de esas dos secciones puede aparecer sin esperar a la otra.
- **SC-005**: Tras editar un veterinario, la siguiente visita al directorio muestra el cambio en menos de 5 segundos de navegación, sin esperar la ventana horaria de copia.
- **SC-006**: Cada visita al tablero de una fecha coincide con las citas persistidas de esa fecha (0 casos de turno ya cancelado o recién creado que no se refleje al recargar).
- **SC-007**: Cambiar vista, fecha o filtros en la agenda no provoca recarga completa de la consola; la interacción se siente inmediata para el staff.
- **SC-008**: Tras un alta exitosa, tanto el tablero de esa fecha como la disponibilidad de ese veterinario incluyen el nuevo turno en la siguiente consulta.
- **SC-009**: Un cambio de estado se ve al instante; si el guardado falla, la vista vuelve al estado previo en esa misma interacción.
- **SC-010**: Con el conjunto inicial de datos, el tablero de hoy tiene varias citas para operar y el directorio tiene al menos tres veterinarios, sin carga manual previa.
- **SC-011**: El 100% de las pantallas de la consola responden al cambio de tema claro/oscuro (fondos, texto y superficies).
- **SC-012**: Un evaluador puede, siguiendo el mapa de frescura, demostrar al menos un caso de vista servida desde copia reciente y un caso de vista siempre alineada al dato vivo.

## Assumptions

- Zona horaria única: America/Montevideo. Las marcas de tiempo se guardan de forma inequívoca y se muestran en hora local de la clínica.
- Volumen de clínica de barrio: decenas de dueños/mascotas y del orden de decenas de citas por día. Paginación básica; no se diseña para millones de registros.
- Fuera de alcance: recordatorios/notificaciones, no-shows, reprogramación y cobros. El modelo admite extender estado (p. ej. `no_show`) más adelante.
- Autenticación real, roles y portal del dueño quedan fuera; se asume consola interna ya en uso. Protegerla es opcional y no es objetivo de este alcance.
- Precios de servicio son de referencia interna para el staff al agendar, no un checkout.
- Ventana de frescura del directorio de veterinarios: 1 hora, salvo invalidación inmediata tras editar catálogo.
- Especie, estados de cita y forma de los horarios se toman del documento de dominio de origen; textos de UI, campos exactos de tarjetas y ordenaciones no detallados se infieren de ese dominio y se documentan en el plan.
- Este trabajo es un lab de estrategias de frescura y presentación por pantalla. El documento de origen (`lab-nextjs-veterinaria 1.md`) fija, además, restricciones de implementación (herramienta de UI, capa de datos, y estrategia de renderizado **no negociable** por ruta). Esas restricciones se recogen en la constitución y en el plan de implementación, no como detalle técnico en esta spec de producto.
- Trazabilidad lab → spec (para planificación): R04/R05 → US5/US7 FR-015/FR-016; R06/R12 → US1; R07/R08/R18 → US4; R09/R10/R14 → US2/US6; R11 → US2; R13 → US3; R15 → capa de datos en plan; R16/R17/R19/R-B → US8 FR-023 a FR-027.
- Alcance mínimo entregable (MVP): US1–US6 y FR-001 a FR-022 y FR-028 a FR-030. US7–US8 y FR-023 a FR-027 son track avanzado / bonus, incluidos para no perderlos, pero no bloquean el MVP operativo.
