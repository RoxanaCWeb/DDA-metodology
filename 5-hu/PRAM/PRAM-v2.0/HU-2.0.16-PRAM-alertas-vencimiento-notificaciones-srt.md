---
id: HU-2.0.16-PRAM-alertas-vencimiento-notificaciones-srt
type: hu
epic: PRAM
modulo: pram
version: "2.0"
status: draft
date: 2026-06-26
origin: PRD-Pram-v2.0
---

# HU-2.0.16-PRAM — Alertas de vencimiento y notificaciones SRT pendientes

## Narrativa Principal

**Como** BO (y preventor para mis visitas asignadas),
**quiero** recibir alertas internas proactivas cuando las visitas PRAM están próximas a vencer o vencidas, y cuando hay notificaciones a la SRT pendientes de generar cuyo plazo está por vencer o ya venció,
**para** actuar antes de incumplir los plazos normativos sin necesidad de revisar manualmente cada siniestro.

## Contexto de Dominio

- **Alertas de vencimiento:** Notificaciones internas del sistema. El umbral de alerta temprana (cuántos días antes del vencimiento se genera) es parametrizable. Default: 3 días.
- **Alertas de SRT pendiente:** Aparte de los vencimientos de visita, el sistema alerta cuando hay PDFs de notificación a SRT que aún no fueron generados y cuyo plazo está en curso o vencido: incumplimiento (24hs), egreso (72hs), ausencia de firma (5 días hábiles desde T1).
- **Centro de alertas:** Panel centralizado visible para el BO con todas las alertas activas ordenadas por urgencia.
- **Alcance de alertas:** El BO ve alertas de todos los PRAMs de su portafolio. El preventor solo ve alertas de sus visitas asignadas (RN-16).

## Criterios de Aceptación

### Happy Path

#### Escenario A: Alerta temprana al BO — visita T3 próxima a vencer
**Dado que** el PRAM `"PRAM-2026-0045"` tiene la visita T3 con `fecha_limite: "2026-07-18"`
Y hoy es `"2026-07-15"` (3 días antes del vencimiento, igual al umbral configurado de 3 días),
**Cuando** el sistema ejecuta la evaluación periódica de alertas,
**Entonces** el sistema genera una alerta interna para el BO: `"Visita T3 del PRAM PRAM-2026-0045 vence el 2026-07-18 (3 días). Preventor asignado: {nombre_preventor}."`
Y el badge de alerta aparece en la columna "Alerta" de la grilla con indicador Amarillo
Y la alerta aparece en el panel de alertas del BO ordenada por fecha de vencimiento

#### Escenario B: Alerta al BO — visita vencida sin completar
**Dado que** la visita T5 del PRAM `"PRAM-2026-0045"` tenía `fecha_limite: "2026-12-15"` y hoy es `"2026-12-16"` (vencida ayer)
Y la visita T5 sigue en estado `"Pendiente"`,
**Cuando** el sistema evalúa las alertas,
**Entonces** la alerta de esa visita escala a Rojo: `"VENCIDA: Visita T5 del PRAM PRAM-2026-0045 venció el 2026-12-15. Sin completar."`
Y el badge de alerta en la grilla pasa a Rojo
Y la alerta persiste en el panel de alertas hasta que la visita sea completada o el BO la marque como "Atendida"

#### Escenario C: Alerta urgente — PDF de incumplimiento pendiente dentro de plazo
**Dado que** la visita T3 del PRAM `"PRAM-2026-0045"` fue completada con incumplimiento el `"2026-07-15T16:00:00"`
Y aún no se generó el PDF de notificación a SRT
Y han transcurrido 18hs (faltan 6hs para el vencimiento del plazo de 24hs),
**Cuando** el sistema evalúa las alertas de SRT pendiente,
**Entonces** el sistema genera alerta urgente: `"⚠️ Plazo de notificación a SRT vence en 6hs. Incumplimiento visita T3 — PRAM PRAM-2026-0045. Generar PDF de incumplimiento."`
Y la alerta aparece destacada en el panel con indicador de cuenta regresiva

