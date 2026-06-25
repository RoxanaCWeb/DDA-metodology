---
id: HU-1.0.7-PRAM-egreso-anticipado
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-25
origin: PRD-Pram-v1.0
---

# HU-1.0.7-PRAM — Egreso anticipado del PRAM

## Narrativa Principal

**Como** BO,
**quiero** registrar el egreso anticipado de un PRAM cuando el tipo de establecimiento es temporal, estacional u obra, una vez completada la auditoría final previa,
**para** cerrar el programa normativamente antes del año mínimo cuando las condiciones laborales que originaron el accidente ya no existen.

## Contexto de Dominio

- **Egreso anticipado**: Cierre del PRAM antes de cumplir el año completo de seguimiento. Aplica exclusivamente cuando el tipo de establecimiento (campo en formulario SRT, sección 02) es: tarea temporal, tarea estacional, u obra.
- **Condición normativa** (Art. 4.4 Res. 1392/2005): Si el puesto o sector desaparecerá antes de los 6 o 12 meses (porque la tarea es temporal, estacional o la obra finaliza), el empleador informa a la ART para que realice una auditoría final previa que avale la salida anticipada.
- **Auditoría final previa**: Prerequisito para el egreso anticipado. Debe estar registrada en el sistema. ⚠️ Pendiente de confirmación: ¿es una visita tipo T6 adelantada o un documento separado?
- **Comunicación a SRT**: Al igual que el egreso normativo, la ART debe comunicar el egreso a la SRT dentro de las 72hs de la auditoría final (PDF). ⚠️ Pendiente de confirmación.
- El egreso anticipado es un **estado terminal**: el PRAM no puede reabrirse.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO registra egreso anticipado por tarea de obra finalizada
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0055"` con `estado: "en_seguimiento"`,
Y el campo "Tipo de establecimiento" en sección 02 del formulario SRT indica `"Obra"`,
Y el BO registró la auditoría final previa en el sistema (⚠️ mecanismo exacto a confirmar),
Y la obra finalizó antes del año mínimo,
**Cuando** el BO selecciona la acción "Egreso anticipado"
Y confirma que la auditoría final fue completada,
**Entonces** el sistema valida que se cumplen las condiciones de elegibilidad (tipo de establecimiento = temporal/estacional/obra)
Y valida que la auditoría final previa está registrada
Y cambia el estado del PRAM a `estado: "egreso"` con `tipo_egreso: "anticipado"`
Y habilita la generación del PDF de comunicación de egreso a la SRT (plazo: 72hs)
Y registra en historial: `"Egreso anticipado registrado por {usuario_bo} el 2026-06-25. Motivo: obra finalizada antes del plazo de 12 meses."`
Y el PRAM deja de aparecer en la grilla de PRAMs activos

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta egreso anticipado sin auditoría final previa registrada
**Dado que** el PRAM `"PRAM-2026-0055"` tiene tipo de establecimiento = "Obra"
Y la auditoría final previa no ha sido registrada,
**Cuando** el BO intenta ejecutar el egreso anticipado,
**Entonces** el sistema bloquea la acción y muestra: `"Para registrar el egreso anticipado se requiere completar primero la auditoría final previa."`

#### Escenario: BO intenta egreso anticipado en establecimiento no elegible
**Dado que** el PRAM `"PRAM-2026-0048"` tiene tipo de establecimiento = "Permanente" (no temporal/estacional/obra),
**Cuando** el BO intenta seleccionar la acción "Egreso anticipado",
**Entonces** el sistema no muestra la opción (solo visible cuando el tipo de establecimiento es elegible)
O muestra: `"El egreso anticipado solo aplica para tareas temporales, estacionales u obras. Este establecimiento tiene tipo 'Permanente'."`

#### Escenario: Sistema solicita confirmación antes de ejecutar el egreso
**Dado que** el BO completó todos los prerequisitos,
**Cuando** el BO confirma el egreso anticipado,
**Entonces** el sistema muestra: `"¿Confirmar egreso anticipado de PRAM-2026-0055? Esta acción es irreversible. Tendrá 72 horas para generar y enviar el PDF de comunicación a la SRT."`
Y el BO debe confirmar una segunda vez

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto: auditoría final previa obligatoria
- [x] Tipo de establecimiento no elegible → cubierto: acción no disponible
- [x] Acción irreversible → cubierto: confirmación en dos pasos
- [ ] Comunicación a SRT dentro de 72hs → ⚠️ mecanismo igual que HU-1.0.6 (egreso normativo) — confirmar si aplica

## Datos y Reglas de Negocio

- El egreso anticipado aplica exclusivamente cuando el campo "Tipo de establecimiento" en sección 02 del formulario SRT indica: tarea temporal, tarea estacional, u obra.
- Prerequisito: auditoría final previa completada y registrada en el sistema.
- El plazo mínimo de permanencia en PRAM (1 año) no aplica al egreso anticipado.
- El egreso anticipado es un estado terminal equivalente al egreso normativo — el PRAM no puede reabrirse.
- La comunicación de egreso a la SRT (PDF, 72hs) aplica también para el egreso anticipado.

## Lo que NO cubre esta HU

- El egreso normativo (12 meses) → HU-1.0.6
- La generación del PDF de comunicación de egreso → ver HU-1.0.6 (mismo mecanismo)
- La cancelación de un PRAM por error → HU-1.0.34

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.6-PRAM-egreso-normativo
    tipo: referencial
    motivo: >
      El egreso anticipado comparte el estado terminal y el flujo de
      comunicación a SRT (PDF, 72hs) con el egreso normativo.
      Escribir HU-1.0.7 después de HU-1.0.6 para reusar los patrones.
  - id: HU-1.0.8-PRAM-formulario-srt-secciones-01-08
    tipo: referencial
    motivo: >
      El campo "Tipo de establecimiento" (sección 02 del formulario SRT)
      es la condición de elegibilidad para el egreso anticipado.
```

## Acceptance Checklist

- [ ] Confirmar si la "auditoría final previa" es una visita tipo T6 adelantada o un documento/proceso separado.
- [ ] Confirmar quién autoriza el egreso anticipado: BO, coordinador, o aprobación automática si hay auditoría final.
- [ ] Confirmar si el PDF de comunicación a SRT es el mismo documento que el egreso normativo o tiene contenido diferente.
- [ ] Confirmar la lista exacta de valores del campo "Tipo de establecimiento" que habilitan el egreso anticipado.
