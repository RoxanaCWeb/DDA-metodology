---
id: HU-1.0.33-PRAM-grilla-activos-filtros-navegacion
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.33-PRAM — Grilla de PRAM activos con filtros, fechas clave y navegación al detalle

## Narrativa Principal

**Como** BO,
**quiero** ver la grilla principal de PRAMs activos con sus estados, semáforo de completitud, alertas y fechas clave, y filtrar por estado, preventor o rango de fechas,
**para** tener una vista de trabajo completa de todos los PRAMs en curso y navegar rápidamente al detalle de cualquiera.

## Contexto de Dominio

- **Grilla principal**: Pantalla de entrada al módulo PRAM para el BO. Muestra todos los PRAMs activos (activado, en investigación, en seguimiento).
- El semáforo de completitud (HU-1.0.26) se muestra como columna en la grilla.
- Las alertas activas se muestran como contador en la grilla.
- Cada fila navega al detalle del PRAM (donde se gestionan todas las acciones).
- Los PRAMs en estado "egreso" no aparecen en la grilla activa (están en historial).

## Criterios de Aceptación

### Happy Path

#### Escenario: BO accede a la grilla principal de PRAM activos
**Dado que** el BO `"operador01"` accede a la pantalla "Gestión de Programas — PRAM",
**Entonces** el sistema muestra la grilla con las columnas:

| N° PRAM | Siniestro | Tipo | Empleador | Estado | Semáforo | Fecha 0 | Próx. Vencimiento | Preventor | Alertas |
|---------|-----------|------|-----------|--------|----------|---------|------------------|-----------|---------|
| PRAM-2026-0045 | SAS-2026-00100 | AT | Metalúrgica SA | en_seguimiento | 🔴 | 2026-06-18 | T3: 2026-07-20 (VENCIDA) | Ana García | 2 |
| PRAM-2026-0040 | SAS-2026-00085 | EP | Construcciones SRL | en_investigacion | 🟡 | 2026-06-01 | T1: 2026-06-04 | Carlos López | 1 |
| PRAM-2026-0038 | SAS-2026-00071 | Accidente in itinere | Transporte Norte SA | activado | ⬜ | 2026-05-25 | — | (sin asignar) | 0 |

Y el BO puede ordenar por cualquier columna
Y el BO puede hacer clic en una fila para navegar al detalle del PRAM

#### Escenario: BO filtra la grilla por estado
**Dado que** el BO aplica el filtro `estado: "en_seguimiento"`,
**Cuando** el sistema aplica el filtro,
**Entonces** la grilla muestra solo los PRAMs con `estado: "en_seguimiento"`
Y el total de filas se actualiza: `"Mostrando 8 de 21 PRAMs"`

#### Escenario: BO filtra la grilla por tipo de siniestro
**Dado que** el BO selecciona `tipo: "AT"` en el filtro,
**Cuando** el sistema aplica el filtro,
**Entonces** la grilla muestra solo los PRAMs cuyo siniestro SAS corresponde a Accidente de Trabajo (AT)
Y el total de filas se actualiza

#### Escenario: BO filtra la grilla por preventor
**Dado que** el BO selecciona `preventor: "Ana García"` en el filtro,
**Cuando** el sistema aplica el filtro,
**Entonces** la grilla muestra los PRAMs que tienen al menos una visita asignada a "Ana García"

#### Escenario: BO navega al detalle de un PRAM
**Dado que** el BO ve la grilla con el PRAM `"PRAM-2026-0045"` en estado rojo,
**Cuando** el BO hace clic en la fila,
**Entonces** el sistema navega al detalle del PRAM `"PRAM-2026-0045"` mostrando: datos del siniestro, formulario SRT, visitas, documentos, establecimientos similares, acciones disponibles y alertas activas

---

### Escenarios de Error / Edge Cases

#### Escenario: Sin PRAMs activos
**Dado que** no hay PRAMs en estados activado, en investigación o en seguimiento,
**Cuando** el BO accede a la grilla,
**Entonces** muestra: `"No hay PRAMs activos en este momento."`

#### Escenario: Grilla con más de 50 PRAMs — paginación
**Dado que** hay 127 PRAMs activos,
**Cuando** el BO accede a la grilla sin filtros,
**Entonces** el sistema muestra los primeros 50 PRAMs con paginación: `"Mostrando 1-50 de 127. [Anterior] [1] [2] [3] [Siguiente]"`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — vista siempre disponible para el BO~~
- [x] Campo requerido nulo o vacío → ~~no aplica — es una vista de solo lectura~~
- [x] Acción en estado inválido → cubierto: sin PRAMs activos muestra mensaje vacío
- [x] Registro modificado concurrentemente → ~~no aplica — es solo lectura; se actualiza al recargar~~

## Datos y Reglas de Negocio

- La grilla muestra PRAMs en estados: activado, en_investigacion, en_seguimiento. Los PRAMs en "egreso" están en una vista de historial separada.
- El semáforo de la grilla usa la misma lógica de HU-1.0.26.
- Los filtros disponibles: estado, tipo de siniestro (AT · EP · Accidente in itinere), preventor, rango de Fecha 0, rango de próximo vencimiento.
- La columna "Tipo" muestra el tipo de siniestro SAS: AT (Accidente de Trabajo), EP (Enfermedad Profesional), o Accidente in itinere. Se sincroniza desde SAS.
- La columna "Próx. Vencimiento" muestra la fecha límite de la visita más urgente no completada.

## Lo que NO cubre esta HU

- El detalle del PRAM (pantalla a la que se navega) — es la suma de HU-1.0.4 en adelante
- El semáforo con detalle de qué falta → HU-1.0.26
- Las alertas con detalle → HU-1.0.31, HU-1.0.32
- El historial de PRAMs en egreso → [no en scope v1]

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.1-PRAM-activacion-automatica-desde-sas
    tipo: referencial
    motivo: >
      Los PRAMs mostrados en la grilla son creados por HU-1.0.1/HU-1.0.2.
  - id: HU-1.0.26-PRAM-semaforo-completitud
    tipo: referencial
    motivo: >
      El semáforo en la grilla usa la lógica de evaluación de HU-1.0.26.
  - id: HU-1.0.31-PRAM-alertas-vencimiento-visitas
    tipo: referencial
    motivo: >
      El contador de alertas de la grilla refleja las alertas activas
      de HU-1.0.31 y HU-1.0.32.
```

## Acceptance Checklist

- [ ] Confirmar qué columnas son fijas y cuáles son opcionales/configurables en la grilla.
- [ ] Confirmar el comportamiento del filtro por "preventor" — ¿filtra por el preventor asignado al PRAM o por cualquier visita asignada a ese preventor?
- [ ] Confirmar si hay una vista de historial de PRAMs en estado "egreso" accesible desde la misma pantalla.
- [ ] Confirmar el número de filas por página por defecto.
