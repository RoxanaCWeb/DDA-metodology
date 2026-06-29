---
id: HU-2.0.12-PRAM-ventanilla-preventor
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.12-PRAM — Ventanilla del preventor: actividades por visita

## Narrativa Principal

**Como** preventor,
**quiero** acceder a mis visitas PRAM asignadas desde mi ventanilla de actividades y completar el formulario correspondiente según el tipo de visita (investigación o seguimiento),
**para** cumplir con mi parte del proceso PRAM sin necesidad de acceder a la gestión general del siniestro ni ver visitas de otros preventores.

## Contexto de Dominio

- **Ventanilla del preventor:** El preventor accede al sistema con el mismo UI que el BO, pero su punto de entrada son sus **actividades** (lista de visitas asignadas). No navega por la grilla general de siniestros ni por el detalle completo del PRAM (4 tabs).
- **Actividad por visita:** Cada visita asignada al preventor genera una actividad en su ventanilla. El tipo de visita determina qué formulario se abre al seleccionarla:
  - **T1 / T2 (INVESTIGACIÓN PRAM):** Se abre el formulario de investigación (secciones 01-10 del formulario SRT). El preventor levanta la información del accidente en el lugar.
  - **T3 / T4 / T5 / T6 (SEGUIMIENTO PRAM):** Se abre el formulario de seguimiento (resultado + observaciones + fecha de realización).
- **Pre-carga de datos:** Para T1/T2, los datos que el BO ya haya completado en Tab Investigación aparecen pre-cargados en el formulario del preventor. A su vez, los datos que el preventor completa se sincronizan con Tab Investigación del BO.
- **RN-16:** El preventor solo ve sus propias visitas asignadas. No puede ver las visitas asignadas a otros preventores.
- **RN-17:** El preventor no puede cambiar el estado del PRAM (Pendiente / En investigación / etc.).

## Criterios de Aceptación

### Happy Path

#### Escenario A: Preventor accede a su ventanilla y ve actividades asignadas
**Dado que** el preventor `preventor_id: "P-021"` tiene 3 visitas asignadas:
```
visita_1: { tipo: "T1", pram_id: "PRAM-2026-0045", empleado: "García, Juan Carlos",
            establecimiento: "Planta Sur", fecha_limite: "2026-06-25", estado: "Pendiente" }
visita_2: { tipo: "T3", pram_id: "PRAM-2026-0038", empleado: "López, María",
            establecimiento: "Oficina Central", fecha_limite: "2026-07-10", estado: "Pendiente" }
visita_3: { tipo: "T5", pram_id: "PRAM-2026-0021", empleado: "Ruiz, Carlos",
            establecimiento: "Depósito Norte", periodo: "01/12/2026 - 31/12/2026", estado: "Pendiente" }
```
**Cuando** el preventor P-021 accede a su ventanilla de actividades,
**Entonces** el sistema muestra las 3 actividades ordenadas por fecha límite ASC (visita_1 primero)
Y cada actividad muestra: Tipo, PRAM ID, Empleado, Establecimiento, Fecha límite / Período, Estado
Y visita_1 (fecha_limite: 2026-06-25 — próxima a vencer) tiene badge de alerta visible
Y visita_3 muestra el período de realización: `"01/12/2026 al 31/12/2026"` (no una sola fecha)
Y NO ve visitas asignadas a otros preventores

---

#### Escenario B: Preventor abre actividad T1 — formulario de investigación
**Dado que** el preventor P-021 selecciona la actividad `visita_id: "V-0301"` del tipo T1 (INVESTIGACIÓN PRAM) para el PRAM `"PRAM-2026-0045"`,
**Cuando** hace clic en la actividad,
**Entonces** el sistema abre el formulario de investigación (secciones 01-10 del formulario SRT)
Y los campos que el BO ya completó en Tab Investigación aparecen pre-cargados (ej: datos del trabajador de sección 01-03, provincia de sección 04)
Y el preventor puede completar y editar los campos del formulario (árbol de causas, medidas correctivas, etc.)
Y al guardar, el sistema actualiza la visita a `estado_visita: "Completada"`
Y los datos del formulario se sincronizan con el Tab Investigación del BO
Y el BO recibe notificación: `"Preventor Martinez completó el formulario de investigación de T1 en PRAM-2026-0045 el 2026-06-24."`
Y registra en historial: `"Formulario de investigación T1 completado por preventor Martinez, Carlos el 2026-06-24."`

---