#### Escenario D: Alerta al preventor — su visita asignada próxima a vencer
**Dado que** el preventor `"P-07"` tiene asignada la visita T4 del PRAM `"PRAM-2026-0046"` con `fecha_limite: "2026-07-20"`
Y hoy es `"2026-07-17"` (3 días antes del vencimiento),
**Cuando** el sistema evalúa las alertas,
**Entonces** el preventor `"P-07"` recibe alerta: `"Tu visita T4 del PRAM PRAM-2026-0046 vence el 2026-07-20 (3 días)."`
Y el preventor `"P-08"` (que tiene otras visitas) no recibe esta alerta

#### Escenario E: BO marca alerta como "Atendida"
**Dado que** el panel de alertas del BO muestra la alerta: `"Visita T3 de PRAM-2026-0045 vence el 2026-07-18 (1 día)"`
Y el BO ya habló con el preventor y está al tanto,
**Cuando** el BO hace clic en "Marcar como atendida" en esa alerta,
**Entonces** la alerta se archiva (no se elimina)
Y el badge en la grilla continúa mostrando el estado real (Amarillo si sigue incompleta)
Y el historial registra: `"Alerta 'Visita T3 vence 2026-07-18' marcada como atendida por {usuario_bo} el 2026-07-17."`

#### Escenario F: Alerta se desactiva automáticamente al completar la acción
**Dado que** existe una alerta activa: `"PDF de incumplimiento pendiente — T3 PRAM-2026-0045"`
Y el BO genera el PDF de incumplimiento (HU-2.0.15),
**Cuando** el PDF queda registrado en el sistema,
**Entonces** la alerta `"PDF de incumplimiento pendiente"` se desactiva automáticamente
Y desaparece del panel de alertas activas
Y pasa al historial de alertas: `"Alerta resuelta automáticamente: PDF de incumplimiento T3 generado el 2026-07-15."`

---

### Escenarios de Error / Edge Cases

#### Escenario: PRAM cancelado — sus alertas se desactivan
**Dado que** el PRAM `"PRAM-2026-0048"` tenía 2 alertas activas (visita T3 vence en 2 días, PDF de incumplimiento T1 pendiente)
Y el BO cancela el PRAM,
**Cuando** se procesa la cancelación,
**Entonces** ambas alertas del PRAM `"PRAM-2026-0048"` se desactivan automáticamente
Y desaparecen del panel de alertas activas del BO

#### Escenario: Alerta de ausencia de firma — 5 días hábiles desde T1 vencidos
**Dado que** la visita T1 del PRAM `"PRAM-2026-0049"` fue completada el `"2026-07-01"` (lunes)
Y han transcurrido 6 días hábiles sin firma del representante de trabajadores (plazo de 5 días hábiles vencido)
Y aún no se generó el PDF de ausencia de firma,
**Cuando** el sistema evalúa las alertas,
**Entonces** aparece alerta en Rojo: `"⚠️ Plazo vencido: Ausencia de firma del representante (PRAM PRAM-2026-0049). Venció el 2026-07-08. Generar PDF de notificación."`

#### Escenario: BO con múltiples alertas — panel ordenado por urgencia
**Dado que** el BO tiene activas:
  - Alerta Rojo: "Visita T3 de PRAM-2026-0045 vencida (3 días)"
  - Alerta Amarillo: "PDF de egreso pendiente — 48hs restantes — PRAM-2026-0030"
  - Alerta Amarillo: "Visita T5 de PRAM-2026-0046 vence en 2 días",
**Cuando** el BO abre el panel de alertas,
**Entonces** las alertas están ordenadas: primero las Rojas (más urgentes), luego las Amarillas por tiempo restante ascendente

#### Escenario: Preventor no ve alertas de visitas de otro preventor
**Dado que** el preventor `"P-07"` solo tiene asignadas las visitas T1 y T4 del PRAM `"PRAM-2026-0045"`
Y existen alertas activas por las visitas T3 y T6 del mismo PRAM asignadas a `"P-08"`,
**Cuando** el preventor `"P-07"` accede a su panel de alertas,
**Entonces** solo ve las alertas de sus visitas asignadas (T1 y T4)
Y no ve las alertas de las visitas de `"P-08"`

