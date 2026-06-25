---
id: HU-1.0.15-PRAM-verificacion-localizaciones-similares-t4
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-25
origin: PRD-Pram-v1.0
---

# HU-1.0.15-PRAM — Visita T4: visualización de plazo y programación de verificación de localizaciones similares

## Narrativa Principal

**Como** BO,
**quiero** ver la visita SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4) programada con su fecha límite calculada en días hábiles,
**para** planificar y asignar la verificación de cada establecimiento similar dentro del plazo normativo.

## Contexto de Dominio

- **Tipo de visita en sistema:** SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO (T4)
- **Condición de existencia**: La visita T4 solo existe si hay establecimientos similares declarados (HU-1.0.18). Una instancia T4 por cada establecimiento similar.
- **Fecha límite**: `fin_plazo_acordado_medidas + 7 días HÁBILES` (PD-01 resuelto 2026-06-25).
- **Días hábiles**: excluyen sábados, domingos y feriados nacionales.
- Esta HU cubre el cálculo y visualización del plazo de T4. El registro del resultado de la visita está en HU-1.0.20.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO visualiza visitas T4 programadas al transicionar a seguimiento
**Dado que** el PRAM `pram_id: "PRAM-2026-0045"` tiene 2 establecimientos similares: "Planta Quilmes" y "Depósito Avellaneda"
Y el `fin_plazo_acordado_medidas` es `"2026-07-18"` (viernes),
**Cuando** el PRAM transiciona a estado "en seguimiento",
**Entonces** el sistema crea automáticamente 2 visitas T4 — una por establecimiento similar — con:
- `tipo: "SEGUIMIENTO PRAM - ESTABLECIMIENTO SIMILAR / STRO"`
- `fecha_limite: "2026-07-29"` (2026-07-18 vie + 7 hábiles: lun 21, mar 22, mié 23, jue 24, vie 25, lun 28, mar 29)
- `estado: "pendiente"`
- `establecimiento: { nombre: "Planta Quilmes" }` y `{ nombre: "Depósito Avellaneda" }` respectivamente
Y el BO puede ver ambas visitas T4 en la sección de visitas del PRAM con el plazo indicado.

#### Escenario: BO asigna preventor a una visita T4
**Dado que** el PRAM `"PRAM-2026-0045"` tiene la visita T4 de "Planta Quilmes" en estado `"pendiente"`,
**Cuando** el BO asigna el Preventor `"Ana García"` a esa visita,
**Entonces** el sistema actualiza la visita con `preventor_asignado: "Ana García"` y cambia estado a `"asignada"`
Y notifica al Preventor: `"Tenés una visita T4 asignada — Planta Quilmes (PRAM-2026-0045). Fecha límite: 2026-07-29."`.

#### Escenario: Alerta de vencimiento próximo en T4
**Dado que** la visita T4 de "Planta Quilmes" tiene `fecha_limite: "2026-07-29"` y `estado: "pendiente"` o `"asignada"`,
**Cuando** faltan 48hs para el vencimiento (`fecha_actual >= "2026-07-27"`),
**Entonces** el sistema muestra alerta al BO: `"⚠️ T4 próxima a vencer — Planta Quilmes (PRAM-2026-0045). Vence: 2026-07-29."`.

---

### Escenarios de Error / Edge Cases

#### Escenario: PRAM sin establecimientos similares — no se crean visitas T4
**Dado que** el PRAM `"PRAM-2026-0046"` tiene `declaracion_similar: { aplica: false }`,
**Cuando** el PRAM transiciona a "en seguimiento",
**Entonces** el sistema NO crea ninguna visita T4 para ese PRAM.

#### Escenario: T4 vencida sin completar — alerta de incumplimiento de plazo
**Dado que** la visita T4 de "Depósito Avellaneda" tiene `fecha_limite: "2026-07-29"` y hoy es `"2026-07-30"` con estado `"pendiente"`,
**Cuando** el BO accede al PRAM,
**Entonces** la visita T4 aparece marcada como `"vencida"` con alerta: `"🔴 Visita T4 vencida — Depósito Avellaneda. Fecha límite: 2026-07-29."`.

#### Escenario: Feriado en el cálculo de días hábiles
**Dado que** `fin_plazo_acordado_medidas` es `"2026-07-08"` (miércoles) y hay un feriado nacional el `"2026-07-09"` (Día de la Independencia),
**Cuando** el sistema calcula la fecha límite de T4,
**Entonces** `fecha_limite` = `"2026-07-17"` (jue 09 es feriado → no cuenta: vie 10, lun 13, mar 14, mié 15, jue 16, vie 17, lun 20 = 7 hábiles → `"2026-07-17"`).

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido (sin similares) → cubierto: Escenario "PRAM sin establecimientos similares"
- [x] Campo requerido nulo o vacío → no aplica — la fecha límite la calcula el sistema automáticamente
- [x] Acción en estado inválido → cubierto: visita T4 vencida sin completar
- ~~Registro modificado concurrentemente~~ — no aplica para asignación de preventor (una visita por establecimiento)

## Datos y Reglas de Negocio

- **Fecha límite T4**: `fin_plazo_acordado_medidas + 7 días HÁBILES`. Los días hábiles excluyen sábados, domingos y feriados nacionales.
- **Una T4 por establecimiento similar**: si hay 3 similares, se crean 3 visitas T4 independientes.
- **Esta HU cubre**: cálculo del plazo, visualización, asignación de preventor y alertas de vencimiento.
- **HU-1.0.20 cubre**: registro del resultado de la visita (cumplimiento / incumplimiento).

## Lo que NO cubre esta HU

- Registro del resultado de la visita T4 (cumplimiento / incumplimiento) → HU-1.0.20
- Declaración jurada de establecimientos similares → HU-1.0.18
- Generación del PDF de incumplimiento ante SRT → HU-1.0.28
- Verificación del establecimiento principal (T3) → HU-1.0.14

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.18-PRAM-declaracion-jurada-establecimientos-similares
    tipo: bloqueante
    motivo: >
      La visita T4 solo existe si hay establecimientos similares registrados.
      Sin HU-1.0.18 no hay T4.
  - id: HU-1.0.20-PRAM-verificacion-medidas-establecimientos-similares-t4
    tipo: referencial
    motivo: >
      HU-1.0.20 registra el resultado de la visita T4 que esta HU programa.
      Alcances separados: esta HU = plazo y programación; HU-1.0.20 = resultado.
```

## Acceptance Checklist

- [x] PD-01 resuelto: 7 días HÁBILES (2026-06-25).
- [ ] Confirmar fuente del calendario de feriados nacionales que usa el sistema para el cálculo de días hábiles.
- [ ] Confirmar umbral de alerta de vencimiento próximo (se asume 48hs — validar con cliente).