#### Escenario C: Preventor abre actividad T2 — mismo formulario de investigación
**Dado que** el preventor P-021 tiene asignada la visita `visita_id: "V-0302"` del tipo T2 (INVESTIGACIÓN PRAM adicional) para el PRAM `"PRAM-2026-0045"`,
**Cuando** hace clic en la actividad T2,
**Entonces** el sistema abre el mismo formulario de investigación (secciones 01-10)
Y el comportamiento es idéntico al de T1: pre-carga, sincronización con Tab Investigación del BO, notificación

---

#### Escenario D: Preventor abre actividad T3 — formulario de seguimiento
**Dado que** el preventor P-021 selecciona la actividad `visita_id: "V-0310"` del tipo T3 (SEGUIMIENTO PRAM) para el PRAM `"PRAM-2026-0038"`,
**Cuando** hace clic en la actividad,
**Entonces** el sistema abre el formulario de seguimiento con los campos:
- `fecha_realizada` (datepicker — requerido)
- `resultado` (dropdown: valores según tipo — requerido)
- `observaciones` (textarea)
Y el preventor completa:
```
fecha_realizada: "2026-07-08"
resultado: "Medidas implementadas"
observaciones: "Se verificó la instalación del resguardo en prensa PH-04."
```
Y al guardar, la visita queda `estado_visita: "Completada"`
Y el registro aparece actualizado en Tab Visitas del BO
Y el BO recibe notificación: `"Visita T3 completada por P-021 el 2026-07-08. Resultado: Medidas implementadas. PRAM-2026-0038."`

---

#### Escenario E: Preventor registra T3 con incumplimiento — alerta 24hs al BO
**Dado que** el preventor P-021 está completando la visita T3 de `"PRAM-2026-0038"`,
**Cuando** registra:
```
fecha_realizada: "2026-07-08"
resultado: "Medidas no implementadas"
observaciones: "El resguardo no fue instalado. El responsable indicó demora por proveedor."
```
Y hace clic en "Guardar",
**Entonces** el sistema actualiza la visita a `estado_visita: "Completada con incumplimiento"`
Y genera alerta al BO: `"⚠️ T3 con incumplimiento en PRAM-2026-0038. Notificar a SRT dentro de 24hs. Vence: 2026-07-09 {hora+24hs}."`
Y el preventor ve confirmación: `"Resultado registrado. El BO fue notificado sobre el incumplimiento."`

---

#### Escenario F: Preventor abre actividad T5 o T6 — mismo formulario de seguimiento
**Dado que** el preventor P-021 tiene asignada la visita T5 del PRAM `"PRAM-2026-0021"`,
**Cuando** hace clic en la actividad T5,
**Entonces** el sistema abre el formulario de seguimiento con los mismos campos que T3 (fecha, resultado, observaciones)
Y el preventor puede subir PDFs desde el formulario
Y el comportamiento es idéntico al de T3 y T4

---

### Escenarios de Error / Edge Cases

#### Escenario: Preventor no tiene actividades asignadas
**Dado que** el preventor `preventor_id: "P-099"` no tiene visitas PRAM asignadas,
**Cuando** accede a su ventanilla,
**Entonces** el sistema muestra: `"No tenés visitas asignadas en este momento."`
Y no muestra filas ni tablas vacías

---

#### Escenario: Preventor intenta acceder a actividad de otro preventor
**Dado que** el preventor P-021 está autenticado,
**Cuando** intenta acceder directamente a la URL de la visita `visita_id: "V-0345"` que está asignada a `preventor_id: "P-045"`,
**Entonces** el sistema devuelve error 403 o redirige a la ventanilla propia del preventor
Y no muestra los datos de la actividad ajena

---

#### Escenario: Preventor intenta editar actividad ya completada
**Dado que** la visita T3 de `"PRAM-2026-0038"` tiene `estado_visita: "Completada"` con resultado ya registrado,
**Cuando** el preventor P-021 accede a esa actividad,
**Entonces** el sistema muestra los datos del formulario en modo solo lectura con el resultado registrado
Y no muestra campos editables
Y muestra badge: `"Actividad completada el 2026-07-08"`

---

#### Escenario: Preventor guarda formulario sin fecha de realización
**Dado que** el preventor está completando el formulario de una actividad (T3 o superior),
**Cuando** hace clic en "Guardar" con `fecha_realizada: ""` (vacía),
**Entonces** el sistema no guarda y muestra: `"La fecha de realización es requerida."`

---