#### Escenario: Umbral parametrizable — alerta a 5 días en lugar de 3
**Dado que** el administrador configuró el umbral de alerta temprana en `5 días` (en lugar del default de 3),
**Dado que** la visita T6 del PRAM `"PRAM-2026-0047"` vence en `"2026-12-20"` y hoy es `"2026-12-15"` (5 días antes),
**Cuando** el sistema evalúa las alertas,
**Entonces** se genera alerta Amarillo para T6 (porque 5 días ≤ umbral configurado de 5 días)
Y si el umbral fuera 3 días, esta alerta no se generaría aún

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: PRAM cancelado → alertas desactivadas automáticamente
- [x] Campo requerido nulo o vacío → ~~no aplica~~ — las alertas las genera el sistema, no el usuario
- [x] Acción en estado inválido → ~~no aplica~~ — marcar como "Atendida" no tiene restricción de estado
- [ ] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos BOs marcan la misma alerta simultáneamente — confirmar comportamiento

## Datos y Reglas de Negocio

- **RN-20:** Umbral de alerta temprana parametrizable. Default: 3 días antes del vencimiento de cualquier visita.
- **RN-15:** Plazo notificación SRT por incumplimiento: 24hs. Alerta urgente cuando resta ≤ 50% del plazo.
- **RN-13:** Plazo PDF de egreso: 72hs desde T6. Alerta urgente cuando resta ≤ 50% del plazo.
- **RN-19:** Plazo de ausencia de firma: 5 días hábiles desde T1. Alerta cuando vence sin PDF generado.
- **RN-16:** El preventor solo recibe alertas de sus visitas asignadas. No ve alertas de otros preventores.
- Las alertas se desactivan automáticamente cuando se completa la acción que las disparó.
- El BO puede marcar alertas como "Atendidas" para archivarlas sin desactivarlas (la acción sigue pendiente).
- Las alertas archivadas como "Atendidas" siguen siendo accesibles en el historial de alertas.
- Los plazos normativos de SRT (24hs incumplimiento, 72hs egreso, 5 días firma) son parametrizables por el administrador.
- El panel de alertas ordena: Rojo (vencidas y urgentes SRT) > Amarillo (próximas a vencer) > ordenadas por tiempo restante ascendente dentro de cada nivel.

## Lo que NO cubre esta HU

- Generación de los PDFs de notificación a SRT → HU-2.0.15 [esta HU solo genera las alertas que avisan que se debe generar]
- Envío automático de emails o SMS → fuera de scope v2.0 [solo notificaciones internas]
- Configuración de parámetros de umbral de alertas → funcionalidad de administración fuera de scope de esta HU
- Semáforo de completitud documental → HU-2.0.14 [son mecanismos relacionados pero distintos: semáforo = estado documental; alertas = proactividad temporal]

## Dependencias

```yaml
dependencias:
  - id: HU-2.0.8-PRAM-visitas-investigacion-t1-t2
    tipo: referencial
    motivo: >
      Las alertas de vencimiento se disparan sobre las visitas del PRAM.
      Las visitas deben existir para que haya fechas límite que evaluar.
  - id: HU-2.0.15-PRAM-reportes-pdf-srt
    tipo: referencial
    motivo: >
      Las alertas de SRT pendiente se desactivan automáticamente cuando
      el BO genera el PDF correspondiente (HU-2.0.15).
  - id: HU-2.0.7-PRAM-ausencia-firma-representante
    tipo: referencial
    motivo: >
      La alerta de ausencia de firma se dispara al vencer el plazo de
      5 días hábiles gestionado en HU-2.0.7.
  - id: HU-1.0.31-PRAM-alertas-vencimiento-visitas
    tipo: reemplaza
    motivo: >
      Esta HU reemplaza HU-1.0.31 y HU-1.0.32 de v1.0, fusionando
      las alertas de vencimiento de visitas y las alertas de SRT pendiente.
```

## Acceptance Checklist

- [ ] Confirmar con qué frecuencia evalúa el sistema las alertas (¿batch diario a las 0hs, cada hora, en tiempo real?)
- [ ] Confirmar si el umbral de alerta es único para todos los tipos de visita o configurable por tipo (ej: T1 alerta con 1 día, T5 alerta con 5 días)
- [ ] Confirmar si existe un mecanismo de escalada (ej: si el BO no actúa en X horas, se notifica al supervisor)
- [ ] Confirmar si "Atendida" es lo mismo que "Snooze" (se reactiva después de X tiempo) o es definitiva hasta la resolución automática
- [ ] Confirmar si las alertas al preventor son del mismo tipo que las del BO o tienen un formato más simplificado
- [ ] Confirmar el cálculo de "días hábiles" para la alerta de ausencia de firma (¿considera feriados nacionales? ¿qué calendario usa?)
