---
id: HU-1.0.26-PRAM-semaforo-completitud
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.26-PRAM — Semáforo de completitud por siniestro PRAM

## Narrativa Principal

**Como** BO,
**quiero** ver el semáforo de completitud de cada PRAM (Gris/Verde/Amarillo/Rojo) en la grilla y poder acceder al detalle de qué falta en un PRAM específico,
**para** identificar en menos de 30 segundos qué PRAMs tienen documentos o visitas pendientes y priorizar mi atención.

## Contexto de Dominio

- **Semáforo de 4 colores**:
  - ⬜ **Gris**: PRAM en estado "activado" — investigación no iniciada aún
  - 🟢 **Verde**: Documentos requeridos subidos y visitas del período completadas
  - 🟡 **Amarillo**: Hay documentos o visitas pendientes pero dentro de plazo
  - 🔴 **Rojo**: Vencimientos superados o alertas activas
- **RN-16**: El semáforo evalúa documentos requeridos según la tabla de documentos (PRD sección 9).
- **RN-17**: El umbral de días antes del vencimiento que activa el color amarillo es parametrizable por tipo de visita.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO accede a la vista de completitud y ve la grilla de PRAMs con semáforo
**Dado que** el BO accede a la vista "Completitud PRAM",
**Entonces** el sistema muestra la grilla con columnas: PRAM | Empleador | Estado | Semáforo | Próximo vencimiento | Detalle

Filas de ejemplo:
- `PRAM-2026-0045 | Metalúrgica SA | en_seguimiento | 🔴 | T3 vencida sin completar`
- `PRAM-2026-0040 | Construcciones SRL | en_investigacion | 🟡 | T1 vence en 2 días`
- `PRAM-2026-0038 | Transporte Norte SA | activado | ⬜ | — (investigación no iniciada)`
- `PRAM-2026-0035 | Servicios SA | en_seguimiento | 🟢 | T5 en plazo`

#### Escenario: BO hace clic en PRAM rojo para ver el detalle
**Dado que** el PRAM `"PRAM-2026-0045"` tiene semáforo rojo,
**Cuando** el BO hace clic en la fila o en el indicador rojo,
**Entonces** el sistema abre el detalle de completitud de `"PRAM-2026-0045"` mostrando:
- `🔴 Visita T3 — VENCIDA. Fecha límite: 2026-07-23. Sin completar.`
- `🔴 Documento faltante en T1: "Acta de instauración de PRAM" (requiere firma Empleador)`
- `🟡 Visita T5 próxima — Ventana: 2026-12-03 al 2027-01-02`
Y el BO puede hacer clic en cada ítem para ir a la acción correspondiente (completar visita / subir documento / devolver al preventor)

---

### Escenarios de Error / Edge Cases

#### Escenario: Sin PRAMs activos
**Dado que** no hay PRAMs en estados activos (activado, en investigación, en seguimiento),
**Cuando** el BO accede a la vista de completitud,
**Entonces** muestra: `"No hay PRAMs activos en este momento."`

#### Escenario: Filtro aplicado sin resultados
**Dado que** el BO aplica el filtro `estado: "en_seguimiento"` y `preventor: "Ana García"` pero no hay coincidencias,
**Cuando** el sistema aplica los filtros,
**Entonces** muestra: `"No se encontraron PRAMs con los filtros seleccionados."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — es una vista de consulta siempre disponible~~
- [x] Campo requerido nulo o vacío → ~~no aplica — es una vista de solo lectura~~
- [x] Acción en estado inválido → cubierto: PRAMs en egreso (estado terminal) no aparecen en la grilla activa
- [x] Registro modificado concurrentemente → ~~no aplica — es solo lectura~~

## Datos y Reglas de Negocio

- **RN-16**: El semáforo evalúa documentos requeridos y estado de visitas.
- **RN-17**: El umbral para activar amarillo (días antes del vencimiento) es parametrizable por tipo de visita. Valor por defecto a confirmar.
- **Criterio 1.5 del PRD**: El semáforo debe permitir identificar siniestros con documentos o visitas pendientes en menos de 30 segundos.

## Lo que NO cubre esta HU

- El control detallado de documentos faltantes por visita → HU-1.0.25
- La devolución de visita al preventor desde el semáforo → HU-1.0.27
- La grilla general de PRAM activos con todos los filtros → HU-1.0.33 (la grilla "madre" del módulo)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.25-PRAM-control-documentos-faltantes
    tipo: referencial
    motivo: >
      La evaluación de documentos faltantes de HU-1.0.25 alimenta
      el cálculo del color del semáforo.
  - id: HU-1.0.14-PRAM-verificacion-post-medidas-t3
    tipo: referencial
    motivo: >
      El estado de las visitas T3-T6 (completadas/vencidas/pendientes)
      alimenta el semáforo.
  - id: HU-1.0.27-PRAM-devolucion-visita-preventor
    tipo: referencial
    motivo: >
      Desde el detalle del semáforo el BO puede devolver visitas
      al preventor (HU-1.0.27).
```

## Acceptance Checklist

- [ ] Confirmar el umbral en días antes del vencimiento que activa el color amarillo (RN-17 — parametrizable pero necesita un default).
- [ ] Confirmar si los PRAMs en estado "egreso" aparecen en alguna vista del semáforo (historial) o no aparecen en absoluto.
- [ ] Confirmar si el semáforo evalúa también alertas de notificación SRT pendientes (incumplimiento, egreso) o solo documentos y visitas.