#### Escenario: Preventor intenta cambiar el estado del PRAM
**Dado que** el preventor P-021 está en su ventanilla de actividades,
**Entonces** no existe ningún botón de cambio de estado del PRAM visible en su interfaz
Y si accede directamente a la URL de cambio de estado (ej: PATCH /pram/{id}/estado), el sistema devuelve error 403

---

### Checklist de escenarios implícitos

- [x] Sin actividades asignadas → cubierto: estado vacío
- [x] Intento de acceder a actividad ajena → cubierto: 403 / redirección
- [x] Actividad ya completada → cubierto: modo solo lectura
- [x] Campo requerido vacío → cubierto: fecha_realizada vacía → error
- [x] Acción no permitida por rol — cambiar estado PRAM → cubierto: no existe la opción
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: BO y preventor editando la misma visita simultáneamente

## Datos y Reglas de Negocio

- **RN-16:** El preventor solo ve sus visitas asignadas. No puede acceder a visitas de otros preventores ni a visitas sin asignación.
- **RN-17:** El preventor no puede cambiar el estado del PRAM. Solo completa las actividades de sus visitas asignadas.
- Para visitas T1/T2: el formulario de investigación (secciones 01-10) se abre en el contexto de la visita. Los datos se sincronizan con Tab Investigación del BO.
- Para visitas T3/T4/T5/T6: se abre el formulario de seguimiento (resultado + observaciones + fecha).
- Resultado "Medidas no implementadas" en T3 o T4 genera alerta de 24hs para PDF a SRT (el PDF lo genera el BO).
- La fecha de realización es requerida en todos los tipos de formulario de seguimiento (T3-T6).
- El preventor puede subir PDFs desde el formulario de cualquier visita.

## Lo que NO cubre esta HU

- Creación y asignación de visitas al preventor (lo hace el BO) → HU-2.0.8 y HU-2.0.9
- Generación del PDF de notificación a SRT por incumplimiento (lo hace el BO) → HU-2.0.15
- Clasificación detallada de documentos, reclasificación y eliminación de PDFs → HU-2.0.13
- Semáforo de completitud por visita → HU-2.0.14
- Alertas de vencimiento de visitas del preventor (lógica de alertas) → HU-2.0.16
- Acceso del BO al Tab Investigación con datos pre-poblados por el preventor (el BO los ve en Tab Investigación)
- Acceso directo del preventor al detalle del PRAM con las 4 tabs (Información / Investigación / Visitas / Seguimiento) — el preventor accede solo a través de sus actividades

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.8-PRAM-visitas-investigacion-t1-t2
    tipo: referencial
    motivo: >
      Las visitas T1 y T2 son las primeras actividades que aparecen en la
      ventanilla del preventor. HU-2.0.8 define la creación de esas visitas
      con asignación de preventor y la generación de la actividad correspondiente.

  - id: HU-2.0.9-PRAM-visitas-verificacion-t3-t4
    tipo: referencial
    motivo: >
      Las visitas T3 y T4 también aparecen en la ventanilla del preventor.
      HU-2.0.9 define su creación automática y el resultado esperado.

  - id: HU-2.0.10-PRAM-visitas-seguimiento-t5-t6
    tipo: referencial
    motivo: >
      Las visitas T5 y T6 también aparecen en la ventanilla del preventor.
      HU-2.0.10 define su creación y el resultado que habilita el egreso.

  - id: HU-2.0.13-PRAM-gestion-documental-pdfs
    tipo: referencial
    motivo: >
      El preventor puede subir PDFs al completar una actividad. HU-2.0.13
      define la lógica de clasificación, almacenamiento y gestión de esos documentos.

  - id: HU-1.0.21-PRAM-ventanilla-preventor-visitas-asignadas
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.21 (ventanilla) y HU-1.0.22 (registrar resultado)
      de v1.0, con arquitectura corregida: acceso por actividades, no por detalle
      de siniestro; formulario según tipo de visita.
```

## Acceptance Checklist

- [ ] Confirmar los valores exactos del dropdown "Resultado" para cada tipo de visita (T1 puede tener opciones distintas a T3/T5/T6).
- [ ] Confirmar si el preventor puede editar el resultado de una actividad ya completada (corrección de error) o queda inmutable y requiere intervención del BO.
- [ ] Confirmar si el preventor ve las actividades ya completadas en su ventanilla (historial) o solo las pendientes.
- [ ] Confirmar qué campos del formulario de investigación puede completar el preventor vs. los que son exclusivos del BO.
