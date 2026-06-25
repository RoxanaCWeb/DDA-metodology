---
id: HU-1.0.3-PRAM-exclusion-siniestros-no-calificados
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: draft
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.3-PRAM — Exclusión de siniestros no calificados para PRAM

## Narrativa Principal

**Como** sistema de sincronización con SAS,
**quiero** identificar y excluir del PRAM los siniestros mortales in itinere y los resultantes de robos o asaltos con armas,
**para** que el programa no se active en casos que normativamente no corresponden según la Res. SRT 1392/2005.

## Contexto de Dominio

- **Exclusiones del PRAM**: La Res. SRT 1392/2005 establece que los accidentes in itinere y los resultantes de robos o asaltos con armas NO activan el PRAM, aunque el trabajador haya fallecido.
- **RN-03**: Las exclusiones se determinan desde campos del tipo de siniestro disponibles en SAS.

## Criterios de Aceptación

### Happy Path

#### Escenario: Siniestro mortal laboral directo pasa el filtro de exclusiones
**Dado que** el proceso de sync se ejecuta
Y existe en SAS un siniestro con `patologia_trazadora: "Muerte"`
Y el campo de tipo de siniestro en SAS no corresponde a in itinere ni a robo/asalto con armas,
**Cuando** el sync evalúa las exclusiones,
**Entonces** el siniestro pasa el filtro sin modificación
Y el sync procede a crear o activar el PRAM según HU-1.0.1 o HU-1.0.2

---

### Escenarios de Error / Edge Cases

#### Escenario: Siniestro mortal in itinere — no activa PRAM
**Dado que** el proceso de sync se ejecuta
Y existe en SAS el siniestro `siniestro_id: "SAS-2026-00300"` con `patologia_trazadora: "Muerte"`
Y el campo de tipo en SAS identifica el siniestro como in itinere,
**Cuando** el sync evalúa las exclusiones,
**Entonces** SIMP no crea un PRAM para el siniestro `"SAS-2026-00300"`
Y no genera alerta al BO
Y registra en log: `"Siniestro excluido de PRAM — tipo: in_itinere, siniestro_id: SAS-2026-00300"`

#### Escenario: Siniestro mortal por robo o asalto con armas — no activa PRAM
**Dado que** el proceso de sync se ejecuta
Y existe en SAS el siniestro `siniestro_id: "SAS-2026-00301"` con `patologia_trazadora: "Muerte"`
Y el campo de tipo en SAS identifica el siniestro como resultante de robo o asalto con armas,
**Cuando** el sync evalúa las exclusiones,
**Entonces** SIMP no crea un PRAM para el siniestro `"SAS-2026-00301"`
Y no genera alerta al BO
Y registra en log: `"Siniestro excluido de PRAM — tipo: robo_asalto_armas, siniestro_id: SAS-2026-00301"`

#### Escenario: Campo de tipo de siniestro con valor no mapeado
**Dado que** el proceso de sync se ejecuta
Y existe en SAS un siniestro con `patologia_trazadora: "Muerte"`
Y el campo de tipo contiene `tipo_siniestro: "OTRO_TIPO_DESCONOCIDO"`,
**Cuando** el sync evalúa las exclusiones,
**Entonces** ⚠️ Escenario pendiente: comportamiento no definido en PRD.
Confirmar con equipo de integración si debe (a) crear el PRAM igual, (b) no crear el PRAM, o (c) alertar al BO (PD-04).

---

### Checklist de escenarios implícitos

- [x] Prerrequisito no cumplido → ~~no aplica — la exclusión evalúa datos presentes en SAS, no hay estado previo en SIMP~~
- [ ] Campo requerido nulo o vacío → ⚠️ Escenario pendiente: ¿qué ocurre si `tipo_siniestro` llega `null` desde SAS? (PD-04)
- [x] Acción en estado inválido → ~~no aplica — la exclusión ocurre antes de crear el PRAM~~
- [x] Registro modificado concurrentemente → ~~no aplica — el sync es el único proceso que evalúa exclusiones~~

## Datos y Reglas de Negocio

- La exclusión aplica tanto a siniestros nuevos (HU-1.0.1) como a siniestros existentes que cambian a mortal (HU-1.0.2).
- Los únicos valores de exclusión documentados son: in itinere y robo/asalto con armas. No se infieren exclusiones adicionales.

> ⚠️ **PD-04** — Los nombres exactos de campos y valores de SAS que identifican "in itinere" y "robo/asalto con armas" deben confirmarse con el equipo de integración. Sin esta información el filtro no puede codificarse.

## Lo que NO cubre esta HU

- La lógica de creación del PRAM para siniestros que sí califican → HU-1.0.1
- La detección de cambio de patología a mortal en siniestros existentes → HU-1.0.2
- Exclusiones adicionales no documentadas en la Res. SRT 1392/2005

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.1-PRAM-activacion-automatica-desde-sas
    tipo: referencial
    motivo: >
      La lógica de exclusión es el filtro previo a la creación del PRAM.
      Especifica qué siniestros NO llegan a HU-1.0.1. Se pueden desarrollar
      en paralelo pero deben integrarse en el mismo flujo del sync.
```

## Acceptance Checklist

- [ ] Resolver PD-04: confirmar nombres exactos de campos y valores en SAS para "in itinere" y "robo/asalto con armas". Bloqueante para implementación.
- [ ] Confirmar comportamiento cuando `tipo_siniestro` llega `null` o con valor no mapeado.
- [ ] Confirmar si existen otras exclusiones normativas no documentadas en el PRD.
