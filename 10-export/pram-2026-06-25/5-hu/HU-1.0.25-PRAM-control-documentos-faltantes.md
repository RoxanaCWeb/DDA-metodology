---
id: HU-1.0.25-PRAM-control-documentos-faltantes
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.25-PRAM — Control de documentos faltantes por siniestro

## Narrativa Principal

**Como** BO,
**quiero** ver para un PRAM específico la lista completa de documentos requeridos por tipo de visita y cuáles están faltantes,
**para** tomar acciones concretas (solicitar al preventor, subir directamente) antes de que el incumplimiento afecte el semáforo o una auditoría SRT.

## Contexto de Dominio

- **Documentos requeridos**: Cada tipo de visita tiene documentos obligatorios según la tabla del PRD (sección 9).
- La evaluación de completitud documental alimenta el semáforo (HU-1.0.26).
- El BO puede navegar directamente desde un documento faltante a la pantalla de subida.
- **RN-16**: El semáforo evalúa documentos requeridos según la tabla de documentos por tipo de visita.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO ve la lista de documentos faltantes en un PRAM con documentación incompleta
**Dado que** el PRAM `pram_id: "PRAM-2026-0045"` tiene las visitas T1 (completada) y T3 (completada),
**Cuando** el BO accede a la sección "Documentación" del PRAM y selecciona la vista "Documentos faltantes",
**Entonces** el sistema muestra:

**Visita T1 — Investigación inicial:**
- ✓ Informe de Investigación (subido: informe-investigacion-inicial.pdf)
- ✓ Evaluación de riesgos del puesto/sector
- ✗ **Acta de instauración de PRAM — FALTANTE** (requiere firma: Empleador) [Subir ahora →]
- ✓ Declaración jurada establecimientos similares
- ✓ Acta/constancia de visita
- ✓ Fotos/anexos

**Visita T3 — Verificación post-medidas:**
- ✓ Constancia verificación post-medidas
- ✗ **Acta/constancia de visita — FALTANTE** (requiere firma: Rep. trabajadores) [Subir ahora →]
- ✓ Fotos/anexos

Y el BO puede hacer clic en "Subir ahora →" de cada faltante para ir directamente a la pantalla de subida

#### Escenario: PRAM con documentación completa
**Dado que** todos los documentos requeridos de todas las visitas completadas están subidos,
**Cuando** el BO accede a "Documentos faltantes",
**Entonces** el sistema muestra: `"Documentación completa. No hay documentos faltantes en las visitas realizadas."`

---

### Escenarios de Error / Edge Cases

#### Escenario: Visita aún no iniciada — sus documentos no aparecen como faltantes
**Dado que** el PRAM tiene T5 y T6 programadas pero aún no realizadas,
**Cuando** el BO accede a la vista de documentos faltantes,
**Entonces** el sistema NO lista los documentos de T5 y T6 como faltantes (la visita no ocurrió aún)
Y muestra solo los faltantes de visitas ya completadas

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — es una vista de consulta~~
- [x] Campo requerido nulo o vacío → ~~no aplica — es una vista de solo lectura~~
- [x] Acción en estado inválido → cubierto: visitas no iniciadas no generan faltantes
- [x] Registro modificado concurrentemente → ~~no aplica — es una vista de lectura~~

## Datos y Reglas de Negocio

- **RN-16**: El semáforo evalúa documentos requeridos según la tabla PRD sección 9.
- Solo se evalúan documentos de visitas ya realizadas (completadas o en curso) — no las futuras.
- El campo `firmante` de la tabla de documentos se muestra como referencia (Empleador, Rep. trabajadores, etc.) para que el BO sepa a quién solicitar la firma.

## Lo que NO cubre esta HU

- El semáforo de completitud global de todos los PRAMs → HU-1.0.26
- La subida de documentos → HU-1.0.24 (BO), HU-1.0.23 (Preventor)
- La devolución de visita al preventor para completar → HU-1.0.27

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.24-PRAM-subida-clasificacion-pdfs-bo
    tipo: referencial
    motivo: >
      Los documentos subidos por el BO y el Preventor son la fuente
      que esta HU evalúa para determinar faltantes.
  - id: HU-1.0.26-PRAM-semaforo-completitud
    tipo: referencial
    motivo: >
      Esta HU provee el detalle documental que el semáforo global
      usa para calcular el color de cada PRAM.
```

## Acceptance Checklist

- [ ] Confirmar si los documentos OPCIONALES (ej: Fotos/anexos) aparecen en la lista o solo los obligatorios.
- [ ] Confirmar si el BO puede marcar un documento faltante como "no aplica" para este PRAM específico.
