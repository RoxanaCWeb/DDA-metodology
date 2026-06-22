---
id: HU-1.0.20-PRAM-verificacion-medidas-establecimientos-similares-t4
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.20-PRAM — Verificación de medidas en establecimientos similares (visita T4)

## Narrativa Principal

**Como** Preventor,
**quiero** registrar el resultado de la visita T4 de verificación de localizaciones similares para cada establecimiento declarado,
**para** constatar que las medidas replicadas fueron implementadas en el plazo acordado y notificar a la SRT si hay incumplimiento.

## Contexto de Dominio

- **Visita T4**: Verificación de localizaciones similares. Aplica SOLO si hay establecimientos similares registrados.
- **Cantidad**: Una visita T4 por cada establecimiento similar (no por el establecimiento principal — ese es T3).
- **Fecha límite**: `fin_plazo_acordado_medidas + 7 días [PD-01: hábiles o corridos — POR DEFINIR]`.
- **PD-01**: El tipo de días (hábiles o corridos) está pendiente de resolución con el cliente. Diferencia potencial: hasta 2-4 días.
- Documentos requeridos para T4: Constancia verificación loc. similares, Acta/constancia de visita (firmante: Rep. trabajadores), Fotos/anexos.

## Criterios de Aceptación

### Happy Path

#### Escenario: Preventor verifica cumplimiento en establecimiento similar T4
**Dado que** el PRAM `pram_id: "PRAM-2026-0045"` tiene 1 establecimiento similar "Planta Quilmes"
Y la visita T4 para "Planta Quilmes" tiene `fecha_limite: "2026-07-25"` (fin_plazo "2026-07-18" + 7 días [D-03 POR DEFINIR])
Y la visita T4 está asignada al Preventor `"Ana García"`,
**Cuando** el Preventor `"Ana García"` realiza la visita el `"2026-07-23"` y registra:
- `fecha_visita: "2026-07-23"`
- `resultado: "cumplimiento"`
- `observaciones: "Se verificó que la prensa equivalente de Planta Quilmes cuenta con protector de zona peligrosa instalado. Personal capacitado en el nuevo procedimiento de retiro de piezas."`
Y sube la constancia de verificación loc. similares y el acta de visita,
**Entonces** el sistema marca T4 de "Planta Quilmes" como `estado: "completada"` con `resultado: "cumplimiento"`
Y notifica al BO: `"T4 completada — Planta Quilmes — cumplimiento verificado (Ana García, 2026-07-23)."`

#### Escenario: Preventor detecta incumplimiento en T4 de establecimiento similar
**Dado que** el Preventor `"Ana García"` visita "Planta Quilmes" el `"2026-07-24"`,
**Cuando** el Preventor verifica que la medida "Instalar protector en prensa equivalente" NO está implementada:
- `resultado: "incumplimiento"`
- `medidas_incumplidas: [{ descripcion: "No se instaló protección en prensa HQ-02", detalle: "El encargado de planta indicó que el presupuesto para la modificación fue rechazado por la gerencia." }]`
**Entonces** el sistema activa alerta al BO: `"🔴 Incumplimiento T4 — Planta Quilmes (PRAM-2026-0045). Plazo para notificar a SRT: 24hs (vence: 2026-07-25T[hora]+24hs)."`

---

### Escenarios de Error / Edge Cases

#### Escenario: PRAM sin establecimientos similares — visita T4 no existe
**Dado que** el PRAM `"PRAM-2026-0046"` tiene `declaracion_similar: { aplica: false }`,
**Cuando** el BO o el Preventor busca la visita T4,
**Entonces** el sistema no muestra visitas T4
Y muestra: `"No hay visitas T4 programadas. El empleador declaró que no hay establecimientos con condiciones similares."`

#### Escenario: Preventor intenta completar T4 de un establecimiento que no tiene asignado
**Dado que** la T4 de "Planta Quilmes" está asignada al Preventor "Ana García"
Y el Preventor "Carlos López" intenta completarla,
**Cuando** "Carlos López" accede a la visita,
**Entonces** el sistema muestra: `"Esta visita está asignada al preventor Ana García."` (RN-13)

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: T4 no existe sin establecimientos similares
- [x] Campo requerido nulo o vacío → advertencia por documentos faltantes
- [x] Acción en estado inválido → cubierto: preventor no asignado no puede completar
- [x] Registro modificado concurrentemente → ~~no aplica — cada T4 es de un establecimiento distinto~~

## Datos y Reglas de Negocio

- **RN-12 — DISCREPANCIA DOCUMENTADA**: Plazo notificación incumplimiento a SRT: **24hs** (cliente, prevalece) vs **72hs** (Res. 1392/2005). Parametrizable.
- Una instancia T4 por cada establecimiento similar — no por el establecimiento principal (ese tiene T3).
- **PD-01**: Los 7 días del plazo de T4 pueden ser hábiles o corridos — no definido. Documentado como pendiente.

## Lo que NO cubre esta HU

- La declaración jurada de establecimientos similares → HU-1.0.18
- La verificación del establecimiento principal → HU-1.0.14 (T3)
- La generación del PDF de incumplimiento → HU-1.0.28

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.18-PRAM-declaracion-jurada-establecimientos-similares
    tipo: bloqueante
    motivo: >
      La visita T4 solo existe si hay establecimientos similares registrados.
  - id: HU-1.0.19-PRAM-replicacion-medidas-establecimientos-similares
    tipo: referencial
    motivo: >
      Las medidas replicadas son lo que el preventor verifica en T4.
  - id: HU-1.0.28-PRAM-reporte-pdf-incumplimiento-srt
    tipo: referencial
    motivo: >
      Incumplimiento en T4 activa el flujo de generación del PDF de
      notificación a SRT.
```

## Acceptance Checklist

- [ ] **Resolver PD-01**: confirmar si los 7 días del plazo de T4 son hábiles o corridos. Impacta la fecha límite de la visita.
- [ ] Confirmar el default de producción para plazo de notificación de incumplimiento (24hs vs 72hs — RN-12).
