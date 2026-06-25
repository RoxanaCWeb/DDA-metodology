---
id: HU-1.0.4-PRAM-inicio-investigacion-asignacion-preventor
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.4-PRAM — Inicio de investigación y asignación de preventor

## Narrativa Principal

**Como** BO,
**quiero** iniciar formalmente la investigación de un PRAM en estado "activado" y asignar un preventor responsable,
**para** activar el ciclo normativo del programa y calcular la fecha límite de investigación según la región del siniestro.

## Contexto de Dominio

- **Estado "activado"**: PRAM creado automáticamente por el sync SAS. El BO no inició gestión aún.
- **Estado "en investigación"**: BO tomó el PRAM. Se calculan plazos, se habilita el formulario SRT.
- **Fecha 0**: Fecha de ocurrencia del accidente. Base de todos los plazos.
- **Plazo de investigación**: CABA/GBA (≤100km del km0): Fecha 0 + 72hs. Resto del país: Fecha 0 + 7 días.

## Criterios de Aceptación

### Happy Path

#### Escenario: BO inicia investigación y asigna preventor — PRAM en CABA/GBA
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0045"` con `estado: "activado"` y `fecha_0: "2026-06-18"`
Y el siniestro está ubicado en CABA/GBA (≤100km del km0),
**Cuando** el BO selecciona el preventor `"Juan Pérez"` y confirma el inicio de la investigación,
**Entonces** el PRAM `"PRAM-2026-0045"` pasa a `estado: "en_investigacion"`
Y el sistema calcula `fecha_limite_investigacion: "2026-06-19T" + hora_ocurrencia + 72hs`
Y habilita el formulario SRT (secciones 01-12) para edición
Y registra en el historial: `"Investigación iniciada por {usuario_bo}. Preventor asignado: Juan Pérez. Fecha límite: 2026-06-19 [hora]."`

#### Escenario: BO inicia investigación — siniestro en resto del país
**Dado que** existe el PRAM `pram_id: "PRAM-2026-0046"` con `estado: "activado"` y `fecha_0: "2026-06-18"`
Y el siniestro está ubicado fuera del área CABA/GBA,
**Cuando** el BO asigna preventor y confirma el inicio,
**Entonces** el sistema calcula `fecha_limite_investigacion: "2026-06-25"` (Fecha 0 + 7 días)
Y el PRAM pasa a `estado: "en_investigacion"`

---

### Escenarios de Error / Edge Cases

#### Escenario: BO intenta iniciar investigación en PRAM que no está "activado"
**Dado que** existe el PRAM `"PRAM-2026-0045"` con `estado: "en_investigacion"`,
**Cuando** el BO intenta iniciar la investigación nuevamente,
**Entonces** el sistema no realiza la transición
Y muestra el mensaje: `"No es posible iniciar la investigación. El PRAM ya se encuentra en estado: en investigación."`

#### Escenario: BO intenta iniciar investigación sin asignar preventor
**Dado que** existe el PRAM `"PRAM-2026-0047"` con `estado: "activado"`,
**Cuando** el BO intenta confirmar el inicio sin seleccionar un preventor (`preventor_id: null`),
**Entonces** el sistema no realiza la transición
Y muestra el mensaje: `"Debe asignar un preventor antes de iniciar la investigación."`

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → cubierto por escenario "PRAM no está activado"
- [x] Campo requerido nulo o vacío → cubierto por escenario "sin preventor asignado"
- [x] Acción en estado inválido → cubierto por escenario "PRAM no está activado"
- [x] Registro modificado concurrentemente → ⚠️ Escenario pendiente: dos BO intentando iniciar el mismo PRAM simultáneamente. Confirmar si se requiere bloqueo optimista.

## Datos y Reglas de Negocio

- **RN-04**: El plazo de investigación depende de la región (campo SAS — PD-04 parcial). CABA/GBA ≤100km: 72hs. Resto: 7 días.
- La asignación de preventor es manual. El BO elige de una lista de preventores disponibles.
- El plazo de investigación es parametrizable; el valor por defecto es el normativo.

> 💡 [SUGERENCIA] — El sistema debería mostrar cuántos días/horas del plazo ya transcurrieron al iniciar la investigación (especialmente relevante para casos donde el PRAM se activó horas antes). Confirmar si se requiere este indicador.

## Lo que NO cubre esta HU

- La completitud del formulario SRT → HU-1.0.8, HU-1.0.9, HU-1.0.10
- El cierre de la investigación y transición a "en seguimiento" → HU-1.0.5
- La reasignación de preventor durante el ciclo → cubierto por RN-15 (alcance por definir)

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.1-PRAM-activacion-automatica-desde-sas
    tipo: bloqueante
    motivo: >
      El PRAM debe existir en estado "activado" para poder iniciar la investigación.
      HU-1.0.1 es quien crea ese registro.
```

## Acceptance Checklist

- [ ] Confirmar con equipo de integración el campo SAS que indica la región del siniestro (PD-04) — afecta el cálculo del plazo de investigación.
- [ ] Confirmar si se requiere indicador de días transcurridos al iniciar investigación (ver [SUGERENCIA]).
