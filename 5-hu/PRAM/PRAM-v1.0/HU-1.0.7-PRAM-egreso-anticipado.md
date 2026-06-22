---
id: HU-1.0.7-PRAM-egreso-anticipado
type: hu
epic: PRAM
modulo: pram
version: "1.0"
status: blocked
date: 2026-06-19
origin: PRD-Pram-v1.0
---

# HU-1.0.7-PRAM — Egreso anticipado del PRAM

## ⚠️ HU BLOQUEADA

Esta HU no puede escribirse hasta resolver:

**PD-02: Egreso anticipado — ¿visita adelantada del seguimiento 12 meses o documento separado? ¿Quién autoriza?**

### Información necesaria para desbloquear

- ¿El egreso anticipado implica una visita de tipo T6 adelantada o es un documento/proceso separado?
- ¿Quién autoriza el egreso anticipado: el BO, un coordinador, la SRT?
- ¿Cuáles son las condiciones exactas que habilitan el egreso anticipado (solo obras/estacionales/temporales — ¿hay otras)?
- ¿Se comunica a la SRT de la misma forma que el egreso normativo (PDF dentro de 72hs)?
- ¿El "año mínimo" aplica también al egreso anticipado o es la excepción a esa regla?

### Lo que SÍ se conoce hasta ahora

- Aplica para tareas temporales, estacionales u obras.
- Requiere una "auditoría final previa" cargada en el sistema como prerequisito (PRD sección 6, nota PD-02).
- El PRD documenta el egreso anticipado como estado posible desde "en seguimiento" (sección 6).
- El ciclo normativo estándar define egreso solo tras 12 meses; el anticipado es la excepción.

## Dependencias

```yaml
dependencias:
  - id: HU-1.0.6-PRAM-egreso-normativo
    tipo: referencial
    motivo: >
      El egreso anticipado comparte parte del flujo del egreso normativo
      (comunicación a SRT, estado terminal). Conviene escribirla después
      de HU-1.0.6 para reusar los patrones ya definidos.
```

## Acceptance Checklist

- [ ] Resolver PD-02 con el cliente. Bloqueante total para esta HU.
